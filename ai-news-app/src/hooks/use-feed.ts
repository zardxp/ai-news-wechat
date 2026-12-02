import { useEffect, useState } from 'react';
import { Feed, loadFeed } from '@/lib/data';

export function useFeed() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    loadFeed()
      .then((f) => alive && setFeed(f))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);
  return { feed, error, loading: !feed && !error };
}
