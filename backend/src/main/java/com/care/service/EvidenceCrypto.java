package com.care.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;

/** AES-256-GCM for evidence at rest. File layout: [version=1][12-byte IV][ciphertext+tag]. SHA-256 is always computed on the plaintext. */
@Component
public class EvidenceCrypto {
    private static final Logger log = LoggerFactory.getLogger(EvidenceCrypto.class);
    private static final SecureRandom RNG = new SecureRandom();
    private final SecretKeySpec key;

    public EvidenceCrypto(@Value("${care.storage.encryption-key:}") String base64Key) {
        if (base64Key == null || base64Key.isBlank()) {
            key = null;
            log.warn("EVIDENCE_KEY is not set: evidence files are stored UNENCRYPTED. Acceptable for development only.");
        } else {
            byte[] k = Base64.getDecoder().decode(base64Key.trim());
            if (k.length != 32) throw new IllegalStateException("care.storage.encryption-key must be 32 bytes, base64-encoded");
            key = new SecretKeySpec(k, "AES");
        }
    }

    public boolean enabled() { return key != null; }

    public byte[] encrypt(byte[] plain) {
        try {
            byte[] iv = new byte[12];
            RNG.nextBytes(iv);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(128, iv));
            byte[] ct = c.doFinal(plain);
            return ByteBuffer.allocate(1 + iv.length + ct.length).put((byte) 1).put(iv).put(ct).array();
        } catch (GeneralSecurityException e) { throw new IllegalStateException("encryption failed", e); }
    }

    public byte[] decrypt(byte[] stored) {
        try {
            if (stored.length < 1 + 12 + 16 || stored[0] != 1) throw new IllegalStateException("unrecognised encrypted file format");
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, Arrays.copyOfRange(stored, 1, 13)));
            return c.doFinal(stored, 13, stored.length - 13);
        } catch (GeneralSecurityException e) { throw new IllegalStateException("decryption failed", e); }
    }
}
