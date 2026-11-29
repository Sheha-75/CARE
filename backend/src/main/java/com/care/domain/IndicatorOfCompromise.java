package com.care.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity @Getter @Setter
@Table(name = "indicators_of_compromise")
public class IndicatorOfCompromise {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private Long caseId;
    @Column(nullable = false) private String type;       // IPV4
    @Column(nullable = false, name = "ioc_value") private String value;
    private Long evidenceId;
    private LocalDateTime firstSeen;
    private String context;
}
