package com.care.repo;

import com.care.domain.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface AuditRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findTop200ByOrderByAtDesc();

    Page<AuditLog> findAll(Pageable pageable);

    Page<AuditLog> findByActorContainingIgnoreCaseOrderByAtDesc(String actor, Pageable pageable);

    Page<AuditLog> findByActionContainingIgnoreCaseOrderByAtDesc(String action, Pageable pageable);

    @Query("SELECT a FROM AuditLog a WHERE LOWER(a.actor) LIKE %:q% OR LOWER(a.action) LIKE %:q% OR LOWER(a.entityType) LIKE %:q% OR (a.detail IS NOT NULL AND LOWER(a.detail) LIKE %:q%)")
    Page<AuditLog> searchAll(@Param("q") String q, Pageable pageable);
}
