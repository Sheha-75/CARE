package com.care.domain;

import com.care.domain.Enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.*;
import java.util.*;

@Entity @Getter @Setter
@Table(name = "chain_of_custody")
public class ChainOfCustody {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private Long evidenceId;
    @Column(nullable = false) private Long caseId;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private CustodyAction action;
    private String performedBy;
    private LocalDateTime performedAt = LocalDateTime.now();
    @Column(length = 1000) private String details;
}
