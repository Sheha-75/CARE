package com.care.web;

import com.care.analysis.*;
import com.care.domain.*;
import com.care.domain.Enums.Scenario;
import com.care.service.ReconstructionService;
import com.care.service.ReconstructionService.*;
import com.care.service.ResponseService;
import com.care.service.ResponseService.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequiredArgsConstructor
public class AnalysisController {
    private final ReconstructionService recon;
    private final ResponseService response;

    // ---- reconstruction, ATT&CK mapping, summary
    @GetMapping("/api/reconstruction/case/{caseId}")
    public Reconstruction reconstruct(@PathVariable Long caseId) { return recon.reconstruct(caseId); }

    @GetMapping("/api/summary/case/{caseId}")
    public Summary summary(@PathVariable Long caseId) { return recon.summary(caseId); }

    @GetMapping("/api/investigations/{caseId}/mappings")
    public List<AttackMapping> mappings(@PathVariable Long caseId) { return recon.mappings(caseId); }

    @PostMapping("/api/investigations/{caseId}/mappings/generate")
    public List<AttackMapping> generate(@PathVariable Long caseId, Authentication auth) { return recon.generateMappings(caseId, auth.getName()); }

    @PostMapping("/api/mappings/{id}/validate")
    public AttackMapping validate(@PathVariable Long id, Authentication auth) { return recon.validate(id, auth.getName()); }

    // ---- incident response
    @GetMapping("/api/investigations/{caseId}/actions")
    public List<ResponseAction> actions(@PathVariable Long caseId) { return response.list(caseId); }

    @PostMapping("/api/investigations/{caseId}/actions")
    public ResponseEntity<ResponseAction> addAction(@PathVariable Long caseId, @Valid @RequestBody ActionRequest r, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(response.create(caseId, r, auth.getName()));
    }

    @PostMapping("/api/investigations/{caseId}/actions/apply-playbook")
    public List<ResponseAction> applyPlaybook(@PathVariable Long caseId, Authentication auth) { return response.applyPlaybook(caseId, auth.getName()); }

    @PutMapping("/api/actions/{id}")
    public ResponseAction updateAction(@PathVariable Long id, @Valid @RequestBody ActionUpdate u, Authentication auth) { return response.update(id, u, auth.getName()); }

    // ---- communications
    @GetMapping("/api/investigations/{caseId}/communications")
    public List<IncidentCommunication> comms(@PathVariable Long caseId) { return response.comms(caseId); }

    @PostMapping("/api/investigations/{caseId}/communications")
    public ResponseEntity<IncidentCommunication> draft(@PathVariable Long caseId, @Valid @RequestBody CommunicationRequest r, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(response.draft(caseId, r, auth.getName()));
    }

    @PostMapping("/api/communications/{id}/sent")
    public IncidentCommunication sent(@PathVariable Long id, @Valid @RequestBody SentRequest r, Authentication auth) { return response.markSent(id, r, auth.getName()); }

    @PostMapping("/api/communications/{id}/approve")
    public IncidentCommunication approve(@PathVariable Long id, Authentication auth) { return response.approve(id, auth.getName()); }

    // ---- reference data
    @GetMapping("/api/playbooks")
    public Map<Scenario, Playbooks.Playbook> playbooks() { return Playbooks.all(); }

    @GetMapping("/api/playbooks/escalation")
    public List<Playbooks.Escalation> escalation() { return Playbooks.escalation(); }

    @GetMapping("/api/mitre")
    public Map<String, Mitre.Technique> mitre() { return Mitre.all(); }
}
