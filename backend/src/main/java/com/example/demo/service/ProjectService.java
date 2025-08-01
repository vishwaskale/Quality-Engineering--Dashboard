package com.example.demo.service;

import com.example.demo.model.Integration;
import com.example.demo.model.Project;
import com.example.demo.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProjectService {
    @Autowired
    private ProjectRepository projectRepository;

    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    public Optional<Project> getProject(Long id) {
        return projectRepository.findById(id);
    }

    public Project saveProject(Project project) {
        System.out.println("Saving project: " + project);
        if (project.getIntegrations() != null) {
            for (Integration integration : project.getIntegrations()) {
                System.out.println("  Integration: " + integration);
            }
        }
        return projectRepository.save(project);
    }

    public void deleteProject(Long id) {
        projectRepository.deleteById(id);
    }
}
