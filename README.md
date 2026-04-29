# PropTrack — Real Estate Price Tracker

Track real property sale and rent prices across societies in India. No more relying on agents — see actual deal data, stamp duty, and compare societies side-by-side.

## Features

- **Society Browser** — View 16+ societies across Pune, Mumbai, and Bangalore with avg price/sqft, rent, and maintenance data
- **Search** — Search societies, areas, and cities instantly
- **Society Detail** — Recent sale deals with prices, stamp duty, registration fees; rent deals with furnishing details
- **Compare** — Select 2-4 societies and compare them side-by-side (price, rent, maintenance, amenities, builder, year built)
- **Area Explorer** — Browse by city and area, see all societies in each locality
- **Nearby Societies** — Discover similar societies in the same area or city

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Icons:** lucide-react
- **Data:** In-memory JSON (224 sale deals + 168 rent deals across 16 societies)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Homepage (search, featured societies, explore by city)
│   ├── areas/page.tsx        # Area explorer (filter by city)
│   ├── compare/page.tsx      # Compare societies side-by-side
│   └── society/[slug]/
│       ├── page.tsx           # Society detail (deals, stats, amenities)
│       └── not-found.tsx      # 404 for missing societies
├── components/
│   ├── SearchBar.tsx          # Search input with clear button
│   ├── SocietyCard.tsx        # Society preview card
│   ├── StatCard.tsx           # Stat display card
│   ├── DealTable.tsx          # Sortable deal table (sale/rent)
│   └── CompareTable.tsx       # Side-by-side comparison table
└── lib/
    ├── types.ts               # TypeScript interfaces
    ├── data.ts                # Seeded realistic Indian real estate data
    ├── db.ts                  # Query functions (search, filter, stats)
    └── format.ts              # Currency (₹) and date formatters
```

## Data Coverage

| City      | Areas | Societies | Sale Deals | Rent Deals |
|-----------|-------|-----------|------------|------------|
| Pune      | 5     | 10        | ~140       | ~100       |
| Mumbai    | 2     | 3         | ~42        | ~30        |
| Bangalore | 3     | 3         | ~42        | ~38        |

All prices are in Indian Rupees (₹) formatted with Indian number system (lakhs/crores).
