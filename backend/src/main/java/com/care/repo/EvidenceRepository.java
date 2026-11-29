package com.care.repo;

import com.care.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface EvidenceRepository extends JpaRepository<Evidence, Long> {
    List<Evidence> findByCaseIdOrderByUploadedAtAsc(Long caseId);
    boolean existsByCaseIdAndSha256(Long caseId, String sha256);
    long countByCaseId(Long caseId);
}
