# Room Management System

ระบบจัดการห้องพักสำหรับโรงแรม / Hotel Room Management System

## Tech Stack

**Frontend**
- React 18 + Vite + TypeScript
- TailwindCSS + Ant Design
- TanStack Query (React Query)
- Zustand (State Management)
- React Hook Form + Zod
- FullCalendar
- Axios
- i18next (TH/EN)

**Backend**
- Java 17 + Spring Boot 3.2
- Spring Security + JWT
- Spring Data JPA + Hibernate
- PostgreSQL + Flyway
- Springdoc OpenAPI (Swagger)

## Quick Start

### 1. Database (Docker)
```bash
docker-compose up postgres -d
```

### 2. Backend
```bash
cd room-management-be
./mvnw spring-boot:run
```
Backend runs at http://localhost:8080
Swagger UI: http://localhost:8080/swagger-ui.html

### 3. Frontend
```bash
cd room-management-fe
npm install
npm run dev
```
Frontend runs at http://localhost:3000

## Default Login
| Username   | Password  | Role         |
|------------|-----------|--------------|
| admin      | admin123  | Admin        |
| manager    | admin123  | Manager      |
| frontdesk  | admin123  | Front Desk   |
| housekeeper| admin123  | Housekeeping |

## Project Structure

```
room-management/
├── docker-compose.yml
├── room-management-fe/          # React Frontend
│   ├── src/
│   │   ├── components/          # Layout, common UI
│   │   ├── pages/               # Dashboard, Rooms, Bookings, ...
│   │   ├── services/            # API clients
│   │   ├── store/               # Zustand stores
│   │   ├── types/               # TypeScript types
│   │   ├── i18n/                # TH/EN translations
│   │   └── utils/               # Helpers
│   └── ...
└── room-management-be/          # Spring Boot Backend
    └── src/main/java/com/hotel/roommanagement/
        ├── controller/          # REST controllers
        ├── service/             # Business logic
        ├── entity/              # JPA entities
        ├── repository/          # Spring Data repos
        ├── dto/                 # Request/Response DTOs
        ├── security/            # JWT auth
        ├── config/              # Spring config
        └── exception/           # Error handling
```

## Modules

| Module          | Description                                  |
|-----------------|----------------------------------------------|
| Dashboard       | KPI stats, revenue charts, occupancy rate    |
| Room Management | CRUD rooms, status management                |
| Bookings        | Create/manage bookings, calendar view        |
| Front Desk      | Check-in/out, folio management, charges      |
| Housekeeping    | Room cleaning status updates                 |
| Billing         | Payment management, receipts                 |
| Reports         | Revenue reports, booking trends              |
| User Management | RBAC - Admin, Manager, Front Desk, HK        |

## Room State Machine

```
VACANT → RESERVED → OCCUPIED → DIRTY → CLEAN → VACANT
                  ↘ MAINTENANCE ↗
```

## API Documentation

Swagger UI available at: http://localhost:8080/swagger-ui.html
