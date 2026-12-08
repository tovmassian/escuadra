// A character's advance width in a shipped TrueType font, in em, for tests that
// measure set text: `cmap` maps the character to its glyph and `hmtx` holds the
// glyph's advance, in `head`'s units per em. Only the Unicode BMP subtable
// (format 4) is read, which covers every letter a catalog sets. Kerning is left
// out; in capitals it mostly narrows a line (the font kerns through GPOS, which is not
// checked), so a width measured here is an upper bound.
import { readFileSync } from 'node:fs';

export function fontAdvances(file: URL): (char: string) => number {
  const bytes = readFileSync(file);
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tables = new Map<string, number>();
  for (let i = 0; i < data.getUint16(4); i++) {
    const record = 12 + 16 * i;
    tables.set(bytes.toString('latin1', record, record + 4), data.getUint32(record + 8));
  }
  const table = (tag: string): number => {
    const offset = tables.get(tag);
    if (offset === undefined) throw new Error(`${file.pathname} has no ${tag} table`);
    return offset;
  };
  const unitsPerEm = data.getUint16(table('head') + 18);
  const longMetrics = data.getUint16(table('hhea') + 34);
  const hmtx = table('hmtx');

  const cmap = table('cmap');
  let bmp: number | undefined;
  for (let i = 0; i < data.getUint16(cmap + 2); i++) {
    const record = cmap + 4 + 8 * i;
    const platform = data.getUint16(record);
    const encoding = data.getUint16(record + 2);
    const subtable = cmap + data.getUint32(record + 4);
    const unicode = platform === 0 || (platform === 3 && encoding === 1);
    if (unicode && data.getUint16(subtable) === 4) bmp = subtable;
  }
  if (bmp === undefined) throw new Error(`${file.pathname} has no format 4 cmap`);
  const segments = data.getUint16(bmp + 6) / 2;
  const ends = bmp + 14;
  const starts = ends + 2 * segments + 2;
  const deltas = starts + 2 * segments;
  const ranges = deltas + 2 * segments;

  const glyph = (code: number): number => {
    for (let s = 0; s < segments; s++) {
      if (code > data.getUint16(ends + 2 * s)) continue;
      const start = data.getUint16(starts + 2 * s);
      if (code < start) return 0;
      const delta = data.getUint16(deltas + 2 * s);
      const range = data.getUint16(ranges + 2 * s);
      if (range === 0) return (code + delta) & 0xffff;
      const id = data.getUint16(ranges + 2 * s + range + 2 * (code - start));
      return id === 0 ? 0 : (id + delta) & 0xffff;
    }
    return 0;
  };

  return (char) => {
    const id = glyph(char.codePointAt(0) ?? 0);
    if (id === 0) throw new Error(`${file.pathname} has no glyph for "${char}"`);
    return data.getUint16(hmtx + 4 * Math.min(id, longMetrics - 1)) / unitsPerEm;
  };
}
