# API Documentation

This document describes the HTTP API exposed by the Bank Management System backend.

## Base URL

All endpoints are mounted under `/api`.

## Authentication

The application uses JWT authentication. The token can be sent in either of these ways:

- Cookie named `token`
- `Authorization: Bearer <jwt-token>` header

Protected routes return `401 Unauthorized` when the token is missing, invalid, or blacklisted.

## Common Response Format

Most endpoints return JSON in this shape:

```json
{
  "success": true,
  "message": "Optional message"
}
```

On success, some endpoints include additional data fields such as `data`, `account`, `accounts`, `balance`, or `transaction`.

## Status Codes

- `200 OK` - Request completed successfully
- `201 Created` - Resource created successfully
- `400 Bad Request` - Missing or invalid request data
- `401 Unauthorized` - Authentication failed or token missing
- `403 Forbidden` - Authenticated user does not have access
- `404 Not Found` - Requested resource does not exist
- `500 Internal Server Error` - Unexpected server error

## Auth Endpoints

### Register User

`POST /api/auth/register`

Creates a new user, generates a JWT, sets the `token` cookie, and sends a welcome email.

#### Request Body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

#### Success Response

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": "65f1c2c4e3a1b12f7b8a1234",
    "token": "jwt-token-here"
  }
}
```

#### Possible Errors

- `400 Bad Request` - User with this email already exists
- `500 Internal Server Error` - Registration failed

### Login User

`POST /api/auth/login`

Validates credentials, generates a JWT, and sets the `token` cookie.

#### Request Body

```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

#### Success Response

```json
{
  "success": true,
  "message": "User logged in successfully",
  "data": {
    "userId": "65f1c2c4e3a1b12f7b8a1234",
    "token": "jwt-token-here"
  }
}
```

#### Possible Errors

- `400 Bad Request` - Email and password are required
- `400 Bad Request` - Invalid email or password
- `500 Internal Server Error` - Login failed

### Logout User

`POST /api/auth/logout`

Requires authentication. Clears the auth cookie and blacklists the current token.

#### Headers

```http
Authorization: Bearer <jwt-token>
```

#### Success Response

```json
{
  "success": true,
  "message": "User logged out successfully"
}
```

#### Possible Errors

- `400 Bad Request` - No token provided for logout
- `401 Unauthorized` - Token missing or blacklisted
- `500 Internal Server Error` - Logout failed

## Account Endpoints

All routes in this section require authentication.

### Create Account

`POST /api/accounts/create`

Creates a new bank account for the authenticated user.

#### Request Body

```json
{
  "currency": "INR"
}
```

If `currency` is omitted, the default value is `INR`.

#### Success Response

```json
{
  "success": true,
  "message": "Account created successfully",
  "account": {
    "_id": "65f1c2e1e3a1b12f7b8a5678",
    "user": "65f1c2c4e3a1b12f7b8a1234",
    "status": "active",
    "currency": "INR",
    "createdAt": "2026-04-14T10:00:00.000Z",
    "updatedAt": "2026-04-14T10:00:00.000Z"
  }
}
```

#### Possible Errors

- `400 Bad Request` - User information is missing
- `500 Internal Server Error` - Account creation failed

### Get My Accounts

`GET /api/accounts/my-accounts`

Returns all accounts belonging to the authenticated user.

#### Success Response

```json
{
  "success": true,
  "accounts": [
    {
      "_id": "65f1c2e1e3a1b12f7b8a5678",
      "user": "65f1c2c4e3a1b12f7b8a1234",
      "status": "active",
      "currency": "INR",
      "createdAt": "2026-04-14T10:00:00.000Z",
      "updatedAt": "2026-04-14T10:00:00.000Z"
    }
  ]
}
```

#### Possible Errors

- `400 Bad Request` - User information is missing
- `500 Internal Server Error` - Failed to fetch accounts

### Get Account Balance

`GET /api/accounts/balance/:accountId`

Returns the computed balance for the specified account. Balance is derived from ledger entries, not stored directly on the account document.

#### Path Parameters

- `accountId` - MongoDB ObjectId of the account

#### Success Response

```json
{
  "success": true,
  "balance": 10000
}
```

