# Library Management System

A RESTful backend API for managing a library, built with NestJS, TypeScript, Prisma ORM, and PostgreSQL.

## Technologies Used

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL (hosted on Neon)
- JSON Web Tokens (JWT)
- Passport.js
- bcrypt
- class-validator

## Database Schema

The database contains three main models:

- **User:** Stores library users, their credentials, and roles (PATRON or LIBRARIAN).
- **Genre:** Stores book genres.
- **Book:** Stores book information and references its genre.

## Schema Decisions

The Book model references the Genre model through a foreign key (`genreId`) instead of embedding genre information directly inside each book record.

This relational approach avoids unnecessary duplication because multiple books can belong to the same genre. It also makes genre management easier: a genre can be updated in one place without changing every associated book record.

The relationship is one-to-many: one genre can have many books, while each book belongs to one genre.

## Database Seeding

The Prisma seed script creates four genres and fifteen sample books distributed across those genres.

## API Endpoints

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
- `genreId`: Filter books by genre.
- `page`: Specify the page number.
- `limit`: Specify the number of records per page.

Example: `/books?search=Clean&genreId=4&page=1&limit=10`

### Genres

| Method | Endpoint | Description |
|---|---|---|
| POST | `/genres` | Create a genre |
| GET | `/genres` | Retrieve all genres |
| GET | `/genres/:id` | Retrieve a genre by ID |
| PATCH | `/genres/:id` | Update a genre |
| DELETE | `/genres/:id` | Delete a genre |

## Authentication and Authorization

The application uses JWT-based authentication.

- Passwords are hashed using bcrypt before storage.
- Newly registered users receive the PATRON role by default.
- Valid login credentials generate a JWT access token.
- Book creation, updating, and deletion require authentication and the LIBRARIAN role.
- Public book retrieval endpoints do not require authentication.

Protected requests must include the following HTTP header:

`Authorization: Bearer YOUR_ACCESS_TOKEN`

## Input Validation

The application uses NestJS ValidationPipe together with class-validator DTOs to validate incoming request data and reject invalid or unexpected fields.

## Environment Configuration

Create an `.env` file inside the `api` directory using `.env.example` as a template.

Configure the following variables:

- `DATABASE_URL`: PostgreSQL connection URL.
- `DIRECT_URL`: Direct PostgreSQL connection URL for migrations.
- `JWT_SECRET`: A strong secret used to sign authentication tokens.

Do not commit actual credentials or secrets to version control.

## Running the API

Navigate to the API directory:

```bash
cd api
```

Install dependencies:

```bash
npm install
```

Generate the Prisma client:

```bash
npx prisma generate
```

Apply existing migrations:

```bash
npx prisma migrate deploy
```

Seed the database:

```bash
npx prisma db seed
```

Start the development server:

```bash
npm run start:dev
```

The API runs at:

`http://localhost:3000`

## Project Structure

```text
library-management-system/
├── README.md
└── api/
    ├── prisma/
    │   ├── schema.prisma
    │   └── seed.ts
    ├── src/
    │   ├── auth/
    │   ├── books/
    │   ├── genres/
    │   ├── prisma/
    │   └── app.module.ts
    ├── .env.example
    └── package.json
```