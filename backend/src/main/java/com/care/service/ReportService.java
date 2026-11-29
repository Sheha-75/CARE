package com.care.service;

import com.care.analysis.ReportRenderer;
import com.care.repo.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReportService {
    private final InvestigationService investigations;
    private final ReconstructionService reconstruction;
    private final EvidenceRepository evidence;
    private final CustodyRepository custody;
    private final ActionRepository actions;
    private final MappingRepository mappings;
    private final CommunicationRepository comms;

    public String build(Long id) {
        var c = investigations.get(id);
        var s = reconstruction.summary(id);
        var r = reconstruction.reconstruct(id);
        return ReportRenderer.render(new ReportRenderer.Input(c, r.timeline(), r.analysis(), s.summary(), s.recommendations(),
            evidence.findByCaseIdOrderByUploadedAtAsc(id), custody.findByCaseIdOrderByPerformedAtAsc(id), mappings.findByCaseId(id),
            actions.findByCaseIdOrderByIdAsc(id), comms.findByCaseIdOrderByCreatedAtAsc(id)));
    }
}
