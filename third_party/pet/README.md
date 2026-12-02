# Yunzhao Pet

桌面宠物。一只跟着键盘和鼠标动的猫。

它是 Yunzhao 桌面程序的独立子进程：Yunzhao 启动它、不给它任务栏按钮和托盘图标，
并在退出时一并结束它。设置不在这里改——统一在 Yunzhao 设置中心的「桌面宠物」页里改。

## 特性

- **键鼠同步** —— 全局低级钩子捕获输入，猫实时跟随。打字时爪子落在键盘上，移动鼠标时视线跟随
- **按键气泡** —— 键盘上方浮现按下的键位
- **三种猫** —— 黑猫 / 暹罗猫 / 黄粽子，切换时播放交接动画
- **音效** —— 6 种键盘与鼠标音色，可调音量
- **隐私模式** —— 打字时只显示双爪轻拍，隐藏键名与具体键位
- **鼠标穿透** —— 点击穿透桌宠落到下面的窗口

## 与主程序的接口

桌宠不经过核心的设置协议（`settings.json`）。它和设置中心通过两个文件通信，
和灵动岛用的是同一套模式：

| 文件 | 方向 | 内容 |
|---|---|---|
| `%LOCALAPPDATA%\Yunzhao\pet-ui.json` | 设置中心 → 桌宠 | 设置中心写入的编辑集合，附带 `at` 时间戳 |
| `%LOCALAPPDATA%\Yunzhao\pet-ui-state.json` | 桌宠 → 设置中心 | 桌宠当前生效的设置，供设置页读回显示 |

桌宠每 2 秒检查一次 `pet-ui.json` 的修改时间，变了就把新值合并进自己的设置，
刷新界面并回写 `pet-ui-state.json`。

## 目录结构

```
pet/
├─ assets/                   前端源码（JS / CSS）
├─ public/assets/            键鼠音效
├─ frontend-src/             assets 内 JS 的格式化版本
├─ index.html                桌宠主窗口入口
├─ settings.html             独立设置窗口（由设置中心托管时不会打开）
├─ vite.config.ts
└─ src-tauri/
   ├─ src/
   │  ├─ main.rs             入口
   │  ├─ lib.rs              应用装配、窗口管理、位置持久化、主机设置同步
   │  ├─ commands.rs         Tauri 命令实现
   │  ├─ input.rs            键盘 / 鼠标低级钩子 → pet-input 事件
   │  ├─ menu.rs             托盘图标与右键菜单
   │  ├─ state.rs            设置、输入帧、命中区域等数据结构
   │  └─ store.rs            pet-ui.json / pet-ui-state.json 读写与日志
   ├─ icons/
   ├─ capabilities/
   └─ tauri.conf.json
```

## 构建

```bash
npm install
npm run build
cd src-tauri && cargo build --release
```

发行时 `tools/build.ps1` 会把 `src-tauri/target/release/yunzhao-pet.exe` 拷到
发行目录的 `Pet/` 下，核心从那里启动它。

开发时核心会依次找 `third_party/pet/src-tauri/target/release/` 和 `debug/`，
所以直接 `cargo build` 出来的调试版本也能被主程序带起来。

## 已知限制

- 仅支持 Windows（依赖 Win32 低级钩子 API）
- 系统安全输入（如密码框）期间无法捕获按键，这是系统限制；此时会显示"安全输入保护中"
- 全屏独占的游戏无法置顶显示
