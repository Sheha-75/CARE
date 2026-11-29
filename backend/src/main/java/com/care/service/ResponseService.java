package com.care.service;

import com.care.analysis.Playbooks;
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
public class ResponseService {
    public record ActionRequest(@NotNull Phase phase, @NotBlank @Size(max = 1000) String description, @NotBlank String responsibleRole, Long evidenceId) {}
    public record ActionUpdate(@NotNull ActionStatus status, @Size(max = 1000) String completionNotes, Long evidenceId) {}
    public record CommunicationRequest(@NotNull Audience audience, @NotBlank @Size(max = 2000) String message,
                                       @Size(max = 1000) String rationale, boolean needToKnowConfirmed, Long evidenceId) {}
    public record SentRequest(@NotBlank @Size(max = 200) String channel, @NotBlank @Size(max = 500) String recipients) {}

    private final ActionRepository actions;
    private final CommunicationRepository comms;
    private final InvestigationRepository cases;
    private final EvidenceRepository evidence;
    private final TimelineService timeline;
    private final AuditService audit;

    private InvestigationCase openCase(Long id) {
        InvestigationCase c = cases.findById(id).orElseThrow(() -> ApiException.notFound("Investigation " + id + " not found"));
        if (c.getStatus() == CaseStatus.CLOSED) throw ApiException.conflict("Investigation is closed");
        return c;
    }
    private void checkEvidence(Long caseId, Long evidenceId) {
        if (evidenceId == null) return;
        Evidence e = evidence.findById(evidenceId).orElseThrow(() -> ApiException.badRequest("Evidence " + evidenceId + " not found"));
        if (!e.getCaseId().equals(caseId)) throw ApiException.badRequest("Evidence belongs to a different investigation");
    }

    public List<ResponseAction> list(Long caseId) { return actions.findByCaseIdOrderByIdAsc(caseId); }

    @Transactional
    public ResponseAction create(Long caseId, ActionRequest r, String user) {
        openCase(caseId); checkEvidence(caseId, r.evidenceId());
        ResponseAction a = new ResponseAction();
        a.setCaseId(caseId); a.setPhase(r.phase()); a.setDescription(r.description()); a.setResponsibleRole(r.responsibleRole()); a.setEvidenceId(r.evidenceId());
        a = actions.save(a);
        audit.log(user, "ACTION_CREATED", "ResponseAction", a.getId(), a.getPhase() + ": " + a.getDescription());
        return a;
    }

    @Transactional
    public List<ResponseAction> applyPlaybook(Long caseId, String user) {
        InvestigationCase c = openCase(caseId);
        if (!actions.findByCaseIdOrderByIdAsc(caseId).isEmpty()) throw ApiException.conflict("This investigation already has response actions");
        List<ResponseAction> out = new ArrayList<>();
        for (Playbooks.Step s : Playbooks.forScenario(c.getScenario())) {
            ResponseAction a = new ResponseAction();
            a.setCaseId(caseId); a.setPhase(s.phase()); a.setDescription(s.action()); a.setResponsibleRole(s.role());
            out.add(actions.save(a));
        }
        audit.log(user, "PLAYBOOK_APPLIED", "InvestigationCase", caseId, c.getScenario().name());
        return out;
    }

    @Transactional
    public ResponseAction update(Long id, ActionUpdate u, String user) {
        ResponseAction a = actions.findById(id).orElseThrow(() -> ApiException.notFound("Action " + id + " not found"));
        openCase(a.getCaseId()); checkEvidence(a.getCaseId(), u.evidenceId());
        a.setStatus(u.status()); a.setCompletionNotes(u.completionNotes());
        if (u.evidenceId() != null) a.setEvidenceId(u.evidenceId());
        a.setPerformedBy(user); a.setUpdatedAt(LocalDateTime.now());
        if (u.status() == ActionStatus.DONE)
            timeline.add(a.getCaseId(), LocalDateTime.now(ZoneOffset.UTC), EventType.RESPONSE_ACTION, "Response action completed (" + a.getPhase() + "): " + a.getDescription(), a.getEvidenceId());
        audit.log(user, "ACTION_" + u.status(), "ResponseAction", id, a.getDescription());
        return a;
    }

    public List<IncidentCommunication> comms(Long caseId) { return comms.findByCaseIdOrderByCreatedAtAsc(caseId); }

    @Transactional
    public IncidentCommunication draft(Long caseId, CommunicationRequest r, String user) {
        InvestigationCase inv = openCase(caseId);
        boolean external = r.audience() != Audience.INTERNAL;
        if (external && (r.rationale() == null || r.rationale().isBlank()))
            throw ApiException.badRequest("External communications need a recorded rationale: why this audience needs this information");
        if (external && !r.needToKnowConfirmed())
            throw ApiException.badRequest("Confirm that the message contains only need-to-know information before drafting an external communication");
        checkEvidence(caseId, r.evidenceId());
        IncidentCommunication c = new IncidentCommunication();
        c.setCaseId(caseId); c.setAudience(r.audience()); c.setMessage(r.message()); c.setCreatedBy(user);
        c.setRationale(r.rationale()); c.setNeedToKnowConfirmed(r.needToKnowConfirmed()); c.setEvidenceId(r.evidenceId());
        Playbooks.escalation().stream().filter(e -> e.severity().equals(inv.getSeverity().name())).findFirst()
            .ifPresent(e -> c.setApprovalRequirement(e.approval() + " (" + e.target() + ")"));
        IncidentCommunication saved = comms.save(c);
        audit.log(user, "COMMUNICATION_DRAFTED", "IncidentCommunication", saved.getId(), saved.getAudience().name());
        return saved;
    }

    @Transactional
    public IncidentCommunication approve(Long id, String user) {
        IncidentCommunication c = comms.findById(id).orElseThrow(() -> ApiException.notFound("Communication " + id + " not found"));
        if (c.getApproval() != Approval.DRAFT) throw ApiException.conflict("Only draft communications can be approved");
        if (user.equals(c.getCreatedBy())) throw ApiException.conflict("A communication cannot be approved by its author");
        c.setApproval(Approval.APPROVED); c.setApprovedBy(user); c.setApprovedAt(LocalDateTime.now());
        audit.log(user, "COMMUNICATION_APPROVED", "IncidentCommunication", id, c.getAudience().name());
        return c;
    }

    @Transactional
    public IncidentCommunication markSent(Long id, SentRequest r, String user) {
        IncidentCommunication c = comms.findById(id).orElseThrow(() -> ApiException.notFound("Communication " + id + " not found"));
        if (c.getApproval() != Approval.APPROVED) throw ApiException.conflict("Only approved communications can be recorded as sent");
        if (c.getSentAt() != null) throw ApiException.conflict("Already recorded as sent");
        c.setChannel(r.channel()); c.setRecipients(r.recipients()); c.setSentAt(LocalDateTime.now()); c.setSentBy(user);
        audit.log(user, "COMMUNICATION_SENT", "IncidentCommunication", id, c.getAudience() + " via " + r.channel());
        return c;
    }

    @Transactional
    public IncidentCommunication reject(Long id, String user) {
        IncidentCommunication c = comms.findById(id).orElseThrow(() -> ApiException.notFound("Communication " + id + " not found"));
        if (c.getApproval() != Approval.DRAFT) throw ApiException.conflict("Only draft communications can be rejected");
        c.setApproval(Approval.REJECTED); c.setApprovedBy(user); c.setApprovedAt(LocalDateTime.now());
        audit.log(user, "COMMUNICATION_REJECTED", "IncidentCommunication", id, c.getAudience().name());
        return c;
    }
}
