# 彩色贪吃蛇 🐍

一款基于 HTML5 Canvas 和 JavaScript 开发的经典贪吃蛇游戏，具有彩色渐变、自定义背景、背景音乐和排行榜等功能。

## 功能特色

### 核心玩法
- 经典贪吃蛇移动、吃食物、增长机制
- 墙壁碰撞和自身碰撞检测
- 分数系统，每 100 分自动升级并加快速度
- 最高分本地存储

### 视觉效果
- 蛇身 HSL 颜色渐变，随吃食物不断变色
- 食物脉冲动画和颜色循环
- 支持自定义游戏背景图片
- 响应式布局，适配不同屏幕

### 音频系统
- 5 首预设背景音乐（Web Audio API 合成）
  - 轻松旋律
  - 欢快节奏
  - 宁静夜晚
  - 动感节拍
  - 梦幻之音
- 吃食物、升级、游戏结束音效
- 静音开关

### 排行榜
- 游戏结束时输入玩家名称
- 显示 Top 10 排行榜
- 名称历史记录自动保存
- 前三名奖牌图标

### 快捷键
| 按键 | 功能 |
|------|------|
| `↑` `↓` `←` `→` | 控制蛇移动方向 |
| `W` `A` `S` `D` | 控制蛇移动方向 |
| `空格` | 开始游戏 / 暂停 / 继续 |
| `R` | 重新开始 |
| `M` | 静音 / 取消静音 |

## 项目结构

```
Game/
├── index.html              # 游戏主页面
├── README.md               # 说明文档
├── css/
│   └── style.css           # 样式文件
├── js/
│   ├── snake.js            # 蛇的逻辑（移动、碰撞、颜色）
│   ├── food.js             # 食物逻辑（生成、动画、碰撞）
│   ├── sound.js            # 音效管理（BGM、音效合成）
│   └── game.js             # 游戏主控制（状态、循环、UI）
└── assets/
    └── sounds/              # 音效文件夹（预留）
```

## 快速开始

### 方式 1: 使用 Python

```bash
cd Game
python -m http.server 8080
```

浏览器访问: `http://localhost:8080`

### 方式 2: 使用 Node.js

```bash
npx serve Game
```

### 方式 3: VS Code Live Server

1. 安装 [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) 插件
2. 右键 `index.html` → Open with Live Server

### 方式 4: 直接打开（有限制）

直接双击 `index.html` 打开可能因浏览器安全策略导致部分功能受限，推荐使用本地服务器。

## 使用说明

### 开始游戏
1. 点击「开始游戏」按钮或按 `空格` 键
2. 使用方向键或 WASD 控制蛇移动
3. 吃到食物增加分数和长度
4. 避免撞墙或撞到自身

### 设置背景
1. 点击「设置背景」按钮
2. 选择本地图片文件
3. 背景自动保存，刷新后依然有效
4. 点击「重置背景」恢复默认

### 选择背景音乐
1. 在页面底部找到「背景音乐」下拉框
2. 选择喜欢的曲目
3. 游戏中可随时切换
4. 点击「静音」按钮关闭所有声音

### 排行榜
1. 游戏结束后弹出名称输入框
2. 输入名称或从下拉框选择历史名称
3. 点击「提交」保存分数
4. 右侧显示 Top 10 排行榜

## 技术栈

- **HTML5 Canvas** - 游戏渲染
- **CSS3** - 渐变、动画、响应式布局
- **JavaScript ES6+** - 模块化开发、类继承
- **Web Audio API** - 音频合成（无需外部音频文件）
- **localStorage** - 数据持久化（最高分、排行榜、背景、BGM 选择）

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 开发说明

### 调整难度

修改 `js/game.js` 中的参数：

```javascript
this.baseSpeed = 250;  // 初始速度（毫秒），数值越大越慢
```

升级加速参数在 `update()` 方法中：

```javascript
this.currentSpeed = Math.max(100, this.baseSpeed - (this.level - 1) * 10);
```

### 添加新 BGM

在 `js/sound.js` 的 `bgmTracks` 数组中添加：

```javascript
{ name: '新曲目', notes: [262, 294, 330, 349], tempo: 300 }
```

- `notes`: 音符频率数组
- `tempo`: 每个音符间隔（毫秒）

## 许可证

MIT License
