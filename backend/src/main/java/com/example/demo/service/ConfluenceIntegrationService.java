package com.example.demo.service;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
public class ConfluenceIntegrationService {
    private final WebClient confluenceWebClient;

    public ConfluenceIntegrationService(WebClient confluenceWebClient) {
        this.confluenceWebClient = confluenceWebClient;
    }

    public Mono<String> getPage(String pageId) {
        return confluenceWebClient.get()
            .uri("/wiki/rest/api/content/{pageId}", pageId)
            .retrieve()
            .bodyToMono(String.class);
    }
}