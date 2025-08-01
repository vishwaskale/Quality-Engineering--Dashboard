package com.example.demo.model;

import jakarta.persistence.*;

@Entity
public class Integration {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String type; // Jenkins, SonarQube, etc.
    private String url;
    private String token;
    private String sonarOrg;
    private String sonarBranch;
    private String sonarProjectKey;
    private String jenkinsJobName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    @com.fasterxml.jackson.annotation.JsonBackReference // Prevent infinite recursion
    private Project project;

    public Integration() {}
    public Integration(String name, String type, String url, String token) {
        this.name = name;
        this.type = type;
        this.url = url;
        this.token = token;
    }
    public Integration(String name, String type, String url, String token, String sonarOrg, String sonarBranch) {
        this.name = name;
        this.type = type;
        this.url = url;
        this.token = token;
        this.sonarOrg = sonarOrg;
        this.sonarBranch = sonarBranch;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getSonarOrg() { return sonarOrg; }
    public void setSonarOrg(String sonarOrg) { this.sonarOrg = sonarOrg; }
    public String getSonarBranch() { return sonarBranch; }
    public void setSonarBranch(String sonarBranch) { this.sonarBranch = sonarBranch; }
    public String getSonarProjectKey() { return sonarProjectKey; }
    public void setSonarProjectKey(String sonarProjectKey) { this.sonarProjectKey = sonarProjectKey; }
    public String getJenkinsJobName() { return jenkinsJobName; }
    public void setJenkinsJobName(String jenkinsJobName) { this.jenkinsJobName = jenkinsJobName; }
    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }
}
