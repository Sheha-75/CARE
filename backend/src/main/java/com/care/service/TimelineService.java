package com.care.service;

import com.care.domain.Enums.EventType;
import com.care.domain.TimelineEvent;
import com.care.repo.TimelineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class TimelineService {
    private final TimelineRepository repo;

    public TimelineEvent add(Long caseId, LocalDateTime time, EventType type, String description, Long evidenceId) {
        TimelineEvent e = new TimelineEvent();
        e.setCaseId(caseId); e.setEventTime(time); e.setType(type); e.setEvidenceId(evidenceId);
        e.setDescription(description != null && description.length() > 990 ? description.substring(0, 990) : description);
        return repo.save(e);
    }
}
