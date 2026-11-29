package com.care.domain;

import com.care.domain.Enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.*;
import java.util.*;

@Entity @Getter @Setter
@Table(name = "investigation_cases")
public class InvestigationCase {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true) private String caseNumber;
    @Column(nullable = false, length = 200) private String title;
    @Column(length = 2000) private String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Severity severity;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Priority priority = Priority.MEDIUM;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private CaseStatus status = CaseStatus.OPEN;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Scenario scenario = Scenario.OTHER;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Phase phase = Phase.DETECTION;
    private String assignedInvestigator;
    private String incidentSource;
    private String affectedSystem;
    private LocalDateTime occurredAt;
    private LocalDateTime detectedAt;
    private String createdBy;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
    private LocalDateTime closedAt;
    // post-incident review and report approval (closure prerequisites)
    @Column(length = 2000) private String rootCause;
    @Column(length = 2000) private String conclusion;
    @Column(length = 2000) private String lessonsLearned;
    @Enumerated(EnumType.STRING) private RecoveryStatus recoveryStatus = RecoveryStatus.NOT_STARTED;
    private String reportApprovedBy;
    private LocalDateTime reportApprovedAt;
}
