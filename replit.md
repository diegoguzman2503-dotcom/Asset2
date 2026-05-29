# Studio Complex

A mobile app for managing and booking spaces and talent in a high-end creative studio complex. Users can browse studios, book sessions, manage talent schedules, and administer the whole facility.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- Required env: `DATABASE_URL` — Postgres connection string (not yet provisioned; app uses AsyncStorage for local persistence)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native) + Expo Router
- State: React Context + AsyncStorage
- API: Express 5 (API server, not yet wired to mobile)
- DB: PostgreSQL + Drizzle ORM (not yet provisioned)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mobile/` — Expo mobile app
- `artifacts/mobile/app/` — Expo Router screens
- `artifacts/mobile/context/AuthContext.tsx` — Auth state (login/register/logout with AsyncStorage)
- `artifacts/mobile/context/AppContext.tsx` — Bookings, spaces, users data
- `artifacts/mobile/data/seed.ts` — Data types and seed data
- `artifacts/mobile/constants/colors.ts` — Dark/light design tokens
- `artifacts/api-server/` — Express API server (health check only)
- `lib/api-spec/openapi.yaml` — OpenAPI contract

## Architecture decisions

- Frontend-only first build: all data persisted in AsyncStorage with seed data for demo. No backend DB provisioned yet.
- Role-based UI: same 5 tabs for all roles; content is derived from `user.role` in each screen.
- Overlap prevention enforced client-side via `isSlotAvailable()` and `isTalentAvailable()` in AppContext.
- Dark mode by default (userInterfaceStyle: "dark" in app.json); web preview shows light unless system is dark.
- Images pre-generated at build time using AI image generation and stored in `assets/images/`.

## Product

- **4 user roles**: Client/Artist, Producer, Photographer/Director, Studio Admin
- **3 bookable spaces**: Main Studio ($150/hr), Auxiliary Studio ($85/hr), Photo/Film Studio ($200/hr)
- **Space + Talent bundling**: book a space alone or with an available professional
- **Smart conflict prevention**: UI prevents double-booking spaces or talent across overlapping slots
- **Admin panel**: approve professional accounts, view all bookings, track revenue
- **Interactive calendar**: monthly grid + daily timeline view with color-coded bookings

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm install` before restarting the mobile workflow if node_modules are missing.
- TypeScript strict mode is on — use `as unknown as T` for double-cast patterns.
- `useColors()` returns dark tokens when `useColorScheme() === "dark"`. Web preview defaults to light unless the system OS is in dark mode.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
