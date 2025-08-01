# Quality Engineering Dashboard Backend

This is a Spring Boot backend for the Quality Engineering dashboard. It provides REST APIs to aggregate and serve metrics from various sources (Confluence, Jira, SonarQube, Blazemeter, Jenkins, etc.) and supports manual data entry via an admin module. The backend uses PostgreSQL as its database.

## Features
- REST endpoints for:
  - Automation pass rate
  - Code coverage
  - Tech debt
  - Security vulnerability counts
  - Performance test results (throughput, etc.)
  - Build breaker status
  - Environment-based deployment status
- Integration with external APIs (Confluence, Jira, SonarQube, Blazemeter, Jenkins)
- Admin module for manual data entry
- Authentication and authorization

## Getting Started

1. **Configure PostgreSQL**
   - Set your PostgreSQL connection details in `src/main/resources/application.properties`.
2. **Build and Run**
   - `./mvnw spring-boot:run`

## Development
- Java 17+
- Spring Boot 3.x
- PostgreSQL

---

For frontend and full-stack integration, see the main project README.
