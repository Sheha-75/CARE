package com.care.web;

import com.care.domain.*;
import com.care.domain.Enums.*;
import com.care.repo.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class DashboardController {
    public record Dashboard(long investigations, long active, long critical, long evidence, long timelineEvents,
                            long evidenceTotalBytes, long evidenceLegalHold,
                            Map<String, Long> bySeverity, Map<String, Long> byStatus, List<InvestigationCase> recent) {}

    public record AuditPage(List<AuditLog> content, long totalElements, int totalPages, int page) {}

    private final InvestigationRepository cases;
    private final EvidenceRepository evidence;
    private final TimelineRepository timeline;
    private final AuditRepository audit;

    @GetMapping("/api/dashboard")
    public Dashboard dashboard() {
        List<InvestigationCase> all = cases.findAllByOrderByCreatedAtDesc();
        Map<String, Long> sev = new LinkedHashMap<>(), st = new LinkedHashMap<>();
        for (Severity s : Severity.values()) sev.put(s.name(), all.stream().filter(c -> c.getSeverity() == s).count());
        for (CaseStatus s : CaseStatus.values()) st.put(s.name(), all.stream().filter(c -> c.getStatus() == s).count());
        long active = all.stream().filter(c -> c.getStatus() != CaseStatus.CLOSED).count();
        long crit = all.stream().filter(c -> c.getStatus() != CaseStatus.CLOSED && c.getSeverity() == Severity.CRITICAL).count();
        List<Evidence> allEvidence = evidence.findAll();
        long totalBytes = allEvidence.stream().mapToLong(Evidence::getFileSize).sum();
        long legalHold = allEvidence.stream().filter(Evidence::isLegalHold).count();
        return new Dashboard(all.size(), active, crit, evidence.count(), timeline.count(), totalBytes, legalHold, sev, st, all.stream().limit(5).toList());
    }

    @GetMapping("/api/audit")
    public AuditPage audit(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String actor,
            @RequestParam(required = false) String action) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(200, Math.max(10, size));
        PageRequest pr = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "at"));
        Page<AuditLog> result;
        if (q != null && !q.isBlank()) {
            result = audit.searchAll(q.toLowerCase(), pr);
        } else if (actor != null && !actor.isBlank()) {
            result = audit.findByActorContainingIgnoreCaseOrderByAtDesc(actor, pr);
        } else if (action != null && !action.isBlank()) {
            result = audit.findByActionContainingIgnoreCaseOrderByAtDesc(action, pr);
        } else {
            result = audit.findAll(pr);
        }
        return new AuditPage(result.getContent(), result.getTotalElements(), result.getTotalPages(), result.getNumber());
    }
}
