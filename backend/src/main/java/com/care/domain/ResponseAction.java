package com.care.domain;

import com.care.domain.Enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.*;
import java.util.*;

@Entity @Getter @Setter
@Table(name = "response_actions")
public class ResponseAction {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private Long caseId;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Phase phase;
    @Column(nullable = false, length = 1000) private String description;
    @Column(nullable = false) private String responsibleRole;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private ActionStatus status = ActionStatus.PLANNED;
    private Long evidenceId;
    @Column(length = 1000) private String completionNotes;
    private String performedBy;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
}
