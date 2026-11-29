package com.care;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiFlowTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper om;

    private String login(String u, String p) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"" + u + "\",\"password\":\"" + p + "\"}"))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return om.readTree(body).get("token").asText();
    }

    @Test void browserPreflightFromTheFrontendOriginIsAllowed() throws Exception {
        mvc.perform(options("/api/auth/login").header("Origin", "http://localhost:5173").header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "authorization,content-type"))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
        mvc.perform(options("/api/auth/login").header("Origin", "http://evil.example").header("Access-Control-Request-Method", "POST"))
            .andExpect(status().isForbidden());
    }

    @Test void unauthenticatedRequestsAreRejected() throws Exception {
        mvc.perform(get("/api/investigations")).andExpect(status().isUnauthorized());
    }

    @Test void wrongPasswordIsRejected() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"username\":\"admin\",\"password\":\"nope-nope-nope\"}"))
            .andExpect(status().isUnauthorized());
    }

    @Test void fullInvestigationFlowAndRoleEnforcement() throws Exception {
        String admin = login("admin", "TestAdmin!2026");
        String auth = "Bearer " + admin;

        String created = mvc.perform(post("/api/investigations").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Test case\",\"severity\":\"HIGH\",\"scenario\":\"CREDENTIAL_THEFT\"}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.caseNumber").value(org.hamcrest.Matchers.startsWith("CARE-"))).andReturn().getResponse().getContentAsString();
        long id = om.readTree(created).get("id").asLong();

        String log = "2026-09-15 09:10:00 sshd Failed password for a from 203.0.113.9\n2026-09-15 09:11:00 sshd Failed password for a from 203.0.113.9\n"
                   + "2026-09-15 09:12:00 sshd Failed password for a from 203.0.113.9\n2026-09-15 09:14:00 sshd Accepted password for a from 203.0.113.9\n"
                   + "2026-09-15 09:16:00 AV Malware alert trojan detected\n";
        var file = new MockMultipartFile("file", "auth.log", "text/plain", log.getBytes());
        String up = mvc.perform(multipart("/api/investigations/" + id + "/evidence").file(file).param("description", "d").header("Authorization", auth))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.eventsExtracted").value(5)).andReturn().getResponse().getContentAsString();
        long evId = om.readTree(up).get("evidence").get("id").asLong();

        // same content again is refused unless explicitly allowed
        mvc.perform(multipart("/api/investigations/" + id + "/evidence").file(file).header("Authorization", auth)).andExpect(status().isConflict());

        mvc.perform(post("/api/evidence/" + evId + "/verify").header("Authorization", auth)).andExpect(status().isOk()).andExpect(jsonPath("$.intact").value(true));
        mvc.perform(get("/api/reconstruction/case/" + id).header("Authorization", auth)).andExpect(status().isOk())
            .andExpect(jsonPath("$.analysis.attackType").value("ACCOUNT_COMPROMISE")).andExpect(jsonPath("$.analysis.riskScore").value(85));
        mvc.perform(get("/api/investigations/" + id + "/iocs").header("Authorization", auth)).andExpect(status().isOk()).andExpect(jsonPath("$[0].value").value("203.0.113.9"));
        mvc.perform(get("/api/investigations/" + id + "/report").header("Authorization", auth)).andExpect(status().isOk());

        // phase cannot advance before actions exist and are done
        mvc.perform(post("/api/investigations/" + id + "/advance").header("Authorization", auth)).andExpect(status().isBadRequest());

        // an auditor can read but not write
        mvc.perform(post("/api/auth/register").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
            .content("{\"username\":\"auditor1\",\"password\":\"Auditor!Pass2026\",\"role\":\"AUDITOR\"}")).andExpect(status().isOk());
        String aud = "Bearer " + login("auditor1", "Auditor!Pass2026");
        mvc.perform(get("/api/dashboard").header("Authorization", aud)).andExpect(status().isOk());
        mvc.perform(post("/api/investigations").header("Authorization", aud).contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"x\",\"severity\":\"LOW\"}")).andExpect(status().isForbidden());
        mvc.perform(get("/api/audit").header("Authorization", aud)).andExpect(status().isOk());

        // evidence files are Restricted: investigators and analysts may download, auditors may not
        mvc.perform(get("/api/evidence/" + evId + "/download").header("Authorization", auth)).andExpect(status().isOk());
        mvc.perform(get("/api/evidence/" + evId + "/download").header("Authorization", aud)).andExpect(status().isForbidden());
        mvc.perform(get("/api/evidence/" + evId + "/custody").header("Authorization", aud)).andExpect(status().isOk());

        // analysts work inside cases but do not create or advance them
        mvc.perform(post("/api/auth/register").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
            .content("{\"username\":\"analyst1\",\"password\":\"Analyst!Pass2026\",\"role\":\"ANALYST\"}")).andExpect(status().isOk());
        String ana = "Bearer " + login("analyst1", "Analyst!Pass2026");
        mvc.perform(post("/api/investigations").header("Authorization", ana).contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\":\"x\",\"severity\":\"LOW\"}")).andExpect(status().isForbidden());
        mvc.perform(post("/api/investigations/" + id + "/advance").header("Authorization", ana)).andExpect(status().isForbidden());
        mvc.perform(get("/api/reconstruction/case/" + id).header("Authorization", ana)).andExpect(status().isOk());
    }

    @Test void reviewApprovalAndCommunicationRules() throws Exception {
        String auth = "Bearer " + login("admin", "TestAdmin!2026");
        String created = mvc.perform(post("/api/investigations").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Review case\",\"severity\":\"CRITICAL\"}")).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long id = om.readTree(created).get("id").asLong();
        String base = "/api/investigations/" + id;

        // the report cannot be approved before a root cause and conclusion exist
        mvc.perform(post(base + "/report/approve").header("Authorization", auth)).andExpect(status().isBadRequest());
        String review = "{\"rootCause\":\"Weak password\",\"conclusion\":\"Credential compromise\",\"lessonsLearned\":\"Enforce MFA\",\"recoveryStatus\":\"COMPLETED\"}";
        mvc.perform(put(base + "/review").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON).content(review))
            .andExpect(status().isOk()).andExpect(jsonPath("$.recoveryStatus").value("COMPLETED"));
        mvc.perform(post(base + "/report/approve").header("Authorization", auth))
            .andExpect(status().isOk()).andExpect(jsonPath("$.reportApprovedBy").value("admin"));

        // changing the review content after sign-off resets the approval
        mvc.perform(put(base + "/review").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON).content(review.replace("Weak password", "Weak password, no MFA")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.reportApprovedAt").value(org.hamcrest.Matchers.nullValue()));

        // external communications need a rationale and a need-to-know confirmation
        mvc.perform(post(base + "/communications").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                .content("{\"audience\":\"DONOR\",\"message\":\"Update\"}")).andExpect(status().isBadRequest());
        mvc.perform(post(base + "/communications").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON)
                .content("{\"audience\":\"DONOR\",\"message\":\"Update\",\"rationale\":\"Funds the affected programme\",\"needToKnowConfirmed\":true}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.approvalRequirement").value(org.hamcrest.Matchers.containsString("Director")));

        // closing is refused outside the closure phase
        mvc.perform(post(base + "/close").header("Authorization", auth)).andExpect(status().isConflict());
        mvc.perform(get(base + "/report").header("Authorization", auth)).andExpect(status().isOk());
    }
}
