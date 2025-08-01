# Quality Engineering Dashboard Backend - Usage Guide

## Prerequisites
- Java 17 or newer installed
- VS Code (recommended for development)
- (Optional) Postman or curl for API testing

## 1. Open the Project in VS Code
- Open VS Code.
- Use `File > Open Folder...` and select the `/backend` directory of this project.
- VS Code will detect the Maven project and suggest installing the Java Extension Pack (if not already installed). Install it for best experience.

## 2. Build the Project
- Open the VS Code terminal (`Ctrl+`` or `Cmd+`` on Mac).
- Run:
  ```sh
  ./mvnw clean package
  ```
- This will download dependencies and build the project.

## 3. Run the Application
- In the terminal, run:
  ```sh
  ./mvnw spring-boot:run
  ```
- The backend will start on `http://localhost:8080` by default.

## 4. Access the H2 Database Console (for development)
- Visit `http://localhost:8080/h2-console` in your browser.
- JDBC URL: `jdbc:h2:mem:qe_dashboard`
- User: `sa` (no password)

## 5. Test the API Endpoints
- Example endpoints:
  - `GET /api/metrics/automation-pass-rate`
  - `GET /api/metrics/code-coverage`
  - `POST /api/admin/manual-entry` (for manual data entry)
- Use Postman, curl, or your React frontend to interact with these endpoints.

## 6. Authentication
- By default, Spring Security is enabled. On first run, a random password is generated for the `user` account and printed in the console.
- Use this password for basic authentication when accessing secured endpoints.

## 7. Customization
- To add integrations (Jira, SonarQube, etc.), implement the logic in the respective controller/service classes.
- To persist manual entries, add JPA entities and repositories.

## 8. Stopping the Application
- Press `Ctrl+C` in the terminal to stop the backend server.

---

For frontend setup and integration, see the main project README or the frontend folder.
