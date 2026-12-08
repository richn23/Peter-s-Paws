"use client";

import { useEffect, useState } from "react";

/**
 * True only while this screen is actually showing.
 *
 * Next.js keeps screens you've left alive in the background, and switches them
 * back on when you return. Leaflet maps can't survive being switched off and on,
 * so maps use this to be built fresh each time their screen shows.
 */
export function useShowing() {
  const [showing, setShowing] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- runs on every show/hide, which is the point
    setShowing(true);
    return () => setShowing(false);
  }, []);
  return showing;
}
