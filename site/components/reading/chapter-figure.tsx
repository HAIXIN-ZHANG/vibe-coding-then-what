import { withBasePath } from '../../config/deployment.ts';
import type { ReadingFigure } from '../../content/reading-figures.ts';
import { ChapterFigureView } from './chapter-figure-view.tsx';
import '../../styles/chapter-figures.css';

export function ChapterFigure({ figure, locale = 'zh' }: { figure: ReadingFigure; locale?: 'en' | 'zh' }) {
  // loadReadingFigures verifies the exact reviewed bytes before any SVG reaches this component.
  const svg = figure.svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
  return <ChapterFigureView locale={locale} url={withBasePath(figure.url, process.env.NEXT_PUBLIC_BASE_PATH)}
    number={figure.number} caption={figure.caption} alt={figure.alt} place={figure.place}>
    {svg ? <div className="chapter-figure-svg" dangerouslySetInnerHTML={{ __html: svg }} /> : null}
  </ChapterFigureView>;
}
