import { withBasePath } from '../config/deployment.ts';

// Leave the current typographic design in place until the author supplies artwork.
const volumeOneCoverImage: string | undefined = undefined;

export function TypographicCover({ title, alternateTitle, author, compact = false, locale = 'zh' }: {
  title: string;
  alternateTitle: string;
  locale?: 'zh' | 'en';
  author: string;
  compact?: boolean;
}) {
  const lines = title.split(locale === 'zh' ? /(?<=，)/ : /(?<=\.)\s+/);
  return <div className={compact ? 'v4-cover v4-cover-compact' : 'v4-cover'} aria-hidden="true">
    {volumeOneCoverImage ? <div className="v4-cover-image"
      style={{ backgroundImage: `url("${withBasePath(volumeOneCoverImage, process.env.NEXT_PUBLIC_BASE_PATH)}")` }} /> : <>
    <span className="v4-cover-volume">{compact ? 'Vol. I' : 'Volume I'}</span>
    <div className="v4-cover-title">
      <strong>{lines.map(line => <span key={line}>{line}</span>)}</strong>
      {!compact && <em lang={locale === "zh" ? "en" : "zh-CN"}>{alternateTitle}</em>}
    </div>
    {!compact && <span className="v4-cover-author">{author}</span>}
    </>}
  </div>;
}
