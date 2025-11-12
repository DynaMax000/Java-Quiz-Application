package com.quizapp.quizapp.config;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.context.annotation.Configuration;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;

@Configuration
public class RateLimitConfig {

    private final Map<String, Bucket> cache = new ConcurrentHashMap<>();

    /**
     * Creates or retrieves a bucket for rate limiting
     *
     * @param key Identifier (e.g., IP address or user ID)
     * @param capacity Maximum number of requests
     * @param refillTokens Number of tokens to refill
     * @param refillDuration Duration for refill
     * @return Bucket for the given key
     */
    public Bucket resolveBucket(String key, long capacity, long refillTokens, Duration refillDuration) {
        return cache.computeIfAbsent(key, k -> createNewBucket(capacity, refillTokens, refillDuration));
    }

    private Bucket createNewBucket(long capacity, long refillTokens, Duration refillDuration) {
        Bandwidth limit = Bandwidth.builder()
                .capacity(capacity)
                .refillIntervally(refillTokens, refillDuration)
                .build();
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }

    /**
     * Default rate limit: 100 requests per minute
     */
    public Bucket resolveDefaultBucket(String key) {
        return resolveBucket(key, 100, 100, Duration.ofMinutes(1));
    }

    /**
     * Strict rate limit for sensitive endpoints: 10 requests per minute
     */
    public Bucket resolveStrictBucket(String key) {
        return resolveBucket(key, 10, 10, Duration.ofMinutes(1));
    }

    /**
     * Auth rate limit: 5 login attempts per 15 minutes
     */
    public Bucket resolveAuthBucket(String key) {
        return resolveBucket(key, 5, 5, Duration.ofMinutes(15));
    }
}
