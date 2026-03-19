'use client';

import { useEffect } from 'react';

export function useHydrate(callback: () => void) {
  useEffect(() => {
    callback();
  }, [callback]);
}
