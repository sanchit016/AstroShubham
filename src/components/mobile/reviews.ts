"use client";

import { useEffect, useState } from "react";
import { MOCK_MODE } from "./demo";

export interface Review {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  createdAt: string;
}

/** Approved, real client reviews (sample testimonials excluded). */
export function useReviews() {
  const [state, setState] = useState<{ loading: boolean; reviews: Review[]; average: number | null }>({ loading: true, reviews: [], average: null });
  useEffect(() => {
    let cancelled = false;
    if (MOCK_MODE) {
      const t = setTimeout(() => setState({ loading: false, reviews: [], average: null }), 300);
      return () => clearTimeout(t);
    }
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d: { success: boolean; reviews?: Review[]; average?: number | null }) => {
        if (!cancelled) setState({ loading: false, reviews: d.success ? d.reviews || [] : [], average: d.average ?? null });
      })
      .catch(() => !cancelled && setState({ loading: false, reviews: [], average: null }));
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}

/** Show the reviews section on the home page only once there are enough real reviews. */
export const MIN_REVIEWS_TO_SHOW = 1;
