package com.care.security;

import com.care.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;
import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {
    private final JwtAuthenticationFilter jwtFilter;

    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }

    @Bean org.springframework.boot.web.servlet.FilterRegistrationBean<JwtAuthenticationFilter> jwtFilterRegistration(JwtAuthenticationFilter f) {
        var r = new org.springframework.boot.web.servlet.FilterRegistrationBean<>(f);
        r.setEnabled(false);   // runs only inside the security chain
        return r;
    }

    @Bean UserDetailsService userDetailsService(UserRepository users) {
        return username -> users.findByUsername(username)
                .map(u -> User.withUsername(u.getUsername()).password(u.getPasswordHash())
                        .roles(u.getRole().name()).disabled(!u.isEnabled()).build())
                .orElseThrow(() -> new UsernameNotFoundException("not found"));
    }

    @Bean AuthenticationManager authenticationManager(AuthenticationConfiguration c) throws Exception { return c.getAuthenticationManager(); }

    @Bean CorsConfigurationSource corsConfigurationSource(@Value("${care.cors.origins}") String origins) {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOriginPatterns(java.util.Arrays.stream(origins.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList());
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        c.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        c.setExposedHeaders(List.of("Content-Disposition"));
        UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
        s.registerCorsConfiguration("/**", c);
        return s;
    }

    @Bean SecurityFilterChain chain(HttpSecurity http, @Qualifier("corsConfigurationSource") CorsConfigurationSource corsSource) throws Exception {
        http.csrf(c -> c.disable()).cors(c -> c.configurationSource(corsSource))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/api/auth/login", "/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html", "/error", "/actuator/health", "/actuator/health/**").permitAll()
                .requestMatchers("/api/auth/refresh", "/api/auth/change-password").authenticated()
                .requestMatchers("/api/auth/register", "/api/users/**").hasRole("ADMIN")
                .requestMatchers("/api/audit/**").hasAnyRole("ADMIN", "AUDITOR")
                // evidence governance and communication approval: governance roles only
                .requestMatchers("/api/evidence/*/hold", "/api/evidence/*/release", "/api/evidence/*/retention", "/api/evidence/*/dispose",
                        "/api/communications/*/approve", "/api/communications/*/reject", "/api/investigations/*/report/approve").hasAnyRole("ADMIN", "GRC_MANAGER")
                .requestMatchers("/api/mappings/*/validate", "/api/investigations/*/review").hasAnyRole("ADMIN", "INVESTIGATOR")
                .requestMatchers("/api/communications/*/sent", "/api/investigations/*/close").hasAnyRole("ADMIN", "INVESTIGATOR", "GRC_MANAGER")
                // investigators create, edit and advance cases; analysts examine within them
                .requestMatchers(HttpMethod.POST, "/api/investigations").hasAnyRole("ADMIN", "INVESTIGATOR")
                .requestMatchers(HttpMethod.PUT, "/api/investigations/*").hasAnyRole("ADMIN", "INVESTIGATOR")
                .requestMatchers("/api/investigations/*/advance").hasAnyRole("ADMIN", "INVESTIGATOR")
                // evidence content is Restricted: auditors and GRC see records and custody history, not the files
                .requestMatchers(HttpMethod.GET, "/api/evidence/*/download").hasAnyRole("ADMIN", "INVESTIGATOR", "ANALYST")
                .requestMatchers(HttpMethod.DELETE, "/api/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/**").authenticated()
                .requestMatchers("/api/investigations/*/communications").hasAnyRole("ADMIN", "INVESTIGATOR", "GRC_MANAGER")
                .requestMatchers("/api/**").hasAnyRole("ADMIN", "INVESTIGATOR", "ANALYST")
                .anyRequest().denyAll())
            .exceptionHandling(e -> e.authenticationEntryPoint((req, res, ex) -> res.sendError(401, "Authentication required")))
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
