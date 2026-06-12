# CoCafe Host Portal

A modern SaaS dashboard for managing co-working spaces—bookings, pricing, reviews, analytics, and more.

## Setup

### Prerequisites
- Node.js 16+ and npm

### Installation

```bash
# Install dependencies
npm install

# Start development server (opens at http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Project Structure

```
src/
├── main.jsx              # React entry point
├── App.jsx              # Main app component
├── components/          # Reusable UI components
│   ├── Icons.jsx       # Icon library
│   └── SharedComponents.jsx  # Buttons, cards, modals, etc.
├── screens/            # Page screens
│   ├── Dashboard.jsx
│   ├── Bookings.jsx
│   ├── Availability.jsx
│   ├── Pricing.jsx
│   ├── Workspace.jsx
│   ├── Analytics.jsx
│   └── Reviews.jsx
├── data/               # Mock data
│   └── index.js
└── styles/             # Global CSS
    └── index.css
```

## Features

- **Dashboard**: Real-time overview of bookings, revenue, occupancy
- **Bookings**: Manage reservations with guest details and timelines
- **Availability**: Set weekly opening hours and block dates
- **Pricing**: Configure session rates, add-ons, and promotional codes
- **Workspace**: Manage listing photos, amenities, and WiFi tests
- **Analytics**: Revenue trends, peak hours heatmap, session duration mix
- **Reviews**: View guest feedback and respond to reviews
- **Notifications**: Real-time alerts for new bookings and actions

## Technologies

- **React 18** - UI framework
- **Vite** - Fast build tool & dev server
- **CSS3** - Custom design system with CSS variables
- **Unsplash API** - Sample images

## Design

Built with a warm-neutral SaaS aesthetic:
- Clean, spacious layouts
- Accessible color palette
- Responsive grid-based design
- Smooth interactions and transitions
