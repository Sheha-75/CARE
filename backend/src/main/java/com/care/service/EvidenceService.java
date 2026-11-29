package com.care.service;

import com.care.analysis.*;
import com.care.config.ApiException;
import com.care.domain.*;
import com.care.domain.Enums.*;
import com.care.repo.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.*;
import java.util.*;

@Service
@RequiredArgsConstructor
public class EvidenceService {
    public record VerifyResult(boolean intact, String storedHash, String currentHash, String message) {}
    public record UploadResult(Evidence evidence, int eventsExtracted, boolean duplicateContent) {}

    private final EvidenceRepository evidenceRepo;
    private final CustodyRepository custodyRepo;
    private final InvestigationRepository cases;
    private final TimelineService timeline;
    private final AuditService audit;
    private final IocRepository iocs;
    private final EvidenceCrypto crypto;
    @Value("${care.storage.dir}") String storageDir;
    @Value("${care.retention.default-days}") long defaultRetentionDays;

    public Evidence get(Long id) { return evidenceRepo.findById(id).orElseThrow(() -> ApiException.notFound("Evidence " + id + " not found")); }

    private Path pathOf(Evidence e) { return Path.of(storageDir, "case-" + e.getCaseId()).toAbsolutePath().normalize().resolve(e.getStoredName()); }

    /** Reads the stored file and decrypts it when it was stored encrypted. */
    private byte[] readPlain(Evidence e) throws IOException {
        byte[] raw = Files.readAllBytes(pathOf(e));
        if (!e.isEncrypted()) return raw;
        if (!crypto.enabled()) throw new IOException("file is encrypted but EVIDENCE_KEY is not configured");
        try { return crypto.decrypt(raw); }
        catch (IllegalStateException ex) { throw new IOException("decryption failed: file altered or wrong key"); }
    }

    private void custody(Evidence e, CustodyAction a, String user, String details) {
        ChainOfCustody c = new ChainOfCustody();
        c.setEvidenceId(e.getId()); c.setCaseId(e.getCaseId()); c.setAction(a); c.setPerformedBy(user); c.setDetails(details);
        custodyRepo.save(c);
        timeline.add(e.getCaseId(), LocalDateTime.now(ZoneOffset.UTC), EventType.EVIDENCE_ACTION, "Evidence #" + e.getId() + " " + a + " by " + user, e.getId());
        audit.log(user, "EVIDENCE_" + a, "Evidence", e.getId(), details);
    }

    @Transactional
    public UploadResult upload(Long caseId, String filename, String contentType, byte[] bytes, String description, String source, boolean allowDuplicate, String user) {
        InvestigationCase c = cases.findById(caseId).orElseThrow(() -> ApiException.notFound("Investigation " + caseId + " not found"));
        if (c.getStatus() == CaseStatus.CLOSED) throw ApiException.conflict("Cannot add evidence to a closed investigation");
        if (bytes == null || bytes.length == 0) throw ApiException.badRequest("File is empty");
        String hash = Hashing.sha256(bytes);
        boolean dup = evidenceRepo.existsByCaseIdAndSha256(caseId, hash);
        if (dup && !allowDuplicate)
            throw ApiException.conflict("Identical content (SHA-256 " + hash + ") already exists in this investigation. Re-submit with allowDuplicate=true if this is a separate collection.");

        String original = sanitize(filename);
        String stored = UUID.randomUUID() + ".bin";   // never executed, never served from a web directory
        try {
            Path dir = Path.of(storageDir, "case-" + caseId).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Files.write(dir.resolve(stored), crypto.enabled() ? crypto.encrypt(bytes) : bytes, StandardOpenOption.CREATE_NEW);
        } catch (IOException ex) { throw new UncheckedIOException(ex); }

        Evidence e = new Evidence();
        e.setCaseId(caseId); e.setOriginalName(original); e.setStoredName(stored); e.setFileType(contentType);
        e.setFileSize(bytes.length); e.setSha256(hash); e.setEncrypted(crypto.enabled()); e.setDescription(description); e.setSource(source); e.setUploadedBy(user);
        e.setRetentionUntil(LocalDate.now().plusDays(defaultRetentionDays));
        e = evidenceRepo.save(e);
        custody(e, CustodyAction.UPLOADED, user, "SHA-256 " + hash + (dup ? " (duplicate content, explicitly allowed)" : ""));
        int n = extractEvents(e, bytes, original);
        return new UploadResult(e, n, dup);
    }

