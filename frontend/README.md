# Instagram Scraper Dashboard - Frontend

A modern, real-time dashboard for monitoring Instagram scraping tasks built with Next.js 15+, Zustand, and Socket.io.

## Features

- **Real-time Updates**: Live progress tracking via WebSockets
- **Rich Analytics**: Comprehensive statistics and metrics
- **Modern UI**: Professional dashboard with Tailwind CSS
- **Dark Mode**: Full dark mode support
- **Responsive**: Works on all device sizes
- **Export Data**: Download scraped posts as JSON

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **State Management**: Zustand
- **Styling**: Tailwind CSS 4
- **Real-time**: Socket.io Client
- **Language**: TypeScript

## Project Structure

```
frontend/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Main dashboard page
│   └── globals.css          # Global styles
├── components/
│   ├── dashboard/           # Dashboard-specific components
│   │   ├── DashboardHeader.tsx
│   │   ├── ScraperStatus.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── StatisticsCard.tsx
│   │   └── PostsList.tsx
│   └── ui/                  # Reusable UI components
│       ├── Button.tsx
│       ├── Card.tsx
│       └── Badge.tsx
├── hooks/                   # Custom React hooks
│   └── useSocket.ts        # WebSocket hook
├── store/                   # Zustand stores
│   └── scraperStore.ts     # Scraper state management
├── lib/                     # Utility functions
│   ├── utils.ts            # Helper functions
│   └── socket.ts           # Socket.io client setup
└── types/                   # TypeScript types
    └── scraper.ts          # Type definitions

```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend server running on port 3001

### Installation

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.local.example .env.local
```

3. Update `.env.local` with your backend URL:

```env
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Usage

1. **Enter Instagram Username**: Type the target Instagram username
2. **Set Max Posts**: Configure how many posts to scrape
3. **Start Scraping**: Click "Start Scraping" to begin
4. **Monitor Progress**: Watch real-time updates as posts are scraped
5. **View Statistics**: See analytics about scraped content
6. **Export Data**: Download scraped posts as JSON

## WebSocket Events

The dashboard listens for these Socket.io events:

- `status`: Scraper status updates (idle/running/paused/completed/error)
- `progress`: Progress updates (current/total posts, percentage)
- `post`: Individual post data as it's scraped
- `error`: Error messages
- `complete`: Scraping completion notification

## State Management

Uses Zustand for lightweight state management:

- **Status**: Current scraper state
- **Progress**: Scraping progress tracking
- **Posts**: Collection of scraped posts
- **Statistics**: Computed analytics

## Customization

### Styling

All components use Tailwind CSS. Customize theme in [tailwind.config.ts](tailwind.config.ts) or update component styles directly.

### Components

Components follow a modular structure:

- `components/ui/`: Generic, reusable UI components
- `components/dashboard/`: Dashboard-specific business logic components

### API Configuration

Update socket URL in `.env.local`:

```env
NEXT_PUBLIC_SOCKET_URL=http://your-backend-url
```

## Best Practices Implemented

- Next.js 15 App Router with Server/Client component separation
- TypeScript for type safety
- Component composition for reusability
- Custom hooks for business logic
- Zustand for predictable state management
- Tailwind CSS for utility-first styling
- Socket.io for real-time communication
- Proper file structure following Next.js conventions

## License

MIT

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
