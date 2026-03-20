import { SEASON_THEMES, type Season } from '../data/seasons';

type Props = {
  value: Season;
  onChange: (season: Season) => void;
};

export function SeasonPicker({ value, onChange }: Props) {
  return (
    <div className="season-picker" aria-label="季节选择">
      {SEASON_THEMES.map((season) => {
        const active = season.id === value;
        return (
          <button
            key={season.id}
            type="button"
            className={`season-chip ${active ? 'is-active' : ''}`}
            onClick={() => onChange(season.id)}
            aria-pressed={active}
            title={season.hint}
          >
            <span className="season-chip__dot" style={{ background: season.colors.accent }} />
            <span>{season.label}</span>
          </button>
        );
      })}
    </div>
  );
}
