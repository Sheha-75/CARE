package com.care.repo;

import com.care.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface CommunicationRepository extends JpaRepository<IncidentCommunication, Long> {
    List<IncidentCommunication> findByCaseIdOrderByCreatedAtAsc(Long caseId);
}
