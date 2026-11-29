package com.care;

import com.care.service.EvidenceCrypto;
import org.junit.jupiter.api.Test;
import java.util.Base64;
import static org.junit.jupiter.api.Assertions.*;

class EvidenceCryptoTest {
    private static final String KEY = Base64.getEncoder().encodeToString(new byte[32]);

    @Test void roundTripRestoresPlaintext() {
        var c = new EvidenceCrypto(KEY);
        byte[] plain = "forensic evidence".getBytes();
        byte[] enc = c.encrypt(plain);
        assertFalse(java.util.Arrays.equals(plain, enc));
        assertArrayEquals(plain, c.decrypt(enc));
    }

    @Test void sameInputEncryptsDifferentlyEachTime() {
        var c = new EvidenceCrypto(KEY);
        assertFalse(java.util.Arrays.equals(c.encrypt("x".getBytes()), c.encrypt("x".getBytes())));
    }

    @Test void tamperedCiphertextIsRejected() {
        var c = new EvidenceCrypto(KEY);
        byte[] enc = c.encrypt("evidence".getBytes());
        enc[enc.length - 1] ^= 1;
        assertThrows(IllegalStateException.class, () -> c.decrypt(enc));
    }

    @Test void blankKeyDisablesEncryptionAndShortKeyIsRefused() {
        assertFalse(new EvidenceCrypto("").enabled());
        assertThrows(IllegalStateException.class, () -> new EvidenceCrypto(Base64.getEncoder().encodeToString(new byte[16])));
    }
}
