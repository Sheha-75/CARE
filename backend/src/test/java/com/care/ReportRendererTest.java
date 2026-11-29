package com.care;

import com.care.analysis.AttackAnalyzer;
import com.care.analysis.ReportRenderer;
import com.care.domain.*;
import com.care.domain.Enums.*;
import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class ReportRendererTest {
    private static InvestigationCase sample() {
        InvestigationCase c = new InvestigationCase();
        c.setCaseNumber("CARE-2026-000001"); c.setTitle("Ransomware | test"); c.setSeverity(Severity.HIGH); c.setPriority(Priority.CRITICAL);
        c.setStatus(CaseStatus.IN_PROGRESS); c.setScenario(Scenario.RANSOMWARE); c.setPhase(Phase.RECOVERY);
        c.setAffectedSystem("Corporate File Server"); c.setIncidentSource("Security Monitoring Alert"); c.setCreatedBy("inv1");
        return c;
    }
    private static String render(InvestigationCase c, List<IncidentCommunication> comms) {
        return ReportRenderer.render(new ReportRenderer.Input(c, List.of(), AttackAnalyzer.analyze(List.of()), "Summary text.", List.of("Validate findings."),
            List.of(), List.of(), List.of(), List.of(), comms));
    }

    @Test void containsEverySectionTheRequirementsListAndMarksDraft() {
        String md = render(sample(), List.of());
        for (String h : new String[]{"## 1. Executive summary", "## 2. Incident classification", "## 3. Affected systems and scope", "## 4. Event timeline",
                "## 5. Evidence references and forensic integrity", "### Chain of custody", "## 6. Findings", "MITRE ATT&CK mapping", "## 7. Response actions",
                "## 8. Recovery status", "## 9. Stakeholder communications", "## 10. Post-incident review", "## 11. Recommendations", "## 12. Accountability and approval"})
            assertTrue(md.contains(h), "missing section: " + h);
        assertTrue(md.contains("DRAFT, not yet approved"));
        assertTrue(md.contains("Corporate File Server"));
        assertFalse(md.contains("Ransomware | test"), "pipe characters must be escaped inside Markdown tables");
    }

    @Test void showsReviewRecoveryAndApprovalWhenRecorded() {
        InvestigationCase c = sample();
        c.setRootCause("Weak service-account password"); c.setConclusion("Credential compromise led to ransomware"); c.setLessonsLearned("Enforce MFA");
        c.setRecoveryStatus(RecoveryStatus.COMPLETED); c.setReportApprovedBy("grc1"); c.setReportApprovedAt(LocalDateTime.of(2026, 10, 30, 12, 0));
        String md = render(c, List.of());
        assertTrue(md.contains("Weak service-account password"));
        assertTrue(md.contains("Credential compromise led to ransomware"));
        assertTrue(md.contains("**COMPLETED**"));
        assertTrue(md.contains("APPROVED by grc1"));
        assertFalse(md.contains("DRAFT, not yet approved"));
    }

    @Test void communicationRecordShowsRationaleApprovalAndDelivery() {
        IncidentCommunication m = new IncidentCommunication();
        m.setAudience(Audience.DONOR); m.setMessage("Update"); m.setApproval(Approval.APPROVED); m.setApprovedBy("grc1");
        m.setRationale("Donor funds the affected programme"); m.setApprovalRequirement("Director approves any external communication");
        m.setChannel("Email"); m.setRecipients("donor@example.org"); m.setSentAt(LocalDateTime.of(2026, 10, 30, 13, 0));
        String md = render(sample(), List.of(m));
        assertTrue(md.contains("Donor funds the affected programme"));
        assertTrue(md.contains("Director approves any external communication"));
        assertTrue(md.contains("via Email to donor@example.org"));
    }
}
