# Stockroom

Stockroom is an e-commerce catalog and inventory app. Customers can browse products, manage a cart, place orders, and cancel pending orders. Suppliers manage their own products and see their order items. Admins manage the catalog and update order statuses. The React frontend uses an Express API backed by TypeScript, Sequelize, and SQLite.

## Run locally

You need Node.js 22.12 or newer and npm.

### 1. Configure and start the backend

Create `server/.env` if you are setting up a fresh copy. Generate two separate JWT secrets by running `node -p "require('node:crypto').randomBytes(32).toString('hex')"` twice.

```dotenv
PORT=3000
JWT_ACCESS_SECRET=replace-with-your-first-generated-secret
JWT_REFRESH_SECRET=replace-with-your-second-generated-secret
# DB_STORAGE=data/stockroom.sqlite
```

From the project root, run these commands in the backend terminal.

```powershell
cd server
npm ci
npm run dev
```

The API creates `server/data/stockroom.sqlite` and any missing tables before listening. The Sequelize models in `server/src/models/` define users, supplier applications, categories, products, carts, cart items, orders, order items, and refresh tokens. Set `DB_STORAGE` to an absolute path or a path relative to `server/` to use a different file. Keep the database file to retain data across restarts. This setup starts with a fresh SQLite database and requires a separate migration if you have existing MySQL records to carry over.

Open the [health endpoint](http://localhost:3000/api/health) and [Swagger UI](http://localhost:3000/api-docs/) to verify the API is running.

### 2. Start the frontend

From the project root, open a second terminal.

```powershell
cd frontend
npm ci
npm run dev
```

Open [Stockroom](http://localhost:5173/) or the URL printed by Vite. Vite proxies `/api` and `/api-docs` to `http://127.0.0.1:3000`. If you change the backend port, set `STOCKROOM_API_TARGET=http://127.0.0.1:YOUR_PORT` in `frontend/.env.local` and restart Vite. A static deployment needs to forward `/api` to the backend on the frontend's origin.

## Supplier and admin access

Open **Sign in → Create an account** and choose **Customer**, **Supplier**, or **Admin**.

- **Customer** accounts can shop immediately and apply for supplier access from **Account**.
- **Supplier** registration collects the applicant's name, email, business name, phone, address, and products offered. Applicants can shop and check their application status from **Account** while review is pending. Rejected applicants can see the reason and reapply.
- **Admin** registration creates the first administrator using the value of `ADMIN_REGISTRATION_CODE` in `server/.env`. Generate a random code of at least 32 characters and restart the API when setting it up on a new installation. A local operator can also use `npm run grant-admin -- your-registered-email@example.com` from `server/` to grant admin access to an existing customer.

To review an application, open **Admin dashboard → Supplier applications → Review**, verify the submitted details, then approve or reject it. Rejection requires a reason the applicant can read. After approval, the supplier signs in again to use **My products** and see their order items in **My orders**.

## Seed 30 products

1. Register `supplier@stockroom.example` as a supplier and approve its application from the admin dashboard if the demo supplier account does not already exist.
2. Run `npm run seed` from `server/` to add 30 products across five categories.
3. Refresh the catalog. Register a separate customer account to try the cart and checkout.

You can rerun the seed command without resetting existing demo products or their stock. Prices and order totals are stored in paise. Stock counts sellable packs, and `unitsPerItem` is the number of units per pack. Checkout saves order-item snapshots, decrements inventory, and clears the cart in a single transaction. Cancelling a pending order restores inventory.

## Build and test

| Directory | Commands |
| --- | --- |
| `server/` | `npm run build` compiles the API. `npm start` runs it from `server/` with the OpenAPI YAML at `src/docs/openapi.yaml`. |
| `server/` | `npm test` runs the Jest integration tests against a fresh in-memory SQLite database for each suite. |
<<<<<<< HEAD
| `frontend/` | `npm run build` builds to `dist/`. `npm run preview` serves that build with the same local API proxy. |
"# Jobby-App" 
=======
| `frontend/` | `npm run build` builds to `dist/`. `npm run preview` serves that build with the same local API proxy. |
>>>>>>> 3e89e8bee06c4247ca7a821560c602f69f07767c
