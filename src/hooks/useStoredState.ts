import { useEffect, useState } from "react";

const readJson = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
};

/**
 * localStorage 에 JSON 으로 저장되는 상태.
 * 저장된 값은 parse 로 검증해서 읽고, 바뀔 때마다 다시 저장한다.
 */
export const useStoredState = <T>(key: string, parse: (raw: unknown) => T) => {
  const [value, setValue] = useState<T>(() => {
    return parse(readJson(key));
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
};
