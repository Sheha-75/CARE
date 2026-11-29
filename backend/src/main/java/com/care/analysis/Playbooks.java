package com.care.analysis;

import com.care.domain.Enums.*;
import java.util.*;

/**
 * Scenario playbooks and the severity-based escalation matrix. Each playbook has the structured guidance the project's requirements call for
 * (detection indicators, triage considerations, containment objectives, evidence to preserve, recovery checks) plus one step per lifecycle phase.
 * Content is DRAFT guidance: it must be validated against organisational policy and approved before it is treated as an approved procedure.
 */
public final class Playbooks {
    private Playbooks() {}
    public record Step(Phase phase, String action, String role) {}
    public record Playbook(Scenario scenario, String title, String status, List<String> detectionIndicators, List<String> triageConsiderations,
                           List<String> containmentObjectives, List<String> evidenceToPreserve, List<String> recoveryChecks, List<Step> steps) {}
    public record Escalation(String severity, String notifyParties, String approval, String target) {}

    public static final String STATUS = "DRAFT: requires validation against organisational policy and supervisor approval before use as an approved procedure";
    private static final String[] ROLES = {"INVESTIGATOR", "ANALYST", "ADMIN", "ADMIN", "ADMIN", "GRC_MANAGER", "GRC_MANAGER"};
    private static final Map<Scenario, Playbook> BOOK = new EnumMap<>(Scenario.class);

    private static void pb(Scenario s, String title, List<String> indicators, List<String> triage, List<String> containment,
                           List<String> evidence, List<String> recovery, String... actions) {
        List<Step> steps = new ArrayList<>();
        Phase[] phases = Phase.values();
        for (int i = 0; i < phases.length; i++) steps.add(new Step(phases[i], actions[i], ROLES[i]));
        BOOK.put(s, new Playbook(s, title, STATUS, indicators, triage, containment, evidence, recovery, List.copyOf(steps)));
    }

