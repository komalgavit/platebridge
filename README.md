# PlateBridge

Web application built with React, TypeScript, Vite, and Tailwind CSS.

## Project Structure

```text
src/
├── components/
│   ├── layout/      # Header, Footer, MainLayout
│   └── ui/          # Reusable UI primitives (Button, FeatureCard)
├── data/            # Typed static data and configuration
├── pages/           # Page-level components
├── types/           # Shared TypeScript interfaces
├── App.tsx          # Root application component
├── index.css        # Tailwind CSS entry & base styles
└── main.tsx         # Application mount point
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Run TypeScript typecheck and production build
- `npm run lint` — Run Oxlint checks
- `npm run preview` — Preview the production build locally
