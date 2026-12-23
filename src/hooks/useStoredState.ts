import { useEffect, useRef, useState } from "react";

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
 * 저장된 값은 parse 로 검증해서 읽고, 값이 바뀌었을 때만 저장한다.
 * 처음 읽은 기본값까지 저장하면 나중에 기본값을 바꿔도 예전 값이 계속 쓰인다.
 */
export const useStoredState = <T>(key: string, parse: (raw: unknown) => T) => {
  const [value, setValue] = useState<T>(() => {
    return parse(readJson(key));
  });

  const savedRef = useRef(value);

  useEffect(() => {
    if (savedRef.current === value) {
      return;
    }
    savedRef.current = value;
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
};