    static {
        pb(Scenario.PHISHING, "Phishing",
            List.of("Reported suspicious email, link or attachment", "Sender address that imitates a known person or organisation", "Link text that differs from the real destination", "Credential entry on an unfamiliar page", "Unexpected sign-ins after a message was opened"),
            List.of("How many recipients, and who clicked or opened", "Was a password or MFA code entered", "Did the user hold Confidential or Restricted data access"),
            List.of("Stop further delivery and clicks (block sender, domain, URLs)", "Prevent use of any exposed credentials (reset, revoke sessions)", "Remove the message from all mailboxes"),
            List.of("Original email with full headers", "Mail gateway and delivery logs", "Authentication logs for affected users", "Browser or proxy logs for the link"),
            List.of("Affected accounts reset with MFA enabled", "No further anomalous sign-ins for the agreed monitoring period", "Malicious rules and app grants removed"),
            "Register the reported message and reporter; preserve the original email with full headers as evidence.",
            "Identify all recipients and who clicked links or opened attachments; set severity.",
            "Block sender, domain and URLs; purge the message from mailboxes; reset passwords of users who interacted.",
            "Scan affected endpoints; revoke sessions/tokens; remove malicious mailbox rules and OAuth grants.",
            "Restore access with MFA enabled; monitor affected accounts for suspicious sign-ins.",
            "Document root cause and detection gaps; run a targeted staff awareness refresher.",
            "Approve closure; confirm evidence retention period and archive records.");
        pb(Scenario.CREDENTIAL_THEFT, "Suspected credential compromise",
            List.of("Bursts of failed logins against one account", "Successful login after repeated failures", "Sign-in from an unusual place, device or time", "MFA prompts the user did not start", "New mailbox rules, devices or API keys"),
            List.of("Which accounts and privileges are affected", "Time window between first failure and last activity", "What the account accessed after the suspicious sign-in"),
            List.of("Stop the attacker's access (disable account, revoke sessions and tokens)", "Block the offending source where appropriate", "Prevent lateral use of the same credentials elsewhere"),
            List.of("Authentication logs for the account and period", "Source IP addresses and device details", "Access logs for files and systems the account touched", "Account change history (MFA, forwarding, keys)"),
            List.of("Credentials reset and MFA re-enrolled by the owner", "Persistence mechanisms removed", "No anomalous sign-ins for the agreed monitoring period"),
            "Register the alert; preserve authentication logs for the affected accounts and period.",
            "Identify affected accounts, source IPs, time window and any successful logins after failures.",
            "Disable or lock affected accounts; revoke active sessions and API tokens.",
            "Reset credentials; check for persistence (new MFA devices, forwarding rules, new keys).",
            "Re-enable accounts with MFA; verify no further anomalous sign-ins for an agreed period.",
            "Review password and MFA policy; record lessons and corrective actions.",
            "Approve closure with accountable owner sign-off; archive evidence.");
        pb(Scenario.SOCIAL_ENGINEERING, "Social engineering",
            List.of("Request for money, access or data from an unverified contact", "Caller or sender claiming authority and urging secrecy or speed", "Pressure to bypass the normal approval process", "Reports from colleagues of the same pretext"),
            List.of("Who was contacted and what they disclosed or did", "Whether money, access or data left the organisation", "Whether the same approach targeted others"),
            List.of("Reverse or block any action taken (payment, access grant)", "Warn staff targeted by the same pretext", "Verify the real identity through a trusted channel"),
            List.of("Messages, call notes and numbers or addresses used", "Records of any action taken as a result", "Approval records that were bypassed or followed"),
            List.of("Any access or change made as a result has been reversed", "Affected processes are back to verified normal operation", "Staff briefed on the pretext"),
            "Document the reported interaction (channel, claimed identity, request); preserve messages or call notes.",
            "Identify affected staff and any information disclosed or actions taken; set severity.",
            "Reverse or block any actions taken (payments, access grants); warn staff targeted by the same pretext.",
            "Remove any access or changes made as a result of the interaction.",
            "Confirm affected processes are back to verified normal operation.",
            "Record how verification failed; update verification procedures and staff guidance.",
            "Approve closure; confirm communications were approved and recorded.");
        pb(Scenario.UNAUTHORISED_DATA_ACCESS, "Unauthorised data access",
            List.of("Access to sensitive data outside normal role or hours", "Unusually large downloads or exports", "Access by a disabled or dormant account", "Alerts from data-loss or access monitoring"),
            List.of("Which systems, data classes and people are affected", "The time period of the access", "Whether data left the organisation and what duties to notify apply"),
            List.of("Stop the access (suspend account or path)", "Prevent further copying or export", "Preserve the state of the affected systems"),
            List.of("Application, database and file access logs", "Account activity and permission history", "Records of what information was in scope", "Network or export logs showing transfers"),
            List.of("Access path removed and permissions reviewed (least privilege)", "Integrity of affected data validated", "Affected people and partners informed where required and approved"),
            "Register the incident; preserve access, application and database logs for the affected systems.",
            "Establish affected systems, information classes, accounts and the access time window.",
            "Restrict or suspend the accessing account/system; stop ongoing exfiltration paths.",
            "Remove the access path (vulnerable permission, leaked credential, exposed service).",
            "Restore normal access with least-privilege roles; validate integrity of affected data.",
            "Assess notification duties to donors, partners and regulators; record decisions and approvals.",
            "Approve closure; set evidence retention or legal hold as required.");
        pb(Scenario.RANSOMWARE, "Ransomware",
            List.of("Malware or ransomware alert on a host", "Mass file renames or encryption, ransom note", "Shadow copies or backups deleted", "Unusual remote access shortly before the alert"),
            List.of("Which hosts and shares are encrypted or at risk", "Whether data was also copied out before encryption", "Earliest sign of compromise and the entry point"),
            List.of("Isolate affected hosts from the network", "Disable compromised accounts and block malicious sources", "Protect backups from the attack"),
            List.of("AV or EDR alerts and ransom note", "Authentication and remote access logs before the alert", "Host and file server logs", "Samples or hashes of malicious files (handled safely)"),
            List.of("Systems rebuilt or restored from clean backups and verified", "Entry point closed and credentials reset", "Monitoring for re-infection for the agreed period"),
            "Register the alert (AV or EDR, ransom note, mass file renames); preserve alert data and any ransom note.",
            "Identify affected hosts and shares, whether data was also copied, and the earliest compromise time; set severity.",
            "Isolate affected hosts; disable compromised accounts; block malicious sources; keep volatile evidence where possible.",
            "Remove malware and persistence; close the entry point (credential, vulnerability or remote access).",
            "Restore from clean offline backups; verify integrity; monitor for re-infection.",
            "Document root cause, time to detect and backup effectiveness; assess data-exposure and notification duties.",
            "Approve closure; archive evidence under the retention policy.");
        pb(Scenario.OTHER, "General incident",
            List.of("Alert or report of unusual activity", "Unexpected system behaviour or access"),
            List.of("Scope: affected systems, users and data", "Severity and urgency"),
            List.of("Limit further impact without destroying evidence"),
            List.of("Relevant logs and artefacts", "Records of actions taken"),
            List.of("Services restored and verified", "Monitoring for recurrence"),
            "Register the incident and preserve relevant logs and artefacts.",
            "Assess scope and severity; identify affected systems and users.",
            "Limit further impact (isolate, disable, block) and record each action.",
            "Remove the root cause and any persistence.",
            "Restore affected services and verify normal operation.",
            "Document root cause, timeline and recommendations.",
            "Approve closure and archive records.");
    }

    public static Playbook playbook(Scenario s) { return BOOK.getOrDefault(s, BOOK.get(Scenario.OTHER)); }
    public static List<Step> forScenario(Scenario s) { return playbook(s).steps(); }
    public static Map<Scenario, Playbook> all() { return Collections.unmodifiableMap(BOOK); }

    public static List<Escalation> escalation() {
        return List.of(
            new Escalation("CRITICAL", "Supervisor, security lead and executive director immediately", "Director approves any external or donor communication", "Respond within 1 hour"),
            new Escalation("HIGH", "Supervisor and security lead", "Security lead approves external communication", "Respond within 4 hours"),
            new Escalation("MEDIUM", "Assigned investigator and supervisor", "Supervisor approves communications", "Respond within 1 business day"),
            new Escalation("LOW", "Assigned investigator", "Not required for internal notes", "Respond within 3 business days"));
    }
}
