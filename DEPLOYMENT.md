# Deployment Guide

This document describes how to configure and deploy the Library Management System frontend and backend.

## 1. Application Architecture

The application consists of three main components:

- **Frontend:** React application built with Vite.
- **Backend:** NestJS REST API.
- **Database:** PostgreSQL hosted on Neon.

The frontend communicates with the backend through HTTP requests. The backend uses Prisma ORM to communicate with PostgreSQL.

## 2. Prerequisites

Before deployment, ensure you have:

- A GitHub account with access to the project repository.
- A PostgreSQL database.
- A backend hosting provider that supports Node.js applications.
- A frontend hosting provider that supports static websites.
- Access to the required environment variables.

## 3. Database Configuration

The application uses PostgreSQL.

Configure the following environment variables in the backend hosting environment:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection URL used by the application |
| `DIRECT_URL` | Direct PostgreSQL connection URL used for migrations |
| `JWT_SECRET` | Secret used to sign JWT authentication tokens |

Never expose database credentials or JWT secrets in source code or public repositories.

## 4. Backend Deployment

The backend is located in the `api` directory.

### Build commands

```bash
npm install
npx prisma generate
npm run build
```

### Production start command

```bash
npx prisma migrate deploy && node dist/main.js
```

The production environment must contain the required database connection variables and JWT secret.

The backend hosting provider should expose the application through a public HTTPS URL.

### CORS Configuration

Configure the backend to allow requests from the deployed frontend origin.

The production frontend URL should be added to the backend CORS configuration.

Do not rely on unrestricted CORS in production.

## 5. Frontend Deployment

The frontend is located in the `client` directory.

### Environment configuration

Configure the following environment variable in the frontend hosting provider:

```env
VITE_API_URL=https://YOUR-BACKEND-DOMAIN
```

Replace the example value with the actual deployed backend URL.

### Build command

```bash
npm install
npm run build
```

### Output directory

```text
dist
```

Configure the frontend hosting provider to publish the contents of the `dist` directory.

For client-side routing, configure a fallback so that application routes are served through `index.html`.

## 6. Database Migrations

Apply existing Prisma migrations during production deployment using:

```bash
npx prisma migrate deploy
```

Do not use `prisma migrate dev` against the production database.

Generate the Prisma client during the backend build process.

## 7. Post-Deployment Verification

After deployment, verify the following:

- The frontend loads successfully.
- The backend API is publicly reachable.
- The frontend can communicate with the backend.
- User registration works.
- User login works.
- Book catalogue browsing and searching work.
- Reading-list functionality works.
- Borrowing requests can be submitted.
- Study-space bookings can be created.
- Overlapping bookings are rejected.
- The weekly booking calendar displays booking information.
- Protected routes require authentication.

## 8. Security Considerations

- Keep database credentials private.
- Use a strong JWT secret.
- Use HTTPS for public application access.
- Do not expose private environment variables in frontend code.
- Restrict administrative operations through backend role-based authorization.
- Apply database migrations through the production deployment process.

## 9. Deployment URLs

Complete this section after deployment.

| Component | Public URL |
|---|---|
| Frontend | To be added after deployment |
| Backend API | To be added after deployment |
| GitHub Repository | https://github.com/Nashon-dev/library-management-system |

## 10. Deployment Status

Deployment instructions are documented here. Public deployment URLs and final verification results should be added after the application has been deployed and tested.