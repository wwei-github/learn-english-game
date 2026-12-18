import type { ReactNode } from 'react';

const COLOR_SWATCHES: Record<string, string> = {
  red: '#FF6B6B',
  yellow: '#FFD166',
  green: '#69DB7C',
  purple: '#B197FC',
  pink: '#FAA2C1',
};

const NUMBER_DOTS: Record<string, { count: number; fill: string }> = {
  one: { count: 1, fill: '#FFE066' },
  two: { count: 2, fill: '#FFD43B' },
  three: { count: 3, fill: '#FCC419' },
  four: { count: 4, fill: '#FFA94D' },
  five: { count: 5, fill: '#FF922B' },
};

const DOT_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [38, 50],
    [62, 50],
  ],
  3: [
    [50, 36],
    [37, 60],
    [63, 60],
  ],
  4: [
    [38, 38],
    [62, 38],
    [38, 62],
    [62, 62],
  ],
  5: [
    [36, 36],
    [64, 36],
    [50, 50],
    [36, 64],
    [64, 64],
  ],
};

function renderPrepositionScene(kind: 'in' | 'on' | 'under'): ReactNode {
  if (kind === 'in') {
    return (
      <g>
        <rect x="26" y="42" width="48" height="36" rx="6" fill="#E9C46A" stroke="#382C4E" strokeWidth="3.5" />
        <circle cx="50" cy="44" r="13" fill="#FF6B6B" stroke="#382C4E" strokeWidth="3" />
        <path d="M26 52 H74 V74 Q74 78 70 78 H30 Q26 78 26 74 Z" fill="#F4A261" stroke="#382C4E" strokeWidth="3.5" />
      </g>
    );
  }
  if (kind === 'on') {
    return (
      <g>
        <rect x="24" y="52" width="52" height="28" rx="6" fill="#E9C46A" stroke="#382C4E" strokeWidth="3.5" />
        <circle cx="50" cy="36" r="14" fill="#69DB7C" stroke="#382C4E" strokeWidth="3.5" />
      </g>
    );
  }
  return (
    <g>
      <rect x="22" y="28" width="56" height="16" rx="5" fill="#DDA15E" stroke="#382C4E" strokeWidth="3.5" />
      <line x1="28" y1="44" x2="28" y2="78" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
      <line x1="72" y1="44" x2="72" y2="78" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="64" r="13" fill="#FF8A7A" stroke="#382C4E" strokeWidth="3.5" />
    </g>
  );
}

