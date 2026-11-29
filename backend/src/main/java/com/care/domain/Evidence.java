package com.care.domain;

import com.care.domain.Enums.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.*;
import java.util.*;

@Entity @Getter @Setter
@Table(name = "evidence")
public class Evidence {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private Long caseId;
    @Column(nullable = false) private String originalName;
    @JsonIgnore @Column(nullable = false) private String storedName;   // internal file name, never exposed
    private String fileType;
    private long fileSize;
    @Column(nullable = false, length = 64) private String sha256;
    @Column(length = 1000) private String description;
    private String source;
    private String uploadedBy;
    private LocalDateTime uploadedAt = LocalDateTime.now();
    private LocalDate retentionUntil;
    private boolean legalHold;
    private boolean encrypted;   // AES-256-GCM at rest
    private LocalDateTime disposedAt;
}
