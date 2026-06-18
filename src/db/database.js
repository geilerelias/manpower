import Dexie from "dexie";

export const db = new Dexie("manpower_telecom");

db.version(1).stores({
  records: "++id, module, sheet, syncId, searchable, updatedAt",
  syncLog: "++id, module, status, startedAt, finishedAt",
  savedSearches: "++id, name, module, query, filters, createdAt"
});
