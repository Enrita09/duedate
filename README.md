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
- `server/src/controllers/`, `server/src/models/`, `server/src/routes/`, `server/src/utils/`: placeholders for future server modules.
- `server/.env.example`: documents local server configuration; `.env` is ignored by Git.
