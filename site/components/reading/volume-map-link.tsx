'use client';

import type { MouseEvent, ReactNode } from 'react';
import { withBasePath } from '../../config/deployment.ts';
import { rememberBookReturn } from './book-return.ts';
import '../../styles/volume-map.css';

// Native navigation lets the same history entry work with or without JavaScript.
export function VolumeMapLink({ path, children = '全书地图' }: { path: string; children?: ReactNode }) {
  function remember(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    rememberBookReturn('map');
  }
  return <a className="volume-map-link" href={withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH)} onClick={remember}>
    {children}
  </a>;
}
