package com.example.demo.service;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
public class RallyIntegrationService {
    private final WebClient rallyWebClient;

    public RallyIntegrationService(@Qualifier("rallyWebClient") WebClient rallyWebClient) {
        this.rallyWebClient = rallyWebClient;
    }

    // Example method for Rally: fetch a user story by formattedID
    public Mono<String> getUserStory(String formattedId) {
        return rallyWebClient.get()
            .uri("/slm/webservice/v2.0/hierarchicalrequirement?query=(FormattedID='{formattedId}')", formattedId)
            .retrieve()
            .bodyToMono(String.class);
    }
}
