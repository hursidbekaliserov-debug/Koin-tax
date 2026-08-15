# KoinX Tax Loss Harvesting Assignment

React/Vite implementation of the KoinX frontend intern assignment.

## Features
- Responsive tax optimisation UI
- Pre-harvesting and After-harvesting cards
- Mock asynchronous Holdings and Capital Gains APIs
- Select/deselect individual holdings
- Select/deselect all holdings
- Real-time after-harvesting calculations
- Conditional savings message
- Mobile responsive table/card layout
- No external backend required

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Assumptions
The assignment screenshots expose the required data shape but not the complete holdings response, so representative mock holdings are included. The ETH example from the assignment is reflected in the calculation logic: positive short-term gains increase profits and negative long-term gains increase losses.

## Deploy
Import this folder into GitHub and deploy the repository with Vercel or Netlify.
