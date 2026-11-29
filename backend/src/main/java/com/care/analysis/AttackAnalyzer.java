package com.care.analysis;

import com.care.domain.Enums.EventType;
import com.care.domain.TimelineEvent;
import java.util.*;
import java.util.stream.Collectors;

/** Rule-based, explainable attack classification. Output is an investigative lead that needs validation against source evidence. */
public final class AttackAnalyzer {
    private AttackAnalyzer() {}

    public record Finding(String pattern, int score, String confidence, long supportingEvents, List<Long> evidenceIds, Mitre.Technique technique, String rationale) {}
    public record Analysis(String attackType, int riskScore, String riskLevel, String confidence, Map<String, Long> eventCounts, List<Finding> findings, String explanation) {}

    public static String level(int score) { return score >= 90 ? "CRITICAL" : score >= 50 ? "HIGH" : score >= 30 ? "MEDIUM" : "LOW"; }

    public static Analysis analyze(List<TimelineEvent> events) {
        List<TimelineEvent> sorted = events.stream().sorted(Comparator.comparing(TimelineEvent::getEventTime)).toList();
        Map<String, Long> counts = new LinkedHashMap<>();
        for (EventType t : EventType.values()) {
            long n = sorted.stream().filter(e -> e.getType() == t).count();
            if (n > 0) counts.put(t.name(), n);
        }
        long failed = c(sorted, EventType.FAILED_LOGIN), success = c(sorted, EventType.SUCCESSFUL_LOGIN), malware = c(sorted, EventType.MALWARE_ALERT);
        long phishing = c(sorted, EventType.PHISHING_REPORTED), social = c(sorted, EventType.SOCIAL_ENGINEERING), data = c(sorted, EventType.UNAUTHORISED_DATA_ACCESS);

        int streak = 0, failuresBeforeSuccess = 0;
        for (TimelineEvent e : sorted) {
            if (e.getType() == EventType.FAILED_LOGIN) streak++;
            else if (e.getType() == EventType.SUCCESSFUL_LOGIN) { failuresBeforeSuccess = Math.max(failuresBeforeSuccess, streak); streak = 0; }
        }

        List<Finding> f = new ArrayList<>();
        if (failed >= 3) f.add(finding("BRUTE_FORCE", 75, "High", failed, sorted, EventType.FAILED_LOGIN,
                failed + " failed logins recorded (rule: 3 or more)."));
        if (failuresBeforeSuccess >= 1) {
            int score = malware > 0 ? 85 : failuresBeforeSuccess >= 3 ? 80 : 65;
            String conf = score >= 80 ? "High" : "Medium";
            f.add(finding("ACCOUNT_COMPROMISE", score, conf, failuresBeforeSuccess + success, sorted, EventType.SUCCESSFUL_LOGIN,
                    "Successful login preceded by " + failuresBeforeSuccess + " failed attempt(s)" + (malware > 0 ? " and followed by/with a malware alert." : ".")));
        }
        if (malware > 0) f.add(finding("MALWARE_ATTACK", 70, "High", malware, sorted, EventType.MALWARE_ALERT, malware + " malware-related alert(s)."));
        if (phishing > 0) f.add(finding("PHISHING", 60, "Medium", phishing, sorted, EventType.PHISHING_REPORTED, phishing + " phishing report(s)."));
        if (social > 0) f.add(finding("SOCIAL_ENGINEERING", 55, "Medium", social, sorted, EventType.SOCIAL_ENGINEERING, social + " social-engineering indicator(s)."));
        if (data > 0) f.add(finding("UNAUTHORISED_DATA_ACCESS", 80, "High", data, sorted, EventType.UNAUTHORISED_DATA_ACCESS, data + " unauthorised data-access indicator(s)."));
        boolean hasSecurityEvents = failed + success + malware + phishing + social + data > 0;
        if (hasSecurityEvents && f.isEmpty())
            f.add(new Finding("SUSPICIOUS_ACTIVITY", 10, "Low", sorted.size(), List.of(), Mitre.get("SUSPICIOUS_ACTIVITY"), "Security events present but no rule matched."));

        if (f.isEmpty()) return new Analysis("NONE", 0, "LOW", "Low", counts, List.of(), "No security events available for this investigation.");
        Finding primary = f.stream().max(Comparator.comparingInt(Finding::score)).get();
        String explanation = f.stream().map(x -> x.pattern() + " (" + x.score() + "): " + x.rationale()).collect(Collectors.joining(" | "))
                + " | Rule-derived indicator, not a calibrated probability; validate against original evidence.";
        return new Analysis(primary.pattern(), primary.score(), level(primary.score()), primary.confidence(), counts, f, explanation);
    }

    private static long c(List<TimelineEvent> l, EventType t) { return l.stream().filter(e -> e.getType() == t).count(); }

    private static Finding finding(String p, int score, String conf, long n, List<TimelineEvent> ev, EventType t, String why) {
        List<Long> ids = ev.stream().filter(e -> e.getType() == t && e.getEvidenceId() != null).map(TimelineEvent::getEvidenceId).distinct().toList();
        return new Finding(p, score, conf, n, ids, Mitre.get(p), why);
    }
}
