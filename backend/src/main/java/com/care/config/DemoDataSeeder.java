package com.care.config;

import com.care.domain.Enums.*;
import com.care.domain.InvestigationCase;
import com.care.repo.InvestigationRepository;
import com.care.service.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;

/** Optional demo investigation (SEED_DEMO=true): a ransomware scenario built from a sample log. Test data only, not a real incident. */
@Component
@ConditionalOnProperty(name = "care.seed-demo", havingValue = "true")
@RequiredArgsConstructor
public class DemoDataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);
    private static final String LOG = """
        2026-09-15 09:02:00 sshd[2211]: Failed password for svc-backup from 203.0.113.45 port 51122 ssh2
        2026-09-15 09:03:00 sshd[2214]: Failed password for svc-backup from 203.0.113.45 port 51130 ssh2
        2026-09-15 09:04:00 sshd[2219]: Failed password for svc-backup from 203.0.113.45 port 51141 ssh2
        2026-09-15 09:06:00 sshd[2230]: Accepted password for svc-backup from 203.0.113.45 port 51160 ssh2
        2026-09-15 09:15:00 AV: Malware alert - ransomware dropper detected in C:\\Shares\\Finance\\invoice.exe
        2026-09-15 09:21:00 fileserver: Unauthorised bulk download of /finance/donors by svc-backup from 203.0.113.45
        2026-09-15 09:42:00 AV: Malware alert - mass file encryption detected on FILESRV01
        """;

    private final InvestigationRepository cases;
    private final InvestigationService investigations;
    private final EvidenceService evidence;
    private final ResponseService response;
    private final ReconstructionService reconstruction;

    @Override
    public void run(String... args) {
        if (cases.count() > 0) return;
        try {
            var c = investigations.create(new InvestigationService.InvestigationRequest(
                "Ransomware Attack on Corporate Server (DEMO)", "Demonstration case built from a sample log. Not a real incident.",
                Severity.HIGH, Priority.CRITICAL, Scenario.RANSOMWARE, null, "Unassigned", "Security Monitoring Alert", "Corporate File Server",
                LocalDateTime.of(2026, 9, 15, 9, 15), LocalDateTime.of(2026, 9, 15, 9, 42)), "demo-seed");
            evidence.upload(c.getId(), "fileserver-auth.log", "text/plain", LOG.getBytes(StandardCharsets.UTF_8), "Demo authentication and AV log", "Sample data", false, "demo-seed");
            response.applyPlaybook(c.getId(), "demo-seed");
            reconstruction.generateMappings(c.getId(), "demo-seed");
            log.info("Demo investigation {} created", c.getCaseNumber());
        } catch (RuntimeException e) { log.warn("Demo seeding skipped: {}", e.getMessage()); }
    }
}
