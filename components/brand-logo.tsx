/**
 * The Beyond Code wordmark, redrawn as vector shapes from the brand files
 * (Group 9/10/11 exports, 1604×710 artboard) so it stays crisp at any size
 * and each glyph can be animated on its own.
 */

export const logoViewBox = '0 0 1604 710';

export const logoGlyphs = {
  b: 'M17 136H249V226L229 252L249 280V369H17ZM71 190V226H186L196 213V190ZM71 280V315H196V292L186 280Z',
  e: 'M284 136H517V190H337V226H517V280H337V315H517V369H284Z',
  y: 'M550 18H604V103L633 144H699L729 103V18H783V126L731 198H699V252H645V198H601L550 126Z',
  o: 'M821 136H1054V369H821ZM875 190V315H1000V190Z',
  n: 'M1083 136H1147L1262 295V136H1316V369H1251L1137 211V369H1083Z',
  d: 'M1354 136H1535L1587 209V369H1354ZM1408 190V315H1533V231L1504 190Z',
  arrow: 'M284 409H517V642H463V497L322 640L284 603L420 463H284Z',
  c: 'M550 293H783V347H604V472H783V526H550Z',
  d2: 'M821 410H1002L1054 483V643H821ZM875 464V590H1000V505L971 464Z',
  e2: 'M1086 410H1320V464H1140V500H1320V554H1140V590H1320V643H1086Z',
} as const;

export type LogoGlyph = keyof typeof logoGlyphs;

/** Brand accent glyphs; the rest take the base ink colour. */
export const glyphAccents: Partial<Record<LogoGlyph, string>> = {
  y: '#7F3AED',
  c: '#7F3AED',
  o: '#FF4733',
  arrow: '#94CD01',
};

export function BrandLogo({
  variant = 'color-on-dark',
  className = '',
  title = 'Beyond Code',
}: {
  variant?: 'color-on-dark' | 'color-on-light' | 'white' | 'black';
  className?: string;
  title?: string;
}) {
  const base =
    variant === 'color-on-light' || variant === 'black' ? '#000000' : '#FFFFFF';
  const coloured = variant === 'color-on-dark' || variant === 'color-on-light';

  return (
    <svg
      viewBox={logoViewBox}
      role="img"
      aria-label={title}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {(Object.keys(logoGlyphs) as LogoGlyph[]).map((glyph) => (
        <path
          key={glyph}
          d={logoGlyphs[glyph]}
          fill={coloured ? (glyphAccents[glyph] ?? base) : base}
          fillRule="evenodd"
        />
      ))}
    </svg>
  );
}
