package com.example.demo.service;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
public class SonarQubeIntegrationService {
    private final WebClient sonarqubeWebClient;

    public SonarQubeIntegrationService(WebClient sonarqubeWebClient) {
        this.sonarqubeWebClient = sonarqubeWebClient;
    }

    public Mono<String> getProjectMeasures(String projectKey) {
        return sonarqubeWebClient.get()
            .uri(uriBuilder -> uriBuilder
                .path("/api/measures/component")
                .queryParam("component", projectKey)
                .queryParam("metricKeys", "bugs,vulnerabilities,code_smells,coverage,duplicated_lines_density,ncloc,security_rating,reliability_rating,sqale_rating,alert_status")
                .build())
            .retrieve()
            .onStatus(status -> status.value() == 404, response ->
                response.bodyToMono(String.class).map(body ->
                    new RuntimeException("SonarQube project not found or invalid project key: " + projectKey + "\nResponse: " + body)
                )
            )
            .bodyToMono(String.class);
    }
}