## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React + Vite + TailwindCSS"]
        A1["车库看板页"]
        A2["车队详情页"]
        A3["找车雷达模块"]
        A4["个人中心页"]
    end

    subgraph "数据层"
        B["Mock 数据服务"]
        B1["车队数据"]
        B2["玩家/发起人数据"]
        B3["剧本数据"]
        B4["雷达匹配数据"]
    end

    A1 --> B1
    A1 --> B3
    A2 --> B1
    A2 --> B2
    A3 --> B4
    A4 --> B2
```

本项目为纯前端单页应用，使用 Mock 数据模拟后端服务，所有数据存储在本地状态和 localStorage 中。

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **样式方案**：TailwindCSS@3 + 自定义 CSS 变量（车库深色主题）
- **构建工具**：Vite
- **路由**：React Router@6
- **动画**：Framer Motion（卡片入场、雷达脉冲、面板滑入等）
- **状态管理**：React Context + useReducer（轻量级，适合当前规模）
- **图标**：Lucide React
- **后端**：无（Mock 数据）
- **数据库**：无（localStorage 持久化 + 内存 Mock 数据）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 车库看板首页 — 展示招募中车队列表，支持筛选 |
| `/team/:id` | 车队详情页 — 剧本信息、发起人信誉、报名申请 |
| `/radar` | 找车雷达 — 设置雷达条件和查看匹配结果 |
| `/profile` | 个人中心 — 我的车队、信誉档案、雷达管理 |

## 4. API 定义（Mock）

### 4.1 车队相关

```typescript
interface Team {
  id: string
  scriptName: string
  scriptType: "限定" | "城限" | "盒装"
  difficulty: "新手" | "进阶" | "烧脑"
  genre: string[]
  city: string
  district: string
  storeName: string
  startTime: string
  endTime: string
  totalSlots: number
  filledSlots: number
  atmosphere: string[]
  organizerId: string
  members: TeamMember[]
  status: "招募中" | "已满" | "已开" | "已取消"
  createdAt: string
}

interface TeamMember {
  playerId: string
  nickname: string
  avatar: string
  role?: string
  isOrganizer: boolean
}
```

### 4.2 玩家/发起人相关

```typescript
interface Player {
  id: string
  nickname: string
  avatar: string
  rating: number
  totalGames: number
  noShowCount: number
  playStyles: string[]
  reviews: Review[]
  teamsJoined: number
  teamsOrganized: number
}

interface Review {
  id: string
  fromPlayerId: string
  fromNickname: string
  rating: number
  comment: string
  tags: string[]
  createdAt: string
}
```

### 4.3 报名申请

```typescript
interface Application {
  id: string
  teamId: string
  playerId: string
  preferredRoles: string[]
  dealbreakers: string[]
  acceptableEndTime: string
  willingToWaitlist: boolean
  status: "待审核" | "已通过" | "已拒绝" | "候补"
  createdAt: string
}
```

### 4.4 找车雷达

```typescript
interface RadarSetting {
  id: string
  playerId: string
  scriptName: string
  cities: string[]
  isActive: boolean
  createdAt: string
}

interface RadarMatch {
  radarId: string
  teamId: string
  matchReason: string
  isRead: boolean
  matchedAt: string
}
```

### 4.5 剧本数据

```typescript
interface Script {
  id: string
  name: string
  type: "限定" | "城限" | "盒装"
  difficulty: "新手" | "进阶" | "烧脑"
  genre: string[]
  playerCount: [number, number]
  duration: string
  description: string
}
```

## 5. 数据模型

### 5.1 数据模型关系

```mermaid
erDiagram
    "Player" ||--o{ "Team" : "organizes"
    "Player" ||--o{ "TeamMember" : "joins"
    "Team" ||--o{ "TeamMember" : "has"
    "Team" }o--|| "Script" : "plays"
    "Player" ||--o{ "Review" : "receives"
    "Player" ||--o{ "Application" : "submits"
    "Team" ||--o{ "Application" : "receives"
    "Player" ||--o{ "RadarSetting" : "creates"
    "RadarSetting" ||--o{ "RadarMatch" : "generates"
    "Team" ||--o{ "RadarMatch" : "matched_by"
```

## 6. 项目目录结构

```
src/
├── components/          # 通用组件
│   ├── Layout/          # 布局组件
│   ├── TeamCard/        # 车队卡片
│   ├── CreditCard/      # 信誉卡片
│   ├── RadarButton/     # 雷达悬浮按钮
│   └── ApplicationForm/ # 报名申请表单
├── pages/               # 页面组件
│   ├── Garage/          # 车库看板首页
│   ├── TeamDetail/      # 车队详情页
│   ├── Radar/           # 找车雷达
│   └── Profile/         # 个人中心
├── data/                # Mock 数据
├── context/             # React Context
├── types/               # TypeScript 类型定义
├── utils/               # 工具函数
└── App.tsx              # 根组件
```
