# Instagram Scraper - Frontend Development Guide

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Start development server
npm run dev
```

Open http://localhost:3000

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Environment Variables

Create `.env.local` file:

```env
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## Component Architecture

### UI Components (`components/ui/`)

Reusable, generic components:

- `Button` - Styled button with variants (primary, secondary, outline, ghost, danger)
- `Card` - Card container with Header, Title, Content sub-components
- `Badge` - Status badges with variants (default, success, warning, error, info)

### Dashboard Components (`components/dashboard/`)

Business logic components:

- `DashboardHeader` - Control panel for starting/stopping scraper
- `ScraperStatus` - Shows current scraper state and errors
- `ProgressBar` - Visual progress indicator
- `StatisticsCard` - Analytics and metrics
- `PostsList` - List of scraped posts with export functionality

### Hooks (`hooks/`)

- `useSocket` - Manages WebSocket connection and events

### Store (`store/`)

- `scraperStore` - Zustand store for global state management

### Utils (`lib/`)

- `utils.ts` - Helper functions (formatting, downloads, etc.)
- `socket.ts` - Socket.io client configuration

## State Management

Uses Zustand for lightweight, efficient state management:

```typescript
const { status, progress, posts } = useScraperStore();
const { startScraper, stopScraper } = useScraperStore();
```

## WebSocket Integration

The app automatically connects to the backend via Socket.io:

```typescript
// In your component
useSocket(); // Initializes connection and listeners
```

Backend events handled:

- `status` - Status changes
- `progress` - Progress updates
- `post` - New post data
- `error` - Error messages
- `complete` - Completion notification

## Adding New Features

### New UI Component

1. Create in `components/ui/ComponentName.tsx`
2. Export from `components/ui/index.ts`
3. Use Tailwind CSS for styling
4. Follow existing patterns (forwardRef, cn utility)

### New Dashboard Component

1. Create in `components/dashboard/ComponentName.tsx`
2. Connect to store: `const data = useScraperStore(state => state.data)`
3. Export from `components/dashboard/index.ts`

### New State

1. Add to `types/scraper.ts`
2. Update `store/scraperStore.ts`
3. Add actions and computed values as needed

## Styling Guidelines

- Use Tailwind CSS utility classes
- Support dark mode with `dark:` prefix
- Use `cn()` utility for conditional classes
- Follow existing color scheme (blue for primary, gray for neutral)

## Type Safety

All components are fully typed with TypeScript:

- Import types from `@/types/scraper`
- Use strict mode
- No `any` types (use `unknown` if needed)

## Best Practices

- Use `'use client'` for interactive components
- Separate UI components from business logic
- Keep components small and focused
- Use custom hooks for reusable logic
- Implement proper loading and error states
- Add proper TypeScript types
- Follow Next.js App Router conventions

## Troubleshooting

**WebSocket not connecting?**

- Check `NEXT_PUBLIC_SOCKET_URL` in `.env.local`
- Ensure backend is running
- Check browser console for errors

**Types not working?**

- Run `npm install`
- Restart TypeScript server in VSCode

**Styles not applying?**

- Check Tailwind CSS classes are correct
- Verify `globals.css` is imported in layout

## Production Build

```bash
npm run build
npm start
```

For deployment, ensure:

- Environment variables are set
- Backend URL is correct
- Build completes without errors
