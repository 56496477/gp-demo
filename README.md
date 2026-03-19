# Market Vibe Simulator

## 项目目录结构

```text
app/
  game/[id]/page.tsx        # 游戏主页面
  games/page.tsx            # 存档列表页
  settlement/[id]/page.tsx  # 结算页
  globals.css               # 暗色主题与全局样式
  layout.tsx                # 根布局
  page.tsx                  # 首页
components/
  game/                     # 搜索、主面板、存档列表、结算面板
  layout/                   # 顶部应用壳
  ui/                       # shadcn/ui 风格基础组件
lib/
  config.ts                 # 所有数值与平衡参数
  engine/price-engine.ts    # 游戏价格引擎
  mock/quotes.ts            # 默认 mock 股票案例
  services/quote-service.ts # quote service 抽象层
  store/                    # quoteStore / gameStore / savesStore
  types.ts                  # 核心 TypeScript 类型定义
  utils.ts                  # 样式与格式化工具
hooks/
  use-local-storage.ts      # 本地 hydration 辅助
```

## 页面结构建议

- 顶部：股票代码、当前价格、涨跌幅、游戏模式。
- 左栏：股票基础信息 + 玩家账户面板，突出净值、影响力、监管风险。
- 中栏：大图表作为视觉中心，下方是事件流。
- 右栏：动作面板 + 开发者调参面板。
- 色彩：深灰/黑为底，荧光绿表示积极状态，警示红表示处罚与风险，金色突出关键成果。
