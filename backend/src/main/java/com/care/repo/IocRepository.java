package com.care.repo;

import com.care.domain.IndicatorOfCompromise;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IocRepository extends JpaRepository<IndicatorOfCompromise, Long> {
    List<IndicatorOfCompromise> findByCaseIdOrderByFirstSeenAsc(Long caseId);
    boolean existsByCaseIdAndTypeAndValue(Long caseId, String type, String value);
}
