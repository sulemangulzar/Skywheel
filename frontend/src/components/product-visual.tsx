'use client';

import { useId } from 'react';
import type { Product } from '@/lib/products';

export function ProductVisual({ product, className = '' }: { product: Product; className?: string }) {
  const id = useId().replace(/:/g, '');
  if (product.images?.[0]) {
    return <img src={product.images[0]} alt={`${product.brand ? `${product.brand} ` : ''}${product.name}`} className={`h-full w-full object-contain ${className}`} />;
  }
  const ref = (name: string) => `url(#${id}-${name})`;
  const bronze = product.finish === 'bronze';
  const dark = product.finish === 'graphite';
  const metal = bronze ? ['#e8ce9c', '#a98a55', '#665032', '#d7b77b'] : dark ? ['#a8aaa9', '#545956', '#272b29', '#7e8480'] : ['#fafbf9', '#b8bebb', '#606965', '#e5e9e6'];
  const tyre = product.category === 'tyres';
  const wheel = product.category === 'wheels';
  const spokes = product.spokes ?? 6;
  const lugCount = product.specs.PCD?.startsWith('4') ? 4 : 5;

  return (
    <svg viewBox="0 0 420 360" role="img" aria-labelledby={`${id}-title`} className={`h-full w-full ${className}`}>
      <title id={`${id}-title`}>{`${product.brand} ${product.name} — illustrative ${product.category === 'accessories' ? 'hardware' : tyre ? 'tyre' : 'wheel'} render`}</title>
      <defs>
        <linearGradient id={`${id}-rubber`} x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0" stopColor="#171b19" /><stop offset="0.22" stopColor="#454a46" /><stop offset="0.46" stopColor="#202522" /><stop offset="0.78" stopColor="#101412" /><stop offset="1" stopColor="#050807" />
        </linearGradient>
        <radialGradient id={`${id}-sidewall`} cx="35%" cy="28%" r="80%">
          <stop offset="0" stopColor="#505650" /><stop offset="0.35" stopColor="#282d29" /><stop offset="0.67" stopColor="#1c211e" /><stop offset="0.88" stopColor="#303631" /><stop offset="1" stopColor="#111512" />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="0.9">
          <stop offset="0" stopColor={metal[0]} /><stop offset="0.24" stopColor={metal[1]} /><stop offset="0.49" stopColor={metal[2]} /><stop offset="0.54" stopColor={metal[3]} /><stop offset="0.8" stopColor={metal[1]} /><stop offset="1" stopColor={metal[2]} />
        </linearGradient>
        <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#f8faf7" /><stop offset="0.28" stopColor="#a5aea7" /><stop offset="0.5" stopColor="#333b35" /><stop offset="0.73" stopColor="#d6dcd7" /><stop offset="1" stopColor="#777f79" />
        </linearGradient>
        <radialGradient id={`${id}-barrel`} cx="40%" cy="35%">
          <stop stopColor="#6a736c" /><stop offset="0.55" stopColor="#303933" /><stop offset="0.9" stopColor="#101913" /><stop offset="1" stopColor="#050a07" />
        </radialGradient>
        <linearGradient id={`${id}-bolt`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor={metal[2]} /><stop offset="0.24" stopColor={metal[0]} /><stop offset="0.43" stopColor={metal[1]} /><stop offset="0.65" stopColor={metal[3]} /><stop offset="1" stopColor={metal[2]} />
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="#1b241d" stopOpacity="0.25" /><stop offset="1" stopColor="#1b241d" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-tread-clip`}>
          <path d="M179 37 C244 20 310 67 316 159 C323 247 286 310 226 317 L177 309 C247 288 271 227 264 157 C259 92 229 49 179 37Z" />
        </clipPath>
      </defs>

      <ellipse cx="216" cy="319" rx={tyre ? 126 : wheel ? 133 : 140} ry="20" fill={ref('shadow')} />

      {tyre && (
        <g transform="rotate(-13 210 180)">
          <path d="M179 37 C244 20 310 67 316 159 C323 247 286 310 226 317 L177 309 C247 288 271 227 264 157 C259 92 229 49 179 37Z" fill={ref('rubber')} stroke="#151a16" strokeWidth="2" />
          <g clipPath={ref('tread-clip')}>
            {Array.from({ length: 25 }, (_, i) => {
              const y = 22 + i * 13;
              return <path key={i} d={`M191 ${y} l28 10 13 -4 17 9 16 -3 18 10 38 2`} fill="none" stroke="#080d09" strokeWidth="4" strokeLinejoin="round" />;
            })}
            {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M216 ${32 + i * 13} l17 4 12 8 23 1 16 7 27 2`} fill="none" stroke="#71786f" strokeOpacity="0.3" strokeWidth="1" />)}
            <path d="M222 20 C287 87 304 243 254 333 M245 18 C306 93 321 239 277 331" fill="none" stroke="#0b100c" strokeWidth="5" />
            <path d="M226 20 C291 87 308 243 258 333 M249 18 C310 93 325 239 281 331" fill="none" stroke="#626b60" strokeOpacity="0.4" strokeWidth="1.5" />
          </g>
          <ellipse cx="176" cy="175" rx="96" ry="138" fill={ref('sidewall')} stroke="#0a100b" strokeWidth="3" />
          <ellipse cx="176" cy="175" rx="89" ry="130" fill="none" stroke="#70776c" strokeOpacity="0.35" />
          <ellipse cx="176" cy="175" rx="81" ry="121" fill="none" stroke="#080d09" strokeWidth="2" />
          <ellipse cx="176" cy="175" rx="78" ry="117" fill="none" stroke="#676f63" strokeOpacity="0.23" />
          {Array.from({ length: 48 }, (_, i) => {
            const angle = (i / 48) * Math.PI * 2;
            return <path key={i} d={`M${176 + Math.cos(angle) * 83} ${175 + Math.sin(angle) * 123} l${Math.cos(angle) * 3} ${Math.sin(angle) * 4}`} stroke="#939b8c" strokeOpacity="0.22" strokeWidth="1" />;
          })}
          <text x="176" y="77" textAnchor="middle" fill="#858b7e" fontSize="9" fontWeight="700" letterSpacing="2" transform="rotate(-7 176 77)">{product.brand.toUpperCase()}</text>
          <text x="177" y="277" textAnchor="middle" fill="#717a6b" fontSize="8" fontWeight="600" letterSpacing="1">{product.size} · RADIAL</text>
          <ellipse cx="176" cy="175" rx="59" ry="89" fill="#070c08" stroke="#40483e" strokeWidth="3" />
          <g transform="translate(176 175) scale(.64 .96)">
            <circle r="83" fill={ref('edge')} /><circle r="77" fill={ref('barrel')} />
            <circle r="69" fill="none" stroke="#929b92" strokeWidth="2" opacity="0.5" />
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 36})`}>
                <path d="M-7 -15 L-13 -70 L-5 -76 L5 -76 L8 -18Z" fill={ref('edge')} stroke="#555f54" strokeWidth="0.8" />
                <path d="M-5 -24 L-9 -68" stroke="#eef1e9" strokeWidth="1.5" opacity="0.6" />
              </g>
            ))}
            <circle r="22" fill={ref('edge')} stroke="#222b22" strokeWidth="2" />
            {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={Math.sin(i * Math.PI * 2 / 5) * 15} cy={Math.cos(i * Math.PI * 2 / 5) * 15} r="3" fill="#172017" stroke="#929c90" />)}
            <circle r="9" fill="#293329" stroke="#a7b1a2" /><path d="M-4 3 L0 -4 L4 3" fill="none" stroke="#c6cec0" strokeWidth="1.5" />
            <circle r="81" fill="none" stroke="#e5ebdf" strokeOpacity="0.65" strokeWidth="1.5" />
          </g>
        </g>
      )}

      {wheel && (
        <g transform="translate(207 177) rotate(-12) scale(.95 1)">
          <ellipse cx="15" cy="3" rx="139" ry="142" fill="#242b26" />
          <ellipse cx="18" cy="3" rx="130" ry="137" fill="none" stroke="#667069" strokeWidth="5" />
          <circle r="141" fill={ref('metal')} stroke="#555d56" strokeWidth="1.5" />
          <circle r="134" fill={ref('edge')} /><circle r="128" fill={ref('barrel')} />
          <circle r="116" fill="none" stroke="#727b74" strokeWidth="2" opacity="0.65" />
          <circle r="88" fill="#777e76" opacity="0.35" /><circle r="82" fill="none" stroke="#b4bdb1" strokeWidth="2" opacity="0.22" />
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={Math.sin(i * Math.PI / 15) * 76} cy={Math.cos(i * Math.PI / 15) * 76} r="2.2" fill="#222b23" />)}
          <path d="M67 -58 Q91 -42 91 -10 L75 15 L60 -1 L56 -40Z" fill="#6c7169" stroke="#252e25" strokeWidth="2" />
          {Array.from({ length: spokes }, (_, i) => (
            <g key={i} transform={`rotate(${i * 360 / spokes})`}>
              {spokes === 5 || spokes === 8 ? (
                <>
                  <path d="M-13 -22 L-22 -111 L-15 -127 L8 -127 L15 -111 L11 -24Z" fill={ref('metal')} stroke={metal[2]} strokeWidth="1.3" />
                  <path d="M-12 -30 L-19 -109 L-13 -124 L-6 -124 L-3 -35Z" fill={metal[0]} opacity="0.45" />
                  <path d="M11 -34 L9 -111 L4 -123" fill="none" stroke={metal[2]} strokeWidth="2" />
                </>
              ) : (
                <>
                  <path d="M-13 -23 L-29 -117 L-21 -126 L-14 -124 L-5 -47 L8 -122 L17 -126 L25 -119 L12 -25Z" fill={ref('metal')} stroke={metal[2]} strokeWidth="1.3" />
                  <path d="M-11 -32 L-25 -117 L-20 -122 M7 -37 L19 -119" fill="none" stroke={metal[0]} strokeWidth="2" opacity="0.65" />
                  <path d="M-3 -49 L-7 -91 L2 -90Z" fill="#19231b" />
                </>
              )}
            </g>
          ))}
          <circle r="35" fill={ref('metal')} stroke={metal[2]} strokeWidth="2" />
          {Array.from({ length: lugCount }, (_, i) => (
            <g key={i} transform={`rotate(${i * 360 / lugCount})`}>
              <circle cy="-25" r="6" fill="#101811" stroke={metal[0]} strokeWidth="0.8" />
              <path d="M-3 -27 L0 -29 L3 -27 L3 -23 L0 -21 L-3 -23Z" fill={ref('edge')} />
            </g>
          ))}
          <circle r="15" fill="#252d27" stroke={metal[0]} strokeWidth="1.5" /><circle r="11.5" fill="none" stroke="#697569" strokeWidth="0.8" />
          <path d="M-6 4 L0 -6 L6 4 M-3 0 L3 0" stroke="#dfe5da" strokeWidth="1.7" fill="none" />
          <circle r="137" fill="none" stroke={metal[0]} strokeOpacity="0.9" strokeWidth="2" />
          <path d="M-111 -73 A133 133 0 0 1 64 -116" fill="none" stroke="#fff" strokeWidth="2" opacity="0.65" />
          <rect x="-3" y="-125" width="6" height="12" rx="2" fill="#1a221b" stroke="#8b958a" transform="rotate(145)" />
          <text x="0" y="108" textAnchor="middle" fill={metal[0]} fontSize="5.5" letterSpacing="2" opacity="0.85">SKYWHEEL</text>
        </g>
      )}

      {!tyre && !wheel && (
        <g>
          {[
            { x: 127, y: 139, s: 0.88, r: -18 },
            { x: 211, y: 122, s: 0.9, r: 8 },
            { x: 284, y: 168, s: 0.88, r: 22 },
            { x: 165, y: 226, s: 1.04, r: -23 },
            { x: 260, y: 253, s: 1.02, r: 17 },
          ].map(({ x, y, s, r }, i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
              <ellipse cx="8" cy="36" rx="40" ry="12" fill={ref('shadow')} />
              {product.id === 'accessory-003' && (
                <g>
                  <path d="M-16 8 L-16 60 Q0 72 16 60 L16 8Z" fill={ref('bolt')} stroke={metal[2]} />
                  {Array.from({ length: 10 }, (_, n) => <path key={n} d={`M-16 ${18 + n * 4} Q0 ${26 + n * 4} 16 ${18 + n * 4}`} stroke={metal[2]} strokeWidth="1.6" fill="none" />)}
                </g>
              )}
              <path d="M-27 -29 L0 -42 L27 -29 L27 16 L0 31 L-27 16Z" fill={ref('bolt')} stroke={metal[2]} strokeWidth="1.2" />
              <path d="M-27 -29 L0 -14 L27 -29 L0 -42Z" fill={ref('metal')} stroke={metal[0]} strokeOpacity="0.8" />
              <path d="M0 -14 L0 29 M-26 -27 L-26 14 M26 -27 L26 14" stroke={metal[0]} strokeOpacity="0.55" />
              <path d="M-25 15 L0 29 L25 15 L19 28 L0 39 L-19 28Z" fill={ref('metal')} stroke={metal[2]} />
              <ellipse cx="0" cy="-28" rx="12" ry="7" fill="#232b25" stroke={metal[0]} strokeWidth="1.2" />
              <ellipse cx="0" cy="-28" rx="7" ry="4" fill="#0d160f" stroke="#65725f" />
              {Array.from({ length: 4 }, (_, n) => <path key={n} d={`M${6 + n * 5} -13 L${6 + n * 5} 15`} stroke={metal[2]} strokeWidth="1.3" opacity="0.65" />)}
              <path d="M-21 -20 L-21 9" stroke="#fff" strokeOpacity="0.38" strokeWidth="3" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
