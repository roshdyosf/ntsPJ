# ntsPJ — API Documentation

This document describes the REST API for the `ntsPJ` application (Tours, Users, Reviews, Bookings). It is written for backend/frontend engineers and for use in job interviews: clear, example-driven, and complete enough to understand behavior and integration points.

---

## Quick links
- API Markdown: [docs/API.md](docs/API.md)
- Web docs (static): [docs/index.html](docs/index.html)
- OpenAPI (partial): [docs/openapi.yaml](docs/openapi.yaml)

---

## Overview
The API provides endpoints for:
- Tours (CRUD, geo-queries, stats, images)
- Users (signup/login, profile, admin management)
- Reviews (per-tour and global)
- Bookings (Stripe checkout session + admin endpoints)

The server renders Pug views at `/`, `/tour/:slug`, `/login`, etc., and exposes JSON endpoints under `/api/v1/*`.

Base URL (development):
`http://localhost:3000` → API base `http://localhost:3000/api/v1`

---

## Getting started (local)
1. Install dependencies

```bash
npm install
```

2. Create a `.env` file (see `README.md`) and set required environment variables. Minimal set:

- `DATABASE_URL` (MongoDB connection string) possibly containing `<db_password>`
- `PASSWORD` (used to replace `<db_password>` in sample)
- `JWT_SECRET` and `JWT_EXPIRES_IN`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD`, `EMAIL_FROM`
- `STRIPE_SECRET_KEY`
- `PORT` (optional)

3. Run

```bash
npm run start
```

---

## Authentication
- Uses JWT tokens signed with `process.env.JWT_SECRET`.
- Token is returned on signup/login and set as a cookie named `jwt` by default.
- For API requests, send: `Authorization: Bearer <token>` header OR rely on cookie when calling from browser.
- Protected middleware: `protect()` — verifies token, loads `req.user`.
- Role authorization: `restrictTo('admin','lead-guide',...)`.

Common auth endpoints:
- `POST /api/v1/users/signup` — register
- `POST /api/v1/users/login` — login (returns `accessToken` in response)
- `GET /api/v1/users/logout` — clears cookie
- `POST /api/v1/users/forgotPassword` — request reset (sends email)
- `PATCH /api/v1/users/resetPassword/:token` — reset password
- `PATCH /api/v1/users/updateMyPassword` — change password (protected)

Example: login via curl

```bash
curl -X POST http://localhost:3000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

Successful login response (abridged):

```json
{
  "status": "success",
  "accessToken": "<jwt-token>",
  "data": { "user": { "_id": "...", "email": "user@example.com" } }
}
```

---

## Error format
Errors are returned as JSON with at least a `status` and `message` or `error` details. Example:

```json
{
  "status": "fail",
  "message": "You are not logged in! Please log in to get access."
}
```

Common status codes:
- 200 OK
- 201 Created
- 204 No Content (delete)
- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 404 Not Found
- 500 Internal Server Error

---

## Querying, Filtering, Sorting, Field-limiting, Pagination
List endpoints support the following query parameters (implemented in `utils/apiFeatures.js`):
- Filtering: `?price[gte]=500&difficulty=easy`
- Sorting: `?sort=price,-ratingsAverage` (comma separated)
- Field limiting: `?fields=name,price,ratingsAverage`
- Pagination: `?page=2&limit=10`

Examples:
- Get first 5 cheap tours: `GET /api/v1/tours?sort=price&limit=5`

---

## Resources (endpoints)

Below are the main endpoints grouped by resource. Each endpoint shows method, path, auth requirement, short description, and sample payloads where appropriate.

### Tours
Base: `/api/v1/tours`

- GET `/api/v1/tours`
  - Public
  - Returns a paginated list of tours. Supports filtering/sorting/fields/pagination.
  - Example: `GET /api/v1/tours?limit=10&sort=-ratingsAverage&fields=name,price`

- GET `/api/v1/tours/:id`
  - Public
  - Returns a single tour by ID. `getTour` populates reviews.

- POST `/api/v1/tours`
  - Protected, roles: `admin`, `lead-guide`
  - Create a tour. JSON body example:

```json
{
  "name": "The Forest Hiker",
  "duration": 7,
  "maxGroupSize": 15,
  "difficulty": "medium",
  "price": 497,
  "summary": "Exploring beautiful forest trails",
  "description": "Full description...",
  "startDates": ["2026-07-19T00:00:00.000Z"]
}
```

- PATCH `/api/v1/tours/:id`
  - Protected, roles: `admin`, `lead-guide`
  - Supports image upload (multipart/form-data) — fields: `imageCover` (file), `images` (up to 3 files). The controller uses `multer` (memory storage) and `sharp` to resize.

- DELETE `/api/v1/tours/:id`
  - Protected, roles: `admin`, `lead-guide`
  - Deletes a tour (204 No Content)

- GET `/api/v1/tours/top-5-cheap` — alias route to get top 5 cheapest tours
- GET `/api/v1/tours/stats` — aggregation stats (ratings, prices)
- GET `/api/v1/tours/monthly-plan/:year` — protected, roles: `admin`, `lead-guide`, `guide`
- GET `/api/v1/tours/tours-within/:distance/center/:latlng/unit/:unit` — geo query: e.g. `/tours-within/233/center/34.111745,-118.113491/unit/mi`
- GET `/api/v1/tours/distances/:latlng/unit/:unit` — compute distances from `lat,lng`


### Users
Base: `/api/v1/users`

