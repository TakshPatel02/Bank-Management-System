# Bank Management System

An Express and MongoDB backend for a simple bank management workflow. The project supports user registration and login, account creation, ledger-based balance tracking, money transfers, and system-user initiated initial fund transfers.

## Features

- User registration, login, and logout with JWT authentication
- Cookie-based auth support and Bearer token fallback
- Account creation per user
- Balance calculation from immutable ledger entries
- Money transfer between accounts
- System-user fund transfer flow for initial account funding
- Email notifications for registration and successful transfers
- Token blacklist support for logout sessions

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JSON Web Token
- bcrypt
- cookie-parser
- nodemailer

## Project Structure

```text
Bank-Management-System/
├── connection.js
├── index.js
├── package.json
├── README.md
├── API.md
├── controllers/
│   ├── account.controller.js
│   ├── auth.controller.js
│   └── transaction.controller.js
├── middlewares/
│   └── auth.middleware.js
├── models/
│   ├── account.model.js
│   ├── blacklist.model.js
│   ├── ledger.model.js
│   ├── transaction.model.js
│   └── user.model.js
├── routes/
│   ├── account.routes.js
│   ├── auth.routes.js
│   └── transaction.routes.js
├── services/
│   └── email.service.js
└── utils/
    ├── email.util.js
    └── token.util.js
```

## Prerequisites

- Node.js 18 or later
- MongoDB connection string
- Gmail OAuth2 credentials for outgoing email

## Environment Variables

Create a `.env` file in the project root with the following values:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/bank-management-system
JWT_SECRET=your_jwt_secret

GOOGLE_USER=your_email@gmail.com
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GOOGLE_REFRESH_TOKEN=your_google_oauth_refresh_token
```

## Installation

```bash
npm install
```

## Running the Server

Start the development server:

```bash
npm start
```

The app uses `node --watch index.js`, so it restarts automatically when files change.

## Authentication

Most protected routes require a JWT token. The app reads the token from either:

- the `token` cookie
- the `Authorization: Bearer <token>` header

## Important Notes

- Account balance is derived from ledger entries, not stored as a direct field on the account.
- Ledger entries are immutable after creation.
- Initial fund transfer is restricted to users with `systemUser: true`.
- Blacklisted JWTs expire automatically after 7 days.

## Common Workflow

1. Register a user.
2. Log in to receive a JWT.
3. Create an account for the user.
4. Use a system user to seed an account with initial funds, if needed.
5. Transfer money between accounts using ledger-backed transactions.

## Troubleshooting

- If balance looks incorrect, verify that ledger entries use `transactionType` and `amount` consistently.
- If authentication fails, confirm that the token is present in cookies or the Authorization header.
- If email delivery fails, check the Gmail OAuth2 credentials in `.env`.
