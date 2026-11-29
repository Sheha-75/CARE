package com.care.repo;

import com.care.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface CustodyRepository extends JpaRepository<ChainOfCustody, Long> {
    List<ChainOfCustody> findByEvidenceIdOrderByPerformedAtAsc(Long evidenceId);
    List<ChainOfCustody> findByCaseIdOrderByPerformedAtAsc(Long caseId);
}
