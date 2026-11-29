package com.care.repo;

import com.care.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface MappingRepository extends JpaRepository<AttackMapping, Long> {
    List<AttackMapping> findByCaseId(Long caseId);
    void deleteByCaseIdAndValidatedFalse(Long caseId);
}
