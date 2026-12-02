import { Star } from 'lucide-react';

export function LiveRating({ rating }: { rating: number | null }) {
  return (
    <>
      {rating != null ? rating.toFixed(1) : '4.9'}
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 md:h-4 md:w-4" />
    </>
  );
}
