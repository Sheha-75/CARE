package com.care.web;

import com.care.analysis.Controls;
import com.care.domain.*;
import com.care.repo.*;
import com.care.service.InvestigationService;
import com.care.service.ResponseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class ExtrasController {
    public record EvidenceRow(Long id, Long caseId, String caseNumber, String originalName, String sha256, long fileSize,
                              String uploadedBy, LocalDateTime uploadedAt, LocalDate retentionUntil, boolean legalHold, LocalDateTime disposedAt) {}

    private final IocRepository iocs;
    private final EvidenceRepository evidence;
    private final InvestigationRepository cases;
    private final InvestigationService investigations;
    private final ResponseService response;

    @GetMapping("/api/investigations/{id}/iocs")
    public List<IndicatorOfCompromise> iocs(@PathVariable Long id) { investigations.get(id); return iocs.findByCaseIdOrderByFirstSeenAsc(id); }

    @GetMapping("/api/evidence")
    public List<EvidenceRow> register() {
        Map<Long, String> numbers = cases.findAll().stream().collect(Collectors.toMap(InvestigationCase::getId, InvestigationCase::getCaseNumber));
        return evidence.findAll().stream()
            .sorted(Comparator.comparing(Evidence::getUploadedAt).reversed()).limit(500)
            .map(e -> new EvidenceRow(e.getId(), e.getCaseId(), numbers.getOrDefault(e.getCaseId(), "-"), e.getOriginalName(), e.getSha256(), e.getFileSize(),
                e.getUploadedBy(), e.getUploadedAt(), e.getRetentionUntil(), e.isLegalHold(), e.getDisposedAt())).toList();
    }

    @GetMapping(value = "/api/evidence/export.csv", produces = "text/csv")
    public ResponseEntity<byte[]> exportCsv() {
        Map<Long, String> numbers = cases.findAll().stream().collect(Collectors.toMap(InvestigationCase::getId, InvestigationCase::getCaseNumber));
        List<EvidenceRow> rows = evidence.findAll().stream()
            .sorted(Comparator.comparing(Evidence::getUploadedAt).reversed())
            .map(e -> new EvidenceRow(e.getId(), e.getCaseId(), numbers.getOrDefault(e.getCaseId(), "-"), e.getOriginalName(), e.getSha256(), e.getFileSize(),
                e.getUploadedBy(), e.getUploadedAt(), e.getRetentionUntil(), e.isLegalHold(), e.getDisposedAt())).toList();

        StringBuilder sb = new StringBuilder();
        sb.append("ID,Case,File Name,SHA-256,File Size (bytes),Uploaded By,Uploaded At,Retention Until,Legal Hold,Disposed At\r\n");
        for (EvidenceRow r : rows) {
            sb.append(r.id()).append(',')
              .append(csvEscape(r.caseNumber())).append(',')
              .append(csvEscape(r.originalName())).append(',')
              .append(r.sha256()).append(',')
              .append(r.fileSize()).append(',')
              .append(csvEscape(r.uploadedBy())).append(',')
              .append(r.uploadedAt() != null ? r.uploadedAt().toString() : "").append(',')
              .append(r.retentionUntil() != null ? r.retentionUntil().toString() : "").append(',')
              .append(r.legalHold()).append(',')
              .append(r.disposedAt() != null ? r.disposedAt().toString() : "")
              .append("\r\n");
        }
        byte[] body = sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"evidence-register.csv\"")
            .header(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8")
            .header("X-Content-Type-Options", "nosniff")
            .body(body);
    }

    private static String csvEscape(String v) {
        if (v == null) return "";
        if (v.contains(",") || v.contains("\"") || v.contains("\n")) return "\"" + v.replace("\"", "\"\"") + "\"";
        return v;
    }

    @GetMapping("/api/governance/controls")
    public List<Controls.Control> controls() { return Controls.all(); }

    @PostMapping("/api/communications/{id}/reject")
    public IncidentCommunication reject(@PathVariable Long id, Authentication auth) { return response.reject(id, auth.getName()); }
}
