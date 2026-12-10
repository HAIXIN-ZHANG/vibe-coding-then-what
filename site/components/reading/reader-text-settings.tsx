'use client';

import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { readingScales } from '../../theme/reading-size.ts';
import { useReadingSizes } from '../../theme/use-reading-sizes.ts';
import { readerTones, useReaderTone } from '../../theme/use-reader-tone.ts';
import { useTheme } from '../../theme/use-theme.ts';
import { ReadingRoleSizes } from '../ui/reading-size-control.tsx';

export function ReaderTextSettings({ locale, onSizeChange }: { locale: Locale; onSizeChange?: () => void }) {
  const zh = locale === 'zh';
  const id = useId();
  const { values, update, sessionOnly } = useReadingSizes(onSizeChange);
  const { tone, setTone, temporary: toneTemporary } = useReaderTone();
  const [advanced, setAdvanced] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const advancedButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const theme = useTheme();
  useLayoutEffect(() => {
    const container = panel.current?.closest('dialog, [popover]');
    const reset = () => setAdvanced(false);
    const resetPopover = (event: Event) => { if ((event as ToggleEvent).newState === 'closed') reset(); };
    container?.addEventListener('close', reset);
    container?.addEventListener('toggle', resetPopover);
    return () => {
      container?.removeEventListener('close', reset);
      container?.removeEventListener('toggle', resetPopover);
    };
  }, []);
  const toneLabels = zh ? ['白', '纸色', '雾蓝', '浅灰'] : ['White', 'Paper', 'Mist', 'Grey'];
  const accents = ['blue', 'purple', 'graphite'] as const;
  const accentLabels = zh ? ['蓝色', '紫色', '石墨'] : ['Blue', 'Iris', 'Graphite'];
  const modes = ['light', 'dark', 'system'] as const;
  const modeLabels = zh ? ['浅色', '深色', '跟随系统'] : ['Light', 'Dark', 'System'];
  const initial = values.preset === 'small' ? 0 : values.preset === 'large' ? 4 : values.preset === 'standard' ? 2 : 1;
  const scaleIndex = values.scale !== undefined ? readingScales.indexOf(values.scale) : initial;
  const temporary = sessionOnly || toneTemporary;
  return <div ref={panel} className="reader-text-settings">
    {temporary && <p role="status" className="reader-recovery-notice reader-storage-notice">
      <strong>{zh ? '这台设备不允许保存设置。' : 'This device won’t save these settings.'}</strong>{' '}
      {zh ? '改动在本次浏览有效。' : 'Your changes apply for this visit.'}
    </p>}
    {advanced ? <>
      <button ref={backButton} className="reader-settings-back" type="button" onClick={() => {
        setAdvanced(false); requestAnimationFrame(() => advancedButton.current?.focus({ preventScroll: true }));
      }}>
        ‹ {zh ? '返回阅读设置' : 'Back to text settings'}
      </button>
      <fieldset className="reader-size-settings">
        <legend>{zh ? '分别调整字号' : 'Individual text sizes'}</legend>
        <ReadingRoleSizes locale={locale} values={values} update={update} />
      </fieldset>
    </> : <>
      <label className="reader-scale-label" htmlFor={id}>{zh ? '字号' : 'Text size'}</label>
      <div className="reader-scale-control">
        <span aria-hidden="true">{zh ? '字' : 'A'}</span>
        <input id={id} type="range" min="0" max="4" step="1" value={scaleIndex}
          style={{ '--slider-progress': scaleIndex * 25 + '%' } as CSSProperties}
          aria-valuetext={`${Math.round(readingScales[scaleIndex] * 100)}%`}
          onChange={event => {
            const next = { ...values, scale: readingScales[Number(event.target.value)] };
            delete next.preset;
            update(next);
          }} />
        <span aria-hidden="true">{zh ? '字' : 'A'}</span>
      </div>
      <fieldset className="reader-tone-options">
        <legend>{zh ? '纸张' : 'Page tone'}</legend>
        {readerTones.map((value, i) => <label key={value} data-tone={value}>
          <input type="radio" name={id + '-tone'} value={value} checked={tone === value} onChange={() => setTone(value)} />
          <span>{toneLabels[i]}</span>
        </label>)}
      </fieldset>
      <fieldset className="reader-appearance-options">
        <legend>{zh ? '外观' : 'Appearance'}</legend>
        {modes.map((mode, i) => <label key={mode}>
          <input type="radio" name={id + '-appearance'} value={mode} checked={theme.preference === mode} onChange={() => theme.setPreference(mode)} />
          <span>{modeLabels[i]}</span>
        </label>)}
      </fieldset>
      <fieldset className="reader-accent-options">
        <legend>{zh ? '强调色' : 'Accent'}</legend>
        {accents.map((accent, i) => <label key={accent} data-accent={accent}>
          <input type="radio" name={id + '-accent'} value={accent}
            checked={accent === theme.accent || accent === 'blue' && !accents.some(value => value === theme.accent)}
            onChange={() => theme.setAccent(accent)} />
          <span>{accentLabels[i]}</span>
        </label>)}
      </fieldset>
      <button type="button" ref={advancedButton} className="reader-settings-advanced" onClick={() => {
        setAdvanced(true); requestAnimationFrame(() => backButton.current?.focus({ preventScroll: true }));
      }}>
        {zh ? '分别调整标题、代码和注释' : 'Adjust headings, code and notes separately'} <span aria-hidden="true">›</span>
      </button>
    </>}
    <div className="reader-settings-footer">
      {!temporary && <span>{zh ? '只保存在这台设备上' : 'Saved only on this device'}</span>}
      <button type="button" onClick={() => update({})}>{zh ? '恢复默认' : 'Reset sizes'}</button>
    </div>
  </div>;
}
