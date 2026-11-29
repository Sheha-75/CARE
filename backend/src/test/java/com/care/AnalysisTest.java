package com.care;

import com.care.analysis.*;
import com.care.domain.Enums.EventType;
import com.care.domain.TimelineEvent;
import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class AnalysisTest {
    private static TimelineEvent ev(int minute, EventType t) {
        TimelineEvent e = new TimelineEvent();
        e.setCaseId(1L); e.setEventTime(LocalDateTime.of(2026, 9, 15, 9, minute)); e.setType(t); e.setEvidenceId(7L);
        return e;
    }

    @Test void sha256KnownVector() {
        assertEquals("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", Hashing.sha256("abc".getBytes()));
    }

    @Test void changedContentChangesHash() {
        assertNotEquals(Hashing.sha256("evidence".getBytes()), Hashing.sha256("evidencf".getBytes()));
    }

    @Test void parserExtractsAndNormalisesToUtc() {
        String log = """
            2026-09-15 09:10:00 sshd Failed password for admin from 10.0.0.5
            2026-09-15T09:14:00+05:30 sshd Accepted password for admin from 10.0.0.5
            2026-09-15 09:16:00 AV alert: Trojan detected in C:\\temp\\x.exe
            2026-09-15 09:17:00 housekeeping job finished
            not a log line
            """;
        var p = LogParser.parse(log);
        assertEquals(3, p.size());
        assertEquals(EventType.FAILED_LOGIN, p.get(0).type());
        assertEquals(EventType.SUCCESSFUL_LOGIN, p.get(1).type());
        assertEquals(LocalDateTime.of(2026, 9, 15, 3, 44), p.get(1).time());   // +05:30 -> UTC
        assertEquals(EventType.MALWARE_ALERT, p.get(2).type());
    }

    @Test void accountCompromiseWithMalwareScores85() {
        var a = AttackAnalyzer.analyze(List.of(ev(10, EventType.FAILED_LOGIN), ev(12, EventType.FAILED_LOGIN), ev(14, EventType.SUCCESSFUL_LOGIN), ev(16, EventType.MALWARE_ALERT)));
        assertEquals("ACCOUNT_COMPROMISE", a.attackType());
        assertEquals(85, a.riskScore());
        assertEquals("High", a.confidence());
    }

    @Test void bruteForceNeedsThreeFailures() {
        var a = AttackAnalyzer.analyze(List.of(ev(1, EventType.FAILED_LOGIN), ev(2, EventType.FAILED_LOGIN), ev(3, EventType.FAILED_LOGIN)));
        assertEquals("BRUTE_FORCE", a.attackType());
        assertEquals(75, a.riskScore());
    }

    @Test void failedThenSuccessIsMediumConfidence() {
        var a = AttackAnalyzer.analyze(List.of(ev(1, EventType.FAILED_LOGIN), ev(2, EventType.SUCCESSFUL_LOGIN)));
        assertEquals("ACCOUNT_COMPROMISE", a.attackType());
        assertEquals(65, a.riskScore());
        assertEquals("Medium", a.confidence());
    }

    @Test void noEventsIsNone() { assertEquals("NONE", AttackAnalyzer.analyze(List.of()).attackType()); }

    @Test void everyScenarioHasSevenPhases() {
        Playbooks.all().values().forEach(p -> {
            assertEquals(7, p.steps().size());
            assertFalse(p.detectionIndicators().isEmpty());
            assertFalse(p.triageConsiderations().isEmpty());
            assertFalse(p.containmentObjectives().isEmpty());
            assertFalse(p.evidenceToPreserve().isEmpty());
            assertFalse(p.recoveryChecks().isEmpty());
            assertTrue(p.status().contains("validation"));
        });
        assertEquals(com.care.domain.Enums.Scenario.values().length, Playbooks.all().size());
    }
}
