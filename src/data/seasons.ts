export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export type SeasonTheme = {
  id: Season;
  label: string;
  hint: string;
  colors: {
    accent: string;
    soft: string;
    glow: string;
    particle: string;
  };
};

export const SEASON_THEMES: SeasonTheme[] = [
  {
    id: 'spring',
    label: '春',
    hint: '樱花、嫩叶、粉白呼吸感',
    colors: { accent: '#f4b8c9', soft: '#fff6f8', glow: '#ffd7e4', particle: '#ffe5ef' },
  },
  {
    id: 'summer',
    label: '夏',
    hint: '繁盛绿意、温柔发光、空气湿润',
    colors: { accent: '#78c69b', soft: '#edf9f0', glow: '#b9f1c8', particle: '#dffff0' },
  },
  {
    id: 'autumn',
    label: '秋',
    hint: '琥珀暖意、成熟叶片、缓慢飘落',
    colors: { accent: '#db9857', soft: '#fff6ea', glow: '#ffd7a5', particle: '#fff0ce' },
  },
  {
    id: 'winter',
    label: '冬',
    hint: '雪松、霜花、安静薄雪',
    colors: { accent: '#bdd3ea', soft: '#f5fafe', glow: '#e4f2ff', particle: '#ffffff' },
  },
];
