package com.quizapp.quizapp.filter;

import java.io.IOException;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.quizapp.quizapp.config.RateLimitConfig;

import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final RateLimitConfig rateLimitConfig;

    public RateLimitFilter(RateLimitConfig rateLimitConfig) {
        this.rateLimitConfig = rateLimitConfig;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // Rate limiting temporarily disabled for debugging
        filterChain.doFilter(request, response);
        return;

        /* Rate limiting code - temporarily disabled
        String key = getClientIdentifier(request);
        String path = request.getRequestURI();

        Bucket bucket = selectBucket(key, path);
        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);

        if (probe.isConsumed()) {
            // Add rate limit headers
            response.addHeader("X-Rate-Limit-Remaining", String.valueOf(probe.getRemainingTokens()));
            filterChain.doFilter(request, response);
        } else {
            // Rate limit exceeded
            long waitForRefill = probe.getNanosToWaitForRefill() / 1_000_000_000;
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType("application/json");
            response.getWriter().write(String.format(
                    "{\"error\":\"Too Many Requests\",\"message\":\"Rate limit exceeded. Try again in %d seconds.\",\"status\":429}",
                    waitForRefill
            ));
        }
         */
    }

    private Bucket selectBucket(String key, String path) {
        if (path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register")) {
            return rateLimitConfig.resolveAuthBucket(key);
        } else if (path.startsWith("/api/quizzes") && path.contains("/submit")) {
            return rateLimitConfig.resolveStrictBucket(key);
        }
        return rateLimitConfig.resolveDefaultBucket(key);
    }

    private String getClientIdentifier(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0];
        }
        return request.getRemoteAddr();
    }
}
