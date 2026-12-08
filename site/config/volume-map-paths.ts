export const volumeParts = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export type VolumePart = typeof volumeParts[number];
export const volumeMapPath = '/zh/read/map/';
export const volumePartPath = (part: VolumePart) => `/zh/read/parts/${part}/`;

export function volumePart(value: number): VolumePart | undefined {
  return volumeParts.find(part => part === value);
}

export function mapFromChapter(chapterPath: string, part: number) {
  const context = encodeURIComponent(chapterPath);
  return `${volumeMapPath}?chapter=${context}${volumePart(part) ? `#part-${part}` : ''}`;
}

export function mapFromPart(part: VolumePart) {
  return `${volumeMapPath}?part=${part}#part-${part}`;
}
