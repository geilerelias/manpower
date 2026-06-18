export function extractCoordinates(values) {
  const textValues = Object.values(values || {}).map((value) => String(value ?? ""));

  for (const text of textValues) {
    const match = text.match(/(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)/);
    if (match) {
      const lat = Number(match[1]);
      const lng = Number(match[2]);
      if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        return { lat, lng };
      }
    }
  }

  const lat = Number(values?.Latitude || values?.["Home Latitude"] || values?.Latitud);
  const lng = Number(values?.Longitude || values?.["Home Longitude"] || values?.Longitud);

  if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
  return null;
}
