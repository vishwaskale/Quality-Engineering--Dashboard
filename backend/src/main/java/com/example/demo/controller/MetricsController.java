package com.example.demo.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import com.example.demo.service.RallyIntegrationService;
import com.example.demo.service.SonarQubeIntegrationService;
import com.example.demo.service.JenkinsIntegrationService;
import com.example.demo.service.ConfluenceIntegrationService;
import com.example.demo.service.BlazemeterIntegrationService;

@RestController
@RequestMapping("/api/metrics")
public class MetricsController {
    @Autowired private RallyIntegrationService rallyService;
    @Autowired private SonarQubeIntegrationService sonarService;
    @Autowired private JenkinsIntegrationService jenkinsService;
    @Autowired private ConfluenceIntegrationService confluenceService;
    @Autowired private BlazemeterIntegrationService blazemeterService;

    @GetMapping("/automation-pass-rate")
    public Map<String, Object> getAutomationPassRate() {
        // Example: Fetch from Rally (replace with real logic as needed)
        String passRate = rallyService.getUserStory("US12345").block();
        return Map.of("project", "Sample Project", "automationPassRate", passRate);
    }

    @GetMapping("/code-coverage")
    public Map<String, Object> getCodeCoverage() {
        String coverage = sonarService.getProjectMeasures("sample-project").block();
        return Map.of("project", "Sample Project", "codeCoverage", coverage);
    }

    @GetMapping("/tech-debt")
    public Map<String, Object> getTechDebt() {
        String techDebt = sonarService.getProjectMeasures("sample-project").block();
        return Map.of("project", "Sample Project", "techDebt", techDebt);
    }

    @GetMapping("/security-vulnerabilities")
    public Map<String, Object> getSecurityVulnerabilities() {
        String vulns = sonarService.getProjectMeasures("sample-project").block();
        return Map.of("project", "Sample Project", "securityVulnerabilities", vulns);
    }

    @GetMapping("/performance")
    public Map<String, Object> getPerformanceResults() {
        String perf = blazemeterService.getTestResult("123").block();
        return Map.of("project", "Sample Project", "throughput", perf);
    }

    @GetMapping("/build-breaker-status")
    public Map<String, Object> getBuildBreakerStatus() {
        String buildStatus = jenkinsService.getJobStatus("sample-job").block();
        return Map.of("project", "Sample Project", "buildBreaker", buildStatus);
    }

    @GetMapping("/deployment-status")
    public Map<String, Object> getDeploymentStatus() {
        String deployment = confluenceService.getPage("12345").block();
        return Map.of("project", "Sample Project", "env", "prod", "status", deployment);
    }
}
