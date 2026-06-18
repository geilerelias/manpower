export function matchesRecord(record, query, filters = {}) {
  const normalizedQuery = query.trim().toLowerCase();
  const values = record.values || {};

  const filterMatch = Object.entries(filters).every(([field, expected]) => {
    if (!expected) return true;
    return String(values[field] ?? "") === String(expected);
  });

  if (!filterMatch) return false;
  if (!normalizedQuery) return true;
  return record.searchable.includes(normalizedQuery);
}

export function groupResults(records) {
  return records.reduce((grouped, record) => {
    grouped[record.module] ||= [];
    grouped[record.module].push(record);
    return grouped;
  }, {});
}
