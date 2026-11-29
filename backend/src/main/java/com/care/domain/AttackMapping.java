package com.care.domain;

import com.care.domain.Enums.*;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.*;
import java.util.*;

@Entity @Getter @Setter
@Table(name = "attack_mappings")
public class AttackMapping {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private Long caseId;
    private String pattern;
    private String tactic;
    private String techniqueId;
    private String techniqueName;
    @Column(length = 1000) private String observedBehaviour;
    private String supportingEvidenceIds;
    @Column(length = 1000) private String detectionGuidance;
    @Column(length = 1000) private String responseRecommendation;
    private boolean validated;
    private String validatedBy;
}
