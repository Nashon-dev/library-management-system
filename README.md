# Library Management System

A full-stack Library Management System built with React, TypeScript, NestJS, Prisma ORM, and PostgreSQL. The application allows users to browse books, manage personal reading lists, submit borrowing requests, and reserve study spaces. Librarians have access to administrative functionality for managing library resources and requests.

## Features

### Book Catalogue
- Browse available books.
- Search books by title or author.
- Filter books by genre.
- View individual book details.
- Support pagination when retrieving books.
- Librarian-controlled book management.

### User Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control for PATRON and LIBRARIAN users.
- Protected frontend routes.
- Role-restricted backend operations.

### Reading List
- Add books to a personal reading list.
- Update and remove reading-list entries.
- Prevent duplicate entries.
- Persist reading-list data across page reloads using local storage.

### Borrowing Requests
- Submit requests to borrow books.
- Track borrowing request information and status.
- Librarian access to borrowing-request management.
- Calculate overdue fines based on the return date and daily fine rate.

### Study Space Booking
- View available study spaces.
- Submit study-space booking requests.
- Validate booking start and end times.
- Prevent overlapping bookings for the same study space.
- View bookings through a weekly calendar.
- Navigate between previous, current, and upcoming weeks.

### Planned Improvement
- Password recovery through a secure, time-limited password-reset link sent to the user's registered email address.

## Technologies Used

### Frontend
- React
- JavaScript
- Vite
- React Router
- Axios
- CSS

### Backend
- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL (hosted on Neon)
- JSON Web Tokens (JWT)
- Passport.js
- bcrypt
- class-validator

### Testing and Development
- Jest
- Supertest
- TypeScript
- Git and GitHub

## Database Schema

The database includes the following main models:

- **User:** Stores user information, credentials, and roles (PATRON or LIBRARIAN).
- **Genre:** Stores book genres.
- **Book:** Stores book information and references its genre.
- **BorrowRequest:** Stores borrowing requests, their statuses, due dates, return dates, and fine amounts.
- **Space:** Stores available study spaces.
- **Booking:** Stores study-space reservations, including the user, space, start time, end time, and booking status.

## Schema Decisions

The Book model references the Genre model through a foreign key (`genreId`) instead of embedding genre information directly inside each book record.

This relational approach avoids unnecessary duplication because multiple books can belong to the same genre. It also makes genre management easier: a genre can be updated in one place without changing every associated book record.

The relationship is one-to-many: one genre can have many books, while each book belongs to one genre.

The borrowing and booking models also use relationships to associate requests and reservations with their respective users and resources.

## API Endpoints

The backend exposes RESTful API endpoints for authentication, books, genres, borrowing requests, and study-space bookings.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new patron account |
| POST | `/auth/login` | Authenticate a user and receive a JWT |

### Books

| Method | Endpoint | Description |
|---|---|---|
| POST | `/books` | Create a book (LIBRARIAN only) |
| GET | `/books` | Retrieve books with filtering and pagination |
| GET | `/books/:id` | Retrieve a book by ID |
| PATCH | `/books/:id` | Update a book (LIBRARIAN only) |
| DELETE | `/books/:id` | Delete a book (LIBRARIAN only) |

The GET `/books` endpoint supports:

- `search`: Search by book title or author.
- `genreId`: Filter by genre.
- `page`: Specify the page number.
- `limit`: Specify the number of records per page.

Example:

`/books?search=Clean&genreId=4&page=1&limit=10`

### Genres

| Method | Endpoint | Description |
|---|---|---|
| POST | `/genres` | Create a genre |
| GET | `/genres` | Retrieve all genres |
| GET | `/genres/:id` | Retrieve a genre by ID |
| PATCH | `/genres/:id` | Update a genre |
| DELETE | `/genres/:id` | Delete a genre |

### Borrowing Requests

| Method | Endpoint | Description |
|---|---|---|
| POST | `/borrow-requests` | Submit a borrowing request |
| GET | `/borrow-requests` | Retrieve borrowing requests (LIBRARIAN only) |
| PATCH | `/borrow-requests/:id` | Update a borrowing request (LIBRARIAN only) |

### Study Space Bookings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/bookings/spaces` | Retrieve available study spaces |
| POST | `/bookings` | Create a study-space booking |
| GET | `/bookings/calendar` | Retrieve bookings within a date range |
| GET | `/bookings` | Retrieve all bookings (LIBRARIAN only) |

The calendar endpoint accepts `startDate` and `endDate` query parameters.

Example:

`/bookings/calendar?startDate=2026-12-14T00:00:00.000Z&endDate=2026-12-21T00:00:00.000Z`

## Authentication and Authorization

The application uses JWT-based authentication.

- Passwords are hashed using bcrypt before storage.
- Newly registered users receive the PATRON role by default.
- Valid login credentials generate a JWT access token.
- Protected endpoints require a valid access token.
- Book management operations require the LIBRARIAN role.
- Borrowing-request and booking administration is restricted to librarians where applicable.

Protected requests must include the following HTTP header:

`Authorization: Bearer YOUR_ACCESS_TOKEN`

## Input Validation and Error Handling

The backend uses NestJS ValidationPipe together with class-validator DTOs to validate incoming request data.

Invalid or unexpected fields are rejected. The booking service also validates time ranges, checks that the requested study space exists, and prevents overlapping bookings.

## Testing

The backend uses Jest for unit testing.

The test suite covers:

- Authentication controller and service.
- Booking creation and validation.
- Prevention of overlapping bookings.
- Exclusion of cancelled bookings from booking conflict checks.
- Fine calculations for late book returns.
- Invalid dates and negative fine rates.

Run all backend tests:

```bash
cd api
npm test -- --runInBand
```

Run backend tests with coverage:

```bash
npm run test:cov
```

## Environment Configuration

### Backend

Create an `.env` file inside the `api` directory using `.env.example` as a template.

Configure the following variables:

- `DATABASE_URL`: PostgreSQL connection URL.
- `DIRECT_URL`: Direct PostgreSQL connection URL for migrations.
- `JWT_SECRET`: A strong secret used to sign authentication tokens.

### Frontend

Create a `.env` file inside the `client` directory.

Configure:

```env
VITE_API_URL=http://localhost:3000
```

For deployment, replace the local API address with the publicly accessible backend URL.

Do not commit actual credentials or secrets to version control.

## Running the Application Locally

### 1. Clone the repository

```bash
git clone https://github.com/Nashon-dev/library-management-system.git
cd library-management-system
```

### 2. Set up the backend

```bash
cd api
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

The API runs at:

`http://localhost:3000`

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
```

Configure the frontend `.env` file with the backend API URL, then run:

```bash
npm run dev
```

The Vite development server will display the frontend URL in the terminal, normally:

`http://localhost:5173`

## Production Builds

### Backend

```bash
cd api
npm install
npx prisma generate
npm run build
```

### Frontend

```bash
cd client
npm install
npm run build
```

The frontend production files are generated in the `client/dist` directory.

## Project Structure

```text
library-management-system/
├── api/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── auth/
│   │   ├── books/
│   │   ├── genres/
│   │   ├── borrow-requests/
│   │   ├── bookings/
│   │   ├── prisma/
│   │   └── app.module.ts
│   ├── test/
│   ├── .env.example
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── .env
│   └── package.json
├── README.md
├── DEPLOYMENT.md
└── CONTRIBUTIONS.md
```

## Deployment

Deployment instructions, environment variables, database migration steps, and hosting configuration will be documented in `DEPLOYMENT.md`.

## Repository

GitHub: https://github.com/Nashon-dev/library-management-system

## Author

Developed as a full-stack library management capstone project.
