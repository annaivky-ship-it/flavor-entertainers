# Flavor Entertainers Booking System

This is a production-ready booking and management system for **Flavor Entertainers**, an adult entertainment business in Perth, Western Australia. It is built with Next.js 14, TypeScript and Tailwind CSS and uses Supabase (PostgreSQL) as its backend. The system supports bookings, payments via PayID, automated SMS/WhatsApp messaging, performer management, fee tracking and an admin dashboard.

## Features

- Responsive customer UI for browsing services, creating bookings, receiving PayID instructions and tracking the status of a booking.
- Performer portal to update ETA, log service extensions and request payment.
- Admin dashboard with recent bookings, revenue stats and deeper management endpoints for assignment, earnings and payments.
- API routes to create bookings, confirm payments, send SMS/WhatsApp messages, calculate earnings and more.
- Supabase schema and policies for row‑level security and role‑based access control.
- AES‑256‑GCM encryption for sensitive customer and performer information.
- In‑memory rate limiter to prevent abuse; swap in Redis for production.

## Project Structure

```
flavor-entertainers/
├─ src/
│  ├─ app/               # Next.js app router pages and API routes
│  │  ├─ (public)        # customer-facing pages (services, booking, track)
│  │  ├─ performer/      # performer portal
│  │  ├─ admin/          # admin dashboard
│  │  └─ api/            # serverless functions (bookings, payments, messages, etc)
│  ├─ components/        # shared React components
│  ├─ lib/               # helper libraries (supabase, encryption, pricing, sms, whatsapp, etc)
│  └─ styles/            # Tailwind and global CSS
├─ supabase/             # SQL schema and RLS policies
├─ .env.example          # environment variable template
├─ package.json          # dependencies and scripts
├─ tsconfig.json         # TypeScript configuration with alias @/*
└─ README.md             # this file
```

## Running Locally

1. **Install dependencies**

   ```bash
   npm install
   ```

   > If you cannot install packages due to firewall or network restrictions, you can still deploy to Vercel without a local build. Vercel will install dependencies automatically during the build phase.

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in your Supabase and payment credentials:

   ```bash
   cp .env.example .env.local
   # edit .env.local
   ```

3. **Apply the Supabase schema**

   Use the Supabase SQL editor or CLI to run `supabase/schema.sql` and `supabase/policies.sql`. Make sure to enable row‑level security on all tables. Seed your services in the `services` table.

4. **Run the dev server**

   ```bash
   npm run dev
   ```

   The app should be available at `http://localhost:3000`.

## Deployment

1. **Push to a Git repository** (GitHub, GitLab, etc.) or zip the directory.
2. **Import the repository into Vercel**. Vercel will detect the Next.js project, install dependencies, build and deploy.
3. **Configure environment variables** in the Vercel dashboard using the keys from `.env.local`.
4. **Attach your custom domain** and enable HTTPS via Vercel.

Once deployed, your service catalog is publicly available, bookings can be created and tracked, performers can update their status and log extensions, and admins can manage operations from the dashboard.

## Security Notes

- All personally identifiable information (name, email, phone, addresses) is encrypted at rest with AES‑256‑GCM. Only backend functions have access to decryption.
- Supabase row‑level security ensures that performers can only access their own assignments and earnings, while admins have full access.
- Rate limiting protects against abuse on public endpoints. Replace the in‑memory implementation in `lib/rateLimit.ts` with Redis (e.g. Upstash) for multi‑instance deployments.

## License

This project is provided as-is under the MIT license. See `LICENSE` if present.