// Saves a CSV file to the device, for the grown-ups' "Download CSV" buttons. Browser only.

import { toCsv } from "./compare";

/**
 * The link is put on the page before the click (some browsers ignore a click on a link that isn't),
 * and the file's temporary address is kept for a minute: Safari on an iPad or iPhone asks first and
 * fetches the file only after the tap, so freeing it straight away can make the download fail.
 */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  // The byte-order mark tells Excel the file is UTF-8, so ä, ö, ü and ß show correctly.
  const blob = new Blob(["﻿" + toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
