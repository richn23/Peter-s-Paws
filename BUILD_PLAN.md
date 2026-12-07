# Peter Paws: Build plan

Work through these steps in order. Each one ends with something Richard can see. Check in with Richard before starting the next step.

---

## Step 1. Accounts (Richard does this once)

Create free accounts at:

- **GitHub**, which stores the code
- **Vercel**, which puts the app online
- **Supabase**, which holds the database and photos

**Done when:** Richard can sign in to all three.

## Step 2. Starter app and GitHub

Create an empty Next.js app (TypeScript, Tailwind, shadcn/ui) in this folder, and save it to a new GitHub repository.

**Richard sees:** a simple "Peter Paws" page running on his computer, and the code on GitHub.

## Step 3. Theme, fonts and tabs

Add the Gardens theme colours, Dancing Script and Lora fonts, the header (title, About, bell) and the bottom tabs (Map, Feed, +, Cats, Memory), following the approved designs. Add the first-open "What's your name?" screen.

**Richard sees:** the app's look on his phone, and can tap between empty tabs.

## Step 4. Map home

Show a real OpenStreetMap map of The Gardens with Leaflet. Add cat-face pins from sample data, plus red (injured) and amber (missing) pins and the red banner.

**Richard sees:** the real neighbourhood with cat faces on it.

## Step 5. Cats, profiles, AKA names and search

Connect Supabase. Add cat profiles ("Known as" plus AKA names), the profile page, the Cats search screen, and Peter's memorial as the first profile.

**Richard sees:** tapping a pin opens a cat's profile, and searching "Marmalade" finds Ginger.

## Step 6. Forms (sighting first)

Build the + forms in this order: Register a sighting, then Share a moment, then Report a concern / Have you seen / Need help, then Register a cat. Photos upload to Supabase.

**Richard sees:** he can record a sighting on his phone and watch the pin move.

## Step 7. Feed, Memory, About and the bell

Add the Feed, the Memory gallery, the About page with Peter's story, the bell dropdown and Settings.

**Richard sees:** the whole app working end to end.

## Step 8. Go live and test

Deploy to Vercel and share the link with a few neighbours from the WhatsApp group. Fix what they find.

**Richard sees:** a real web address that works on anyone's phone.

## Step 9. Later: the app stores

Wrap the app with Capacitor and prepare it for the App Store and Play Store.

**Richard sees:** Peter Paws as an app on his phone's home screen.
