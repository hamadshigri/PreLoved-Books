# Preloved Books

Preloved Books is an OLX-style marketplace for buying and selling second-hand books in Pakistan. Sellers publish book listings; buyers browse and search listings, review book and seller details, then contact sellers directly. The platform does not provide checkout, online payments, delivery, or internal chat.

## Features

### Marketplace

- Responsive homepage with featured books, popular categories, and a “How it works” section.
- Browse available books in batches of 8 and view individual book details, including images, author, category, condition, price, listing date, and seller name.
- Search books by title or author; filter by category, condition, and price range; sort by newest, lowest price, or highest price.
- Search suggestions for books and authors, plus author suggestions when creating a listing.
- Related books on book detail pages.
- Signed-in buyers can save and remove books from cards or detail pages and revisit them at `/saved-books`.
- Saved books remain visible if a listing is marked sold; deleting a listing also clears its saved references.
- Book URLs use a readable title slug and a short ID suffix.
- Custom not-found page and useful not-found experience for invalid book links.

### Accounts and listings

- Register and log in with email and password; passwords are hashed with bcrypt.
- JWT authentication protects account and listing actions. The frontend stores the login session in browser `sessionStorage`.
- A single regular account can both buy and sell. New accounts receive the `user` role; role selection is intentionally not available during registration.
- Seller dashboard to create, view, edit, delete, and mark personal listings as sold or available.
- Book images are uploaded through the backend to Cloudinary.
- Seller phone number is available to logged-in buyers through a contact button. Buyers and sellers arrange transactions directly.
- Basic profile page for account information.

### Admin

- Admin-only user management from the dashboard.
- Search and paginate user accounts; suspend or restore regular accounts.
- Suspended accounts cannot log in or access protected APIs.
- Admin roles must be granted by a trusted administrator in MongoDB; public registration cannot create an admin account.

### Legal and site pages

- Privacy Policy at `/privacy`.
- Terms and Conditions at `/terms`.
- Responsive layouts, reusable UI components, icons, and site navigation.

## Technology

- **Frontend:** Next.js App Router, React, JavaScript, Tailwind CSS, React Icons
- **Backend:** Node.js, Express.js, JavaScript ES modules, REST API
- **Database:** MongoDB with Mongoose
- **Image hosting:** Cloudinary
- **Authentication:** JSON Web Tokens and bcryptjs

The frontend and backend are separate applications. Next.js API routes are not used as a replacement for the Express API.

## Project structure

```text
.
├── backend/
│   ├── config/          # MongoDB and Cloudinary configuration
│   ├── controllers/     # Request handling for users, books, images, and admin
│   ├── middlewares/     # Authentication, admin access, and image upload
│   ├── models/          # Mongoose User and Book models
│   ├── routes/          # Express REST API routes
│   └── app.js           # Express application and API mounting
└── frontend/
    └── src/
        ├── app/         # Next.js pages and layouts
        ├── components/  # Reusable pages and UI components
        └── services/    # Calls to the Express API
```

## Run locally

Use Node.js and npm. MongoDB and Cloudinary accounts are required for the corresponding backend features.

### 1. Configure the backend

Create `backend/.env` with your own values (do not commit this file):

```env
PORT=8000
MONGODB_URI=mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Install dependencies and start Express:

```bash
cd backend
npm install
npm run dev
```

The backend connects to MongoDB before listening. Its local base URL is `http://localhost:8000`.

### 2. Configure the frontend

Create `frontend/.env.local` (do not commit this file):

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

`NEXT_PUBLIC_API_URL` is the base URL of the Express backend and should not have a trailing slash.

Install dependencies and start Next.js in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Main pages

| URL | Purpose |
| --- | --- |
| `/` | Home page and featured books |
| `/books` | Browse, search, filter, and sort listings |
| `/books/[slug]` | Book details and seller contact |
| `/login` | Sign in |
| `/register` | Create a regular user account |
| `/dashboard` | Seller dashboard, or admin user management for admins |
| `/dashboard/books/new` | Create a listing |
| `/dashboard/books/[id]/edit` | Edit a listing |
| `/profile` | View profile details |
| `/saved-books` | View or remove saved books |
| `/privacy` | Privacy Policy |
| `/terms` | Terms and Conditions |

## REST API overview

All endpoints are served by Express under `/api`. Protected endpoints expect a JWT in the `Authorization: Bearer <token>` header.

### Users

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/users/register` | Public | Register a regular user |
| `POST` | `/api/users/login` | Public | Log in and receive a JWT |

### Books

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/books` | Public | Browse available books; supports search, filters, sorting, and `page`/`limit` pagination (8 per page by default) |
| `GET` | `/api/books/suggestions/authors` | Public | Get existing author names for suggestions |
| `GET` | `/api/books/:id` | Public | Get a book by MongoDB ID or slug |
| `GET` | `/api/books/my-listings` | Signed in | Get the current user's listings |
| `GET` | `/api/books/saved` | Signed in | Get the current user's saved books |
| `GET` | `/api/books/:id/contact` | Signed in | Reveal seller contact details |
| `POST` | `/api/books` | Signed in | Create a listing |
| `POST` | `/api/books/:id/save` | Signed in | Save an available book |
| `POST` | `/api/books/images` | Signed in | Upload book images to Cloudinary |
| `PATCH` | `/api/books/:id` | Listing owner | Update a listing |
| `PATCH` | `/api/books/:id/sold` | Listing owner | Mark a listing sold |
| `DELETE` | `/api/books/:id` | Listing owner | Delete a listing |
| `DELETE` | `/api/books/:id/save` | Signed in | Remove a book from saved books |

Browse filters include `search`, `category`, `condition`, `minPrice`, `maxPrice`, and `sortBy` (`newest`, `price-low`, or `price-high`).

### Admin

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/admin/users` | Admin | Search and paginate user accounts |
| `PATCH` | `/api/admin/users/:id/status` | Admin | Suspend or restore a regular account |

Admin user listing accepts `search`, `page`, and `limit` query parameters. Admin accounts and the current administrator cannot be suspended through the user console.

## Grant the first admin account

There is no public admin registration or role selector. Using MongoDB Atlas or Compass, locate the trusted account's user document and set:

```json
{
  "role": "admin",
  "isActive": true
}
```

Log out and back in after changing the role so the frontend session reflects it. Keep administrator access restricted to trusted operators.

## Deployment notes

- Deploy `frontend/` and `backend/` as separate projects/services.
- Configure the frontend's `NEXT_PUBLIC_API_URL` to the deployed Express API base URL.
- Configure the backend's MongoDB, JWT, Cloudinary, and port environment variables in its hosting provider.
- Configure production CORS to allow the deployed frontend origin before restricting it; the current Express app uses general CORS configuration.
- Keep secrets in the hosting provider's environment-variable settings. Never place MongoDB, JWT, or Cloudinary secrets in `NEXT_PUBLIC_*` variables or commit `.env` files.

## Current scope

This is an MVP marketplace focused on listing, browsing, searching, and direct buyer-seller contact. It does not include checkout, payment processing, shipping or courier tracking, GPS-based discovery, real-time chat, auctions, or password reset emails.

The Privacy Policy and Terms and Conditions are project drafts and should be reviewed by a qualified legal professional for the business and jurisdictions where the service operates.
