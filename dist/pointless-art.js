// Original Quizklub artwork, with no dependencies or shared SVG IDs.
const POINTLESS_INK = '#263b3d';
const POINTLESS_PAPER = '#fff4dc';
const POINTLESS_MOODS = new Set(['happy', 'thinking', 'win', 'oops']);

function gemSpark(x, y, size, color) {
  return `<path d="M${x} ${y-size}q0 ${size} ${size} ${size}q-${size} 0-${size} ${size}q0-${size}-${size}-${size}q${size} 0 ${size}-${size}" fill="${color}"/>`;
}

function gemFace(mood) {
  const eyes = mood === 'win'
    ? '<path d="M-23-1q7-12 14 0m17 0q7-12 14 0"/>'
    : `<ellipse cx="-16" cy="0" rx="8" ry="10" fill="${POINTLESS_PAPER}" stroke="none"/><ellipse cx="15" cy="0" rx="8" ry="10" fill="${POINTLESS_PAPER}" stroke="none"/><ellipse cx="${mood === 'thinking' ? -13 : -15}" cy="${mood === 'thinking' ? -2 : 1}" rx="3.4" ry="5" fill="${POINTLESS_INK}" stroke="none"/><ellipse cx="${mood === 'thinking' ? 18 : 16}" cy="${mood === 'thinking' ? -2 : 1}" rx="3.4" ry="5" fill="${POINTLESS_INK}" stroke="none"/>`;
  const mouth = {
    happy: '<path d="M-10 18q10 11 20 0"/>',
    thinking: '<path d="M-4 22q6-4 12-1"/>',
    win: `<path d="M-12 16q12 21 24 0z" fill="${POINTLESS_INK}"/><path d="M-5 26q5-4 10 0" stroke="#f28b87" stroke-width="4"/>`,
    oops: `<ellipse cy="21" rx="5" ry="7" fill="${POINTLESS_INK}" stroke="none"/>`
  }[mood];
  const brows = mood === 'thinking'
    ? '<path d="m-24-17 15 4m16-2 14-6"/>'
    : mood === 'oops' ? '<path d="m-24-17 15-4m16 0 14 4"/>' : '';
  return `<g class="party-face" transform="translate(95 89)" fill="none" stroke="${POINTLESS_INK}" stroke-width="3" stroke-linecap="round">${eyes}${mouth}${brows}<ellipse cx="-29" cy="15" rx="5" ry="3" fill="#ed9688" opacity=".7" stroke="none"/><ellipse cx="29" cy="15" rx="5" ry="3" fill="#ed9688" opacity=".7" stroke="none"/></g>`;
}

/** Decorative gemstone and falling score gauge. Supports happy, thinking, win and oops. */
export function pointlessArt(mood = 'happy') {
  mood = POINTLESS_MOODS.has(mood) ? mood : 'happy';
  const raisedArms = mood === 'win';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="party-art pointless-art mood-${mood}" viewBox="0 0 240 180" aria-hidden="true" focusable="false">
    <ellipse cx="119" cy="91" rx="86" ry="68" fill="#9fc6d7" opacity=".14"/>
    <ellipse cx="110" cy="164" rx="81" ry="7" fill="${POINTLESS_INK}" opacity=".13"/>
    <g class="party-sparks">${gemSpark(35, 39, 7, '#bed8c4')}${gemSpark(142, 26, 5, POINTLESS_PAPER)}${gemSpark(211, 36, 5, '#9fc6d7')}<circle cx="23" cy="117" r="3" fill="#bed8c4"/><circle cx="149" cy="151" r="2.5" fill="#9fc6d7"/></g>
    <g class="pointless-gauge" transform="rotate(4 182 95)">
      <rect x="166" y="41" width="31" height="110" rx="15.5" fill="#426669"/>
      <rect x="171" y="46" width="21" height="100" rx="10.5" fill="#263b3d"/>
      <rect x="175" y="53" width="13" height="13" rx="4" fill="#d8bfa4" opacity=".42"/>
      <rect x="175" y="73" width="13" height="13" rx="4" fill="#b5c7b8" opacity=".53"/>
      <rect x="175" y="93" width="13" height="13" rx="4" fill="#9fc6d7" opacity=".7"/>
      <rect x="175" y="113" width="13" height="25" rx="6.5" fill="#bed8c4"/>
      <path d="M156 126h9" stroke="#f2d572" stroke-width="4" stroke-linecap="round"/>
      <circle cx="181.5" cy="128" r="3.5" fill="${POINTLESS_PAPER}"/>
    </g>
    <path d="M212 62v63m-9-9 9 10 9-10" fill="none" stroke="#bed8c4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="party-character">
      <path d="${raisedArms ? 'M56 104Q31 96 29 77M136 104q16-12 18-29' : 'M56 104q-22 1-25 21M136 104q10 10 20 10'}" fill="none" stroke="#6e9f9a" stroke-width="7" stroke-linecap="round"/>
      <circle cx="${raisedArms ? 29 : 31}" cy="${raisedArms ? 77 : 125}" r="6.5" fill="#bed8c4"/><circle cx="${raisedArms ? 154 : 156}" cy="${raisedArms ? 75 : 114}" r="6.5" fill="#bed8c4"/>
      <path d="m80 139-6 17m38-17 5 17" stroke="#6e9f9a" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="69" cy="158" rx="12" ry="5" fill="#527b79"/><ellipse cx="122" cy="158" rx="12" ry="5" fill="#527b79"/>
      <path d="m64 45 60-1 27 39-18 42-37 23-40-24-17-41Z" fill="#9fc6d7"/>
      <path d="m64 45 22 20 18 0 20-21Z" fill="#d8ead9"/>
      <path d="m39 83 47-18-22-20Z" fill="#bed8c4"/>
      <path d="m104 65 47 18-27-39Z" fill="#b4dcd6"/>
      <path d="m39 83 17 41 40 24-25-45Z" fill="#72a8b4"/>
      <path d="m151 83-18 42-37 23 24-45Z" fill="#6495a3"/>
      <path d="m86 65-15 38 25 45 24-45-16-38Z" fill="#aad6ca"/>
      <path d="m49 80 16-23m-5 24 9-13" stroke="#e5efcf" stroke-width="4" stroke-linecap="round"/>
      ${gemFace(mood)}
      ${mood === 'thinking' ? '<path d="M137 107q-9 10-14 9" stroke="#6e9f9a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="123" cy="116" r="6" fill="#bed8c4"/>' : ''}
      ${mood === 'oops' ? '<path d="M141 58q11 13 3 16-10 1-3-16" fill="#8ab8f0"/>' : ''}
    </g>
    ${mood === 'win' ? `<g class="party-confetti" fill="none" stroke-width="4" stroke-linecap="round"><path d="m24 62-6-5m143-10 5-7m49 113 6 4" stroke="#f2d572"/><path d="m71 22-3-7m90 131 6 4m36-98 5-5" stroke="#f28b87"/></g>${gemSpark(48, 24, 5, '#f2d572')}` : ''}
  </svg>`;
}
