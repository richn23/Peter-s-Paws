# Peter Paws: Product Specification

**Working draft · v0.3 · 07 Dec 2026 · Private community pilot**

> Peter Paws is named in memory of **Peter (Spotty)**, a neighbourhood cat who died on 6 December 2026. His memorial is the app's first profile, and his story opens the About page.

**Approved designs:** https://claude.ai/artifact/UY96DVhBkc7jgE15YnJvLo
(These replace the earlier v0.2 mockups.)

---

## What changed since v0.2

- **No official carers.** Everyone can help, and anyone can close a concern or mark a cat Found.
- **No sign-up.** The first time someone opens the app, it asks only for their name, which is saved on their phone.
- **Community code is undecided.** See Open questions.
- **Screens are fixed:** Map home, Feed, Cats, Memory, Cat profile, About and Settings. There is no building-list screen.
- **Map pins show cat faces.** Notifications stay in the bell dropdown.
- **Register a sighting is the main action** behind the + button.
- **Cat names:** each profile shows "Known as X" plus up to about 5 "AKA" names that anyone can add.
- **The look:** the Gardens theme (greens, trees, jasmine, terracotta buildings), with Dancing Script for titles and cat names and Lora for everything else.

---

## Why Peter Paws exists

Residents of The Gardens should be able to recognise a cat in trouble and share an ordinary Tuesday in that same cat's life. Both start with one shared cat profile.

1. **Safety.** When a cat is hurt near Building 110, anyone can raise the alarm, even if nobody knows the cat's name, and see who else has seen it.
2. **Community.** Someone who sees Ginger asleep in a delivery box can share a photo. A neighbour who calls him Marmalade recognises him and adds a memory.
3. **Remembering.** When a cat dies, their profile becomes a memorial that people keep adding to. Peter is the first.

**The pin rule:** only a confirmed sighting moves a cat's pin on the map. A heart, comment or old photo never does.

### Pilot scope

- One neighbourhood: **The Gardens, Jebel Ali, Dubai** (Buildings 104 to 110 to start).
- A phone-first web app, kept ready to become an App Store and Play Store app later.
- Everyone is equal: there are no carer or member roles. Whoever is nearby helps.
- People come from the community WhatsApp groups and residents. WhatsApp stays as the backup channel and the home for general chat.

### What success looks like

- A first-time visitor can find a familiar face without knowing its name.
- People have a reason to come back even in a quiet week.
- Anyone can see which concerns are still open.
- Neighbours keep adding memories to Peter's page.

---

## First open

1. Open the link.
2. A friendly welcome asks: **"What's your name?"**
3. The name is saved on the phone. No email, no password, no account.
4. Land on the **Map**.

The name can be changed in Settings. Location and notification permissions are only asked for when someone uses a feature that needs them.

*(A shared community code may be added here. See Open questions.)*

---

## Look and feel: the Gardens theme

- **Colours:** leafy greens, tree shapes, jasmine white, and terracotta for buildings.
- **Fonts:** **Dancing Script** for titles and cat names. **Lora** for everything else.
- Warm and gentle, not clinical. Follow the approved designs.
- Phone-first, with large touch-friendly buttons.

---

## Screens

### Header (on main screens)

**Peter Paws** title, an **About** link, and the **bell** with an unread dot.

### Bottom tabs

| Tab | Screen |
|---|---|
| **Map** | Home. The first screen. |
| **Feed** | What people have shared. |
| **+** | Add something (see Forms). |
| **Cats** | Search and browse all cats. |
| **Memory** | Memorials, starting with Peter. |

### 1. Map (home)

- A real map of The Gardens using **OpenStreetMap with Leaflet**. Opens on the neighbourhood without needing GPS.
- **Pins show the cat's face** (their photo in a circle), placed at their last confirmed sighting.
- An **injured cat** gets a **red pin** and a **red banner** at the top of the map. Tap either to open the concern.
- A **missing cat** ("Have you seen...") gets an **amber pin**.
- Tap a pin to see the cat's name and last sighting, then open their profile.
- There is no separate building-list screen.

### 2. Bell dropdown (notifications)

