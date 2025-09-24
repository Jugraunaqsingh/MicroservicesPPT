package com.example.client;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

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
        return restTemplate.getForObject("http://localhost:8081/primary/data", String.class);
    }

    public String fallbackGetData(Exception ex) {
        return backupService.getData();
    }
}
