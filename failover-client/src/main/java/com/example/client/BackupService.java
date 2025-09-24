package com.example.client;

import org.springframework.stereotype.Service;

@Service
public class BackupService {

    public String getData() {
        return "⚡ Data from Backup Service (Fallback)";
    }
}
