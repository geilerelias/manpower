import { SHEET_ID } from "../config/modules";

function readCell(cell) {
  if (!cell) return "";
  return cell.f ?? cell.v ?? "";
}

export function querySheet(sheetName, timeout = 10000) {
  return new Promise((resolve) => {
    const cb = `sheetCallback_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement("script");
    let finished = false;

    function done(result) {
      if (finished) return;
      finished = true;
      delete window[cb];
      script.remove();
      resolve(result);
    }

    window[cb] = function handleSheetResponse(response) {
      try {
        const cols = response.table.cols.map((column, index) => column.label || column.id || `Columna ${index + 1}`);
        const rows = response.table.rows.map((row) => {
          const cells = row.c || [];
          return cols.map((_, index) => readCell(cells[index]));
        });

        done({ ok: cols.length > 0, sheet: sheetName, cols, rows });
      } catch (error) {
        done({ ok: false, sheet: sheetName, cols: [], rows: [], error: error.message });
      }
    };

    script.onerror = () => done({ ok: false, sheet: sheetName, cols: [], rows: [], error: "No se pudo cargar la hoja" });
    script.src = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?sheet=${encodeURIComponent(sheetName)}&tqx=responseHandler:${cb}`;
    document.body.appendChild(script);

    window.setTimeout(() => done({ ok: false, sheet: sheetName, cols: [], rows: [], error: "Tiempo de espera agotado" }), timeout);
  });
}

export async function fetchSheet(sheetName) {
  const result = await querySheet(sheetName);
  if (!result.ok) {
    throw new Error(result.error || `No se pudo consultar ${sheetName}`);
  }

  return result.rows.map((row, index) => {
    const values = {};
    result.cols.forEach((header, columnIndex) => {
      values[header || `Columna ${columnIndex + 1}`] = row[columnIndex] ?? "";
    });

    return {
      sourceRow: index + 1,
      values
    };
  });
}

function fingerprintSheet(result) {
  return JSON.stringify([result.cols, result.rows]);
}

export async function scanSheets(candidates, onProgress) {
  const uniqueSheets = [];
  const byFingerprint = new Map();
  const duplicates = [];

  for (let i = 0; i < candidates.length; i += 1) {
    const result = await querySheet(candidates[i]);
    const progress = Math.round(((i + 1) * 100) / candidates.length);

    if (result.ok && result.cols.length) {
      const fingerprint = fingerprintSheet(result);
      const existing = byFingerprint.get(fingerprint);

      if (existing) {
        existing.aliases.push(result.sheet);
        duplicates.push({
          sheet: result.sheet,
          canonical: existing.sheet
        });
      } else {
        const canonical = {
          ...result,
          aliases: [result.sheet]
        };

        byFingerprint.set(fingerprint, canonical);
        uniqueSheets.push(canonical);
      }
    }

    onProgress?.({ done: i + 1, total: candidates.length, progress, result });
  }

  return {
    sheets: uniqueSheets,
    duplicates
  };
}