- POST `/api/v1/users/signup` — create account (returns token)
- POST `/api/v1/users/login` — login (returns token and cookie)
- GET `/api/v1/users/logout` — clears cookie
- POST `/api/v1/users/forgotPassword` — send reset email
- PATCH `/api/v1/users/resetPassword/:token` — reset password
- PATCH `/api/v1/users/updateMyPassword` — protected — change password
- PATCH `/api/v1/users/updateMe` — protected — update `name`/`email` and photo. Uses `uploadUserPhoto` (field `photo`) and `sharp` to resize.
- DELETE `/api/v1/users/deleteMe` — protected — soft-delete (`active=false`)
- GET `/api/v1/users/me` — protected — returns your user

Admin-only (after `router.use(restrictTo('admin'))`)
- GET `/api/v1/users` — list users
- GET `/api/v1/users/:id` — get user
- PATCH `/api/v1/users/:id` — update user (admin)
- DELETE `/api/v1/users/:id` — delete user (admin)

Security notes: the `signup` endpoint sets a cookie by default. Sensitive fields like `password` are not returned.

### Reviews
- Nested routes: `router.use('/:tourId/reviews', reviewRouter)` → allows `/api/v1/tours/:tourId/reviews` routes.

- GET `/api/v1/reviews` or `/api/v1/tours/:tourId/reviews` — list (supports query features)
- POST `/api/v1/reviews` (or POST to nested route)
  - Protected, `restrictTo('user')`
  - Middlewares: `validReview` (ensures user has booking for the tour), `setTourUserIds` (injects `tour` and `user`), `checkExistingReview` (prevents duplicate reviews by same user for same tour)

- GET `/api/v1/reviews/:id`, PATCH `/api/v1/reviews/:id`, DELETE `/api/v1/reviews/:id` — protected with role checks on update/delete (`user`, `admin`)

Review example body:

```json
{
  "review": "Amazing tour, well organised",
  "rating": 5,
  "tour": "<tourId>" // often set by setTourUserIds middleware
}
```

### Bookings (Stripe + admin)
- GET `/api/v1/bookings/checkout-session/:tourId`
  - Protected, `restrictTo('user')`
  - Returns a Stripe Checkout session object for a single-tour purchase

- A temporary flow intercepts query params (`createBookingCheckout`) on front-end redirect to create a Booking record (temporary approach used in this app — not production-ready webhook)

- Admin routes (protected: `restrictTo('admin', 'lead-guide')`):
  - GET `/api/v1/bookings/all-payments`
  - GET/PATCH/DELETE/POST `/api/v1/bookings/:id`

Booking resource example (created by webhook/checkout flow):

```json
{
  "tour": "<tourId>",
  "user": "<userId>",
  "price": 497,
  "paid": true
}
```

### Views (Pug templates)
These are server-rendered pages (not API JSON):
- GET `/` — overview page (renders list of tours)
- GET `/tour/:slug` — tour detail page
- GET `/login` — login page
- GET `/me` — account page (protected)
- GET `/my-tours` — protected

---

## Models / Schemas (high level)

**Tour** (selected fields)
- `_id`, `name`, `duration`, `difficulty`, `maxGroupSize`, `ratingsAverage`, `ratingsQuantity`, `price`, `priceDiscount`, `summary`, `description`, `imageCover`, `images`, `startDates`, `startLocation` (geoJSON Point), `secretTour`, `guides` (User refs)

**User**
- `_id`, `name`, `email`, `photo`, `password` (write-only), `role` (`user|guide|lead-guide|admin`), `bookings` (refs to Tour)

**Review**
- `_id`, `review`, `rating`, `createdAt`, `user` (User ref), `tour` (Tour ref)

**Booking**
- `_id`, `tour` (Tour ref), `user` (User ref), `price`, `paid`, `createdAt`

---

## Examples

Get 3 cheapest tours (curl):

```bash
curl "http://localhost:3000/api/v1/tours?sort=price&limit=3&fields=name,price,summary"
```

Create a review (fetch example):

```js
fetch('http://localhost:3000/api/v1/reviews', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <token>'
  },
  body: JSON.stringify({ rating: 5, review: 'Loved it!', tour: '<tourId>' })
});
```

---

## Environment variables used by the app
- `DATABASE_URL` (example: `mongodb+srv://user:<db_password>@...`)
- `PASSWORD` (used to replace `<db_password>` in the connection string)
- `PORT`
- `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_COOKIE_EXPIRES_IN`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD`, `EMAIL_FROM`
- `STRIPE_SECRET_KEY`

---

## Notes, caveats & suggestions (for interviews)
- The Stripe integration uses a temporary query-based checkout flow (`createBookingCheckout`) — mention that production should use Stripe webhooks to create bookings (security & reliability).
- File upload uses in-memory multer + `sharp` for processing images — production should use cloud storage (S3, Cloudinary) for durability and scaling.
- The app includes rate-limiting and common security middlewares (helmet, xss-clean, express-mongo-sanitize).
- Error handling is centralized in `controllers/errorController.js` with `AppError` helper.

---

## Next steps (optional)
- Generate a fully compliant OpenAPI/Swagger spec for all endpoints. (a partial spec is included at [docs/openapi.yaml](docs/openapi.yaml))
- Add Postman collection or automated API tests (supertest/mocha).
- Wire Stripe webhooks for reliable booking creation.

---

If you'd like, I can:
- Expand the OpenAPI spec to cover every endpoint and model.
- Add a Postman collection and examples.
- Generate a prettier static site (using docsify or Docusaurus).

