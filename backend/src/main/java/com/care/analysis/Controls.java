package com.care.analysis;

import java.util.List;

/** How CARE features SUPPORT recognised frameworks. This is a mapping aid, not a compliance claim or certification. */
public final class Controls {
    private Controls() {}
    public record Control(String framework, String reference, String topic, String careFeature, String coverage) {}

    public static List<Control> all() {
        return List.of(
            new Control("NIST CSF 2.0", "GV.RR", "Roles, responsibilities and authorities", "Five application roles with endpoint-level permissions", "Supported (technical part)"),
            new Control("NIST CSF 2.0", "PR.AA", "Identity management, authentication and access control", "JWT, BCrypt, RBAC, login throttling, disabled-user lockout", "Supported"),
            new Control("NIST CSF 2.0", "PR.DS", "Data security", "SHA-256 integrity, AES-256-GCM encryption at rest, evidence stored outside web root, retention and holds (key custody is an operational duty)", "Supported"),
            new Control("NIST CSF 2.0", "DE.AE", "Adverse event analysis", "Log parsing, timeline, rule-based classification and risk score", "Partial"),
            new Control("NIST CSF 2.0", "RS.MA", "Incident management", "Scenario playbooks and 7-phase gated workflow", "Supported"),
            new Control("NIST CSF 2.0", "RS.AN", "Incident analysis", "Timeline reconstruction, ATT&CK mapping, evidence verification", "Supported"),
            new Control("NIST CSF 2.0", "RS.CO", "Incident response reporting and communication", "Escalation matrix, approved communication log, incident report", "Supported"),
            new Control("NIST CSF 2.0", "RC.RP", "Incident recovery plan execution", "Recovery phase actions with completion records", "Partial"),
            new Control("NIST SP 800-61 Rev. 3", "Incident response lifecycle", "Detection to recovery and lessons learned", "Same lifecycle as the phase workflow; follows the CSF functions above", "Partial"),
            new Control("ISO/IEC 27001:2022", "A.5.15", "Access control", "RBAC on every endpoint", "Supported"),
            new Control("ISO/IEC 27001:2022", "A.8.5", "Secure authentication", "Password policy, throttling, token expiry and refresh", "Partial"),
            new Control("ISO/IEC 27001:2022", "A.8.24", "Use of cryptography", "AES-256-GCM for evidence at rest; keys supplied by the operator, no rotation tooling yet", "Partial"),
            new Control("ISO/IEC 27001:2022", "A.8.15", "Logging", "Audit log of security-relevant actions", "Supported"),
            new Control("ISO/IEC 27001:2022", "A.5.24-A.5.27", "Incident management planning, assessment, response, learning", "Playbooks, triage and risk assessment, post-incident review phase", "Partial"),
            new Control("ISO/IEC 27001:2022", "A.5.28", "Collection of evidence", "Evidence records, hashing, chain of custody", "Supported"),
            new Control("ISO/IEC 27001:2022", "A.5.33", "Protection of records", "Retention dates, preservation holds, authorised disposal", "Partial"),
            new Control("ISO/IEC 27037:2012", "Identification, collection, acquisition, preservation", "Digital evidence handling", "Hash and custody for files submitted; forensic imaging of devices is out of scope", "Partial"),
            new Control("OWASP ASVS", "V2, V3, V4", "Authentication, session management, access control", "Implemented patterns; no independent verification performed", "Not assessed"));
    }
}
