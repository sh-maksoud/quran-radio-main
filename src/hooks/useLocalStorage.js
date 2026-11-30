import { useEffect, useState } from 'react';

// state بيتحفظ في المتصفح ويرجع تاني لما الصفحة تتفتح
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // التخزين مش متاح (وضع التصفح الخفي مثلاً) — نكمّل عادي
    }
  }, [key, value]);

  return [value, setValue];
}