/** Renders crisp, warm-pastel storybook SVG art for a curriculum word without text labels. */
export function WordIllustration({
  wordId,
  size = 76,
  silhouette = false,
  className = '',
}: {
  wordId: string;
  size?: number;
  silhouette?: boolean;
  className?: string;
}) {
  const renderShape = (): ReactNode => {
    if (wordId in COLOR_SWATCHES) {
      const fill = COLOR_SWATCHES[wordId];
      return (
        <g>
          <path
            d="M50 18 C64 32 76 46 76 60 C76 74 64 84 50 84 C36 84 24 74 24 60 C24 46 36 32 50 18 Z"
            fill={fill}
            stroke="#382C4E"
            strokeWidth="3.5"
          />
          <circle cx="41" cy="56" r="6" fill="#FFFFFF" opacity="0.55" />
        </g>
      );
    }

    if (wordId in NUMBER_DOTS) {
      const { count, fill } = NUMBER_DOTS[wordId];
      const dots = DOT_POSITIONS[count] ?? [];
      return (
        <g>
          <rect x="18" y="18" width="64" height="64" rx="18" fill={fill} stroke="#382C4E" strokeWidth="3.5" />
          {dots.map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="6.5" fill="#382C4E" />
          ))}
        </g>
      );
    }

    if (wordId === 'in' || wordId === 'on' || wordId === 'under') {
      return renderPrepositionScene(wordId);
    }

    switch (wordId) {
      case 'apple':
        return (
          <g>
            <path d="M50 28 C34 24 22 38 24 58 C26 78 40 86 50 82 C60 86 74 78 76 58 C78 38 66 24 50 28 Z" fill="#FF6B6B" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M50 28 Q52 16 58 14" fill="none" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="60" cy="20" rx="9" ry="5" transform="rotate(-25 60 20)" fill="#69DB7C" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="38" cy="44" r="5" fill="#FFA8A8" opacity="0.7" />
          </g>
        );
      case 'banana':
        return (
          <path d="M24 68 C36 78 68 72 78 32 C80 26 72 24 68 30 C58 54 40 60 26 58 C20 58 18 64 24 68 Z" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
        );
      case 'orange':
        return (
          <g>
            <circle cx="50" cy="54" r="26" fill="#FFA94D" stroke="#382C4E" strokeWidth="3.5" />
            <ellipse cx="56" cy="24" rx="8" ry="4" fill="#69DB7C" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="40" cy="46" r="2" fill="#382C4E" opacity="0.3" />
            <circle cx="60" cy="60" r="2" fill="#382C4E" opacity="0.3" />
          </g>
        );
      case 'pear':
        return (
          <g>
            <path d="M50 24 C40 24 38 38 34 48 C26 58 28 80 50 82 C72 80 74 58 66 48 C62 38 60 24 50 24 Z" fill="#B5E48C" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M50 24 L52 14" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'grape':
        return (
          <g fill="#B197FC" stroke="#382C4E" strokeWidth="3">
            <circle cx="40" cy="42" r="10" />
            <circle cx="60" cy="42" r="10" />
            <circle cx="50" cy="56" r="10" />
            <circle cx="38" cy="64" r="9" />
            <circle cx="62" cy="64" r="9" />
            <circle cx="50" cy="76" r="9" />
          </g>
        );
      case 'peach':
        return (
          <g>
            <path d="M50 28 C34 24 22 38 25 56 C28 74 44 82 50 82 C56 82 72 74 75 56 C78 38 66 24 50 28 Z" fill="#FFADAD" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M50 28 Q48 52 50 80" fill="none" stroke="#E07A5F" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="58" cy="22" rx="8" ry="4" transform="rotate(-20 58 22)" fill="#69DB7C" stroke="#382C4E" strokeWidth="2.5" />
          </g>
        );
      case 'lemon':
        return (
          <g>
            <ellipse cx="50" cy="52" rx="30" ry="20" transform="rotate(-15 50 52)" fill="#FFE066" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="38" cy="48" r="3" fill="#FFFFFF" opacity="0.7" />
          </g>
        );
      case 'melon':
        return (
          <g>
            <circle cx="50" cy="52" r="27" fill="#8CE99A" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M35 29 Q46 52 35 75" fill="none" stroke="#40916C" strokeWidth="3" />
            <path d="M50 25 Q60 52 50 79" fill="none" stroke="#40916C" strokeWidth="3" />
            <path d="M65 29 Q72 52 65 75" fill="none" stroke="#40916C" strokeWidth="3" />
          </g>
        );
      case 'cherry':
        return (
          <g>
            <path d="M36 58 Q44 30 56 20 Q62 34 66 58" fill="none" stroke="#6B4423" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="35" cy="64" r="13" fill="#FA5252" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="65" cy="64" r="13" fill="#FA5252" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="31" cy="59" r="3" fill="#FFFFFF" opacity="0.6" />
            <circle cx="61" cy="59" r="3" fill="#FFFFFF" opacity="0.6" />
          </g>
        );
      case 'plum':
        return (
          <g>
            <ellipse cx="50" cy="54" rx="22" ry="26" fill="#9775FA" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M50 28 L52 16" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
            <circle cx="42" cy="44" r="4" fill="#FFFFFF" opacity="0.45" />
          </g>
        );
      case 'mango':
        return (
          <g>
            <path d="M48 22 C66 22 76 38 72 58 C68 76 48 84 34 76 C22 68 24 44 34 32 C38 26 42 22 48 22 Z" fill="#FFC078" stroke="#382C4E" strokeWidth="3.5" />
            <ellipse cx="54" cy="20" rx="8" ry="4" fill="#69DB7C" stroke="#382C4E" strokeWidth="2.5" />
          </g>
        );
      case 'berry':
        return (
          <g>
            <path d="M50 26 C32 26 26 44 32 62 C37 76 45 82 50 82 C55 82 63 76 68 62 C74 44 68 26 50 26 Z" fill="#F06595" stroke="#382C4E" strokeWidth="3.5" />
            <polygon points="36,28 50,18 64,28 56,34 44,34" fill="#69DB7C" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="44" cy="48" r="2" fill="#FFF9EC" />
            <circle cx="56" cy="48" r="2" fill="#FFF9EC" />
            <circle cx="50" cy="60" r="2" fill="#FFF9EC" />
          </g>
        );
      case 'kiwi':
        return (
          <g>
            <ellipse cx="50" cy="52" rx="28" ry="23" fill="#B08968" stroke="#382C4E" strokeWidth="3.5" />
            <ellipse cx="50" cy="52" rx="21" ry="17" fill="#94D82D" stroke="#382C4E" strokeWidth="2.5" />
            <ellipse cx="50" cy="52" rx="8" ry="6" fill="#E9FAC8" />
          </g>
        );
      case 'fig':
        return (
          <g>
            <path d="M50 20 C56 32 72 44 72 60 C72 74 62 82 50 82 C38 82 28 74 28 60 C28 44 44 32 50 20 Z" fill="#845EF7" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="42" cy="56" r="4" fill="#FFFFFF" opacity="0.4" />
          </g>
        );
      case 'lime':
        return (
          <g>
            <ellipse cx="50" cy="52" rx="26" ry="21" fill="#69DB7C" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="40" cy="46" r="3" fill="#FFFFFF" opacity="0.6" />
          </g>
        );
      case 'big':
        return (
          <g>
            <circle cx="50" cy="50" r="32" fill="#74C0FC" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M36 50 L24 50 M64 50 L76 50 M50 36 L50 24 M50 64 L50 76" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'small':
        return (
          <g>
            <circle cx="50" cy="50" r="14" fill="#A5D8FF" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M22 50 L32 50 M78 50 L68 50" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'eat':
        return (
          <g>
            <circle cx="50" cy="52" r="26" fill="#FF8787" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M34 54 Q50 72 66 54 Z" fill="#FFFFFF" stroke="#382C4E" strokeWidth="3" />
          </g>
        );
      case 'wash':
        return (
          <g>
            <circle cx="42" cy="58" r="16" fill="#74C0FC" stroke="#382C4E" strokeWidth="3" />
            <circle cx="64" cy="42" r="11" fill="#A5D8FF" stroke="#382C4E" strokeWidth="3" />
            <circle cx="48" cy="30" r="7" fill="#E7F5FF" stroke="#382C4E" strokeWidth="2.5" />
          </g>
        );
      case 'pick':
        return (
          <g>
            <path d="M50 76 V34" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
            <polyline points="36,46 50,30 64,46" fill="none" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="50" cy="24" r="9" fill="#8CE99A" stroke="#382C4E" strokeWidth="3" />
          </g>
        );
      case 'cat':
        return (
          <g>
            <polygon points="28,42 32,20 46,34" fill="#FFB703" stroke="#382C4E" strokeWidth="3" />
            <polygon points="72,42 68,20 54,34" fill="#FFB703" stroke="#382C4E" strokeWidth="3" />
            <circle cx="50" cy="56" r="24" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="41" cy="52" r="3.5" fill="#382C4E" />
            <circle cx="59" cy="52" r="3.5" fill="#382C4E" />
            <polygon points="47,59 53,59 50,63" fill="#FF8A7A" />
            <path d="M44 66 Q50 71 56 66" fill="none" stroke="#382C4E" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'dog':
        return (
          <g>
            <ellipse cx="26" cy="52" rx="9" ry="18" fill="#B08968" stroke="#382C4E" strokeWidth="3" />
            <ellipse cx="74" cy="52" rx="9" ry="18" fill="#B08968" stroke="#382C4E" strokeWidth="3" />
            <circle cx="50" cy="54" r="23" fill="#E6CCB2" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="41" cy="49" r="3.5" fill="#382C4E" />
            <circle cx="59" cy="49" r="3.5" fill="#382C4E" />
            <ellipse cx="50" cy="58" rx="6" ry="4" fill="#382C4E" />
          </g>
        );
      case 'frog':
        return (
          <g>
            <circle cx="36" cy="36" r="10" fill="#80ED99" stroke="#382C4E" strokeWidth="3" />
            <circle cx="64" cy="36" r="10" fill="#80ED99" stroke="#382C4E" strokeWidth="3" />
            <ellipse cx="50" cy="58" rx="26" ry="20" fill="#70E000" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="36" cy="36" r="4" fill="#382C4E" />
            <circle cx="64" cy="36" r="4" fill="#382C4E" />
            <path d="M38 62 Q50 70 62 62" fill="none" stroke="#382C4E" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'bird':
        return (
          <g>
            <ellipse cx="48" cy="56" rx="24" ry="18" fill="#4CC9F0" stroke="#382C4E" strokeWidth="3.5" />
            <polygon points="70,50 84,54 70,58" fill="#FFD166" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="60" cy="49" r="3" fill="#382C4E" />
            <path d="M32 54 Q46 42 54 58" fill="#A5D8FF" stroke="#382C4E" strokeWidth="2.5" />
          </g>
        );
      case 'rabbit':
        return (
          <g>
            <ellipse cx="40" cy="28" rx="7" ry="18" fill="#F8EDEB" stroke="#382C4E" strokeWidth="3" />
            <ellipse cx="60" cy="28" rx="7" ry="18" fill="#F8EDEB" stroke="#382C4E" strokeWidth="3" />
            <circle cx="50" cy="58" r="22" fill="#F8EDEB" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="42" cy="55" r="3" fill="#382C4E" />
            <circle cx="58" cy="55" r="3" fill="#382C4E" />
            <ellipse cx="50" cy="61" rx="4" ry="3" fill="#FF8A7A" />
          </g>
        );
      case 'elephant':
        return (
          <g>
            <circle cx="24" cy="50" r="14" fill="#ADB5BD" stroke="#382C4E" strokeWidth="3" />
            <circle cx="76" cy="50" r="14" fill="#ADB5BD" stroke="#382C4E" strokeWidth="3" />
            <circle cx="50" cy="52" r="22" fill="#CED4DA" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M50 56 Q52 78 62 76" fill="none" stroke="#ADB5BD" strokeWidth="9" strokeLinecap="round" />
            <path d="M50 56 Q52 78 62 76" fill="none" stroke="#382C4E" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="42" cy="48" r="3" fill="#382C4E" />
            <circle cx="58" cy="48" r="3" fill="#382C4E" />
          </g>
        );
      case 'fox':
        return (
          <g>
            <polygon points="26,42 32,20 46,34" fill="#F77F00" stroke="#382C4E" strokeWidth="3" />
            <polygon points="74,42 68,20 54,34" fill="#F77F00" stroke="#382C4E" strokeWidth="3" />
            <polygon points="24,48 76,48 50,78" fill="#F77F00" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="41" cy="52" r="3" fill="#382C4E" />
            <circle cx="59" cy="52" r="3" fill="#382C4E" />
            <circle cx="50" cy="74" r="4" fill="#382C4E" />
          </g>
        );
      case 'owl':
        return (
          <g>
            <ellipse cx="50" cy="54" rx="24" ry="26" fill="#B08968" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="41" cy="48" r="8" fill="#FFFFFF" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="59" cy="48" r="8" fill="#FFFFFF" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="41" cy="48" r="3" fill="#382C4E" />
            <circle cx="59" cy="48" r="3" fill="#382C4E" />
            <polygon points="46,56 54,56 50,63" fill="#FFD166" stroke="#382C4E" strokeWidth="2" />
          </g>
        );
      case 'duck':
        return (
          <g>
            <circle cx="50" cy="54" r="23" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
            <ellipse cx="64" cy="58" rx="12" ry="6" fill="#FF922B" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="44" cy="48" r="3.5" fill="#382C4E" />
          </g>
        );
      case 'fish':
        return (
          <g>
            <polygon points="22,38 36,52 22,66" fill="#48CAE4" stroke="#382C4E" strokeWidth="3" />
            <ellipse cx="54" cy="52" rx="24" ry="16" fill="#48CAE4" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="64" cy="48" r="3" fill="#382C4E" />
          </g>
        );
      case 'bed':
        return (
          <g>
            <rect x="16" y="48" width="68" height="22" rx="6" fill="#74C0FC" stroke="#382C4E" strokeWidth="3.5" />
            <rect x="16" y="34" width="12" height="44" rx="4" fill="#DDA15E" stroke="#382C4E" strokeWidth="3" />
            <rect x="74" y="44" width="10" height="34" rx="4" fill="#DDA15E" stroke="#382C4E" strokeWidth="3" />
            <rect x="30" y="40" width="18" height="10" rx="4" fill="#FFFFFF" stroke="#382C4E" strokeWidth="2.5" />
          </g>
        );
      case 'chair':
        return (
          <g>
            <rect x="30" y="22" width="40" height="28" rx="6" fill="#F4A261" stroke="#382C4E" strokeWidth="3.5" />
            <rect x="26" y="50" width="48" height="12" rx="5" fill="#E76F51" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="32" y1="62" x2="32" y2="82" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
            <line x1="68" y1="62" x2="68" y2="82" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'box':
        return (
          <g>
            <rect x="22" y="34" width="56" height="44" rx="6" fill="#E9C46A" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="22" y1="48" x2="78" y2="48" stroke="#382C4E" strokeWidth="3" />
            <line x1="50" y1="34" x2="50" y2="78" stroke="#382C4E" strokeWidth="3" />
          </g>
        );
      case 'table':
        return (
          <g>
            <rect x="18" y="36" width="64" height="14" rx="5" fill="#DDA15E" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="28" y1="50" x2="28" y2="80" stroke="#382C4E" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="72" y1="50" x2="72" y2="80" stroke="#382C4E" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case 'sofa':
        return (
          <g>
            <rect x="20" y="34" width="60" height="24" rx="8" fill="#FF8A7A" stroke="#382C4E" strokeWidth="3.5" />
            <rect x="14" y="48" width="72" height="22" rx="7" fill="#FF6B6B" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="24" y1="70" x2="24" y2="80" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
            <line x1="76" y1="70" x2="76" y2="80" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'lamp':
        return (
          <g>
            <polygon points="32,48 68,48 58,22 42,22" fill="#FFE066" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="50" y1="48" x2="50" y2="76" stroke="#382C4E" strokeWidth="4" />
            <ellipse cx="50" cy="78" rx="16" ry="5" fill="#DDA15E" stroke="#382C4E" strokeWidth="3" />
          </g>
        );
      case 'rug':
        return (
          <g>
            <ellipse cx="50" cy="54" rx="34" ry="20" fill="#B197FC" stroke="#382C4E" strokeWidth="3.5" />
            <ellipse cx="50" cy="54" rx="22" ry="11" fill="#FFD166" stroke="#382C4E" strokeWidth="2.5" />
          </g>
        );
      case 'cup':
        return (
          <g>
            <path d="M28 34 L70 34 L64 76 Q50 82 34 76 Z" fill="#A5D8FF" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M68 42 C82 42 82 64 66 64" fill="none" stroke="#382C4E" strokeWidth="4" />
          </g>
        );
      case 'hat':
        return (
          <g>
            <path d="M32 58 L38 28 Q50 22 62 28 L68 58 Z" fill="#FF6B6B" stroke="#382C4E" strokeWidth="3.5" />
            <ellipse cx="50" cy="60" rx="34" ry="9" fill="#FF8787" stroke="#382C4E" strokeWidth="3.5" />
          </g>
        );
      case 'book':
        return (
          <g>
            <rect x="24" y="24" width="52" height="54" rx="6" fill="#69DB7C" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="36" y1="24" x2="36" y2="78" stroke="#382C4E" strokeWidth="3" />
            <rect x="44" y="36" width="22" height="10" rx="3" fill="#FFF9EC" stroke="#382C4E" strokeWidth="2" />
          </g>
        );
      case 'clock':
        return (
          <g>
            <circle cx="50" cy="52" r="26" fill="#FFA94D" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="50" cy="52" r="19" fill="#FFF9EC" stroke="#382C4E" strokeWidth="2.5" />
            <line x1="50" y1="52" x2="50" y2="39" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="50" y1="52" x2="60" y2="56" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'shoe':
        return (
          <g>
            <path d="M22 68 L26 42 L44 42 L54 54 L76 58 Q80 68 74 72 L24 72 Z" fill="#845EF7" stroke="#382C4E" strokeWidth="3.5" strokeLinejoin="round" />
            <line x1="24" y1="68" x2="76" y2="68" stroke="#FFF9EC" strokeWidth="3" />
          </g>
        );
      case 'sleep':
        return (
          <g>
            <path d="M62 28 C44 30 34 46 38 64 C42 74 54 80 66 76 C52 72 48 56 54 42 C56 36 59 32 62 28 Z" fill="#B197FC" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="68" cy="38" r="4" fill="#FFD166" />
          </g>
        );
      case 'jump':
        return (
          <g>
            <path d="M24 68 Q50 22 76 68" fill="none" stroke="#382C4E" strokeWidth="3.5" strokeDasharray="6 5" strokeLinecap="round" />
            <circle cx="50" cy="34" r="14" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
          </g>
        );
      case 'sit':
        return (
          <g>
            <rect x="28" y="48" width="44" height="12" rx="5" fill="#8CE99A" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="50" cy="34" r="12" fill="#FFD166" stroke="#382C4E" strokeWidth="3" />
            <line x1="34" y1="60" x2="34" y2="78" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
            <line x1="66" y1="60" x2="66" y2="78" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'run':
        return (
          <g>
            <circle cx="58" cy="48" r="18" fill="#FF8787" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="18" y1="42" x2="36" y2="42" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="14" y1="54" x2="34" y2="54" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'play':
        return (
          <g>
            <circle cx="50" cy="52" r="24" fill="#4CC9F0" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M30 42 Q50 56 70 42" fill="none" stroke="#FFF9EC" strokeWidth="3.5" />
            <path d="M32 64 Q50 50 68 64" fill="none" stroke="#FFD166" strokeWidth="3.5" />
          </g>
        );
      default:
        return (
          <g>
            <circle cx="50" cy="50" r="30" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="40" cy="40" r="7" fill="#FFFFFF" opacity="0.45" />
          </g>
        );
    }
  };

  return (
    <svg
      data-testid={`art-${wordId}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`${silhouette ? 'brightness-0 opacity-25' : ''} ${className}`.trim()}
    >
      {renderShape()}
    </svg>
  );
}

export type CharacterId =
  | 'monster'
  | 'fox'
  | 'dino'
  | 'owl'
  | 'monkey'
  | 'cat'
  | 'frog'
  | 'elephant'
  | (string & {});

export type CharacterMood = 'happy' | 'idle' | 'silly' | 'burp';

/** Renders an expressive storybook character SVG with mood-based facial animation. */
export function CharacterIllustration({
  id,
  mood = 'idle',
  size = 120,
}: {
  id: CharacterId;
  mood?: CharacterMood;
  size?: number;
}) {
  const bodyColor =
    id === 'monster'
      ? '#74C0FC'
      : id === 'pet-fox' || id === 'fox'
      ? '#FF922B'
      : id === 'pet-dino' || id === 'dino'
      ? '#69DB7C'
      : id === 'pet-owl' || id === 'owl'
      ? '#B197FC'
      : id === 'elephant'
      ? '#ADB5BD'
      : id === 'frog'
      ? '#70E000'
      : id === 'monkey'
      ? '#DDA15E'
      : '#FFD166';

  const isFoxOrCat = id === 'fox' || id === 'pet-fox' || id === 'cat';
  const isMonkeyOrElephant = id === 'monkey' || id === 'elephant';

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" data-testid={`char-${id}`}>
      {id === 'monster' && (
        <>
          <polygon points="34,38 26,18 46,30" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
          <polygon points="86,38 94,18 74,30" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
        </>
      )}
      {isFoxOrCat && (
        <>
          <polygon points="28,44 34,18 50,34" fill={bodyColor} stroke="#382C4E" strokeWidth="3.5" />
          <polygon points="92,44 86,18 70,34" fill={bodyColor} stroke="#382C4E" strokeWidth="3.5" />
        </>
      )}
      {isMonkeyOrElephant && (
        <>
          <circle cx="20" cy="62" r={id === 'elephant' ? 14 : 10} fill={bodyColor} stroke="#382C4E" strokeWidth="3.5" />
          <circle cx="100" cy="62" r={id === 'elephant' ? 14 : 10} fill={bodyColor} stroke="#382C4E" strokeWidth="3.5" />
        </>
      )}
      {(id === 'dino' || id === 'pet-dino') && (
        <polygon points="50,34 60,18 70,34" fill="#FFD166" stroke="#382C4E" strokeWidth="3" />
      )}
      <ellipse cx="60" cy="68" rx="38" ry="36" fill={bodyColor} stroke="#382C4E" strokeWidth="4" />
      <circle cx="45" cy="54" r="7" fill="#FFFFFF" stroke="#382C4E" strokeWidth="2.5" />
      <circle cx="75" cy="54" r="7" fill="#FFFFFF" stroke="#382C4E" strokeWidth="2.5" />
      <circle cx="46" cy="54" r="3.5" fill="#382C4E" />
      <circle cx="76" cy="54" r="3.5" fill="#382C4E" />
      {(id === 'owl' || id === 'pet-owl') && (
        <polygon points="55,61 65,61 60,69" fill="#FFD166" stroke="#382C4E" strokeWidth="2.5" />
      )}
      {mood === 'happy' && (
        <path d="M44 74 Q60 90 76 74" fill="#FF8A7A" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {mood === 'idle' && (
        <path d="M46 76 Q60 84 74 76" fill="none" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {mood === 'burp' && (
        <>
          <circle cx="60" cy="78" r="9" fill="#FF8A7A" stroke="#382C4E" strokeWidth="3" />
          <circle cx="88" cy="40" r="6" fill="#BDE6F9" stroke="#382C4E" strokeWidth="2" />
        </>
      )}
      {mood === 'silly' && (
        <>
          <path d="M45 75 Q60 88 75 75" fill="none" stroke="#382C4E" strokeWidth="3.5" />
          <ellipse cx="60" cy="83" rx="6" ry="8" fill="#FF6B6B" stroke="#382C4E" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}
