const paths = {
  bookmark: 'M6 4h12v16l-6-4-6 4z',
  back: 'm15 5-7 7 7 7',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};

export function ReaderIcon({ name, filled = false }: { name: keyof typeof paths | 'grid'; filled?: boolean }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{name === 'grid' ? <>
      <rect x="4.5" y="4.5" width="6" height="6" rx="1.5" />
      <rect x="13.5" y="4.5" width="6" height="6" rx="1.5" />
      <rect x="4.5" y="13.5" width="6" height="6" rx="1.5" />
      <rect x="13.5" y="13.5" width="6" height="6" rx="1.5" />
    </> : <path d={paths[name]} />}</svg>;
}
