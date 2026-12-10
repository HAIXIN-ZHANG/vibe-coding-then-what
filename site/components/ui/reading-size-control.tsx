'use client';

import type { Locale } from '../../config/i18n.ts';
import { roles, sizes, type ReadingSizes, type ReadingSize } from '../../theme/reading-size.ts';
import { useReadingSizes } from '../../theme/use-reading-sizes.ts';

export function ReadingSizeControl({ locale, onChange }: { locale: Locale; onChange: () => void }) {
  const { values, update } = useReadingSizes(onChange);
  const zh = locale === 'zh';
  const localNames = zh ? ['小', '标准', '大'] : ['Small', 'Standard', 'Large'];
  const sizeOptions = sizes.map((size, i) => <option key={size} value={size}>{localNames[i]}</option>);
  return <fieldset className="reader-size-settings">
    <legend>{zh ? '阅读字号' : 'Reading size'}</legend>
    <label>{zh ? '全章字号' : 'Chapter preset'} <select value={values.preset ?? ''} onChange={e => {
      const next = { ...values };
      delete next.scale;
      if (e.target.value) next.preset = e.target.value as ReadingSize;
      else delete next.preset;
      update(next);
    }}><option value="">{zh ? '版式默认' : 'Edition default'}</option>{sizeOptions}</select></label>
    <details><summary>{zh ? '分别调整字号' : 'Adjust individual sizes'}</summary>
      <ReadingRoleSizes locale={locale} values={values} update={update} />
    </details>
    <button type="button" onClick={() => update({})}>{zh ? '恢复默认字号' : 'Reset reading sizes'}</button>
  </fieldset>;
}

export function ReadingRoleSizes({ locale, values, update }: {
  locale: Locale; values: ReadingSizes; update: (value: ReadingSizes) => void;
}) {
  const zh = locale === 'zh';
  const localNames = zh ? ['小', '标准', '大'] : ['Small', 'Standard', 'Large'];
  const roleNames = zh ? ['正文', '章题', '小节标题', '代码', '注释和图注'] : ['Body', 'Chapter title', 'Section headings', 'Code', 'Notes and captions'];
  const sizeOptions = sizes.map((size, i) => <option key={size} value={size}>{localNames[i]}</option>);
  return <>{roles.map((role, i) => <label key={role}>{roleNames[i]} <select aria-label={roleNames[i]} value={values[role] ?? ''}
        onChange={event => {
          const next = { ...values };
          if (event.target.value) next[role] = event.target.value as ReadingSize;
          else delete next[role];
          update(next);
        }}><option value="">{zh ? '跟随全章' : 'Use preset'}</option>{sizeOptions}</select></label>)}</>;
}
