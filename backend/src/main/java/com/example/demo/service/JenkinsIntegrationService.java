package com.example.demo.service;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
public class JenkinsIntegrationService {
    private final WebClient jenkinsWebClient;

    public JenkinsIntegrationService(WebClient jenkinsWebClient) {
        this.jenkinsWebClient = jenkinsWebClient;
    }

    public Mono<String> getJobStatus(String jobName) {
        // Fetch job with builds (last 10), not just lastBuild
        return jenkinsWebClient.get()
            .uri("/job/{jobName}/api/json?tree=builds[number,result,timestamp,duration,url,actions[*]],lastBuild[number,result,timestamp,duration,url,actions[*]]", jobName)
            .retrieve()
            .bodyToMono(String.class);
    }
}