package com.care.web;

import com.care.config.ApiException;
import com.care.domain.*;
import com.care.domain.Enums.*;
import com.care.repo.*;
import com.care.service.*;
import com.care.service.InvestigationService.InvestigationRequest;
import com.care.service.InvestigationService.ReviewRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/investigations")
@RequiredArgsConstructor
public class InvestigationController {
    private final InvestigationService service;
    private final EvidenceRepository evidence;
    private final TimelineRepository timeline;
    private final ReportService reports;
    private final InvestigationRepository repo;
    private final AuditService audit;

    @GetMapping
    public List<InvestigationCase> list(@RequestParam(required = false) String q, @RequestParam(required = false) Severity severity, @RequestParam(required = false) CaseStatus status) {
        return service.search(q, severity, status);
    }

    @GetMapping("/{id}")
    public InvestigationCase get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    public ResponseEntity<InvestigationCase> create(@Valid @RequestBody InvestigationRequest r, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(r, auth.getName()));
    }

    @PutMapping("/{id}")
    public InvestigationCase update(@PathVariable Long id, @Valid @RequestBody InvestigationRequest r, Authentication auth) { return service.update(id, r, auth.getName()); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        InvestigationCase c = service.get(id);
        if (evidence.countByCaseId(id) > 0) throw ApiException.conflict("Investigations that hold evidence cannot be deleted (forensic record retention)");
        repo.delete(c);
        audit.log(auth.getName(), "CASE_DELETED", "InvestigationCase", id, c.getCaseNumber());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/review")
    public InvestigationCase review(@PathVariable Long id, @Valid @RequestBody ReviewRequest r, Authentication auth) { return service.review(id, r, auth.getName()); }

    @PostMapping("/{id}/report/approve")
    public InvestigationCase approveReport(@PathVariable Long id, Authentication auth) { return service.approveReport(id, auth.getName()); }

    @PostMapping("/{id}/advance")
    public InvestigationCase advance(@PathVariable Long id, Authentication auth) { return service.advance(id, auth.getName()); }

    @PostMapping("/{id}/close")
    public InvestigationCase close(@PathVariable Long id, Authentication auth) { return service.close(id, auth.getName()); }

    @GetMapping("/{id}/timeline")
    public List<TimelineEvent> timeline(@PathVariable Long id) { service.get(id); return timeline.findByCaseIdOrderByEventTimeAsc(id); }

    @GetMapping(value = "/{id}/report", produces = "text/markdown;charset=UTF-8")
    public ResponseEntity<String> report(@PathVariable Long id) {
        String md = reports.build(id);
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"incident-report-" + id + ".md\"").body(md);
    }
}
