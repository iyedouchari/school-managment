package com.school.management.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Port of origin/aminove49-patch-1-backend. Each suite owns its fixture.
@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:legacy;MODE=Oracle;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa","spring.datasource.password=",
    "school.email=admin@school.local","school.password=Campus-Local-2026"})
@org.springframework.test.context.ContextConfiguration(initializers=SchooljeeBackendIntegrationTest.Fixture.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SchooljeeBackendIntegrationTest {
    public static class Fixture implements org.springframework.context.ApplicationContextInitializer<org.springframework.context.ConfigurableApplicationContext> {
        public void initialize(org.springframework.context.ConfigurableApplicationContext context){
            UnifiedSchema.withAdministrator("jdbc:h2:mem:legacy;MODE=Oracle;DB_CLOSE_DELAY=-1",context.getEnvironment());
        }
    }


    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAsAdmin() throws Exception {
        String body = """
            {"email":"admin@school.local","password":"Campus-Local-2026"}
            """;
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("ADMIN"))
            .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    void unauthenticatedAdminRequestReturns401() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void endToEndAcademicEnrollmentAssignmentAndTimetableValidation() throws Exception {
        String token = loginAsAdmin();

        // 1. Create school year
        MvcResult yearRes = mockMvc.perform(post("/api/admin/school-years")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"label":"2026-2027","startDate":"01/09/2026","endDate":"04/07/2027","isCurrent":true}
                    """))
            .andExpect(status().isCreated())
            .andReturn();
        String yearId = objectMapper.readTree(yearRes.getResponse().getContentAsString()).get("id").asText();

        // 2. Create level, track, class (capacity 1)
        mockMvc.perform(post("/api/admin/levels")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Terminale"}
                    """))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/admin/tracks")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Scientifique (S)","description":"Filière S"}
                    """))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/admin/classes")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Terminale S2","schoolYearId":%s,"level":"Terminale","track":"Scientifique (S)","capacity":1}
                    """.formatted(yearId)))
            .andExpect(status().isCreated());

        // 3. Create subject, rooms (one too small? capacity 30, and second room)
        mockMvc.perform(post("/api/admin/subjects")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"code":"MAT-MATH","name":"Mathématiques","description":"Maths"}
                    """))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/admin/subjects")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"code":"MAT-PHYS","name":"Physique","description":"Physique"}
                    """))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/admin/rooms")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"code":"A-104","type":"Salle de cours","capacity":30}
                    """))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/admin/rooms")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"code":"B-202","type":"Salle de cours","capacity":30}
                    """))
            .andExpect(status().isCreated());

        // 4. Create teacher and student
        mockMvc.perform(post("/api/admin/teachers")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"code":"ENS-012","fullName":"Pierre Bernard","specialty":"Mathématiques"}
                    """))
            .andExpect(status().isCreated());

        // 5. First enrollment succeeds, second enrollment fails due to class capacity = 1
        mockMvc.perform(post("/api/admin/enrollments")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"studentName":"Lucas Moreau","requestedClass":"Terminale S2","birthDate":"14/05/2009"}
                    """))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/admin/enrollments")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"studentName":"Emma Laurent","requestedClass":"Terminale S2","birthDate":"09/08/2009"}
                    """))
            .andExpect(status().isConflict());

        // 6. Assignment creation & duplicate detection
        mockMvc.perform(post("/api/admin/assignments")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"teacherName":"Pierre Bernard","subjectName":"Mathématiques","className":"Terminale S2","coefficient":6}
                    """))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/admin/assignments")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"teacherName":"Pierre Bernard","subjectName":"Mathématiques","className":"Terminale S2","coefficient":6}
                    """))
            .andExpect(status().isConflict());

        // 7. Timetable session & overlap detection
        mockMvc.perform(post("/api/admin/timetable")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"className":"Terminale S2","day":"Lundi","slot":"08:00 – 10:00","subjectName":"Mathématiques","teacherFull":"Pierre Bernard","roomCode":"A-104"}
                    """))
            .andExpect(status().isCreated());

        // Overlapping session for the same teacher/class in another room must fail with 409
        mockMvc.perform(post("/api/admin/timetable")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"className":"Terminale S2","day":"Lundi","slot":"08:00 – 10:00","subjectName":"Physique","teacherFull":"Pierre Bernard","roomCode":"B-202"}
                    """))
            .andExpect(status().isConflict());

        // 8. Bootstrap loads all created data
        mockMvc.perform(get("/api/admin/bootstrap")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.classes[0].name").value("Terminale S2"))
            .andExpect(jsonPath("$.timetable[0].roomCode").value("A-104"));
        // The failed second session must roll its implicit assignment back.
        mockMvc.perform(get("/api/admin/assignments").header("Authorization","Bearer "+token))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        mockMvc.perform(get("/api/admin/students").header("Authorization","Bearer "+token))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));

    }

    @Test
    void selfRegistrationCreatesPendingUserCannotLoginUntilActivated() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"lastName":"Laurent","firstName":"Camille","email":"camille.laurent@lycee.fr","role":"ELEVE","password":"Password123"}
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("PENDING"));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"camille.laurent@lycee.fr","password":"Password123"}
                    """))
            .andExpect(status().isForbidden());
    }

    @Test
    void authenticatedUserCanChangePasswordOnProfile() throws Exception {
        String token = loginAsAdmin();

        // Wrong current password must return 400
        mockMvc.perform(post("/api/auth/change-password")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"currentPassword":"WrongPassword","newPassword":"NewPassword123"}
                    """))
            .andExpect(status().isBadRequest());

        // Valid change password succeeds
        mockMvc.perform(post("/api/auth/change-password")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"currentPassword":"Campus-Local-2026","newPassword":"NewPassword123"}
                    """))
            .andExpect(status().isOk());

        // Login with new password succeeds
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"admin@school.local","password":"NewPassword123"}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty()).andReturn();

        // A changed password revokes the previous JWT. Use the fresh login for restoration.
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
            .andExpect(status().isUnauthorized());
        token=objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("token").asText();
        mockMvc.perform(post("/api/auth/change-password")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"currentPassword":"NewPassword123","newPassword":"Campus-Local-2026"}
                    """))
            .andExpect(status().isOk());
    }
}
