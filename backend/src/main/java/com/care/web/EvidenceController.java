package com.care.web;

import com.care.domain.*;
import com.care.repo.*;
import com.care.service.EvidenceService;
import com.care.service.EvidenceService.*;
import com.care.service.InvestigationService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class EvidenceController {
    private final EvidenceService service;
    private final EvidenceRepository repo;
    private final CustodyRepository custody;
    private final InvestigationService investigations;

    @PostMapping(value = "/api/investigations/{caseId}/evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadResult> upload(@PathVariable Long caseId, @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String description, @RequestParam(required = false) String source,
            @RequestParam(defaultValue = "false") boolean allowDuplicate, Authentication auth) throws java.io.IOException {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.upload(caseId, file.getOriginalFilename(), file.getContentType(), file.getBytes(), description, source, allowDuplicate, auth.getName()));
    }

    @GetMapping("/api/investigations/{caseId}/evidence")
    public List<Evidence> list(@PathVariable Long caseId) { investigations.get(caseId); return repo.findByCaseIdOrderByUploadedAtAsc(caseId); }

    @GetMapping("/api/evidence/{id}")
    public Evidence get(@PathVariable Long id) { return service.get(id); }

    @PostMapping("/api/evidence/{id}/verify")
    public VerifyResult verify(@PathVariable Long id, Authentication auth) { return service.verify(id, auth.getName()); }

    @GetMapping("/api/evidence/{id}/custody")
    public List<ChainOfCustody> custody(@PathVariable Long id) { service.get(id); return custody.findByEvidenceIdOrderByPerformedAtAsc(id); }

    @GetMapping("/api/evidence/{id}/download")
    public ResponseEntity<byte[]> download(@PathVariable Long id, Authentication auth) {
        Evidence e = service.get(id);
        byte[] data = service.download(id, auth.getName());
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM)
            .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(e.getOriginalName()).build().toString())
            .header("X-Content-Type-Options", "nosniff").body(data);
    }

    @PostMapping("/api/evidence/{id}/hold")
    public Evidence hold(@PathVariable Long id, Authentication auth) { return service.setHold(id, true, auth.getName()); }

    @PostMapping("/api/evidence/{id}/release")
    public Evidence release(@PathVariable Long id, Authentication auth) { return service.setHold(id, false, auth.getName()); }

    @PutMapping("/api/evidence/{id}/retention")
    public Evidence retention(@PathVariable Long id, @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate until, Authentication auth) {
        return service.setRetention(id, until, auth.getName());
    }

    @PostMapping("/api/evidence/{id}/dispose")
    public Evidence dispose(@PathVariable Long id, Authentication auth) { return service.dispose(id, auth.getName()); }
}
