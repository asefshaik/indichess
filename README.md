# IndiChess

IndiChess is a modern, microservices-based chess application featuring a futuristic React frontend and a robust Spring Boot backend.

## 🏗 Architecture

The system follows a microservices architecture managed by Netflix Eureka for service discovery and Spring Cloud Gateway for API routing.

```mermaid
graph TD
    Client[React Frontend] --> Gateway[API Gateway :8083]
    Gateway --> Auth[User Service :8082]
    Gateway --> Game[Match Service :8081]
    Auth --> Registry[Eureka Server :8761]
    Game --> Registry
    Gateway --> Registry
```

### Modules
- **Eureka Server**: Service Registry (Port 8761).
- **API Gateway**: Unified entry point (Port 8083). Handles routing and CORS.
- **User Service**: Manages Authentication, User Profiles (Port 8082).
- **Match Service**: Handles Game Logic, matchmaking (Port 8081).
- **Frontend**: React application with modern UI (Port 3000).

## 🛠 Tech Stack

- **Frontend**: React, Framer Motion, Lucide React, Axios.
- **Backend**: Java 17, Spring Boot 3.x, Spring Cloud (Eureka, Gateway), MySQL.
- **Database**: MySQL.

## 🚀 How to Run

### Backend
1.  **Eureka Server**:
    ```bash
    cd backend/eureka-server
    mvn spring-boot:run
    ```
2.  **User Service**:
    ```bash
    cd backend/user-service
    mvn spring-boot:run
    ```
3.  **Match Service**:
    ```bash
    cd backend/match-service
    mvn spring-boot:run
    ```
4.  **API Gateway**:
    ```bash
    cd backend/api-gateway
    mvn spring-boot:run
    ```

Ensure services start in this order: Eureka -> Others -> Gateway.

### Frontend
1.  **Install Dependencies**:
    ```bash
    cd indichessfrontend
    npm install
    ```
2.  **Start Application**:
    ```bash
    npm start
    ```
    Access at `http://localhost:3000`.

## 🌐 API Routing (Port 8083)

| Path            | Service       | Description       |
| :-------------- | :------------ | :---------------- |
| `/auth/**`      | User Service  | Auth endpoints    |
| `/user/**`      | User Service  | User profiles     |
| `/game/**`      | Match Service | Game logic        |
| `/ws/**`        | Match Service | Websockets        |
