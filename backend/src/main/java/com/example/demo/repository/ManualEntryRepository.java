package com.example.demo.repository;

import com.example.demo.model.ManualEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ManualEntryRepository extends JpaRepository<ManualEntry, Long> {
    List<ManualEntry> findByProjectAndMetricTypeAndEnvironment(String project, String metricType, String environment);
    List<ManualEntry> findByProject(String project);
}
