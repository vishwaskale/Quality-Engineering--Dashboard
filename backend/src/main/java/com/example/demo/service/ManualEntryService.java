package com.example.demo.service;

import com.example.demo.model.ManualEntry;
import com.example.demo.repository.ManualEntryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ManualEntryService {
    @Autowired
    private ManualEntryRepository manualEntryRepository;

    public ManualEntry saveManualEntry(String project, String metricType, String value, String environment) {
        ManualEntry entry = new ManualEntry(project, metricType, value, environment, LocalDateTime.now());
        return manualEntryRepository.save(entry);
    }

    public List<ManualEntry> getEntriesForProject(String project) {
        return manualEntryRepository.findByProject(project);
    }

    public List<ManualEntry> getEntries(String project, String metricType, String environment) {
        return manualEntryRepository.findByProjectAndMetricTypeAndEnvironment(project, metricType, environment);
    }
}
