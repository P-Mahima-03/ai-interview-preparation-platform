import { useEffect, useState } from "react";
import { parseReviews } from "@/lib/review-storage";
import { rateReview, type Rating, type Review } from "@/lib/review-schedule";
export function useReviews(userId: string) {
  const key = `intervize-reviews:${userId}`;
  const [reviews, setReviews] = useState<Review[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      setReviews(parseReviews(localStorage.getItem(key)));
      setError(false);
    } catch {
      setReviews([]);
      setError(true);
    }
    setReady(true);
  }, [key]);
  function rate(id: string, rating: Rating) {
    if (!ready) return;
    const next = [
      ...reviews.filter((r) => r.id !== id),
      rateReview(
        id,
        reviews.find((r) => r.id === id),
        rating,
      ),
    ].slice(-1000);
    setReviews(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setError(false);
    } catch {
      setError(true);
    }
  }
  return { reviews, ready, error, rate };
}
