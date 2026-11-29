package com.care.service;

import com.care.analysis.AttackAnalyzer;
import com.care.analysis.AttackAnalyzer.*;
import com.care.config.ApiException;
import com.care.domain.*;
import com.care.repo.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReconstructionService {
    public record Reconstruction(Long caseId, String caseNumber, List<TimelineEvent> timeline, Analysis analysis) {}
    public record Summary(Long caseId, String caseNumber, String title, String severity, String status, String phase,
                          long evidenceCount, long timelineEventCount, String attackType, int riskScore, String riskLevel,
                          String confidence, String summary, List<String> recommendations) {}

    private final InvestigationRepository cases;
    private final TimelineRepository timeline;
    private final EvidenceRepository evidence;
    private final MappingRepository mappings;
    private final AuditService audit;

    private InvestigationCase get(Long id) { return cases.findById(id).orElseThrow(() -> ApiException.notFound("Investigation " + id + " not found")); }

    public Reconstruction reconstruct(Long caseId) {
        InvestigationCase c = get(caseId);
        List<TimelineEvent> events = timeline.findByCaseIdOrderByEventTimeAsc(caseId);
        return new Reconstruction(caseId, c.getCaseNumber(), events, AttackAnalyzer.analyze(events));
    }

    @Transactional
    public List<AttackMapping> generateMappings(Long caseId, String user) {
        Analysis a = reconstruct(caseId).analysis();
        mappings.deleteByCaseIdAndValidatedFalse(caseId);   // validated mappings are preserved
        Set<String> kept = mappings.findByCaseId(caseId).stream().map(AttackMapping::getPattern).collect(Collectors.toSet());
        for (Finding f : a.findings()) {
            if (kept.contains(f.pattern())) continue;
            AttackMapping m = new AttackMapping();
            m.setCaseId(caseId); m.setPattern(f.pattern()); m.setTactic(f.technique().tactic());
            m.setTechniqueId(f.technique().id()); m.setTechniqueName(f.technique().name());
            m.setObservedBehaviour(f.rationale());
            m.setSupportingEvidenceIds(f.evidenceIds().stream().map(String::valueOf).collect(Collectors.joining(",")));
            m.setDetectionGuidance(f.technique().detection()); m.setResponseRecommendation(f.technique().response());
            mappings.save(m);
        }
        audit.log(user, "MAPPINGS_GENERATED", "InvestigationCase", caseId, a.findings().size() + " candidate mapping(s)");
        return mappings.findByCaseId(caseId);
    }

    public List<AttackMapping> mappings(Long caseId) { return mappings.findByCaseId(caseId); }

    @Transactional
    public AttackMapping validate(Long id, String user) {
        AttackMapping m = mappings.findById(id).orElseThrow(() -> ApiException.notFound("Mapping " + id + " not found"));
        m.setValidated(true); m.setValidatedBy(user);
        audit.log(user, "MAPPING_VALIDATED", "AttackMapping", id, m.getTechniqueId());
        return m;
    }

    public Summary summary(Long caseId) {
        InvestigationCase c = get(caseId);
        Reconstruction r = reconstruct(caseId);
        Analysis a = r.analysis();
        List<String> rec = new ArrayList<>();
        a.findings().forEach(f -> rec.add(f.technique().response()));
        rec.add("Validate findings against the original source logs and preserve related evidence.");
        rec.add("Escalate according to the severity-based communication protocol.");
        String text = a.findings().isEmpty()
            ? "No security events have been extracted for this investigation yet. Upload log evidence to enable reconstruction."
            : "Reconstruction of " + r.timeline().size() + " timeline event(s) indicates " + a.attackType().replace('_', ' ').toLowerCase()
              + " (risk " + a.riskScore() + ", " + a.riskLevel() + "; confidence " + a.confidence() + "). " + a.explanation();
        return new Summary(caseId, c.getCaseNumber(), c.getTitle(), c.getSeverity().name(), c.getStatus().name(), c.getPhase().name(),
            evidence.countByCaseId(caseId), r.timeline().size(), a.attackType(), a.riskScore(), a.riskLevel(), a.confidence(), text,
            rec.stream().distinct().toList());
    }
}
