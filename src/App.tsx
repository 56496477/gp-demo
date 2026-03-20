import { SeasonalGlobeExperience } from './components/SeasonalGlobeExperience';
import { SEASON_THEMES } from './data/seasons';

export default function App() {
  return (
    <>
      <SeasonalGlobeExperience />
      <div className="delivery-panel">
        <section>
          <span>1. 产品理解</span>
          <p>
            这不是地理工具，而是一件“点一下，世界就变得更柔和一点”的可玩数字艺术作品。核心价值是安静、即时变美、愿意停留。
          </p>
        </section>
        <section>
          <span>2. 技术方案</span>
          <p>
            使用 Vite + React + TypeScript + React Three Fiber 构建 3D 地球；用抽象化实例簇表现四季生长；通过极少 HUD 保持轻盈感。
          </p>
        </section>
        <section>
          <span>3. 目录结构</span>
          <pre>{`src/
  components/
    Hud.tsx
    SeasonPicker.tsx
    SeasonalGlobeExperience.tsx
  data/
    seasons.ts
  styles/
    global.css
  App.tsx
  main.tsx`}</pre>
        </section>
        <section>
          <span>4. MVP 说明</span>
          <p>
            当前版本已经具备：可旋转地球、季节切换、陆地点按后生长出对应季节元素、柔和光照、慢节奏漂浮和小粒子反馈。
          </p>
        </section>
        <section>
          <span>5. 启动命令</span>
          <pre>npm install{`\n`}npm run dev</pre>
        </section>
        <section>
          <span>6. 下一轮优化建议</span>
          <ul>
            <li>接入更精致的程序化大陆遮罩与海岸线层次。</li>
            <li>把季节元素升级为 instancing / shader 驱动，进一步提升密度与性能。</li>
            <li>增加更细腻的点击涟漪、云层噪声和环境声，让“治愈感”更完整。</li>
          </ul>
        </section>
      </div>

      <div className="season-legend" aria-hidden="true">
        {SEASON_THEMES.map((theme) => (
          <div key={theme.id} className="season-legend__item">
            <i style={{ background: theme.colors.accent }} />
            <small>{theme.label}</small>
          </div>
        ))}
      </div>
    </>
  );
}
