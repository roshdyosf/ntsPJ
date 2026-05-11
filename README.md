
# ntsPJ
<img width="1252" height="837" alt="image" src="https://github.com/user-attachments/assets/87470140-544b-43c5-b35b-60c96cb0a044" />


A Node.js + Express web application for tours, bookings, users, and reviews. Uses Pug for server-rendered views, MongoDB via Mongoose for persistence, and includes developer helper scripts and seed data.
## 📺 Project Demo


[Watch the Demo]

https://1drv.ms/v/c/3f9bae2b117d113d/IQC3n14j9d7jRr2RqPaZDgeBAdEDsKGO-vbuQ7vWgUOBVxA?e=4nnz3P

## Features

- Tours CRUD + filtering, sorting and pagination
- User authentication and authorization
- Reviews and bookings
- Pug-based server-rendered views (login, overview, tour pages)
- Dev data import script (seed / clear database)

## Tech Stack

- Node.js (>=14)
- Express
- MongoDB + Mongoose
- Pug templates
- Stripe (payments)

## Prerequisites

- Install Node.js (v14+)
- MongoDB or MongoDB Atlas connection string

## Quick Start

1. Install dependencies

```bash
npm install
```

2. Create a `.env` file at the project root and set required environment variables. At minimum you will need:

- `DATABASE_URL` (MongoDB connection string, may include `<db_password>` placeholder)
- `PASSWORD` (to replace `<db_password>` in the sample script)
- Other variables used by the app (JWT secret, email credentials, Stripe keys, etc.)

Example `.env` snippet:

```env
DATABASE_URL=mongodb+srv://user:<db_password>@cluster0.mongodb.net/myDB
PASSWORD=yourDbPassword
JWT_SECRET=your_jwt_secret
EMAIL_USERNAME=you@example.com
EMAIL_PASSWORD=yourEmailPassword
STRIPE_SECRET_KEY=sk_test_...
```

3. Run the app in development

```bash
npm run start
```

The `start` script uses `nodemon server.js` (see `package.json`).

## Importing / Deleting Dev Data

Seed or clear the database with the included script in `dev-data/data/import-dev-data.js`.

```bash
# Import sample data
node dev-data/data/import-dev-data.js --import

# Delete sample data
node dev-data/data/import-dev-data.js --delete
```

The script reads the `tours.json`, `users.json`, and `reviews.json` files located alongside it.

## Project Structure (high level)

- `controllers/` — route handlers
- `models/` — Mongoose models
- `routes/` — Express routers
- `views/` — Pug templates
- `public/` — static assets (CSS, client JS, images)
- `dev-data/data/` — sample JSON data and import script

## Deploying

Configure environment variables on your hosting platform (Heroku, Render, Vercel, etc.) and set `NODE_ENV=production`. Build client assets with `npm run build:client` if using the Parcel client pipeline.

## Contributing

- Update or add documentation, open issues, and create PRs. Keep commits focused and descriptive.

## Files added

- This README: [README.md](README.md)

---

## API Documentation

Full API reference and a static web-doc are included in the repository under the `docs/` folder:

- Markdown reference: [docs/API.md](docs/API.md)
- Static web doc: [docs/index.html](docs/index.html)
<img width="1299" height="814" alt="Screenshot 2026-05-12 001445" src="https://github.com/user-attachments/assets/49f71cd3-b4da-460b-a630-84cba7e7b2ea" />
<img width="1284" height="840" alt="image" src="https://github.com/user-attachments/assets/f0921b53-8755-4abb-96d8-e023aa818168" />
<img width="1292" height="843" alt="image" src="https://github.com/user-attachments/assets/9389ddba-a94b-4171-9e80-49bfbe93a584" />
<img width="1289" height="545" alt="image" src="https://github.com/user-attachments/assets/d9eecf31-4534-4f8a-9d9a-ea945f593b23" />
<img width="753" height="253" alt="image" src="https://github.com/user-attachments/assets/d6187605-07e8-42f5-8b27-957478ecb702" />
