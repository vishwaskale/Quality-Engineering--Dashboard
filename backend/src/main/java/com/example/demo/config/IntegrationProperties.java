package com.example.demo.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
@ConfigurationProperties(prefix = "integration")
public class IntegrationProperties {
    private Rally rally = new Rally();
    private SonarQube sonarqube = new SonarQube();
    private Jenkins jenkins = new Jenkins();
    private Confluence confluence = new Confluence();
    private Blazemeter blazemeter = new Blazemeter();

    public Rally getRally() { return rally; }
    public void setRally(Rally rally) { this.rally = rally; }
    public SonarQube getSonarqube() { return sonarqube; }
    public void setSonarqube(SonarQube sonarqube) { this.sonarqube = sonarqube; }
    public Jenkins getJenkins() { return jenkins; }
    public void setJenkins(Jenkins jenkins) { this.jenkins = jenkins; }
    public Confluence getConfluence() { return confluence; }
    public void setConfluence(Confluence confluence) { this.confluence = confluence; }
    public Blazemeter getBlazemeter() { return blazemeter; }
    public void setBlazemeter(Blazemeter blazemeter) { this.blazemeter = blazemeter; }

    public static class Rally {
        private String baseUrl;
        private String apiKey;
        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
        public String getApiKey() { return apiKey; }
        public void setApiKey(String apiKey) { this.apiKey = apiKey; }
    }
    public static class SonarQube {
        private String baseUrl;
        private String token;
        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
    }
    public static class Jenkins {
        private String baseUrl;
        private String username;
        private String apiToken;
        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getApiToken() { return apiToken; }
        public void setApiToken(String apiToken) { this.apiToken = apiToken; }
    }
    public static class Confluence {
        private String baseUrl;
        private String username;
        private String apiToken;
        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getApiToken() { return apiToken; }
        public void setApiToken(String apiToken) { this.apiToken = apiToken; }
    }
    public static class Blazemeter {
        private String baseUrl;
        private String apiKey;
        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
        public String getApiKey() { return apiKey; }
        public void setApiKey(String apiKey) { this.apiKey = apiKey; }
    }

    // Example: Provide WebClient beans for integrations
    @Configuration
    public static class IntegrationWebClients {
        @Autowired
        private IntegrationProperties integrationProperties;

        @Bean
        public WebClient rallyWebClient() {
            return WebClient.builder()
                .baseUrl(integrationProperties.getRally().getBaseUrl())
                .defaultHeader("ZSESSIONID", integrationProperties.getRally().getApiKey())
                .build();
        }
        @Bean
        public WebClient sonarqubeWebClient() {
            return WebClient.builder()
                .baseUrl(integrationProperties.getSonarqube().getBaseUrl())
                .defaultHeader("Authorization", "Bearer " + integrationProperties.getSonarqube().getToken())
                .build();
        }
        @Bean
        public WebClient jenkinsWebClient() {
            return WebClient.builder()
                .baseUrl(integrationProperties.getJenkins().getBaseUrl())
                .defaultHeader("Authorization", "Basic " + java.util.Base64.getEncoder().encodeToString(
                    (integrationProperties.getJenkins().getUsername() + ":" + integrationProperties.getJenkins().getApiToken()).getBytes()
                ))
                .build();
        }
        @Bean
        public WebClient confluenceWebClient() {
            return WebClient.builder()
                .baseUrl(integrationProperties.getConfluence().getBaseUrl())
                .defaultHeaders(headers -> {
                    headers.setBasicAuth(
                        integrationProperties.getConfluence().getUsername(),
                        integrationProperties.getConfluence().getApiToken()
                    );
                })
                .build();
        }
        @Bean
        public WebClient blazemeterWebClient() {
            return WebClient.builder()
                .baseUrl(integrationProperties.getBlazemeter().getBaseUrl())
                .defaultHeader("x-api-key", integrationProperties.getBlazemeter().getApiKey())
                .build();
        }
    }

    // Add to pom.xml:
    // <dependency>
    //   <groupId>org.springframework.boot</groupId>
    //   <artifactId>spring-boot-starter-webflux</artifactId>
    // </dependency>
}
