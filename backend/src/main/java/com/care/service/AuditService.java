package com.care.service;

import com.care.domain.AuditLog;
import com.care.repo.AuditRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {
    private final AuditRepository repo;

    public void log(String actor, String action, String entityType, Long entityId, String detail) {
        AuditLog a = new AuditLog();
        a.setActor(actor); a.setAction(action); a.setEntityType(entityType); a.setEntityId(entityId);
        a.setDetail(detail != null && detail.length() > 990 ? detail.substring(0, 990) : detail);
        repo.save(a);
    }
}
