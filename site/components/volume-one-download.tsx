import { withBasePath } from '../config/deployment.ts';
import { volumeOnePdf } from '../content/downloads.ts';

export function VolumeOneDownload({ locale = 'zh', shortLabel = false }: { locale?: 'zh' | 'en'; shortLabel?: boolean }) {
  const label = locale === 'zh' ? '下载初版 A5 PDF（209 页，与网页修订版不同）' : 'A5 PDF · Chinese first edition (209 pages)';
  return <a className="text-link" aria-label={shortLabel ? label : undefined} href={withBasePath(volumeOnePdf.path, process.env.NEXT_PUBLIC_BASE_PATH)} download>
    {label}
  </a>;
}
