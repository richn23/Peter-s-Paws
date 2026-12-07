// Extra words for a memorial page that don't fit the usual cat details.
// Spotty's come from Richard's memorial design (7 Dec 2026).

export type MemorialContent = {
  facts: { value: string; label: string }[];
  story: string[];
  friend?: { title: string; text: string };
};

export const SPOTTY_ID = "00000000-0000-0000-0000-000000000001";

export const MEMORIAL_CONTENT: Record<string, MemorialContent> = {
  [SPOTTY_ID]: {
    facts: [
      { value: "11 years", label: "in The Gardens" },
      { value: "6 Dec 2026", label: "said goodbye" },
      { value: "Forever", label: "home: The Gardens" },
    ],
    story: [
      "Came to The Gardens as a kitten, with his mother and brother. Both still live here.",
      "Marina rescued the family from the Madina supermarket area, where it was dangerous for them.",
      "Broke his leg as a kitten. It healed, and he grew into a strapping big cat.",
      "Had no time for other cats, except one: Donut. You would often find them asleep together under a bush.",
      "Lived happily in our community for 11 years.",
      "His ashes are coming back to The Gardens, his forever home.",
    ],
    friend: { title: "Spotty & Donut", text: "Best friends, sleeping under a bush together." },
  },
};
