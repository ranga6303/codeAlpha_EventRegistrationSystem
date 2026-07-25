# Event Registration System

This is a backend event registration system built with Node.js, Express.js, SQLite, JWT authentication, and bcrypt password hashing.

The project allows users to create accounts, log in, view events, register for events, and cancel registrations. Organizers can create new events. The system also checks event capacity so users cannot register after an event is full.

## How The Project Works

1. A user creates an account with name, email, and password.
2. The password is hashed using bcrypt before saving it in the database.
3. The user logs in with email and password.
4. The server returns a JWT token after successful login.
5. The user sends this token in the `Authorization` header to access protected routes.
6. Organizers can create events.
7. Normal users can register for events.
8. The system prevents the same user from registering twice for the same event.
9. The system checks event capacity before allowing registration.
10. When a registration is cancelled, that seat becomes available again.

## Features

- User registration
- User login
- Password hashing with bcrypt
- JWT-based authentication
- Organizer role for event creation
- Create events
- List all events
- View event details
- Register for an event
- Prevent duplicate registration
- Prevent registration when an event is full
- Cancel registration
- List logged-in user's registrations
- Basic request validation

## Tech Stack

- Node.js
- Express.js
- SQLite
- bcrypt
- jsonwebtoken
- express-validator
- dotenv

## Folder Structure

```text
EventRegistrationSystem/
  config/
    db.js
  controllers/
    authController.js
    eventController.js
    registrationController.js
    userController.js
  middleware/
    authMiddleware.js
    validateRequest.js
  models/
    eventModel.js
    registrationModel.js
    userModel.js
  routes/
    authRoutes.js
    eventRoutes.js
    registrationRoutes.js
    userRoutes.js
  server.js
  package.json
  .env.example
  README.md
```

## Database Tables

The SQLite database is created automatically when the server starts.

### Users

Stores user account details.

Fields:

- `id`
- `name`
- `email`
- `password_hash`
- `role`
- `created_at`

### Events

Stores event details.

Fields:

- `id`
- `title`
- `description`
- `date`
- `location`
- `capacity`
- `created_at`

### Registrations

Stores which user registered for which event.

Fields:

- `id`
- `user_id`
- `event_id`
- `status`
- `registered_at`

## What You Need Before Running

Install these first:

- Node.js
- npm

You do not need to install SQLite separately. The database file is created by the app.

## Setup Instructions

1. Open the project folder:

```bash
cd EventRegistrationSystem
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file.

Copy `.env.example` and rename the copy to `.env`.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

For macOS/Linux:

```bash
cp .env.example .env
```

4. Add these values in `.env`:

```env
PORT=5000
DB_FILE=./database.sqlite
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

Important: Change `JWT_SECRET` to a strong random value before using this outside local testing.

5. Start the server:

```bash
npm start
```

The API will run at:

```text
http://localhost:5000
```

For development with auto-restart:

```bash
npm run dev
```

## Authentication

Some routes are protected. After login or registration, copy the returned JWT token and send it in the request header:

```http
Authorization: Bearer your_jwt_token
```

## API Endpoints

### 1. Register User

`POST /api/auth/register`

Request body:

```json
{
  "name": "Asha Mehta",
  "email": "asha@example.com",
  "password": "secret123",
  "role": "organizer"
}
```

Notes:

- `role` is optional.
- Use `"role": "organizer"` if the user should be allowed to create events.
- If role is not provided, the user is created as a normal user.

Success response:

```json
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "name": "Asha Mehta",
    "email": "asha@example.com",
    "role": "organizer",
    "created_at": "2026-07-25 17:00:00"
  }
}
```

### 2. Login

`POST /api/auth/login`

Request body:

```json
{
  "email": "asha@example.com",
  "password": "secret123"
}
```

Success response:

```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "name": "Asha Mehta",
    "email": "asha@example.com",
    "role": "organizer",
    "created_at": "2026-07-25 17:00:00"
  }
}
```

### 3. List Events

`GET /api/events`

Optional query parameters:

- `page`
- `limit`
- `fromDate`
- `toDate`

Example:

```text
GET /api/events?page=1&limit=10
```

Success response:

```json
{
  "page": 1,
  "limit": 10,
  "data": [
    {
      "id": 1,
      "title": "Tech Meetup",
      "description": "A meetup for developers.",
      "date": "2026-08-15T10:00:00Z",
      "location": "Bengaluru",
      "capacity": 50,
      "created_at": "2026-07-25 17:00:00",
      "registration_count": 3
    }
  ]
}
```

### 4. Get Single Event

`GET /api/events/:id`

Success response:

```json
{
  "id": 1,
  "title": "Tech Meetup",
  "description": "A meetup for developers.",
  "date": "2026-08-15T10:00:00Z",
  "location": "Bengaluru",
  "capacity": 50,
  "created_at": "2026-07-25 17:00:00",
  "registration_count": 3,
  "available_slots": 47
}
```

### 5. Create Event

`POST /api/events`

This route requires an organizer token.

Request body:

```json
{
  "title": "Tech Meetup",
  "description": "A meetup for developers.",
  "date": "2026-08-15T10:00:00Z",
  "location": "Bengaluru",
  "capacity": 50
}
```

Success response:

```json
{
  "message": "Event created successfully",
  "event": {
    "id": 1,
    "title": "Tech Meetup",
    "description": "A meetup for developers.",
    "date": "2026-08-15T10:00:00Z",
    "location": "Bengaluru",
    "capacity": 50,
    "created_at": "2026-07-25 17:00:00",
    "registration_count": 0
  }
}
```

### 6. Register For Event

`POST /api/events/:id/register`

This route requires a logged-in user's token.

Success response:

```json
{
  "message": "Registered for event successfully",
  "registration": {
    "id": 1,
    "user_id": 2,
    "event_id": 1,
    "status": "registered",
    "registered_at": "2026-07-25 17:05:00"
  }
}
```

Possible error responses:

```json
{
  "message": "You are already registered for this event"
}
```

```json
{
  "message": "Event is full"
}
```

### 7. View My Registrations

`GET /api/users/me/registrations`

This route requires a logged-in user's token.

Success response:

```json
{
  "data": [
    {
      "id": 1,
      "status": "registered",
      "registered_at": "2026-07-25 17:05:00",
      "event_id": 1,
      "title": "Tech Meetup",
      "description": "A meetup for developers.",
      "date": "2026-08-15T10:00:00Z",
      "location": "Bengaluru",
      "capacity": 50
    }
  ]
}
```

### 8. Cancel Registration

`DELETE /api/registrations/:id`

This route requires the token of the same user who created the registration.

Success response:

```json
{
  "message": "Registration cancelled successfully",
  "registration": {
    "id": 1,
    "user_id": 2,
    "event_id": 1,
    "status": "cancelled",
    "registered_at": "2026-07-25 17:05:00"
  }
}
```

## Simple Testing Flow

1. Register an organizer.
2. Copy the organizer token.
3. Create an event using the organizer token.
4. Register a normal user.
5. Copy the normal user token.
6. Register the normal user for the event.
7. Try registering the same user again to confirm duplicate prevention.
8. Cancel the registration.
9. Register again to confirm the cancelled seat becomes available.

## Important Notes

- The `.env` file is required before running the app.
- The database file is created automatically.
- User emails must be unique.
- Only organizers can create events.
- Cancelled registrations do not count toward event capacity.
- `node_modules/`, `.env`, and database files should not be pushed to GitHub.
- For CodeAlpha submission, this project can be submitted as `CodeAlpha_EventRegistrationSystem` if required by the task instructions.
