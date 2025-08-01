package com.example.demo.model;

import jakarta.persistence.*;
import java.util.List;

@Entity
public class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<Integration> integrations;
    private String sonarProjectKey;
    private String jenkinsJobName;

    public Project() {}
    public Project(String name, List<Integration> integrations, String sonarProjectKey, String jenkinsJobName) {
        this.name = name;
        this.integrations = integrations;
        this.sonarProjectKey = sonarProjectKey;
        this.jenkinsJobName = jenkinsJobName;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public List<Integration> getIntegrations() { return integrations; }
    public void setIntegrations(List<Integration> integrations) { this.integrations = integrations; }
    public String getSonarProjectKey() { return sonarProjectKey; }
    public void setSonarProjectKey(String sonarProjectKey) { this.sonarProjectKey = sonarProjectKey; }
    public String getJenkinsJobName() { return jenkinsJobName; }
    public void setJenkinsJobName(String jenkinsJobName) { this.jenkinsJobName = jenkinsJobName; }

    @Override
    public String toString() {
        return "Project{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", sonarProjectKey='" + sonarProjectKey + '\'' +
                ", jenkinsJobName='" + jenkinsJobName + '\'' +
                ", integrations=" + integrations +
                '}';
    }
}
