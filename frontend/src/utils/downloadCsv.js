/**
 * Download rows as a CSV file.
 * Prevent CSV formula injection (CWE-1236).
 *
 * @param {string} filename
 * @param {Array<Array<string | number | boolean | null | undefined>>} rows
 */
export function downloadCsv(filename, rows) {
  /** @param {string | number | boolean | null | undefined} value */
  const escape = (value) => {
    let text = String(value ?? "");

    // Neutralize potentially dangerous spreadsheet formulas.
    // Include leading whitespace and full-width formula characters.
    if (
      typeof value === "string" &&
      (/^\s*[=+\-@＝＋－＠]/u.test(text) || /^[\t\r\n]/.test(text))
    ) {
      text = "'" + text;
    }

    // Escape double quotes and wrap each CSV field.
    return `"${text.replaceAll('"', '""')}"`;
  };

  const csv = rows.map((row) => row.map(escape).join(",")).join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}
