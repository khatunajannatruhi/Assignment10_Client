# EcoSort — Smart Waste Collection & Recycling Platform (Client)

A complete role-based **Smart Waste Collection & Recycling Platform** built with **Next.js 15 (App Router)**, **Tailwind CSS**, **ShadCN UI**, **Recharts**, **Framer Motion**, **Better Auth**, **Stripe**, and **Google Gemini AI**.

## Important Features

- **Public Website & Environmental Awareness**: Homepage with Hero, dynamic Waste Categories from MongoDB, Why Choose Us, 5-step How It Works, Recycling Awareness, Environmental Impact, Services (`/services`), Waste Categories (`/waste-categories`), About Us (`/about`), Privacy Policy, and Terms & Conditions.
- **Role-Based Authentication (Better Auth + JWT)**: Email/Password signup (strictly `Customer` only) with Google OAuth, plus secure server-verified JWT token exchange (`Authorization: Bearer <token>`).
- **Customer Dashboard (`/dashboard`)**: Multi-step pickup request wizard (multi-category, estimated quantities, active service area, live pricing preview), searchable/filterable request history, timeline & cancellation before collection, Stripe Checkout payment & retry, Payment History, and Profile management.
- **Operator Dashboard (`/operator/dashboard`)**: Assigned pickups analytics & charts, pickup scheduling (`SCHEDULED`), actual weight & proof recording (`COLLECTED` → automatic backend Final Fee → `AWAITING_PAYMENT`), waste sorting & recycling (`recyclableWeight + nonRecyclableWeight = actualWeight`) → `COMPLETED`.
- **Admin Dashboard (`/admin/dashboard`)**: 9 KPI cards + 5 Recharts visualizations powered by MongoDB Aggregation pipelines, Waste Categories CRUD, Operators CRUD, Collection Areas & Recycling Centers management, and Request approval/operator assignment/rejection/reassignment.
- **AI Recycling Assistant**: Gemini-powered interactive drawer chatbot available across the site.
- **In-App Notifications & Error Pages**: Real MongoDB notification bell + dedicated 404, 500, Unauthorized (401), and Access Denied (403) pages.

## Repositories & Demo Credentials

- **Client Repository**: https://github.com/khatunajannatruhi/Assignment10_Client
- **Server Repository**: https://github.com/khatunajannatruhi/Assignment10_Server
- **Admin Demo**: `admin@ecosort.com` / `Admin@12345`
- **Operator Demo**: `operator1@ecosort.com` / `Operator@12345`
- **Customer Demo**: `customer@ecosort.com` / `Customer@12345`

## Installation & Running Locally

```bash
git clone https://github.com/khatunajannatruhi/Assignment10_Client.git
cd Assignment10_Client
npm install
cp .env.example .env.local
npm run dev
```
