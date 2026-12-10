import { withBasePath } from '../config/deployment.ts';
import type { Locale } from '../config/i18n.ts';
import { volumeOneDownloadLinks } from '../content/downloads.ts';

export function VolumeOneDownload({ locale = 'zh' }: { locale?: Locale }) {
  return <span className="volume-one-downloads">
    {volumeOneDownloadLinks(locale).map(({ edition, path, label }) =>
      <a className="text-link" data-pdf-edition={edition}
        href={withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH)} download key={edition}>{label}</a>)}
  </span>;
}
