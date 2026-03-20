import { SEASON_THEMES, type Season } from '../data/seasons';
import { SeasonPicker } from './SeasonPicker';

type Props = {
  season: Season;
  count: number;
  onChangeSeason: (season: Season) => void;
};

export function Hud({ season, count, onChangeSeason }: Props) {
  const current = SEASON_THEMES.find((item) => item.id === season)!;

  return (
    <div className="hud">
      <div className="hud__copy">
        <p className="hud__eyebrow">给地球种四季</p>
        <h1>在任意一片陆地，轻轻种下一种气候情绪。</h1>
        <p className="hud__body">
          拖动地球，点一下世界。那里会慢慢长出{current.label}的呼吸感，让球面温柔地发生变化。
        </p>
      </div>

      <div className="hud__footer">
        <SeasonPicker value={season} onChange={onChangeSeason} />
        <div className="hud__status">
          <span>{current.hint}</span>
          <span>{count} 处已种下季节</span>
        </div>
      </div>
    </div>
  );
}
