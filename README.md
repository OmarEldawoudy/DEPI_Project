## Live demo

http://medical-store.runasp.net

# MedicalStore

MedicalStore is a medical store web application, built as a group project for the DEPI Full Stack .NET Web Development track. It has two parts that run together:

- `MedicalStore_Api` is an ASP.NET Core Web API backed by SQL Server through Entity Framework Core.
- `MedicalStore` is a React front end built with Vite, which talks to the API over HTTP with JWT tokens.

The API owns the data and the rules: stock, prices, orders, roles. The front end is a single page app for two audiences, customers and admins.

## Tech stack

Backend (`MedicalStore_Api`)

- .NET 10 (`net10.0`), ASP.NET Core Web API with controllers
- Entity Framework Core 10.0.14 with SQL Server
- JWT bearer authentication 10.0.14, role based authorisation with the roles `Admin` and `Customer`
- Password hashing with `PasswordHasher<User>` from ASP.NET Core Identity
- OpenAPI document plus Swagger UI (Swashbuckle 11.0.1)

Frontend (`MedicalStore`)

- React 19.3 and Vite 8.3
- `react-router-dom` 7.18 for routing
- axios 1.21 for API calls, react-toastify 11.2 for messages, react-icons 5.7 for icons
- Bootstrap 5.3 stylesheet, with a CSS file per page under `src/pages`
- Plain JavaScript and JSX, no TypeScript

## Features

Catalogue

- Product list with search, category filter, sorting and paging. `GET /api/Products/search` returns one page of results; `GET /api/Products` returns the full approved list.
- Categories, with admin create, edit and delete.
- Product images, uploaded by an admin (`POST /api/Products/{id}/image`, one file field named `file`, 5 MB limit) and saved under `wwwroot/uploads/products`.
- Product reviews: a signed in customer writes a review and can delete his own.
- Product approval: a new product stays pending until an admin approves it (`GET /api/Products/pending`, `PATCH /api/Products/{id}/approve`).

Inventory

- Batches per product, with batch number, manufacture date, expiry date, quantity received and purchase price.
- Expiry alerts: `GET /api/ProductBatches/expiring?days=30` returns the batches that still hold stock and are already expired or expire within the given number of days.
- Stock movements: stock in, sale, adjustment, return, damaged, expired.
- Returns: the good quantity goes back to stock, the damaged quantity does not.

Suppliers

- Full CRUD, admin only.

Orders

- Cash on delivery. Shipping is worked out on the server from the subtotal, free from 2,000 EGP and 50 EGP below that, and saved on the order, so the saved total matches the total shown at checkout.
- Stock is deducted when the order is created, taking the earliest expiring batch first (FEFO), and the batches used are stored against each order line.
- Order status: Pending, Processing, Completed, Delivered, Cancelled. An admin changes it, and cancelling a Pending or Processing order puts the stock back.
- A customer sees his own orders, an admin sees all of them.

Wholesale

- A customer applies for a wholesale account and an admin approves or rejects it.
- An approved account can switch to wholesale prices at checkout, where the wholesale minimum quantities are enforced.

Accounts

- Register and sign in, JWT bearer token, roles `Admin` (1) and `Customer` (2). Registration always creates a Customer.
- Profile update, change password, and saved addresses.
- The cart is stored in the database per user.

Admin dashboard

- Counters and recent activity, computed in the front end from the products and orders the admin already loads.

Online payment

- Card payment runs in test mode only. The section below explains exactly what that means.

## Requirements

- .NET SDK 10.0
- SQL Server, Express or LocalDB, reachable with your connection string
- Node.js 20.19 or newer, and npm (a Vite 8 requirement)

## Running it locally

Both parts have to run at the same time. Start the API first, because the front end calls it directly.

### Backend

1. Go into the API folder: `cd MedicalStore_Api`
2. Set the connection string in `appsettings.json` to your own SQL Server instance. The default is:
   `Server=OMAR\SQLEXPRESS;Database=MedicalStoreDB;Trusted_Connection=True;TrustServerCertificate=True;`
3. The JWT signing key is deliberately not in `appsettings.json`. Store it once with user secrets, the project already has a `UserSecretsId`:
   ```
   dotnet user-secrets set "Jwt:Key" "<a random string of 32 characters or more>"
   ```
   The API refuses to start when the key is missing or shorter than 32 bytes.
4. Apply the migrations, either `dotnet ef database update` or `Update-Database` in the Package Manager console.
5. Run it with `dotnet run`. The API listens on `http://localhost:5091`, and in Development the OpenAPI document is at `/openapi/v1.json` and Swagger UI at `/swagger`.

### Frontend

1. Go into the front end folder: `cd MedicalStore`
2. Optional: create a `.env` file with `VITE_API_URL=http://localhost:5091`. That address is also the default in `src/services/api.js`, so the file only matters when the API port changes.
3. `npm install`
4. `npm run dev`
5. Open `http://localhost:5173`.

CORS: in Development the API accepts any `localhost` or `127.0.0.1` origin, so a Vite port change still works. Outside Development it accepts only `http://localhost:5173`.

### First admin account

Registration always creates a Customer. To get an admin, register a user and then set that row's `Role` to `1` in the `Users` table.

## Folder structure

- `MedicalStore_Api/` is the API: `Controllers`, `Services` with interfaces and implementations, `DTOs`, `Models` for the entities, `Data` for `AppDbContext`, `Enums`, `Migrations`, `Payments` for the Paymob options, and `Program.cs`.
- `MedicalStore/` is the React app: `src/pages` with the customer, admin and auth pages, `src/components`, `src/context`, `src/layouts`, `src/routes`, `src/services`.
- `README.md` is this file. The README inside `MedicalStore/` is Vite's default and is left as it is.

## Online payment is in test mode

The card option at checkout does not charge anything.

- It creates a normal Card order and then calls `POST /api/Payments/orders/{id}/test-pay`, which marks that order paid and saves the time and a reference.
- The endpoint only works when `Payments:TestMode` is `true`. That key is set in `MedicalStore_Api/appsettings.Development.json` and is absent from every other settings file, so it is off by default.
- The front end has the matching switch: `TEST_PAYMENTS_ENABLED` at the top of `src/pages/customer/Checkout/Checkout.jsx`. Set it to `false` and the card row goes back to a disabled Coming soon row, while the API keeps refusing the call.
- The saved transaction reference is a negative number, so it can never be mistaken for a real one.
- The Paymob integration (`Controllers/PaymentsController.cs`, `Services/Implementations/PaymentService.cs`, `Payments/PaymobOptions.cs`) is in the code but unused. Switching it on needs a Paymob merchant account, keys stored in user secrets, a card integration id, and a public HTTPS address for the webhook.

## Notes

- The repository has no automated tests.
- In Development the API skips the HTTPS redirect, so `http://localhost:5091` works without a certificate.
- Product images are written to `MedicalStore_Api/wwwroot/uploads/products` at runtime.
