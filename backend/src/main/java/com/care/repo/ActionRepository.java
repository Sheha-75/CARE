package com.care.repo;

import com.care.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface ActionRepository extends JpaRepository<ResponseAction, Long> {
    List<ResponseAction> findByCaseIdOrderByIdAsc(Long caseId);
}
