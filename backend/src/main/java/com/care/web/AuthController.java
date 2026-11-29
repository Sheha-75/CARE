package com.care.web;

import com.care.config.ApiException;
import com.care.domain.AppUser;
import com.care.domain.Enums.Role;
import com.care.repo.UserRepository;
import com.care.security.JwtService;
import com.care.security.LoginRateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.AuthenticationException;
import com.care.service.AuditService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequiredArgsConstructor
public class AuthController {
    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}
    public record RegisterRequest(@NotBlank @Size(min = 3, max = 100) String username,
                                  @NotBlank @Size(min = 10, max = 100, message = "Password must be 10-100 characters") String password,
                                  @NotNull Role role) {}
    public record LoginResponse(String token, String username, String role, long expiresInMinutes) {}
    public record ChangePasswordRequest(@NotBlank String currentPassword,
                                        @NotBlank @Size(min = 10, max = 100, message = "Password must be 10-100 characters") String newPassword) {}
    public record UserView(Long id, String username, Role role, boolean enabled) {}

    private final AuthenticationManager authManager;
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final AuditService audit;
    private final LoginRateLimiter limiter;

    @PostMapping("/api/auth/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest r, HttpServletRequest http) {
        String key = http.getRemoteAddr() + "|" + r.username().toLowerCase();
        limiter.assertAllowed(key);
        try { authManager.authenticate(new UsernamePasswordAuthenticationToken(r.username(), r.password())); }
        catch (AuthenticationException e) { limiter.failure(key); throw e; }
        limiter.success(key);
        AppUser u = users.findByUsername(r.username()).orElseThrow();
        audit.log(u.getUsername(), "LOGIN", "AppUser", u.getId(), null);
        return new LoginResponse(jwt.generate(u), u.getUsername(), u.getRole().name(), jwt.ttlMinutes());
    }

    @PostMapping("/api/auth/refresh")
    public LoginResponse refresh(Authentication auth) {
        AppUser u = users.findByUsername(auth.getName()).orElseThrow(() -> ApiException.notFound("User not found"));
        return new LoginResponse(jwt.generate(u), u.getUsername(), u.getRole().name(), jwt.ttlMinutes());
    }

    @PostMapping("/api/auth/change-password")
    public Map<String, String> changePassword(@Valid @RequestBody ChangePasswordRequest r, Authentication auth) {
        AppUser u = users.findByUsername(auth.getName()).orElseThrow(() -> ApiException.notFound("User not found"));
        if (!encoder.matches(r.currentPassword(), u.getPasswordHash())) throw ApiException.badRequest("Current password is incorrect");
        if (r.newPassword().equals(r.currentPassword()) || r.newPassword().equalsIgnoreCase(u.getUsername()))
            throw ApiException.badRequest("Choose a password that differs from your current one and your username");
        u.setPasswordHash(encoder.encode(r.newPassword()));
        users.save(u);
        audit.log(u.getUsername(), "PASSWORD_CHANGED", "AppUser", u.getId(), null);
        return Map.of("message", "Password changed");
    }

    @PostMapping("/api/auth/register")
    public UserView register(@Valid @RequestBody RegisterRequest r, Authentication auth) {
        if (users.existsByUsername(r.username())) throw ApiException.conflict("Username already exists");
        AppUser u = new AppUser();
        u.setUsername(r.username()); u.setPasswordHash(encoder.encode(r.password())); u.setRole(r.role());
        u = users.save(u);
        audit.log(auth.getName(), "USER_CREATED", "AppUser", u.getId(), u.getUsername() + " " + u.getRole());
        return new UserView(u.getId(), u.getUsername(), u.getRole(), u.isEnabled());
    }

    @GetMapping("/api/auth/me")
    public Map<String, Object> me(Authentication auth) {
        return Map.of("username", auth.getName(), "roles", auth.getAuthorities().stream().map(Object::toString).toList());
    }

    @GetMapping("/api/users")
    public List<UserView> list() { return users.findAll().stream().map(u -> new UserView(u.getId(), u.getUsername(), u.getRole(), u.isEnabled())).toList(); }

    @PutMapping("/api/users/{id}/enabled")
    public UserView enable(@PathVariable Long id, @RequestParam boolean value, Authentication auth) {
        AppUser u = users.findById(id).orElseThrow(() -> ApiException.notFound("User not found"));
        if (u.getUsername().equals(auth.getName())) throw ApiException.badRequest("You cannot change your own account status");
        u.setEnabled(value);
        users.save(u);
        audit.log(auth.getName(), value ? "USER_ENABLED" : "USER_DISABLED", "AppUser", id, u.getUsername());
        return new UserView(u.getId(), u.getUsername(), u.getRole(), u.isEnabled());
    }
}
