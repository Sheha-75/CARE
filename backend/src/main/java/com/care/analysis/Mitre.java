package com.care.analysis;

import java.util.*;

/** Candidate MITRE ATT&CK mappings. These are investigative leads, not proof that a technique occurred. */
public final class Mitre {
    private Mitre() {}
    public record Technique(String id, String name, String tactic, String detection, String response) {}

    private static final Map<String, Technique> M = new LinkedHashMap<>();
    static {
        M.put("BRUTE_FORCE", new Technique("T1110", "Brute Force", "Credential Access",
            "Alert on bursts of failed logins per account/source IP; correlate with later successful logins.",
            "Lock or throttle the account, force password reset, enable MFA, block offending source."));
        M.put("ACCOUNT_COMPROMISE", new Technique("T1078", "Valid Accounts", "Initial Access / Persistence",
            "Review successful logins that follow failures, unusual source/time, and new session activity.",
            "Revoke sessions and tokens, reset credentials, review account activity and mailbox rules."));
        M.put("MALWARE_ATTACK", new Technique("T1204", "User Execution", "Execution",
            "Review endpoint/AV alerts, process creation and file origin around the alert time.",
            "Isolate the host, preserve volatile and disk evidence, scan and remediate, restore from clean backup."));
        M.put("PHISHING", new Technique("T1566", "Phishing", "Initial Access",
            "Inspect reported messages and headers; look for link clicks, attachment opens and credential entry.",
            "Block sender/URLs, purge message from mailboxes, reset credentials of users who interacted."));
        M.put("SOCIAL_ENGINEERING", new Technique("T1656", "Impersonation", "Defense Evasion",
            "Record the contact channel, claimed identity and what was requested; compare with approvals.",
            "Verify via a trusted channel, reverse any actions taken, brief affected staff."));
        M.put("UNAUTHORISED_DATA_ACCESS", new Technique("T1005", "Data from Local System", "Collection",
            "Review file/database access logs, volumes and accounts; compare with normal access baselines.",
            "Restrict the account/system, preserve access logs, scope affected information, assess notification duties."));
        M.put("PHISHING_ATTACHMENT", new Technique("T1566.001", "Phishing: Spearphishing Attachment", "Initial Access",
            "Inspect attachments and mail gateway verdicts; correlate attachment opens with process creation.",
            "Quarantine the message and attachment, isolate hosts that opened it, reset exposed credentials. (Reference entry; not auto-generated.)"));
        M.put("RANSOMWARE_IMPACT", new Technique("T1486", "Data Encrypted for Impact", "Impact",
            "Watch for mass file renames/encryption, shadow-copy deletion and ransom notes.",
            "Isolate affected hosts, preserve evidence, restore from clean offline backups. (Reference entry; not auto-generated.)"));
        M.put("SUSPICIOUS_ACTIVITY", new Technique("N/A", "Unclassified suspicious activity", "N/A",
            "Collect more evidence before classifying.", "Continue monitoring and gather additional logs."));
    }
    public static Technique get(String pattern) { return M.getOrDefault(pattern, M.get("SUSPICIOUS_ACTIVITY")); }
    public static Map<String, Technique> all() { return Collections.unmodifiableMap(M); }
}
