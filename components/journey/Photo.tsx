'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';

export function Photo({ src, alt, fallback, children }: { src?: string; alt: string; fallback: ReactNode; children?: ReactNode }) {
  return <PhotoContent key={src || 'missing'} src={src} alt={alt} fallback={fallback}>{children}</PhotoContent>;
}

function PhotoContent({ src, alt, fallback, children }: { src?: string; alt: string; fallback: ReactNode; children?: ReactNode }) {
  const [failed, setFailed] = useState(!src);
  const [loaded, setLoaded] = useState(false);
  return <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 via-indigo-950 to-slate-900">
    <div className="absolute inset-0 flex items-center justify-center text-sky-300/60" aria-hidden="true">{fallback}</div>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {!failed && <img src={src} alt={alt} onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`} />}
    {!failed && !loaded && <div className="absolute inset-0 animate-pulse bg-white/5" />}
    {children}
  </div>;
}
