package com.example.demo.controller;

import com.example.demo.model.ManualEntry;
import com.example.demo.service.ManualEntryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    @Autowired
    private ManualEntryService manualEntryService;

    @PostMapping("/manual-entry")
    public Map<String, Object> manualEntry(@RequestBody Map<String, Object> entry) {
        // Save manual entry to database
        String project = (String) entry.get("project");
        String metricType = (String) entry.get("metricType");
        String value = (String) entry.get("value");
        String environment = (String) entry.get("environment");
        ManualEntry saved = manualEntryService.saveManualEntry(project, metricType, value, environment);
        return Map.of("status", "success", "data", saved);
    }
}
