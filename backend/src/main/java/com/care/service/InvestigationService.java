package com.care.service;

import com.care.config.ApiException;
import com.care.domain.*;
import com.care.domain.Enums.*;
import com.care.repo.*;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;

@Service
@RequiredArgsConstructor
public class InvestigationService {
    public record InvestigationRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 2000) String description,
        @NotNull Severity severity,
        Priority priority, Scenario scenario, CaseStatus status,
        @Size(max = 200) String assignedInvestigator, @Size(max = 200) String incidentSource, @Size(max = 200) String affectedSystem,
        LocalDateTime occurredAt, LocalDateTime detectedAt) {}

    public record ReviewRequest(@Size(max = 2000) String rootCause, @Size(max = 2000) String conclusion,
                                @Size(max = 2000) String lessonsLearned, RecoveryStatus recoveryStatus) {}

    private final InvestigationRepository repo;
    private final ActionRepository actions;
    private final CommunicationRepository comms;
    private final TimelineService timeline;
    private final AuditService audit;

    public InvestigationCase get(Long id) { return repo.findById(id).orElseThrow(() -> ApiException.notFound("Investigation " + id + " not found")); }

    public List<InvestigationCase> search(String q, Severity severity, CaseStatus status) {
        String needle = q == null ? "" : q.toLowerCase(Locale.ROOT).trim();
        return repo.findAllByOrderByCreatedAtDesc().stream()
            .filter(c -> needle.isEmpty() || c.getTitle().toLowerCase(Locale.ROOT).contains(needle) || c.getCaseNumber().toLowerCase(Locale.ROOT).contains(needle) || (c.getDescription() != null && c.getDescription().toLowerCase(Locale.ROOT).contains(needle)))
            .filter(c -> severity == null || c.getSeverity() == severity)
            .filter(c -> status == null || c.getStatus() == status).toList();
    }

    private void apply(InvestigationCase c, InvestigationRequest r) {
        if (r.occurredAt() != null && r.detectedAt() != null && r.detectedAt().isBefore(r.occurredAt()))
            throw ApiException.badRequest("Detection time cannot be before occurrence time");
        c.setTitle(r.title().trim()); c.setDescription(r.description()); c.setSeverity(r.severity());
        if (r.priority() != null) c.setPriority(r.priority());
        if (r.scenario() != null) c.setScenario(r.scenario());
        c.setAssignedInvestigator(r.assignedInvestigator()); c.setIncidentSource(r.incidentSource()); c.setAffectedSystem(r.affectedSystem());
        c.setOccurredAt(r.occurredAt()); c.setDetectedAt(r.detectedAt());
        c.setUpdatedAt(LocalDateTime.now());
    }

    @Transactional
    public InvestigationCase create(InvestigationRequest r, String user) {
        InvestigationCase c = new InvestigationCase();
        apply(c, r);
        c.setCreatedBy(user);
        c.setCaseNumber("TMP-" + UUID.randomUUID());
        c = repo.save(c);
        c.setCaseNumber(String.format("CARE-%d-%06d", Year.now().getValue(), c.getId()));
        audit.log(user, "CASE_CREATED", "InvestigationCase", c.getId(), c.getCaseNumber() + " " + c.getTitle());
        return c;
    }

    @Transactional
    public InvestigationCase update(Long id, InvestigationRequest r, String user) {
        InvestigationCase c = get(id);
        if (c.getStatus() == CaseStatus.CLOSED) throw ApiException.conflict("Closed investigations cannot be modified");
        apply(c, r);
        audit.log(user, "CASE_UPDATED", "InvestigationCase", id, c.getCaseNumber());
        return c;
    }

    @Transactional
    public InvestigationCase advance(Long id, String user) {
        InvestigationCase c = get(id);
        if (c.getStatus() == CaseStatus.CLOSED) throw ApiException.conflict("Investigation is already closed");
        Phase cur = c.getPhase();
        if (cur == Phase.CLOSURE) throw ApiException.conflict("Already in the closure phase; use the close action");
        requirePhaseComplete(id, cur);
        Phase next = Phase.values()[cur.ordinal() + 1];
        c.setPhase(next);
        c.setStatus(next == Phase.ERADICATION || next == Phase.RECOVERY ? CaseStatus.CONTAINED : CaseStatus.IN_PROGRESS);
        c.setUpdatedAt(LocalDateTime.now());
        timeline.add(id, LocalDateTime.now(ZoneOffset.UTC), EventType.RESPONSE_ACTION, "Phase advanced: " + cur + " -> " + next + " by " + user, null);
        audit.log(user, "PHASE_ADVANCED", "InvestigationCase", id, cur + " -> " + next);
        return c;
    }

    @Transactional
    public InvestigationCase close(Long id, String user) {
        InvestigationCase c = get(id);
        if (c.getStatus() == CaseStatus.CLOSED) throw ApiException.conflict("Investigation is already closed");
        if (c.getPhase() != Phase.CLOSURE) throw ApiException.conflict("Investigation must reach the CLOSURE phase before it can be closed");
        requirePhaseComplete(id, Phase.CLOSURE);
        if (comms.findByCaseIdOrderByCreatedAtAsc(id).stream().anyMatch(m -> m.getApproval() == Approval.DRAFT))
            throw ApiException.badRequest("Approve or reject all draft communications before closing");
        if (blank(c.getRootCause()) || blank(c.getConclusion()))
            throw ApiException.badRequest("Record the root cause and the investigation conclusion (post-incident review) before closing");
        if (c.getRecoveryStatus() != RecoveryStatus.COMPLETED)
            throw ApiException.badRequest("Recovery status must be COMPLETED before closing");
        if (c.getReportApprovedAt() == null)
            throw ApiException.badRequest("The incident report must be approved before closing");
        c.setStatus(CaseStatus.CLOSED);
        c.setClosedAt(LocalDateTime.now());
        c.setUpdatedAt(LocalDateTime.now());
        timeline.add(id, LocalDateTime.now(ZoneOffset.UTC), EventType.RESPONSE_ACTION, "Investigation closed by " + user, null);
        audit.log(user, "CASE_CLOSED", "InvestigationCase", id, c.getCaseNumber());
        return c;
    }

    private static boolean blank(String s) { return s == null || s.isBlank(); }

    @Transactional
    public InvestigationCase review(Long id, ReviewRequest r, String user) {
        InvestigationCase c = get(id);
        if (c.getStatus() == CaseStatus.CLOSED) throw ApiException.conflict("Closed investigations cannot be modified");
        boolean changed = !Objects.equals(c.getRootCause(), r.rootCause()) || !Objects.equals(c.getConclusion(), r.conclusion())
            || !Objects.equals(c.getLessonsLearned(), r.lessonsLearned())
            || (r.recoveryStatus() != null && r.recoveryStatus() != c.getRecoveryStatus());
        c.setRootCause(r.rootCause()); c.setConclusion(r.conclusion()); c.setLessonsLearned(r.lessonsLearned());
        if (r.recoveryStatus() != null) c.setRecoveryStatus(r.recoveryStatus());
        if (changed && c.getReportApprovedAt() != null) {   // content changed after sign-off: approval no longer valid
            c.setReportApprovedAt(null); c.setReportApprovedBy(null);
            audit.log(user, "REPORT_APPROVAL_RESET", "InvestigationCase", id, "review content changed");
        }
        c.setUpdatedAt(LocalDateTime.now());
        audit.log(user, "REVIEW_UPDATED", "InvestigationCase", id, "recovery=" + c.getRecoveryStatus());
        return c;
    }

    @Transactional
    public InvestigationCase approveReport(Long id, String user) {
        InvestigationCase c = get(id);
        if (c.getStatus() == CaseStatus.CLOSED) throw ApiException.conflict("Investigation is closed");
        if (blank(c.getRootCause()) || blank(c.getConclusion()))
            throw ApiException.badRequest("The root cause and conclusion must be recorded before the report can be approved");
        c.setReportApprovedBy(user); c.setReportApprovedAt(LocalDateTime.now());
        audit.log(user, "REPORT_APPROVED", "InvestigationCase", id, c.getCaseNumber());
        return c;
    }

    private void requirePhaseComplete(Long id, Phase phase) {
        List<ResponseAction> acts = actions.findByCaseIdOrderByIdAsc(id).stream().filter(a -> a.getPhase() == phase).toList();
        if (acts.stream().noneMatch(a -> a.getStatus() == ActionStatus.DONE))
            throw ApiException.badRequest("Record at least one completed action in phase " + phase + " first");
        if (acts.stream().anyMatch(a -> a.getStatus() != ActionStatus.DONE))
            throw ApiException.badRequest("All actions in phase " + phase + " must be DONE first");
    }
}
