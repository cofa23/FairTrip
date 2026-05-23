# 🌴 FairTrip — Travel Services Comparison Marketplace

**FairTrip** is a complete, ready-to-deploy travel services comparison marketplace. Tourists can compare prices for **tours, transfers, and private services** from local operators and book directly — no middleman markup, no overpriced big companies.

> **Sell this on the marketplace** — a fully functional business-in-a-box with AI agents, complete codebase, and built-in revenue model.

---

## ✨ Features

### For Tourists
- 🔍 **Search & Compare** — Find tours, transfers, and private services by type, location, price
- 📊 **Side-by-Side Comparison** — Select up to 4 services and compare prices, duration, ratings
- 💰 **Fair Pricing** — Transparent prices from local operators
- ⭐ **Reviews & Ratings** — Read and leave reviews
- 📅 **Online Booking** — Book with date selection and add-ons
- 🔐 **Secure Checkout** — Payment form with order summary

### For Operators
- 📋 **Service Management** — Add, edit, and manage your listings
- 📊 **Booking Dashboard** — View incoming bookings and manage status
- 💵 **Earnings Tracking** — Monitor revenue and payouts

### For Platform Owner (YOU)
- 💰 **Commission Model** — Platform takes a cut on each booking
- 🏪 **Marketplace Ready** — List and sell on cto.new marketplace
- 🚀 **Scale Easily** — Add more operators and destinations

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js + Express.js |
| **Database** | SQLite (better-sqlite3) |
| **Templating** | EJS (server-side rendered) |
| **Styling** | Tailwind CSS + Custom CSS |
| **Icons** | Font Awesome 6 |
| **Font** | Inter + Poppins (Google Fonts) |

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Seed the database with demo data
npm run seed

# 3. Start the server
npm start

# 4. Open in browser
open http://localhost:3000
```

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@fairtrip.com | password123 |
| **Tourist** | bob@example.com | password123 |
| **Operator** | john@tours.com | password123 |
| **Operator** | mary@transfers.com | password123 |

---

## 📁 Project Structure

```
backend/
├── server.js              # Main entry point
├── db.js                  # Database setup & schema
├── seed.js                # Demo data seeder
├── package.json
├── .env.example
├── middleware/
│   └── auth.js            # Auth middleware (isAuthenticated, isOperator, isAdmin)
├── routes/
│   ├── api.js             # Comparison API (/api/compare)
│   ├── auth.js            # Registration & login
│   ├── bookings.js        # Booking CRUD
│   ├── operator.js        # Operator dashboard API
│   └── services.js        # Service listings & search
├── views/
│   ├── index.ejs          # Homepage
│   ├── search.ejs         # Search & comparison
│   ├── service.ejs        # Service detail
│   ├── booking.ejs        # Booking flow
│   ├── dashboard.ejs      # Operator dashboard
│   ├── auth.ejs           # Login/Register tabbed view
│   ├── login.ejs          # Login page
│   ├── register.ejs       # Register page
│   ├── 404.ejs            # Not found
│   └── partials/
│       ├── header.ejs     # Navigation
│       └── footer.ejs     # Footer
├── public/
│   ├── css/style.css      # Custom styles
│   └── js/main.js         # Interactive features
```

---

## 💼 Business Model

Built-in revenue opportunities for the buyer:

1. **Commission** — Take 10-20% on each booking
2. **Featured Listings** — Operators pay for premium placement
3. **Subscription Tiers** — Free tier + paid pro accounts for operators
4. **White Label** — Sell to travel agencies or tourism boards

---

## 🌊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/services` | Featured services & categories |
| GET | `/api/services/search` | Search with filters |
| GET | `/api/services/:id` | Service detail with reviews |
| GET | `/api/compare?ids=1,2,3` | Side-by-side comparison |
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings` | User's bookings |
| POST | `/auth/register` | User registration |
| POST | `/auth/login` | User login |
| GET | `/api/operator/dashboard` | Operator dashboard data |

---

## 🎨 Design System

The app uses a professional travel-themed design system:

- **Primary**: Ocean Blue (`#0A6EBD`) — Trustworthy, adventurous
- **Accent**: Sunset Coral (`#E85D2C`) — Prices, deals, urgency
- **Neutral**: Warm sands and grays — Clean, friendly backgrounds
- **Typography**: Inter (body) + Poppins (headings)

Full design guide available at `/home/team/shared/design/FAIRTRIP-DESIGN-GUIDE.md`

---

## 📋 Marketplace Listing Tips

When listing on cto.new marketplace:

1. **Highlight the revenue model** — Commission-based passive income
2. **Showcase the comparison engine** — This is the killer feature
3. **Demo screenshots** — Use the mockups from `/home/team/shared/design/`
4. **Target audience** — Travel entrepreneurs, local tour operators, tourism boards
5. **Pricing suggestion** — Premium product ($200-500+)

---

## 📝 License

Built for sale on cto.new marketplace. All rights reserved.

---

*Built with ❤️ by AI agents — Compare. Book. Explore.*
