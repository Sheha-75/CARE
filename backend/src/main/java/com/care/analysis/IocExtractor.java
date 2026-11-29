package com.care.analysis;

import java.util.*;
import java.util.regex.*;

public final class IocExtractor {
    private IocExtractor() {}
    private static final Pattern IPV4 = Pattern.compile("\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b");

    /** IPv4 addresses found in a log line, excluding loopback and 0.0.0.0. */
    public static Set<String> ipv4(String text) {
        Set<String> out = new LinkedHashSet<>();
        Matcher m = IPV4.matcher(text);
        while (m.find()) {
            String ip = m.group();
            if (!ip.startsWith("127.") && !ip.equals("0.0.0.0")) out.add(ip);
        }
        return out;
    }
}
