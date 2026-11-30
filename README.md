# 拾遗 · 文物修复室

小红书「小工具」小游戏：淘古玩、辨真伪、修复百件国宝。

- 104 件文物（瓷器、青铜、古画古籍），全部程序化 canvas 绘制，每件都有介绍和鉴定要点
- 修复玩法：清理 → 拼合碎片 → 调色补全 → 全色 / 补刻
- 多宝阁经济：地摊 / 古玩店 / 拍卖行 / 博物馆委托 / 国宝修复，看线索鉴定真品、旧仿、现代仿品
- 修好后出售换银两、捐赠换声望或收进藏馆；纹饰、品相、款识、来历、真伪随机组合
- 套组收集、图鉴（按价值排序）、工坊升级、今日一件榜和身家榜
- 2.1：修好入窑/装裱，到时间回来开窑揭晓成色（有窑变）；每日三件委托；明日早市名品预告；快修；新手第一单必捡漏

当前版本：**v2.1.0**（线上 v2.0.1）

## 目录

```
src/      源码（唯一需要编辑的地方）
  index.html        页面骨架（/*@CSS*/ /*@JS*/ 占位）
  css/style.css     样式
  js/01-core.js     存档、修复玩法、界面、每日一件、排行
  js/02-render.js   纹饰与器型绘制
  js/03-items.js    104 件文物数据与图鉴
  js/04-shop.js     多宝阁经济系统
  js/99-debug.js    调试钩子（#debug）
  css/zz-polish.css 2.1 视觉精修与动效
tools/    打包成小红书合规格式
  assemble.py       src/ → dist/game.html（单文件，可直接打开试玩）
  build.py          → dist/xhs/（无内联脚本、Chrome 61 语法）
  convert.py        拆分与合规检查
  serve.py          带 CSP 的本地服务器，用于模拟小红书环境
tests/    Playwright 自动化测试
dist/     上传包
  xhs/              index.html + main.js + style.css
  拾遗-v2.1.0.zip   上传到小红书后台的 zip
assets/   图标、封面
```

## 构建

```bash
python3 tools/build.py      # 生成 dist/xhs/（需要 esbuild，可用 ESBUILD 环境变量指定路径）
cd dist/xhs && zip -r ../拾遗.zip .   # 打包上传
```

本地试玩：运行 `python3 tools/assemble.py` 后打开 `dist/game.html`，或 `python3 tools/serve.py 8774 dist/xhs` 后访问 `http://127.0.0.1:8774/`。
URL 加 `#debug` 可使用 `DBG` 调试钩子（如 `DBG.money(20000)`、`DBG.rep(300)`）。

## 测试

```bash
mkdir -p out
python3 tests/play21.py 'http://127.0.0.1:8774/index.html#debug'   # 2.1 新玩法
python3 tests/storage.py 'http://127.0.0.1:8774/index.html'           # 存档合规（模拟容器 SDK）
python3 tests/play4.py 'http://127.0.0.1:8774/index.html#debug'   # 经济系统流程
python3 tests/play.py  'http://127.0.0.1:8774/index.html#debug'   # 跨品类修复
```

需要 `pip install playwright && playwright install chromium`。
