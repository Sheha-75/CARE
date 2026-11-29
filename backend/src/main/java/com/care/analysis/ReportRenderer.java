package com.care.analysis;

import com.care.domain.*;
import java.util.*;

/** Builds the incident report as Markdown. Pure function of its input so it can be unit tested without Spring or a database. */
public final class ReportRenderer {
    private ReportRenderer() {}

    public record Input(InvestigationCase c, List<TimelineEvent> timeline, AttackAnalyzer.Analysis analysis, String summaryText, List<String> recommendations,
                        List<Evidence> evidence, List<ChainOfCustody> custody, List<AttackMapping> mappings, List<ResponseAction> actions, List<IncidentCommunication> comms) {}

    private static String v(Object o) { return o == null || String.valueOf(o).isBlank() ? "-" : String.valueOf(o).replace("|", "/").replace("\n", " "); }
    private static String text(String s) { return s == null || s.isBlank() ? "_Not yet recorded._" : s.trim(); }

    public static String render(Input in) {
        InvestigationCase c = in.c();
        AttackAnalyzer.Analysis a = in.analysis();
        StringBuilder b = new StringBuilder();
        b.append("# Incident Report: ").append(c.getCaseNumber()).append("\n\n**").append(v(c.getTitle())).append("**\n\n");
        b.append(c.getReportApprovedAt() != null
            ? "**Report status:** APPROVED by " + c.getReportApprovedBy() + " on " + c.getReportApprovedAt() + "\n\n"
            : "**Report status:** DRAFT, not yet approved\n\n");

        b.append("## 1. Executive summary\n").append(in.summaryText()).append("\n\n");

        b.append("## 2. Incident classification\n| Field | Value |\n|---|---|\n");
        b.append("| Severity / Priority | ").append(c.getSeverity()).append(" / ").append(c.getPriority()).append(" |\n");
        b.append("| Status / Phase | ").append(c.getStatus()).append(" / ").append(c.getPhase()).append(" |\n");
        b.append("| Scenario | ").append(c.getScenario()).append(" |\n");
        b.append("| Attack classification | ").append(a.attackType()).append(" |\n");
        b.append("| Risk | ").append(a.riskScore()).append(" (").append(a.riskLevel()).append("), confidence ").append(a.confidence()).append(" |\n\n");

        b.append("## 3. Affected systems and scope\n| Field | Value |\n|---|---|\n");
        b.append("| Affected system | ").append(v(c.getAffectedSystem())).append(" |\n");
        b.append("| Incident source | ").append(v(c.getIncidentSource())).append(" |\n");
        b.append("| Occurred (UTC) | ").append(v(c.getOccurredAt())).append(" |\n");
        b.append("| Detected (UTC) | ").append(v(c.getDetectedAt())).append(" |\n\n");

        b.append("## 4. Event timeline (event time, UTC)\n| Time | Type | Description | Evidence |\n|---|---|---|---|\n");
        for (TimelineEvent e : in.timeline())
            b.append("| ").append(e.getEventTime()).append(" | ").append(e.getType()).append(" | ").append(v(e.getDescription())).append(" | ")
             .append(e.getEvidenceId() == null ? "-" : "#" + e.getEvidenceId()).append(" |\n");

        b.append("\n## 5. Evidence references and forensic integrity\n| ID | File | SHA-256 | Size | Source | Encrypted | Hold | Disposed |\n|---|---|---|---|---|---|---|---|\n");
        for (Evidence e : in.evidence())
            b.append("| #").append(e.getId()).append(" | ").append(v(e.getOriginalName())).append(" | `").append(e.getSha256()).append("` | ").append(e.getFileSize())
             .append(" | ").append(v(e.getSource())).append(" | ").append(e.isEncrypted()).append(" | ").append(e.isLegalHold()).append(" | ").append(v(e.getDisposedAt())).append(" |\n");
        b.append("\n### Chain of custody\n| Time | Evidence | Action | By | Details |\n|---|---|---|---|---|\n");
        for (ChainOfCustody k : in.custody())
            b.append("| ").append(k.getPerformedAt()).append(" | #").append(k.getEvidenceId()).append(" | ").append(k.getAction()).append(" | ")
             .append(v(k.getPerformedBy())).append(" | ").append(v(k.getDetails())).append(" |\n");

        b.append("\n## 6. Findings\n");
        if (a.findings().isEmpty()) b.append("No findings: no security events were extracted.\n");
        for (AttackAnalyzer.Finding f : a.findings())
            b.append("- **").append(f.pattern()).append("** (score ").append(f.score()).append(", confidence ").append(f.confidence()).append("): ").append(f.rationale()).append("\n");
        b.append("\n*Findings are rule-derived investigative leads, not a calibrated probability, and need validation against original evidence.*\n");

        b.append("\n### MITRE ATT&CK mapping (candidate techniques; investigator validation shown)\n| Technique | Tactic | Observed behaviour | Evidence | Detection guidance | Validated |\n|---|---|---|---|---|---|\n");
        for (AttackMapping m : in.mappings())
            b.append("| ").append(v(m.getTechniqueId())).append(" ").append(v(m.getTechniqueName())).append(" | ").append(v(m.getTactic())).append(" | ")
             .append(v(m.getObservedBehaviour())).append(" | ").append(v(m.getSupportingEvidenceIds())).append(" | ").append(v(m.getDetectionGuidance())).append(" | ")
             .append(m.isValidated() ? "Yes (" + m.getValidatedBy() + ")" : "No").append(" |\n");

        b.append("\n## 7. Response actions and history\n| Phase | Action | Responsible role | Status | Performed by | Notes |\n|---|---|---|---|---|---|\n");
        for (ResponseAction r : in.actions())
            b.append("| ").append(r.getPhase()).append(" | ").append(v(r.getDescription())).append(" | ").append(r.getResponsibleRole()).append(" | ")
             .append(r.getStatus()).append(" | ").append(v(r.getPerformedBy())).append(" | ").append(v(r.getCompletionNotes())).append(" |\n");

        b.append("\n## 8. Recovery status\n**").append(c.getRecoveryStatus() == null ? "NOT_STARTED" : c.getRecoveryStatus().name()).append("**\n");

        b.append("\n## 9. Stakeholder communications\n| Audience | Status | Required approval | Rationale | Approved by | Sent | Message |\n|---|---|---|---|---|---|---|\n");
        for (IncidentCommunication m : in.comms())
            b.append("| ").append(m.getAudience()).append(" | ").append(m.getApproval()).append(" | ").append(v(m.getApprovalRequirement())).append(" | ")
             .append(v(m.getRationale())).append(" | ").append(v(m.getApprovedBy())).append(" | ")
             .append(m.getSentAt() == null ? "-" : m.getSentAt() + " via " + v(m.getChannel()) + " to " + v(m.getRecipients())).append(" | ").append(v(m.getMessage())).append(" |\n");

        b.append("\n## 10. Post-incident review\n**Root cause:** ").append(text(c.getRootCause())).append("\n\n**Investigation conclusion:** ")
         .append(text(c.getConclusion())).append("\n\n**Lessons learned:** ").append(text(c.getLessonsLearned())).append("\n");

        b.append("\n## 11. Recommendations\n");
        for (String r : in.recommendations()) b.append("- ").append(r).append("\n");

        b.append("\n## 12. Accountability and approval\n| Role | Name / date |\n|---|---|\n");
        b.append("| Investigation created by | ").append(v(c.getCreatedBy())).append(" |\n");
        b.append("| Assigned investigator | ").append(v(c.getAssignedInvestigator())).append(" |\n");
        Set<String> performers = new LinkedHashSet<>();
        for (ResponseAction r : in.actions()) if (r.getPerformedBy() != null) performers.add(r.getPerformedBy());
        b.append("| Response actions performed by | ").append(performers.isEmpty() ? "-" : String.join(", ", performers)).append(" |\n");
        b.append("| Report approved by | ").append(c.getReportApprovedAt() == null ? "Pending" : c.getReportApprovedBy() + ", " + c.getReportApprovedAt()).append(" |\n");
        b.append("| Closed | ").append(v(c.getClosedAt())).append(" |\n");
        b.append("\n---\n*Generated by CARE. Findings are investigative leads and must be validated against original evidence.*\n");
        return b.toString();
    }
}
