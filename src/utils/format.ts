export const formatDate = (iso: string): string => {
  return iso.slice(0, 10).replaceAll("-", ".");
};

export const formatSeconds = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const rest = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${minutes}:${rest}`;
};
