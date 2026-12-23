# DueDate

DueDate is a bill and subscription reminder app for people who miss bill due dates or lose track of recurring subscriptions. Keep due dates, payments, and upcoming expenses together in one place.

## Features

- Add, view, edit, and delete bills with a name, amount, category, due date, and frequency.
- Mark bills as paid and keep payment history.
- Automatically advance monthly and yearly due dates, including month-end and leap-year dates.
- See bills due in the next seven days and bills that are overdue. A bill due today is upcoming.
- See the total paid in the current month.
- Use IST calendar dates and rupee amounts throughout the app.

## Technologies

- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Configuration:** dotenv
- **Date tests:** Node.js built-in test runner

## Architecture

The React client communicates with the Express JSON API. Express routes call controllers, which validate and read or update MongoDB documents through the Mongoose Bill model. Date utilities handle IST calendar dates and recurring due dates.

```text
duedate/
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── api/
│       │   └── bills.js
│       ├── components/
│       │   ├── BillForm.jsx
│       │   ├── BillList.jsx
│       │   └── Dashboard.jsx
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   │   ├── billController.js
│   │   │   └── dashboardController.js
│   │   ├── middleware/errorHandler.js
│   │   ├── models/Bill.js
│   │   ├── routes/
│   │   │   ├── billRoutes.js
│   │   │   └── dashboardRoutes.js
│   │   ├── utils/
│   │   │   ├── date.js
│   │   │   └── nextDueDate.js
│   │   ├── app.js
│   │   └── server.js
│   ├── test/date.test.js
│   ├── .env.example
│   └── package.json
└── README.md
```

## MongoDB and environment setup

Install and run MongoDB locally, or use a MongoDB URI you can access. The server reads its configuration from `server/.env`:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/duedate
```

`server/.env.example` contains the same variable names as a template. If needed, copy it to `server/.env` and set `MONGODB_URI` to your database connection string. Do not commit credentials; `.env` is ignored by Git.

## Installation and run

Install dependencies from the repository root:

```powershell
npm install --prefix client
npm install --prefix server
```

Start the backend and frontend in separate PowerShell terminals from the repository root:

```powershell
npm start --prefix server
```

```powershell
npm run dev --prefix client
```

Open the local address printed by Vite in your browser. The Vite development server proxies `/api` requests to the Express server on port 5000.

## API endpoints

All endpoints are under `/api`. Request due dates use `YYYY-MM-DD` and represent IST calendar dates.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/bills` | List bills; optionally filter with `?status=active` or `?category=Utilities` |
| `POST` | `/api/bills` | Create a bill |
| `GET` | `/api/bills/:id` | Get a bill |
| `PUT` | `/api/bills/:id` | Update a bill; changing due date or frequency resets its recurrence anchor |
| `DELETE` | `/api/bills/:id` | Delete a bill and its payment history |
| `POST` | `/api/bills/:id/pay` | Record a payment and advance a recurring due date |
| `GET` | `/api/dashboard` | Get upcoming and overdue bills, plus the total paid this month |

Today counts as upcoming, not overdue. The dashboard's monthly total uses the IST calendar month of each payment.

## Screenshots

### Dashboard
![DueDate dashboard](screenshots/Screenshot%202026-12-23%20122145.png)

### Bill form
![Add and edit bill form](screenshots/Screenshot%20(121).png)

### Form validation
![Bill form validation](screenshots/Screenshot%20(122).png)

### Mobile layout
![DueDate mobile layout](screenshots/Screenshot%202026-12-23%20122705.png)

## Testing

Run the backend syntax checks and date tests from the repository root:

```powershell
npm run check --prefix server
```

The date tests cover IST calendar boundaries, invalid dates, monthly recurrence from January 31, and yearly leap-day behavior.

## Known limitations

- There is no login or user separation.
- Deleting a bill also removes its payment history.
- The app runs locally only; production deployment is not configured.

## Code0 AI development experience

1. **Planning:** Code0 proposed the structure, schema and APIs. I added rules for due-today bills, repeat payments and due date edits.
2. **Setup:** Code0 created the scaffold. A root-level npm install failed, so I installed inside client and server and ran both apps.
3. **Backend:** Code0 built the APIs and date tests. I tested the endpoints and error cases in PowerShell.
4. **Frontend:** Code0 built the React screens. I tested them in the browser, including validation, payments, delete confirmation and mobile layout, and all passed.
