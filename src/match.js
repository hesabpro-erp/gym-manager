// Search has to find what the row prints, in either language: the stored value,
// the same value without Arabic diacritics, and its English rendering.
const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export function norm(value) {
  return String(value == null ? '' : value)
    .toLowerCase()
    .replace(DIACRITICS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/\s+/g, ' ')
    .trim();
}

export function rowText(row, translate) {
  const parts = [];
  for (const value of Object.values(row || {})) {
    if (value == null) continue;
    if (typeof value === 'number') {
      parts.push(String(value));
      if (Math.abs(value) >= 1000) parts.push(value.toLocaleString('en-US'));
      continue;
    }
    if (typeof value !== 'string') continue;
    parts.push(value);
    if (translate) {
      const english = translate(value);
      if (english && english !== value) parts.push(english);
    }
  }
  return norm(parts.join(' '));
}

export function matchRows(rows, query, translate) {
  const needle = norm(query);
  if (!needle) return rows;
  return rows.filter((row) => rowText(row, translate).includes(needle));
}
