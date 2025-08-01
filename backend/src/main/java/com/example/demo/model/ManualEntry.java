package com.example.demo.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "manual_entry")
public class ManualEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String project;
    private String metricType; // e.g., automation_pass_rate, code_coverage, etc.
    @Column(name = "metric_value")
    private String value;
    private String environment; // e.g., dev, qa, prod
    private LocalDateTime timestamp;

    public ManualEntry() {}

    public ManualEntry(String project, String metricType, String value, String environment, LocalDateTime timestamp) {
        this.project = project;
        this.metricType = metricType;
        this.value = value;
        this.environment = environment;
        this.timestamp = timestamp;
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getProject() { return project; }
    public void setProject(String project) { this.project = project; }
    public String getMetricType() { return metricType; }
    public void setMetricType(String metricType) { this.metricType = metricType; }
    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }
    public String getEnvironment() { return environment; }
    public void setEnvironment(String environment) { this.environment = environment; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
