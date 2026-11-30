# 拾遗 · 文物修复室

小红书「小工具」小游戏：淘古玩、辨真伪、修复百件国宝。

- 104 件文物（瓷器、青铜、古画古籍），全部程序化 canvas 绘制，每件都有介绍和鉴定要点
- 修复玩法：清理 → 拼合碎片 → 调色补全 → 全色 / 补刻
- 多宝阁经济：地摊 / 古玩店 / 拍卖行 / 博物馆委托 / 国宝修复，看线索鉴定真品、旧仿、现代仿品
- 修好后出售换银两、捐赠换声望或收进藏馆；纹饰、品相、款识、来历、真伪随机组合
- 套组收集、图鉴（按价值排序）、工坊升级、今日一件榜和身家榜

当前线上提交版本：**v2.0.1**（内容同 2.0.0）

## 目录

```
src/      源码
  index_base.html   v2 版主体（修复玩法、UI）
  v3_globals.js     调色板、全局外观
  v3_render.js      纹饰与器型绘制
  v3_items.js       104 件文物数据与图鉴
  v4_shop.js        多宝阁经济系统
  patch3.py         index_base.html + v3_*.js → index_v3.html
  patch4.py         index_v3.html + v4_shop.js → index_v4.html
  index_v4.html     合成后的单文件版本（可直接用浏览器打开）
tools/    打包成小红书合规格式
  build.py          index_v4.html → dist/xhs/（无内联脚本、Chrome 61 语法）
  convert.py        拆分与合规检查
  serve.py          带 CSP 的本地服务器，用于模拟小红书环境
tests/    Playwright 自动化测试
dist/     上传包
  xhs/              index.html + main.js + style.css
  拾遗-v2.0.0.zip   上传到小红书后台的 zip
assets/   图标、封面
```

## 构建

```bash
cd src && python3 patch4.py          # 生成 index_v4.html
cd .. && python3 tools/build.py      # 生成 dist/xhs/（需要 esbuild，可用 ESBUILD 环境变量指定路径）
cd dist/xhs && zip -r ../拾遗.zip .   # 打包上传
```

本地试玩：直接打开 `src/index_v4.html`，或 `python3 tools/serve.py 8774 dist/xhs` 后访问 `http://127.0.0.1:8774/`。
URL 加 `#debug` 可使用 `DBG` 调试钩子（如 `DBG.money(20000)`、`DBG.rep(300)`）。

## 测试

```bash
mkdir -p out
python3 tests/play4.py 'http://127.0.0.1:8774/index.html#debug'   # 经济系统流程
python3 tests/play.py  'http://127.0.0.1:8774/index.html#debug'   # 跨品类修复
```

需要 `pip install playwright && playwright install chromium`。