    private int extractEvents(Evidence e, byte[] bytes, String name) {
        String lower = name.toLowerCase(Locale.ROOT);
        boolean textual = lower.endsWith(".log") || lower.endsWith(".txt") || lower.endsWith(".csv") || (e.getFileType() != null && e.getFileType().startsWith("text/"));
        if (!textual || bytes.length > 20 * 1024 * 1024) return 0;
        List<LogParser.Parsed> parsed = LogParser.parse(new String(bytes, StandardCharsets.UTF_8));
        for (LogParser.Parsed p : parsed) {
            timeline.add(e.getCaseId(), p.time(), p.type(), p.text(), e.getId());
            for (String ip : IocExtractor.ipv4(p.text())) {
                if (iocs.existsByCaseIdAndTypeAndValue(e.getCaseId(), "IPV4", ip)) continue;
                IndicatorOfCompromise i = new IndicatorOfCompromise();
                i.setCaseId(e.getCaseId()); i.setType("IPV4"); i.setValue(ip); i.setEvidenceId(e.getId()); i.setFirstSeen(p.time()); i.setContext(p.type().name());
                iocs.save(i);
            }
        }
        return parsed.size();
    }

    private static String sanitize(String n) {
        if (n == null || n.isBlank()) return "evidence";
        String base = Paths.get(n.replace('\\', '/')).getFileName().toString().replaceAll("[^A-Za-z0-9._-]", "_");
        return base.isBlank() ? "evidence" : base;
    }

    @Transactional
    public VerifyResult verify(Long id, String user) {
        Evidence e = get(id);
        if (e.getDisposedAt() != null) throw ApiException.conflict("Evidence has been disposed");
        String current = null; String msg;
        boolean ok = false;
        try {
            current = Hashing.sha256(readPlain(e));
            ok = current.equals(e.getSha256());
            msg = ok ? "Integrity verified: current SHA-256 matches the stored reference." : "INTEGRITY MISMATCH: file content differs from the stored reference hash.";
        } catch (IOException ex) { msg = "INTEGRITY FAILURE: " + ex.getMessage(); }
        custody(e, ok ? CustodyAction.VERIFIED : CustodyAction.INTEGRITY_FAILURE, user, msg);
        return new VerifyResult(ok, e.getSha256(), current, msg);
    }

    @Transactional
    public byte[] download(Long id, String user) {
        Evidence e = get(id);
        if (e.getDisposedAt() != null) throw ApiException.conflict("Evidence has been disposed");
        try { byte[] b = readPlain(e); custody(e, CustodyAction.DOWNLOADED, user, "Downloaded " + e.getOriginalName()); return b; }
        catch (IOException ex) { throw ApiException.notFound("Evidence file unavailable: " + ex.getMessage()); }
    }

    @Transactional
    public Evidence setHold(Long id, boolean hold, String user) {
        Evidence e = get(id);
        e.setLegalHold(hold);
        custody(e, hold ? CustodyAction.HOLD_PLACED : CustodyAction.HOLD_RELEASED, user, hold ? "Preservation hold placed" : "Preservation hold released");
        return e;
    }

    @Transactional
    public Evidence setRetention(Long id, LocalDate until, String user) {
        Evidence e = get(id);
        e.setRetentionUntil(until);
        custody(e, CustodyAction.RETENTION_CHANGED, user, "Retention until " + until);
        return e;
    }

    @Transactional
    public Evidence dispose(Long id, String user) {
        Evidence e = get(id);
        if (e.getDisposedAt() != null) throw ApiException.conflict("Evidence already disposed");
        if (e.isLegalHold()) throw ApiException.conflict("Evidence is under a preservation hold");
        if (e.getRetentionUntil() == null || e.getRetentionUntil().isAfter(LocalDate.now()))
            throw ApiException.conflict("Retention period has not expired (until " + e.getRetentionUntil() + ")");
        try { Files.deleteIfExists(pathOf(e)); } catch (IOException ex) { throw new UncheckedIOException(ex); }
        e.setDisposedAt(LocalDateTime.now());
        custody(e, CustodyAction.DISPOSED, user, "Authorised disposal after retention expiry; record and hash retained");
        return e;
    }
}
