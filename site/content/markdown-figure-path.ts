import type { Image } from 'mdast';

const figureName = '[a-z0-9]+(?:-[a-z0-9]+)*';
const filename = new RegExp(`^${figureName}\\.svg$`);

export function figureFilename(image: Image, slug: string): string {
  const prefix = `/figures/${slug}/`;
  const name = image.url.slice(prefix.length);
  if (!new RegExp(`^${figureName}$`).test(slug) || !image.url.startsWith(prefix) || !filename.test(name) ||
    !image.alt?.trim() || image.title != null) {
    throw new Error(`Unsupported chapter figure: ${image.url}`);
  }
  return name;
}
