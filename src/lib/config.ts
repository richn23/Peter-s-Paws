// Settings that can change without touching the code.
// The WhatsApp group link is kept out of the code (it's a private invite link):
// set NEXT_PUBLIC_WHATSAPP_GROUP_URL in .env.local and in Vercel.

export const WHATSAPP_GROUP_URL = process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL ?? "";
