package com.care;

import com.care.config.ApiException;
import com.care.security.LoginRateLimiter;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class LoginRateLimiterTest {
    @Test void locksAfterFiveFailures() {
        var l = new LoginRateLimiter();
        for (int i = 0; i < 5; i++) { l.assertAllowed("a|bob"); l.failure("a|bob"); }
        var ex = assertThrows(ApiException.class, () -> l.assertAllowed("a|bob"));
        assertEquals(429, ex.status().value());
    }

    @Test void successClearsFailuresAndOtherKeysAreIndependent() {
        var l = new LoginRateLimiter();
        for (int i = 0; i < 4; i++) l.failure("a|bob");
        l.success("a|bob");
        for (int i = 0; i < 5; i++) l.failure("a|alice");
        l.assertAllowed("a|bob");
        assertThrows(ApiException.class, () -> l.assertAllowed("a|alice"));
    }
}
