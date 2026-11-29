package com.care.analysis;

import com.care.domain.Enums.EventType;
import java.time.*;
import java.util.*;
import java.util.regex.*;

/** Extracts security-relevant events from log text. Event time comes from the log line (never processing time). Offsets are converted to UTC; naive timestamps are assumed UTC. */
public final class LogParser {
    private LogParser() {}
    public record Parsed(LocalDateTime time, EventType type, String text) {}
    private static final Pattern LINE = Pattern.compile("^\\s*(\\d{4}-\\d{2}-\\d{2})[T ](\\d{2}:\\d{2}:\\d{2})(?:[.,]\\d+)?\\s*(Z|[+-]\\d{2}:?\\d{2})?\\s+(.+)$");

    public static List<Parsed> parse(String content) {
        List<Parsed> out = new ArrayList<>();
        for (String line : content.split("\\R")) {
            Matcher m = LINE.matcher(line);
            if (!m.matches()) continue;
            EventType type = classify(m.group(4).toLowerCase(Locale.ROOT));
            if (type == null) continue;
            try {
                out.add(new Parsed(toUtc(m.group(1), m.group(2), m.group(3)), type, trim(m.group(4).trim())));
            } catch (RuntimeException ignored) { /* skip unparseable timestamp */ }
        }
        return out;
    }

    static LocalDateTime toUtc(String date, String time, String offset) {
        LocalDateTime ldt = LocalDateTime.parse(date + "T" + time);
        if (offset == null) return ldt;
        String o = offset.equals("Z") ? "Z" : (offset.contains(":") ? offset : offset.substring(0, 3) + ":" + offset.substring(3));
        return ldt.atOffset(ZoneOffset.of(o)).withOffsetSameInstant(ZoneOffset.UTC).toLocalDateTime();
    }

    static EventType classify(String t) {
        boolean login = t.contains("login") || t.contains("logon") || t.contains("auth") || t.contains("ssh") || t.contains("password");
        if (t.contains("malware") || t.contains("virus") || t.contains("trojan") || t.contains("ransomware") || t.contains("backdoor")) return EventType.MALWARE_ALERT;
        if (t.contains("phish")) return EventType.PHISHING_REPORTED;
        if (t.contains("impersonat") || t.contains("pretext") || t.contains("vishing")) return EventType.SOCIAL_ENGINEERING;
        if (t.contains("unauthori") || t.contains("exfil") || t.contains("bulk download") || t.contains("data export")) return EventType.UNAUTHORISED_DATA_ACCESS;
        if (login && (t.contains("fail") || t.contains("invalid") || t.contains("denied"))) return EventType.FAILED_LOGIN;
        if (login && (t.contains("success") || t.contains("accepted"))) return EventType.SUCCESSFUL_LOGIN;
        return null;
    }

    private static String trim(String s) { return s.length() > 900 ? s.substring(0, 900) + "..." : s; }
}
