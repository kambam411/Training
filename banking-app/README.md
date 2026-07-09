# Online Banking — Account Opening Application

A full-stack Spring Boot application for opening online banking accounts, with a
web UI, a REST API, server-side validation, and an in-memory H2 database.

## Features

- Web form (Thymeleaf) to open a new account and view existing accounts
- REST API for programmatic account creation and listing
- Bean Validation on all inputs (name, email, phone, national ID, deposit)
- Duplicate detection on email and national ID
- Auto-generated 10-digit account numbers
- In-memory H2 database (no external DB required)

## Requirements

- Java 17+
- Maven 3.6+

## Run

```bash
cd banking-app
mvn spring-boot:run
```

Then open http://localhost:8080/ in your browser.

The H2 console is available at http://localhost:8080/h2-console
(JDBC URL: `jdbc:h2:mem:bankingdb`, user: `sa`, no password).

## Test

```bash
mvn test
```

## REST API

### Open an account
```
POST /api/accounts
Content-Type: application/json

{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+14155550123",
  "nationalId": "AB12345",
  "accountType": "SAVINGS",
  "initialDeposit": 100.00
}
```
Returns `201 Created` with the created account (including the generated
`accountNumber`), `400` on validation errors, or `409` on a duplicate
email / national ID.

### List accounts
```
GET /api/accounts
```

`accountType` is one of `SAVINGS`, `CHECKING`, `CURRENT`.
