export const stamp = (date: string, closing = false) => {
  const year = Number(date.slice(0, 4)) + (closing ? 1 : 0);
  const edge = [
    'h4a6 6 0 0 0 12 0h4',
    'v4a6 6 0 0 0 0 12v4',
    'h-4a6 6 0 0 0 -12 0h-4',
    'v-4a6 6 0 0 0 0 -12v-4',
  ]
    .map((part, i) => part.repeat(i % 2 ? 19 : 16))
    .join('');
  const ticks = Array.from(
    { length: 36 },
    (_, i) => `<path transform="rotate(${10 * i})" d="M0 -52v6"/>`,
  ).join('');
  const ink = '#1d282a',
    orange = '#fe5e04',
    white = '#fffaeb',
    accent = closing ? ink : orange;
  const star = (x: number, y: number, r: number, color: string) =>
    `<path transform="translate(${x} ${y}) scale(${r / 20})" fill="${color}" d="M0 -21Q2 -2 18 0Q2 2 0 21Q-2 2 -18 0Q-2 -2 0 -21"/>`;
  // 기기마다 숫자 글꼴이 달라져도 0과 별은 같은 중심을 사용한다.
  const century = Math.floor(year / 100);
  const topRow =
    century === 20
      ? `<text x="96" y="181" textLength="110" lengthAdjust="spacingAndGlyphs" letter-spacing="0">2</text>
 <g transform="translate(216 126)" stroke="none">
 <ellipse rx="39" ry="44" stroke="${white}" stroke-width="30" fill="none"/>
 ${star(0, 0, 19, white)}</g>`
      : `<text x="154" y="181" textLength="224" lengthAdjust="spacingAndGlyphs">${century}</text>`;
  const background = `<g transform="rotate(-14 310 300)">
 <rect x="88" y="138" width="444" height="300" rx="10" fill="#b9cfe8"/>
 <path d="M89 426L304 258L530 426M90 150L281 300Q310 322 339 300L530 150" stroke="#7598c1" stroke-width="2" fill="none"/>
 <path d="M91 146L285 289Q310 308 333 289L529 146Q530 138 520 138H100Z" fill="#d2e2f4"/>
 </g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="560" viewBox="0 0 620 560" font-family="Arial,sans-serif">
 <defs><filter id="shadow" x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="2" dy="12" stdDeviation="10" flood-color="#4b321b" flood-opacity=".16"/></filter>
 <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="#622e12" opacity=".17"/></pattern></defs>
 <g filter="url(#shadow)">${background}</g>
 <g transform="translate(143 72) rotate(10 160 190)" filter="url(#shadow)">
 <path d="${edge}" fill="#fffdf5"/>
 <rect x="17" y="17" width="286" height="346" fill="${accent}"/>
 <rect x="17" y="17" width="286" height="346" fill="url(#dots)"/>
 <g fill="${white}" text-anchor="middle" font-weight="bold">
 <text x="160" y="50" font-size="14" letter-spacing="3">BOMBOM POST</text>
 <path d="M34 64H286M34 316H286" stroke="${white}" stroke-width="1.5"/>
 <g font-size="158" font-weight="900" letter-spacing="-11" stroke="${white}" stroke-width="5">
 ${topRow}
 <text x="154" y="298" textLength="224" lengthAdjust="spacingAndGlyphs">${year % 100}</text></g>
 <text x="160" y="344" font-size="13" letter-spacing="2.8">YEAR IN REVIEW</text>
 </g>${star(103, 245, 13, accent)}
 </g>
 <g transform="translate(456 387) rotate(-12)" fill="none" stroke="${ink}" stroke-width="2.5">
 <circle r="63" fill="#fff8e6" fill-opacity=".88"/><circle r="57"/>${ticks}
 <path d="M-42 0h16M26 0h16"/>
 <rect x="-18" y="-12" width="36" height="24" rx="3"/>
 <path d="M-17 -10L0 2L17 -10"/>
 <g text-anchor="middle" fill="${ink}" stroke="none" font-weight="bold"><text y="-22" font-size="13" letter-spacing="1">BOMBOM</text>
 <text y="34" font-size="12" letter-spacing="2">RECAP</text></g></g>
 ${star(90, 145, 27, orange)}${star(122, 112, 11, ink)}${star(538, 183, 22, ink)}${star(158, 486, 16, orange)}
 </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
