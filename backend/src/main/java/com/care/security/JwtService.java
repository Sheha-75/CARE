package com.care.security;

import com.care.domain.AppUser;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {
    private final SecretKey key;
    private final long ttlMinutes;

    public JwtService(@Value("${care.jwt.secret}") String secret, @Value("${care.jwt.expiration-minutes}") long ttlMinutes) {
        byte[] b = secret.getBytes(StandardCharsets.UTF_8);
        if (b.length < 32) throw new IllegalStateException("care.jwt.secret must be at least 32 bytes");
        this.key = Keys.hmacShaKeyFor(b);
        this.ttlMinutes = ttlMinutes;
    }

    public String generate(AppUser u) {
        long now = System.currentTimeMillis();
        return Jwts.builder().subject(u.getUsername()).claim("role", u.getRole().name())
                .issuedAt(new Date(now)).expiration(new Date(now + ttlMinutes * 60_000))
                .signWith(key).compact();
    }

    public Claims parse(String token) { return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload(); }
    public long ttlMinutes() { return ttlMinutes; }
}
