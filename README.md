# DueDate

Minimal React and Express setup for the DueDate bill and subscription reminder app.

## Requirements

- Node.js and npm
- MongoDB running locally, or a MongoDB connection URI

## Configure MongoDB

The server reads `MONGODB_URI` and `PORT` from `server/.env`. A local default is already provided; update the URI if using a different MongoDB instance. `server/.env.example` documents the variables.

## Install and run

Install dependencies once:

```sh
npm install --prefix client
npm install --prefix server
```

Run these in separate terminals from the repository root:

```sh
npm run dev --prefix client
```

```sh
npm start --prefix server
```

## Project files

- `client/index.html`, `client/vite.config.js`: Vite page entry and React plugin configuration.
- `client/src/main.jsx`: mounts the React app.
- `client/src/App.jsx`: minimal setup screen; app features are not implemented yet.
- `client/src/api/`, `client/src/components/`: placeholders for future client modules.
- `server/src/server.js`: loads environment settings, connects to MongoDB, and starts Express.
- `server/src/app.js`: creates the Express application and enables JSON request parsing.
- `server/src/config/db.js`: opens the Mongoose connection.
- `server/src/models/Bill.js`: validated bill and embedded payment-history schema.
- `server/src/controllers/`: bill CRUD/payment actions and dashboard calculations.
- `server/src/routes/`: mounts the bills and dashboard endpoints.
- `server/src/utils/date.js`: date-only parsing and IST calendar boundaries.
- `server/src/utils/nextDueDate.js`: recurring schedule anchors and month-end-safe next dates.
- `server/src/middleware/errorHandler.js`: not-found and API error responses.
- `server/test/date.test.js`: date and recurrence unit tests.
- `server/.env.example`: documents local server configuration; `.env` is ignored by Git.

## Backend API

Dates in request bodies use `YYYY-MM-DD` and are interpreted as IST calendar dates. Validation errors return HTTP 400, missing records return 404, and a second payment for a paid one-time bill returns 409. The dashboard considers today through six days later upcoming, and overdue means earlier than today. Monthly paid totals use the IST calendar month of the payment timestamp.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/bills` | List; supports `?status=active` and `?category=Utilities` |
| POST | `/api/bills` | Create |
| GET | `/api/bills/:id` | Read one |
| PUT | `/api/bills/:id` | Update; changing due date or frequency resets recurrence anchor |
| DELETE | `/api/bills/:id` | Delete |
| POST | `/api/bills/:id/pay` | Record payment; advances monthly/yearly due dates |
| GET | `/api/dashboard` | Upcoming, overdue, and total paid this IST month |

### Test with PowerShell

Start the API with `npm start --prefix server` and ensure MongoDB is available. In a separate PowerShell terminal:

```powershell
$base = 'http://localhost:5000/api'
$bill = Invoke-RestMethod -Method Post -Uri "$base/bills" -ContentType 'application/json' -Body (@{
  name = 'Internet'; amount = 59.99; category = 'Utilities'; dueDate = '2026-12-31'; frequency = 'monthly'
} | ConvertTo-Json)
$id = $bill._id

# List and filter
Invoke-RestMethod -Method Get -Uri "$base/bills"
Invoke-RestMethod -Method Get -Uri "$base/bills?status=active&category=Utilities"

# Read, update (also resets the recurrence anchor), and record payment
Invoke-RestMethod -Method Get -Uri "$base/bills/$id"
Invoke-RestMethod -Method Put -Uri "$base/bills/$id" -ContentType 'application/json' -Body (@{
  dueDate = '2027-01-31'; frequency = 'yearly'
} | ConvertTo-Json)
Invoke-RestMethod -Method Post -Uri "$base/bills/$id/pay"

# Dashboard and delete
Invoke-RestMethod -Method Get -Uri "$base/dashboard"
Invoke-RestMethod -Method Delete -Uri "$base/bills/$id"
```

To verify that a one-time bill cannot be paid twice, create another bill with `frequency = 'one-time'`, POST to its `/pay` endpoint once, then repeat the same request and expect HTTP 409.
