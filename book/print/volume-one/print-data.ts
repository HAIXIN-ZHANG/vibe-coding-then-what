import { readFile } from 'node:fs/promises';

export type PdfDestination = { page: number; x: number; y: number };
export type PdfLink = { x: number; y: number; label: string; destination?: PdfDestination };
export type PdfOutlineEntry = { label: string; children: PdfOutlineEntry[] } & Partial<PdfDestination>;
export type PdfPage = {
  page: number;
  widthPt: number;
  heightPt: number;
  footerValid: boolean;
  text: string;
  links: PdfLink[];
};
export type PdfAudit = { pageCount: number; pages: PdfPage[]; outline: PdfOutlineEntry[] };
export type PdfNamedDestinations = Record<string, { page: number; top: number | null }>;
export type ChapterSourceMap = {
  pagination: 'chapter' | 'continuous';
  chapters: {
    file: string;
    title: string;
    part: string;
    start: number;
    end: number;
    openingPartLabel: string | null;
    openingExcerpt: string;
  }[];
};

// These JSON files come from the local print pipeline's source map and PDFKit helper.
export async function readPrintJson<T>(file: string): Promise<T> {
  const value: unknown = JSON.parse(await readFile(file, 'utf8'));
  return value as T;
}

export function flattenOutline(entries: PdfOutlineEntry[]): PdfOutlineEntry[] {
  return entries.flatMap(entry => [entry, ...flattenOutline(entry.children)]);
}
