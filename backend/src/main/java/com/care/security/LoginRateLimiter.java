package com.care.security;

import com.care.config.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory throttle: 5 failures per client+username within 15 minutes locks that pair.
 * Entries are created only by failed attempts and expired entries are purged, so random usernames cannot grow memory without bound.
 * Use a shared store (for example Redis) when running several instances.
 */
@Component
public class LoginRateLimiter {
    private static final int MAX = 5;
    private static final int PURGE_ABOVE = 10_000;
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private final Map<String, Deque<Instant>> failures = new ConcurrentHashMap<>();

    private static void prune(Deque<Instant> d) {
        Instant cut = Instant.now().minus(WINDOW);
        while (!d.isEmpty() && d.peekFirst().isBefore(cut)) d.pollFirst();
    }

    public void assertAllowed(String key) {
        Deque<Instant> d = failures.get(key);
        if (d == null) return;
        synchronized (d) {
            prune(d);
            if (d.size() >= MAX) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Too many failed sign-in attempts. Try again in 15 minutes.");
        }
    }

    public void failure(String key) {
        if (failures.size() > PURGE_ABOVE) failures.entrySet().removeIf(e -> { synchronized (e.getValue()) { prune(e.getValue()); return e.getValue().isEmpty(); } });
        Deque<Instant> d = failures.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (d) { prune(d); d.addLast(Instant.now()); }
    }

    public void success(String key) { failures.remove(key); }

    int trackedKeys() { return failures.size(); }   // for tests
}
