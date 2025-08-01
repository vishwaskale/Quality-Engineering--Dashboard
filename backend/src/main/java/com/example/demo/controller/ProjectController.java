package com.example.demo.controller;

import com.example.demo.model.Integration;
import com.example.demo.model.Project;
import com.example.demo.service.IntegrationService;
import com.example.demo.service.ProjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    @Autowired
    private ProjectService projectService;

    @Autowired
    private IntegrationService integrationService;

    @GetMapping
    public List<Project> getAllProjects() {
        return projectService.getAllProjects();
    }

    @GetMapping("/{id}")
    public Optional<Project> getProject(@PathVariable Long id) {
        return projectService.getProject(id);
    }

    @PostMapping
    public Project createProject(@RequestBody Project project) {
        if (project.getIntegrations() != null) {
            // Defensive: avoid nulls and duplicates
            List<Integration> cleanIntegrations = new java.util.ArrayList<>();
            for (Integration integration : project.getIntegrations()) {
                if (integration.getId() != null) {
                    Integration managed = integrationService.getIntegration(integration.getId()).orElse(null);
                    if (managed != null) {
                        managed.setProject(project);
                        cleanIntegrations.add(managed);
                    } else {
                        integration.setId(null);
                        integration.setProject(project);
                        cleanIntegrations.add(integration);
                    }
                } else {
                    integration.setProject(project);
                    cleanIntegrations.add(integration);
                }
            }
            // Remove duplicates by id (if any)
            java.util.Set<Long> seen = new java.util.HashSet<>();
            List<Integration> deduped = new java.util.ArrayList<>();
            for (Integration i : cleanIntegrations) {
                if (i.getId() == null || seen.add(i.getId())) {
                    deduped.add(i);
                }
            }
            project.setIntegrations(deduped);
        }
        return projectService.saveProject(project);
    }

    @PutMapping("/{id}")
    public Project updateProject(@PathVariable Long id, @RequestBody Project project) {
        Optional<Project> existingOpt = projectService.getProject(id);
        if (existingOpt.isEmpty()) {
            throw new RuntimeException("Project not found");
        }
        Project existing = existingOpt.get();
        existing.setName(project.getName());
        existing.setSonarProjectKey(project.getSonarProjectKey());
        existing.setJenkinsJobName(project.getJenkinsJobName());
        // Fix: update integrations in-place, avoid clearing and re-adding all (which causes new IDs)
        List<Integration> incoming = project.getIntegrations();
        List<Integration> current = existing.getIntegrations();
        // Remove integrations that are not in the incoming list
        if (incoming != null) {
            current.removeIf(existingInt -> incoming.stream().noneMatch(incomingInt -> incomingInt.getId() != null && incomingInt.getId().equals(existingInt.getId())));
            // Update or add integrations
            for (Integration incomingInt : incoming) {
                if (incomingInt.getId() != null) {
                    Integration managed = integrationService.getIntegration(incomingInt.getId()).orElse(null);
                    if (managed != null && managed.getProject() != null && managed.getProject().getId().equals(id)) {
                        managed.setName(incomingInt.getName());
                        managed.setType(incomingInt.getType());
                        managed.setUrl(incomingInt.getUrl());
                        managed.setToken(incomingInt.getToken());
                        managed.setSonarOrg(incomingInt.getSonarOrg());
                        managed.setSonarBranch(incomingInt.getSonarBranch());
                        managed.setSonarProjectKey(incomingInt.getSonarProjectKey()); // FIX: persist sonarProjectKey
                        managed.setJenkinsJobName(incomingInt.getJenkinsJobName());   // FIX: persist jenkinsJobName
                        // Already attached to project
                    } else {
                        // If not found or not belonging to this project, treat as new
                        Integration newIntegration = new Integration();
                        newIntegration.setName(incomingInt.getName());
                        newIntegration.setType(incomingInt.getType());
                        newIntegration.setUrl(incomingInt.getUrl());
                        newIntegration.setToken(incomingInt.getToken());
                        newIntegration.setSonarOrg(incomingInt.getSonarOrg());
                        newIntegration.setSonarBranch(incomingInt.getSonarBranch());
                        newIntegration.setSonarProjectKey(incomingInt.getSonarProjectKey()); // FIX: persist sonarProjectKey
                        newIntegration.setJenkinsJobName(incomingInt.getJenkinsJobName());   // FIX: persist jenkinsJobName
                        newIntegration.setProject(existing);
                        current.add(newIntegration);
                    }
                } else {
                    // New integration (no id)
                    Integration newIntegration = new Integration();
                    newIntegration.setName(incomingInt.getName());
                    newIntegration.setType(incomingInt.getType());
                    newIntegration.setUrl(incomingInt.getUrl());
                    newIntegration.setToken(incomingInt.getToken());
                    newIntegration.setSonarOrg(incomingInt.getSonarOrg());
                    newIntegration.setSonarBranch(incomingInt.getSonarBranch());
                    newIntegration.setSonarProjectKey(incomingInt.getSonarProjectKey()); // FIX: persist sonarProjectKey
                    newIntegration.setJenkinsJobName(incomingInt.getJenkinsJobName());   // FIX: persist jenkinsJobName
                    newIntegration.setProject(existing);
                    current.add(newIntegration);
                }
            }
        } else {
            current.clear();
        }
        return projectService.saveProject(existing);
    }

    @DeleteMapping("/{id}")
    public void deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
    }
}
