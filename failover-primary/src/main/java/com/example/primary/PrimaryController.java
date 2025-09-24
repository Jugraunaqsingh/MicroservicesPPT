package com.example.primary;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Random;

@RestController
@RequestMapping("/primary")
public class PrimaryController {

    private final Random random = new Random();

    @GetMapping("/data")
    public String getData() {
        // 40% success rate, 60% failure rate
        if (random.nextDouble() < 0.4) {
            return "✅ Data from Primary Service";
        } else {
            throw new RuntimeException("❌ Primary Service Failed!");
        }
    }
}
