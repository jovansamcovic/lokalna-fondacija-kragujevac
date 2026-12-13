/**
 * "44.0128, 20.9114" (Google mape) → { lat, lng }. Prihvata i decimalni zarez
 * ("44,0128, 20,9114" ili "44,0128 20,9114"), jer se u srpskim podešavanjima tako kuca.
 */
export function parseCoordinates(text: string): { lat: number; lng: number } | null {
  const numbers = text.match(/-?\d+(?:[.,]\d+)?/g)?.map((n) => Number(n.replace(",", ".")));
  if (!numbers || numbers.length !== 2 || numbers.some((n) => !Number.isFinite(n))) return null;
  const [lat, lng] = numbers;
  return { lat, lng };
}
