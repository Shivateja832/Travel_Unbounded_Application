# Travel Unbounded - Phase 1

A responsive full-stack travel website built with Next.js. It presents static destination packages, explains the company story, and saves validated booking enquiries to MongoDB Atlas.

## Current project status

- Home, About, and Contact pages: implemented
- Responsive mobile, tablet, and desktop layouts: implemented
- Client and server validation: implemented
- MongoDB enquiry API and health endpoint: implemented
- Local production build: verified with `npm run check`
- MongoDB Atlas connection: requires a valid active-cluster URI in `.env.local`
- Live deployment URL: not configured in this local checkout

The current `.env.local` file is intentionally excluded from Git because it contains a database credential.

## Features

- Hero section and India/international destination grids
- Ten static destination packages in `data/destinations.ts`
- Reusable navbar, footer, destination card, and booking form components
- Booking fields required by the assignment, including country code and future travel date
- Shared Zod validation on the client and server
- `POST /api/enquiry` stores all form fields, a combined phone number, and `createdAt`
- Inline loading, validation, success, and actionable database error states
- `GET /api/health` reports database connectivity without exposing credentials
- Local destination images, avoiding unreliable third-party image responses
- Per-page SEO titles and descriptions

## Technology stack

- Next.js 15 App Router with TypeScript
- React 19
- Plain global CSS
- MongoDB Atlas with the official `mongodb` driver
- Zod for shared validation
- Vercel-compatible deployment

## Prerequisites

- Node.js 20.9 or later
- npm
- An active MongoDB Atlas cluster
- A MongoDB Atlas database user with `readWrite` access to `travel_unbounded` (or an equivalent broader development role)

## Installation and local setup

1. Open a terminal in the project root:

   ```powershell
   cd "C:\Users\Shiva Teja\Desktop\Travel Unbound Application"
   ```

2. Install the locked dependency versions:

   ```powershell
   npm.cmd ci
   ```

3. Create the local environment file:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   If `.env.local` already exists and contains your credential, do not overwrite it.

4. Configure MongoDB Atlas using the instructions in the next section.

5. Test the database before starting Next.js:

   ```powershell
   npm.cmd run db:check
   ```

6. Start the development server:

   ```powershell
   npm.cmd run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000).

`npm.cmd` is used above because some Windows PowerShell configurations block `npm.ps1`. In Command Prompt or a PowerShell installation where npm scripts are allowed, normal `npm` commands also work. There is no need to weaken the PowerShell execution policy.

## MongoDB Atlas configuration

Do not type or guess the cluster hostname. Always copy the complete URI from the active cluster.

Official references: [copy an Atlas Drivers connection string](https://www.mongodb.com/docs/atlas/resilient-application/?interface=driver&language=nodejs), [manage database users](https://www.mongodb.com/docs/atlas/tutorial/create-mongodb-user-for-cluster/), and [manage the IP access list](https://www.mongodb.com/docs/atlas/security/add-ip-address-to-list/).

1. In Atlas, open **Database**, locate the active cluster, and select **Connect**.
2. Choose **Drivers**, select **Node.js**, and copy the complete connection string.
3. Under **Database Access**, create or edit a database user. The database username is not the Atlas website login. Give this user `readWrite` access to `travel_unbounded`.
4. Set or reset the database-user password. An Atlas-generated password containing only URL-safe characters avoids encoding mistakes.
5. Replace the entire `<db_password>` token in the copied URI, including `<` and `>`. If the password contains reserved URI characters, they must be percent-encoded.
6. Under **Network Access**, add the current development IP. For a hosted deployment, add the network policy required by that host.
7. Put the completed URI on one line in `.env.local`:

   ```dotenv
   MONGODB_URI=mongodb+srv://DATABASE_USER:URL_ENCODED_PASSWORD@EXACT_ATLAS_HOST/?retryWrites=true&w=majority&appName=CLUSTER_NAME
   MONGODB_DB=travel_unbounded
   ```

   The example above shows the structure only. Paste the exact host and query parameters supplied by Atlas. Do not retain any placeholder words.

8. Stop and restart the Next.js server after changing `.env.local`.

Verify the connection at any time:

```powershell
npm.cmd run db:check
```

A successful result is:

```json
{
  "status": "ok",
  "database": "connected"
}
```

You can also run the development server and open [http://localhost:3000/api/health](http://localhost:3000/api/health). Error codes have these meanings:

| Code | Meaning | Permanent correction |
| --- | --- | --- |
| `DATABASE_NOT_CONFIGURED` | URI missing, malformed, or contains placeholders | Copy the full Drivers URI and replace every token |
| `DATABASE_AUTHENTICATION_FAILED` | Atlas rejected the database username/password | Reset the **database user** password and update `.env.local` |
| `DATABASE_PERMISSION_DENIED` | User lacks database write access | Grant `readWrite` on `travel_unbounded` |
| `DATABASE_UNREACHABLE` | Host does not exist, cluster/network/DNS unavailable, or IP blocked | Copy the current active-cluster URI and correct Network Access |
| `DATABASE_UNAVAILABLE` | Another MongoDB operation failed | Review the server log and Atlas status |

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Complete MongoDB Atlas Drivers connection string |
| `MONGODB_DB` | No | Database name; defaults to `travel_unbounded` |

`.env.example` contains no secret. `.env.local`, `.env`, and environment-specific local files are ignored by Git.

## API

### `POST /api/enquiry`

Accepts JSON containing:

- `fullName`
- `countryCode`
- `contactNumber`
- `email`
- `travelDate`
- `numberOfPeople`
- `numberOfChildren`
- `hotelCategory`
- optional `destination`

The API validates the payload again on the server and inserts it into the `enquiries` collection. It returns `201` on success, `400` for invalid input, `503` for a database configuration/connectivity problem, and `500` only for a truly unexpected non-database server error.

### `GET /api/health`

Performs a MongoDB ping and returns a safe connected/disconnected result. It never returns the database URI or password.

## Quality checks

Run the complete quality gate before deployment:

```powershell
npm.cmd run check
```

This performs strict TypeScript checking, ESLint with zero warnings, and a production build. `package-lock.json` is committed so `npm ci` installs the verified dependency tree.

To test only the database connection:

```powershell
npm.cmd run db:check
```

## Deployment to Vercel without GitHub

1. Run `npm.cmd run check` and `npm.cmd run db:check` locally.
2. Sign in to Vercel from the project directory:

   ```powershell
   npx.cmd vercel login
   ```

3. Create the Vercel project:

   ```powershell
   npx.cmd vercel
   ```

4. In Vercel Project Settings, add `MONGODB_URI` and `MONGODB_DB` for Production, Preview, and Development as appropriate.
5. Confirm Atlas Network Access permits connections from the deployed application.
6. Deploy production:

   ```powershell
   npx.cmd vercel --prod
   ```

7. Open `/api/health` on the live domain, submit the Contact form, and verify the new document under `travel_unbounded.enquiries` in Atlas.

Deployment is complete only when the live health endpoint says `connected` and a live form submission is visible in Atlas.

## Assumptions and intentionally skipped features

- Destination content and prices are illustrative static data; no inventory or live pricing system is required.
- `numberOfPeople` is treated as total travellers. Children are recorded separately for itinerary planning.
- Displayed contact details are assignment content/placeholders and should be reviewed before a real launch.
- Authentication, payments, availability, transactional email, an admin dashboard, rate limiting, and spam protection are outside Phase 1.
- A public `GET /api/enquiry` route is intentionally omitted because it would expose personal enquiry data without authentication.
- Images are stored locally for reliable rendering. Production use should confirm final image licensing and attribution requirements.
