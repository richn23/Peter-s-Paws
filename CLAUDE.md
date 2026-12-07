# Peter Paws: brief for Claude Code

## What this is

Peter Paws is a phone-first community app for the neighbourhood cats of **The Gardens, Jebel Ali, Dubai**. Residents find cats on a map, record sightings, share moments, raise concerns for injured or missing cats, and remember cats who have died. It is named in memory of Peter (Spotty), who died on 6 Dec 2026. His memorial is the first cat profile.

- Full product spec: `PRODUCT_SPEC.md` (the source of truth for features)
- Step-by-step plan: `BUILD_PLAN.md` (work through it in order)
- Approved designs: https://claude.ai/artifact/UY96DVhBkc7jgE15YnJvLo

## Key product decisions

- **No sign-up.** The first open asks only for a name, saved on the phone (local storage). No email or password.
- **No roles.** Everyone can help, and anyone can update or close a concern.
- **Map is the home screen.** Pins show cat faces. Red pin plus banner for an injured cat, amber pin for a missing cat.
- **Bottom tabs:** Map, Feed, +, Cats, Memory. About link and notification bell in the header. Settings for name and notifications.
- **+ forms:** Register a sighting (the main action), Share a moment, Report a concern / Have you seen / Need help, Register a cat.
- **Only a confirmed sighting moves a cat's pin.**
- **No payments in the app.** Link out instead.
- **Names:** "Known as X" plus up to about 5 AKA names anyone can add.

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui
- Supabase for the database and photo storage
- Leaflet with OpenStreetMap tiles for the map
- Hosted on Vercel, with code on GitHub
- A mobile-first PWA, kept **app-store-ready** for a later Capacitor wrap. Avoid things that won't work inside a native wrapper, keep camera, location and notifications behind small helper functions, and respect phone safe areas.

## Look

The **Gardens theme**: leafy greens, trees, jasmine white, terracotta buildings. **Dancing Script** for titles and cat names, **Lora** for everything else. Follow the approved designs.

## How Richard likes to work

- Richard is **not technical**. Explain things in plain, everyday words, without jargon. When a term can't be avoided, say what it means in one line.
- **Keep it simple.** Choose the simplest approach that works, and don't add features that aren't in the spec.
- **Build one step at a time**, following `BUILD_PLAN.md`. Each step should end with something Richard can see on his phone or in the browser. Tell him what to look at.
- Check with Richard before moving on to the next step.
- When Richard needs to do something himself (like creating an account or adding a key), give short numbered instructions with exactly where to click.
- Richard sometimes **exports the code to Cursor**, so keep the project tidy and standard, with no unusual setup.
- Never put secret keys in the code. Use environment variables.
