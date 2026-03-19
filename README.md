# Market Vibe Simulator

## 项目目录结构

```text
.
├── app/
│   ├── game/[id]/page.tsx          # 游戏主页面（三栏布局）
│   ├── games/page.tsx              # 游戏列表页
│   ├── settlement/[id]/page.tsx    # 结算页
│   ├── globals.css                 # 全局暗黑终端风样式
│   ├── layout.tsx                  # 根布局
│   └── page.tsx                    # 首页
├── components/
│   ├── game/
│   │   ├── action-panel.tsx        # 玩家动作 + 开发者调参面板
│   │   ├── chart-panel.tsx         # Recharts 主图 + 事件流
│   │   ├── game-list.tsx           # 存档列表
│   │   ├── layout-shell.tsx        # 顶部导航 + 页面壳
│   │   ├── search-panel.tsx        # 股票搜索与开局卡片
│   │   ├── settlement-panel.tsx    # 结算指标
│   │   └── side-panels.tsx         # 左侧账户/风险面板
│   └── ui/
│       └── primitives.tsx          # shadcn 风格基础 UI 原语
├── hooks/
│   └── use-hydrate.ts              # 客户端 hydration 逻辑
├── lib/
│   ├── config.ts                   # 数值平衡参数、默认案例、事件模板
│   ├── engine.ts                   # 游戏价格引擎与情绪规则
│   ├── storage.ts                  # localStorage 抽象
│   ├── types.ts                    # 核心 TypeScript 类型
│   └── utils.ts                    # 样式与格式化工具
├── services/
│   └── quote-service.ts            # quote service 抽象层（当前为 mock）
├── stores/
│   ├── game-store.ts               # 当前对局状态
│   ├── quote-store.ts              # 股票查询与行情数据
│   └── saves-store.ts              # 本地存档管理
├── next.config.ts
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

## 页面结构建议

- 顶部状态条：股票代码、当前价格、涨跌幅、游戏模式。
- 左栏：股票基础信息、玩家账户、监管风险、市场热度、散户情绪。
- 中栏：价格走势图作为视觉中心，下方为事件流。
- 右栏：动作面板与开发者调参面板。
- 结算页：净值、收益率、回撤、风险峰值、注资次数、本局评级。

## 设计关键词

- 暗黑金融终端
- 科技感与轻赛博感
- 高信息密度但不过度装饰
- 荧光绿 / 警示红 / 少量金色作为强调色