Opens from the bell on any screen. Shows concerns and "Have you seen..." first, then new moments, replies and outcomes. Has unread dots and "mark all as read".

### 3. Feed

The stream of sightings, moments, concerns and memories, newest first. Open concerns and "Have you seen..." posts are pinned at the top.

### 4. Cats (search)

Search by name or AKA name, and filter by colour, pattern or building. Shows a photo grid of matching faces. Clear filters in one tap.

### 5. Memory

A gallery of memorial cats, with **Peter (Spotty)** first. Open one to read and add memories.

### 6. Cat profile

- Best photo, then the name in Dancing Script: **"Known as Ginger"**.
- **AKA names:** up to about 5 other names, for example "AKA Marmalade, Sunny". Anyone can add one.
- Usual area and last confirmed sighting, with dates.
- Any open concern or "Have you seen..." shown at the top.
- Story (moments and comments, newest first), photo gallery and sightings list.
- About the cat: coat colour and pattern, personality, distinctive marks, neutered or ear-tipped. Unknown is fine.
- A memorial cat's profile keeps everything, removes their map pin and invites memories.

### 7. About

Opens with **Peter's story** and photo, then why the app exists, how it works, and a link to the community WhatsApp group.

### 8. Settings

Change your name, notification choices, and a link back to About.

---

## Forms (from the + button)

### 1. Register a sighting (the main action)

The first and biggest option. Pick the cat (or "I don't know this cat"), confirm where and when (defaults to here and now, both editable), and optionally add a photo and a note. A confirmed sighting moves the cat's pin.

### 2. Share a moment

Pick the cat, add photos and a caption. Ask "Did you see them when you took this?" If yes, also save a sighting. If not, it's just a story and the pin stays put.

### 3. Report a concern / Have you seen / Need help

One form with three choices:

- **Concern:** an injured or unwell cat. Can be sent before knowing which cat it is. Creates a red pin and banner.
- **Have you seen...:** a missing cat. Creates an amber pin.
- **Need help:** pleas, adoption and fundraisers. **No payments in the app.** Link out to a fundraiser page or the WhatsApp group.

**Anyone can update or close** any of these, for example "I'm checking this", "Found" or "Resolved". The app shows who did it and when, and a closed item can be reopened.

### 4. Register a cat

Add a photo (required), the usual area (required), a name (optional) and any traits. Before saving, show similar-looking cats nearby and ask: **Same cat**, **Different cat** or **Not sure**.

---

## Rules worth keeping

- Only a confirmed sighting changes "last seen". The most recent observation wins, regardless of when it was uploaded.
- The app never marks a cat missing or found by itself. A person does.
- Never merge two cat profiles automatically.
- Strip location data hidden in photos. Ask people not to photograph faces, number plates or front doors.
- Never publish an adopter's address.
- If nobody responds to a concern, show the WhatsApp group link and say plainly that the app can't guarantee a response.
- Don't show "sent" until the server has really saved it.

### Kept out of the pilot

Private messaging, follower counts, rankings, payments, and better tools for telling lookalike cats apart (v2).

---

## Open questions

1. **Community code.** Should the app ask for a shared code (for example one posted in the WhatsApp group) so only Gardens residents can get in? Undecided.
2. **Moderation.** With no accounts, who can remove an unkind post or a wrong cat profile? Probably Richard, through a simple admin option.
3. **Duplicate cats.** How two profiles for the same cat get combined, and by whom.
4. **Name on a new phone.** Because the name lives on the phone, a new phone starts fresh. Is that fine for the pilot?

---

## Technology

- Built with **Claude Code**, deployed on **Vercel**.
- **Next.js, TypeScript, Tailwind and shadcn/ui**, as a phone-first web app (PWA).
- **Supabase** for the database and photo storage.
- **Leaflet with OpenStreetMap** for the map.
- Kept **app-store-ready**, so it can later be wrapped with **Capacitor** for the App Store and Play Store.

See BUILD_PLAN.md for the step-by-step plan and CLAUDE.md for the brief to Claude Code.

---

*Working draft · v0.3 · Private community pilot*