#### Possible Errors

- `404 Not Found` - Account not found
- `500 Internal Server Error` - Balance calculation failed

## Transaction Endpoints

### Create Transfer Between Accounts

`POST /api/transactions/create`

Creates a transfer from one account to another. The sender balance is validated from the ledger before the transaction is created.

#### Request Body

```json
{
  "fromAccount": "65f1c2e1e3a1b12f7b8a5678",
  "toAccount": "65f1c2f0e3a1b12f7b8a6789",
  "amount": 500,
  "idempotencyKey": "transfer-20260414-001"
}
```

#### Field Notes

- `fromAccount` and `toAccount` must be different
- `amount` must be greater than `0`
- `idempotencyKey` must be unique per transaction request

#### Success Response

```json
{
  "success": true,
  "message": "Transaction completed successfully",
  "transaction": {
    "_id": "65f1c300e3a1b12f7b8a7890",
    "fromAccount": "65f1c2e1e3a1b12f7b8a5678",
    "toAccount": "65f1c2f0e3a1b12f7b8a6789",
    "amount": 500,
    "idempotencyKey": "transfer-20260414-001",
    "status": "completed",
    "createdAt": "2026-04-14T10:10:00.000Z",
    "updatedAt": "2026-04-14T10:10:00.000Z"
  }
}
```

#### Possible Errors

- `400 Bad Request` - Missing required fields
- `400 Bad Request` - fromAccount and toAccount cannot be the same
- `400 Bad Request` - Transaction amount must be greater than zero
- `400 Bad Request` - Both accounts must be active to perform a transaction
- `400 Bad Request` - Insufficient funds in the sender's account to complete the transaction
- `404 Not Found` - One or both accounts not found
- `500 Internal Server Error` - Transaction creation failed

### Initiate Initial Fund Transfer

`POST /api/transactions/initiate-fund-transfer`

Transfers funds from the system account to a recipient account. This route requires a system user.

#### Request Body

```json
{
  "toAccount": "65f1c2f0e3a1b12f7b8a6789",
  "amount": 10000,
  "idempotencyKey": "initial-fund-20260414-001"
}
```

#### Success Response

```json
{
  "success": true,
  "message": "Initial fund transfer completed successfully",
  "transaction": {
    "_id": "65f1c310e3a1b12f7b8a8901",
    "fromAccount": "65f1c2d0e3a1b12f7b8a4567",
    "toAccount": "65f1c2f0e3a1b12f7b8a6789",
    "amount": 10000,
    "idempotencyKey": "initial-fund-20260414-001",
    "status": "completed",
    "createdAt": "2026-04-14T10:15:00.000Z",
    "updatedAt": "2026-04-14T10:15:00.000Z"
  }
}
```

#### Possible Errors

- `400 Bad Request` - Missing required fields
- `400 Bad Request` - Recipient account must be active to receive funds
- `401 Unauthorized` - Token missing or invalid
- `403 Forbidden` - User is not a system user
- `404 Not Found` - Recipient account not found
- `404 Not Found` - System account not found
- `500 Internal Server Error` - Fund transfer failed

## Supporting Behavior

### Idempotency

Transaction endpoints use `idempotencyKey` to prevent duplicate processing. If the same key is reused, the API returns the previously recorded transaction state.

### Ledger Model

Balances are computed from immutable ledger entries. Each ledger entry stores:

- `account`
- `amount`
- `transaction`
- `transactionType` (`debit` or `credit`)

### Email Notifications

The application sends email notifications for:

- successful user registration
- successful account transfers
- initial fund transfers

## Example Workflow

1. Register a user with `POST /api/auth/register`
2. Log in with `POST /api/auth/login`
3. Create an account with `POST /api/accounts/create`
4. Seed the account through `POST /api/transactions/initiate-fund-transfer` as a system user
5. Check balance with `GET /api/accounts/balance/:accountId`
6. Transfer between accounts with `POST /api/transactions/create`

## Notes for Clients

- Send `Content-Type: application/json` for all JSON requests.
- Persist the JWT cookie or token after login.
- Always reuse the same `idempotencyKey` only for retrying the same request.
- Verify the account is `active` before attempting any transfer.
