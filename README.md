# CareerConnect – Smart Job Portal

CareerConnect is a recruitment web application designed to connect job seekers and recruiters through a centralized platform. It simplifies job discovery, candidate management, and application tracking through a modern and responsive user interface.

## Project Overview

The project aims to simplify the recruitment process by providing a single platform where job seekers can explore career opportunities and recruiters can manage job postings and candidate applications.

## Problem Statement

Traditional recruitment processes often involve multiple platforms, manual application tracking, and difficulties in managing candidate information. CareerConnect brings these recruitment activities together in a centralized web application.

## Key Features

### Job Seeker Module

- User registration and login
- Browse available job opportunities
- Search and filter job listings
- View detailed job descriptions
- Apply for jobs
- Track application status
- Manage user profiles

### Recruiter Module

- Create and manage job postings
- View candidate applications
- Update application status
- Shortlist or reject candidates
- Manage recruitment activities

### Admin Module

- Admin dashboard
- User management interface
- Job listing management
- Platform statistics
- Recruitment activity monitoring

### Additional Features

- Responsive user interface
- Role-based navigation
- Protected frontend routes
- Authentication context
- API service layer
- Sample data for demonstration

## Technology Stack

| Category | Technology |
|----------|------------|
| Frontend | React.js |
| Programming Languages | JavaScript, TypeScript |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| State Management | React Context API |
| Version Control | Git, GitHub |
| AI Development Tool | Bolt.new |
| Development Environment | VS Code |
| Deployment | Cloud Hosting |

## System Architecture

```mermaid
flowchart TD
    A[Job Seeker] --> D[Frontend - React TypeScript Tailwind CSS]
    B[Recruiter] --> D
    C[Admin] --> D

    D <-->|REST APIs and JSON| E[Backend - Node.js and Express.js]

    E --> F[Authentication - JWT and bcrypt]
    E --> G[Job Management]
    E --> H[Application Management]
    E --> I[Role-Based Authorization]

    F --> J[(MongoDB Atlas)]
    G --> J
    H --> J
    I --> J
```

## Project Structure

```text
smart-job-portal/
│
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── package.json
├── tailwind.config.js
├── vite.config.ts
├── tsconfig.json
├── vercel.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- VS Code

### 1. Clone the Repository

```bash
git clone https://github.com/paasapunani/smart-job-portal.git
```

### 2. Navigate to the Project Directory

```bash
cd smart-job-portal
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Application

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

### 5. Create a Production Build

```bash
npm run build
```

## Data and API Integration

The application includes an API service layer and demo-data functionality for demonstrating recruitment workflows.

Persistent database storage and external backend services can be integrated through the API layer. Backend authentication and authorization must be verified before production use.

## AI-Assisted Development

Bolt.new was used to accelerate application development through AI-assisted code generation, user interface design, component creation, and project structuring.

Git and GitHub were used for source code management and version control.

## Project Impact

- Simplifies job discovery and recruitment workflows.
- Centralizes job postings and candidate applications.
- Provides role-based interfaces for different users.
- Improves the organization of recruitment activities.
- Demonstrates modern web application development practices.

## Learning Outcomes

- React.js and TypeScript development
- Component-based application architecture
- Responsive web design using Tailwind CSS
- Authentication flow and protected routes
- API integration concepts
- Git and GitHub version control
- AI-assisted software development
- Cloud application deployment

## Future Enhancements

- Persistent MongoDB database integration.
- Node.js and Express.js backend integration where required.
- Resume upload and management.
- AI-powered job recommendations.
- Automated email notifications.
- Advanced recruitment analytics.
- Enhanced authentication and security.

## Project Demonstration

The application is deployed on a cloud platform.

A live demonstration is available upon request for recruitment, interviews, and technical evaluation purposes.

## Author

**Paasapu Nani**

B.Tech – Computer Science and Engineering (AIML)

GLA University | Batch 2027

- GitHub: https://github.com/paasapunani
- LinkedIn: https://www.linkedin.com/in/paasapu-nani-8861862a7
