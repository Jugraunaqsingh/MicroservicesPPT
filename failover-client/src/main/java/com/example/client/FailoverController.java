package com.example.client;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class FailoverController {

    private final FailoverService failoverService;

    @Autowired
    public FailoverController(FailoverService failoverService) {
        this.failoverService = failoverService;
    }

    @GetMapping("/data")
    public String getData() {
        return failoverService.getData();
    }
}
