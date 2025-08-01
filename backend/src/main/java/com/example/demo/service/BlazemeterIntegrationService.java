package com.example.demo.service;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
public class BlazemeterIntegrationService {
    private final WebClient blazemeterWebClient;

    public BlazemeterIntegrationService(WebClient blazemeterWebClient) {
        this.blazemeterWebClient = blazemeterWebClient;
    }

    public Mono<String> getTestResult(String testId) {
        return blazemeterWebClient.get()
            .uri("/api/v4/tests/{testId}/reports/main/summary", testId)
            .retrieve()
            .bodyToMono(String.class);
    }

    public Mono<String> getAllTests(String workspaceId) {
        return blazemeterWebClient.get()
            .uri("/api/v4/workspaces/{workspaceId}/tests", workspaceId)
            .retrieve()
            .bodyToMono(String.class);
    }
}