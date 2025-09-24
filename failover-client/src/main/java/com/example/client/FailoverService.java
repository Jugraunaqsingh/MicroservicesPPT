package com.example.client;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;

@Service
public class FailoverService {

    private final RestTemplate restTemplate;
    private final BackupService backupService;

    @Autowired
    public FailoverService(RestTemplate restTemplate, BackupService backupService) {
        this.restTemplate = restTemplate;
        this.backupService = backupService;
    }

    @CircuitBreaker(name = "primaryService", fallbackMethod = "fallbackGetData")
    @Retry(name = "primaryService")
    public String getData() {
        System.out.println("🔄 Calling primary service...");
        String result = restTemplate.getForObject("http://localhost:9001/primary/data", String.class);
        System.out.println("✅ Primary service call succeeded: " + result);
        return result;
    }

    public String fallbackGetData(Exception ex) {
        System.out.println("🛡️ FALLBACK TRIGGERED due to: " + ex.getClass().getSimpleName() + " - " + ex.getMessage());
        String fallbackResult = backupService.getData();
        System.out.println("⚡ Returning fallback data: " + fallbackResult);
        return fallbackResult;
    }
}
