# Nelile Investment Portfolio Tracker

Nelile presents a fictional portfolio in South African rand, with selectable performance periods, asset allocation, and example activity. Visitors can explore the demo without signing in. A confirmed Nelile account lets users create, view, and remove their own manually entered private records. Nothing connects to a financial institution, verifies a payout, or moves money.

## Stack

TanStack Start, React, TypeScript, and Vite power the dashboard. Netlify Identity handles site-only authentication. Netlify Database (managed Postgres) stores private records through Drizzle. The API applies the authenticated owner's ID to every database operation.

## Local development

Use Node.js 24 and pnpm. Run `pnpm install`, then `pnpm dev` for the public dashboard at `http://localhost:3000`. For Netlify service emulation, run `netlify dev --port 8889` from a linked checkout. Use a deployed Netlify preview or site for end-to-end Identity sign-in and private record checks; plain Vite does not supply Netlify Identity.

Run `pnpm test` for unit tests. If the schema changes, run `pnpm exec drizzle-kit generate --name <migration_name>` and include the generated migration with the schema changes. Netlify applies migrations during deployment.
