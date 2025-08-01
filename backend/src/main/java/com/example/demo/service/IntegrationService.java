package com.example.demo.service;

import com.example.demo.model.Integration;
import com.example.demo.repository.IntegrationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class IntegrationService {
    @Autowired
    private IntegrationRepository integrationRepository;

    public List<Integration> getAllIntegrations() {
        return integrationRepository.findAll();
    }

    public Optional<Integration> getIntegration(Long id) {
        return integrationRepository.findById(id);
    }

    public Integration saveIntegration(Integration integration) {
        return integrationRepository.save(integration);
    }

    public void deleteIntegration(Long id) {
        integrationRepository.deleteById(id);
    }
}
