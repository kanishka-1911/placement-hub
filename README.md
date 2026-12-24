# Placement Hub

A web-based placement management platform designed to simplify and organise the campus placement process for students and placement administrators.

Placement Hub helps students explore job opportunities, check their eligibility, apply for jobs, and track their application status. Administrators can manage job postings and monitor student applications through a centralised platform.

## Features

### Student
- **Authentication:** Secure registration and login using JWT-based authentication.
- **Job Listings:** View available job opportunities and company details.
- **Eligibility Checking:** Check eligibility based on CGPA, department, graduation year, backlogs, and required skills.
- **Job Applications:** Apply for eligible job opportunities.
- **Application Tracking:** View submitted applications and their current status.
- **Profile Management:** Maintain academic and personal profile details.

### Admin
- **Job Management:** Manage company and job information.
- **Application Management:** View applications submitted for job openings.
- **Status Updates:** Update application statuses such as Applied, Shortlisted, Selected, and Rejected.

### Security
- Password encryption using BCrypt.
- JWT-based authentication.
- Role-based access control for Students and Admins.
- Protected API endpoints.

## Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Java, Spring Boot |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL |
| Frontend | React.js, Vite |
| API Communication | REST APIs, Axios |
| Routing | React Router DOM |
| Icons | Lucide React |
| API Testing | Postman |
| Version Control | Git, GitHub |

## Project Structure

```text
placement-hub/
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/placementhub/placementhub/
│       │       ├── controller/
│       │       ├── dto/
│       │       ├── entity/
│       │       ├── exception/
│       │       ├── repository/
│       │       ├── security/
│       │       └── service/
│       │
│       └── resources/
│           └── application.properties
│
├── placement-hub-frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── pom.xml
└── README.md
```

## Database Design

The application uses MySQL to store and manage placement-related information.

The core entities include:

- **Users:** Stores login credentials and user roles.
- **Student Profiles:** Stores academic and student information.
- **Companies:** Stores company details.
- **Jobs:** Stores job descriptions, eligibility criteria, and application deadlines.
- **Applications:** Maintains student job applications and their statuses.

### Entity Relationship Overview

```text
Users
  |
  | 1 : 0..1
  |
Student Profiles
  |
  | 1 : Many
  |
Applications
  |
  | Many : 1
  |
Jobs
  |
  | Many : 1
  |
Companies
```

## REST API Overview

The backend exposes REST APIs that allow the React frontend to communicate with the Spring Boot application.

| Module | Endpoint | Method |
|---|---|---|
| Authentication | `/api/auth/register` | POST |
| Authentication | `/api/auth/login` | POST |
| Jobs | `/api/jobs` | GET |
| Job Details | `/api/jobs/{id}` | GET |
| Eligibility | `/api/student/jobs/{jobId}/eligibility` | GET |
| Eligible Jobs | `/api/student/jobs/eligible` | GET |
| Apply for Job | `/api/student/applications` | POST |
| My Applications | `/api/student/applications` | GET |
| Admin Applications | `/api/admin/applications/job/{jobId}` | GET |
| Update Application Status | `/api/admin/applications/{applicationId}/status` | PUT |

## Getting Started

### Prerequisites

Make sure the following are installed:

- Java 21 or later
- MySQL
- Node.js and npm
- Git
- An IDE such as Eclipse or IntelliJ IDEA

### 1. Clone the Repository

```bash
git clone https://github.com/kanishka-1911/placement-hub.git
cd placement-hub
```

### 2. Configure the Database

Create a MySQL database:

```sql
CREATE DATABASE placement_hub;
```

Configure your database connection in `src/main/resources/application.properties`.

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/placement_hub
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

Add the required JWT configuration according to the backend application settings. Do not commit actual passwords, secret keys, or other credentials.

### 3. Run the Backend

From the project root:

```bash
./mvnw spring-boot:run
```

On Windows:

```bash
mvnw.cmd spring-boot:run
```

The backend will run at:

```text
http://localhost:8080
```

### 4. Run the Frontend

Open another terminal:

```bash
cd placement-hub-frontend
npm install
```

Create a `.env` file inside `placement-hub-frontend`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Application Workflow

1. A student registers and logs in.
2. The student completes their profile with academic details.
3. Available job opportunities are displayed.
4. The system checks eligibility against the job requirements.
5. Eligible students can apply for jobs.
6. Students can track their application statuses.
7. Administrators can review applications and update their statuses.

## Future Enhancements

- Email notifications for application status updates.
- Resume upload and management.
- Advanced job search and filtering.
- Placement statistics and analytics dashboard.
- Interview scheduling and notifications.

## Author

**Kanishka M**

Artificial Intelligence and Data Science

GitHub: [kanishka-1911](https://github.com/kanishka-1911)

---

*Placement Hub — Making campus placements more organised and accessible.*
