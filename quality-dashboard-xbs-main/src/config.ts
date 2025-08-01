// src/config.ts
// Centralized config for integration URLs and environment-specific settings

const config = {
  apiBaseUrl: '/api',
  sonarCloudUrl: 'https://sonarcloud.io/summary/overall?id=vishwaskale_quality-dashboard-xbs&branch=main',
  // Add other integration URLs as needed
  // rallyUrl: '',
  // confluenceUrl: '',
  // blazemeterUrl: '',
};

export default config;

// Helper to build integration endpoints
export const INTEGRATION_URLS = {
  sonarqubeMeasures: (projectKey: string) => `${config.apiBaseUrl}/integrations/sonarqube/measures/${projectKey}`,
  jenkinsJob: (jobName: string) => `${config.apiBaseUrl}/integrations/jenkins/job/${jobName}`,
  // rallyUserStory: (formattedId: string) => `${config.apiBaseUrl}/integrations/rally/userstory/${formattedId}`,
  // confluencePage: (pageId: string) => `${config.apiBaseUrl}/integrations/confluence/page/${pageId}`,
  // blazemeterTest: (testId: string) => `${config.apiBaseUrl}/integrations/blazemeter/test/${testId}`,
};
