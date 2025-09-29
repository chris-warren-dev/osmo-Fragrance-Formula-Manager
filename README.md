# Fragrance Formula Manager

A React + TypeScript application for perfumers to browse, search, analyze, compare, and export fragrance formulas. Built with Create React App and styled with Tailwind CSS.

## Demo & Requirements

- Dev server: `npm start` → open http://localhost:3000
- Node: Use an active LTS version

## Getting Started

```bash
npm install
npm start
```

## Tech Stack

- React + TypeScript (CRA)
- Tailwind CSS (utility-first styling)
- jsPDF (PDF export)

## Features

- Formula Table
  - Sortable: Name, Creator, Category, Creation Date, Materials, Notes, Total Cost
  - Search by name and filter by notes
  - Category filter (in header)
  - Multi-select with compare action (this requirement is not confirmed so I just implemented multi selection options)
- Formula Details
  - Metadata and materials breakdown
  - Materials filter by notes
  - Total cost calculation
  - Export to CSV/PDF

## Data Modeling

- Source: CSV with one row per material containing formula metadata and material fields
- Transformation: group by `formula_id` into `Formula` objects with nested `materials`
- Derived fields: `materials.length`, `totalCost = Σ(quantity_ml × cost_per_ml)`

## My Approach

- Data ingestion
  - Implemented a small, robust CSV parser suitable for well-formed input (handles quotes/commas) to avoid extra dependencies
  - Placed CSV under `public/data/` and fetched at runtime for simple bundling and caching
- State and memoization
  - Local state via hooks; memoized filtering/sorting and derived totals for responsiveness
  - No global store needed given the scope; easy to evolve later
- Sorting & filtering
  - Type-appropriate sorting (string, numeric, date) across all columns actually displayed
  - Separate inputs for name search and notes filter for precision
- UI/UX
  - Clean, accessible UI; clear affordances (sortable headers, hover, focused inputs)
  - Center-aligned selection column improves scanability; comparison uses a spacious, scrollable modal
- Export
  - CSV mirrors source columns for frictionless spreadsheet workflows
  - PDF summarizes essentials for print/share

## Architecture Overview

- `src/types.ts`: `Formula`, `Material`, `MaterialRow`
- `src/utils/csv.ts`: parse CSV, group to formulas, compute total cost
- `src/utils/export.ts`: CSV/PDF export utilities
- `src/components/FormulaTable.tsx`: table with sorting, filters, selection
- `src/components/FormulaDetails.tsx`: details modal with materials filter and exports
- `src/components/ComparisonPanel.tsx`: side-by-side materials comparison modal
- `src/App.tsx`: data load, filters, sorting, selection, modal orchestration

## Assumptions

- No auth/persistence requirements

## Trade-offs & Future Work

- Persist user preferences (sort, filters, category) to localStorage
- Enhanced exports (batch CSV, richer PDF layout)
- Accessibility: keyboard controls and ARIA patterns for modals/tables
- Performance: pagination or infinite scrolling; or table virtualization for best perf
- UX: skeleton loaders for table and modals while loading
