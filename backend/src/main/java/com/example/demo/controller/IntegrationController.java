package com.example.demo.controller;

import com.example.demo.model.Integration;
import com.example.demo.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/integrations")
public class IntegrationController {
    @Autowired private RallyIntegrationService rallyService;
    @Autowired private SonarQubeIntegrationService sonarService;
    @Autowired private JenkinsIntegrationService jenkinsService;
    @Autowired private ConfluenceIntegrationService confluenceService;
    @Autowired private BlazemeterIntegrationService blazemeterService;
    @Autowired private IntegrationService integrationService;

    @GetMapping("/rally/userstory/{formattedId}")
    public Mono<ResponseEntity<String>> getRallyUserStory(@PathVariable String formattedId) {
        return rallyService.getUserStory(formattedId).map(ResponseEntity::ok);
    }

    @GetMapping("/sonarqube/measures/{projectKey}")
    public Mono<ResponseEntity<String>> getSonarMeasures(@PathVariable String projectKey) {
        return sonarService.getProjectMeasures(projectKey).map(ResponseEntity::ok);
    }

    @GetMapping("/jenkins/job/{jobName}")
    public Mono<ResponseEntity<String>> getJenkinsJob(@PathVariable String jobName) {
        return jenkinsService.getJobStatus(jobName).map(ResponseEntity::ok);
    }

    @GetMapping("/confluence/page/{pageId}")
    public Mono<ResponseEntity<String>> getConfluencePage(@PathVariable String pageId) {
        return confluenceService.getPage(pageId).map(ResponseEntity::ok);
    }

    @GetMapping("/blazemeter/test/{testId}")
    public Mono<ResponseEntity<String>> getBlazemeterTest(@PathVariable String testId) {
        return blazemeterService.getTestResult(testId).map(ResponseEntity::ok);
    }

    @GetMapping("/blazemeter/workspace/{workspaceId}/tests")
    public Mono<ResponseEntity<String>> getBlazemeterTests(@PathVariable String workspaceId) {
        return blazemeterService.getAllTests(workspaceId).map(ResponseEntity::ok);
    }

    // CRUD endpoints for Integration
    @GetMapping
    public List<Integration> getAllIntegrations() {
        return integrationService.getAllIntegrations();
    }

    @GetMapping("/{id}")
    public Optional<Integration> getIntegration(@PathVariable Long id) {
        return integrationService.getIntegration(id);
    }

    @PostMapping
    public Integration createIntegration(@RequestBody Integration integration) {
        return integrationService.saveIntegration(integration);
    }

    @PutMapping("/{id}")
    public Integration updateIntegration(@PathVariable Long id, @RequestBody Integration integration) {
        integration.setId(id);
        return integrationService.saveIntegration(integration);
    }

    @DeleteMapping("/{id}")
    public void deleteIntegration(@PathVariable Long id) {
        integrationService.deleteIntegration(id);
    }
}
