# Whip Pet

桌面电子宠物（Electron），「上班发泄」向：用鞭子点点划划，看 Q 版打工人反应。数据与设置保存在本地。

## 功能概览

- **Q 版打工人形象**：圆头、豆豆眼、衬衫西装、工牌、领带、咖啡与电脑包等（原创 SVG，不依赖外部卡通 IP）
- **抽打交互**：鼠标划过身体可触发抽打；在宠物上 **短按** 为抽打，**拖动** 为移动窗口
- **状态与台词**：随痛苦值变化表情与气泡文案
- **系统托盘**：打开设置、退出等
- **设置**：宠物名字、音量、缩放、开机自启等（`electron-store` 持久化）

## 环境要求

- [Node.js](https://nodejs.org/) 18+（建议 LTS）
- Windows / macOS / Linux（打包目标依平台而定）

## 开发与运行

```bash
npm install
npm run dev
```

在 **PowerShell** 中请使用分号串联命令，例如：`cd whip-pet; npm run dev`。

## 打包构建

```bash
npm run build
```

安装包输出在 `dist/`（Windows 为 NSIS 安装程序等，具体以 `package.json` 的 `build` 配置为准）。

仅解包目录、不生成安装包时可使用：

```bash
npm run build:dir
```

## 项目结构（简要）

```
src/
  main/           # Electron 主进程：窗口、托盘、存储、IPC
  preload/        # 预加载脚本，向渲染进程暴露安全 API
  renderer/       # 页面与前端逻辑（宠物 UI、设置页、样式）
```

## 技术栈

- Electron
- electron-store、electron-builder
- 渲染端：原生 HTML/CSS/JS（模块化脚本），Howler 音效

## 许可证

MIT（见 `package.json` 的 `license` 字段）。
