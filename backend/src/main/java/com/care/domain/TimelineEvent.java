package com.care.domain;

import com.care.domain.Enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.*;
import java.util.*;

@Entity @Getter @Setter
@Table(name = "timeline_events")
public class TimelineEvent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private Long caseId;
    @Column(nullable = false) private LocalDateTime eventTime;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private EventType type;
    @Column(length = 1000) private String description;
    private Long evidenceId;
    private LocalDateTime recordedAt = LocalDateTime.now();
}
