package com.care.domain;

import com.care.domain.Enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.*;
import java.util.*;

@Entity @Getter @Setter
@Table(name = "incident_communications")
public class IncidentCommunication {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private Long caseId;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Audience audience;
    @Column(nullable = false, length = 2000) private String message;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Approval approval = Approval.DRAFT;
    private String createdBy;
    private String approvedBy;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime approvedAt;
    @Column(length = 1000) private String rationale;          // why this audience needs this information
    private boolean needToKnowConfirmed;                       // author confirmed only need-to-know content
    @Column(length = 500) private String approvalRequirement;  // from the severity-based escalation matrix
    private Long evidenceId;                                   // optional link to supporting evidence
    private String channel;
    @Column(length = 500) private String recipients;
    private LocalDateTime sentAt;
    private String sentBy;
}
