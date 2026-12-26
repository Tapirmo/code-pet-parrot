# 🐦 Code Pet：玄鳳鸚鵡番茄鐘

**繁體中文** | [English](README.en.md)

一隻住在 VS Code 側邊欄的像素風玄鳳鸚鵡。牠會陪你寫程式、幫你計時，下班時間到了還會提醒你回家。

<p align="center">
  <img src="docs/images/hero.gif" width="300" alt="鸚鵡在房間裡跳躍、飛行，下方是番茄鐘倒數">
</p>

- 🍅 **番茄鐘**：專注與休息自動切換，狀態列也看得到倒數
- 🦜 **會反應的鸚鵡**：依照你的工作狀態吃飯、喝水、飛翔、睡覺
- 🏠 **下班提醒**：在你設定的時間提醒你該休息了
- 🎨 **可換背景**：家與森林，跟著 VS Code 主題切換白天和夜晚
- 🔒 **不連網**：不收集任何資料

## 目錄

- [安裝](#安裝)
- [快速上手](#快速上手)
- [功能說明](#功能說明)
- [指令](#指令)
- [設定](#設定)
- [開發](#開發)
- [授權](#授權)

## 安裝

目前尚未上架 VS Code Marketplace，請從原始碼安裝。

**需要先準備**：[VS Code](https://code.visualstudio.com/) 1.150 以上、[Node.js](https://nodejs.org/) 20 以上、Git。

1. 下載專案並安裝相依套件：

   ```bash
   git clone https://github.com/Tapirmo/code-pet-parrot.git
   cd code-pet-parrot
   npm ci
   ```

2. 打包成安裝檔：

   ```bash
   npx @vscode/vsce package --no-rewrite-relative-links
   ```

   完成後會出現 `code-pet-parrot-0.0.1.vsix`。

3. 在 VS Code 按 `Ctrl+Shift+P`（macOS 為 `Cmd+Shift+P`），執行 **Extensions: Install from VSIX...**（從 VSIX 安裝），選擇剛才的檔案。

只想試玩、不想安裝的話，做完第 1 步後用 VS Code 開啟資料夾並按 `F5`，會跳出一個已載入鸚鵡的測試視窗。

## 快速上手

1. 打開左側的**檔案總管**，最下方有一個 **Code Pet** 區塊，點開就能看到鸚鵡。找不到時，按 `Ctrl+Shift+P` 執行 **Code Pet: 顯示鸚鵡**。
2. 把區塊的上緣往上拉，讓整個房間和番茄鐘都看得到。
3. 按 **開始**，開始第一個 25 分鐘的專注。
4. 按番茄鐘右邊的**齒輪**，調整成你習慣的時間。

## 功能說明

### 🍅 番茄鐘

<p align="center">
  <img src="docs/images/timer.png" width="760" alt="番茄鐘的三種狀態：專注、暫停、短休息">
</p>

- 專注結束後自動開始休息；休息結束後，等你按下開始才進入下一輪。
- 預設每完成 4 次專注，會有一次長休息。
- 番茄的表情會跟著變：專注時睜眼、暫停時閉眼、休息時瞇眼笑。
- 狀態列會顯示剩餘時間，點一下可以暫停或繼續。
- 關掉 VS Code 或電腦睡眠後再回來，計時依然正確。

### ⚙️ 時間設定

<p align="center">
  <img src="docs/images/settings.png" width="300" alt="設定表單：專注、短休息、長休息、長休息間隔與下班提醒">
</p>

按齒輪開啟表單，可以用 −／+ 調整或直接輸入數字，按 **儲存** 後生效。時間長度會立刻套用到進行中的計時；如果新的長度比已經過的時間還短，這個階段會馬上結束。

### 🏠 下班提醒

<p align="center">
  <img src="docs/images/off-work.png" width="300" alt="鸚鵡跳出泡泡：該下班囉～剩下的明天再做吧！">
</p>

- 每天到了設定的時間（預設 18:00），鸚鵡會拍翅膀提醒你，狀態列也會變色。
- 按 **好，下班！** 後，隔天才會再提醒；按 **10 分鐘後** 會晚點再提醒一次。
- 不需要的話，可以在齒輪的表單裡關掉。

### 🌾 餵飼料和加水

<p align="center">
  <img src="docs/images/feed.gif" width="300" alt="點擊飼料盒和水盒，飼料與水會補滿">
</p>

點一下飼料盒或水盒就會補滿，鸚鵡會開心地跳起來。專注時存量會慢慢減少，鸚鵡也會自己去吃喝。放著不管也沒關係，牠不會生病。

### 🦜 鸚鵡在做什麼？

| 你的狀態 | 鸚鵡的反應 |
| --- | --- |
| 專注中 | 不定時去吃飼料、喝水、理毛 |
| 完成一次專注 | 開心地跳，然後在房間裡飛一圈 |
| 5 分鐘沒有動作 | 打呵欠，然後睡著 |
| 點一下鸚鵡 | 「啾！」 |
| 其他時間 | 張望、抓頭、伸展、散步、爬梯子、飛來飛去 |

### 🎨 背景

<p align="center">
  <img src="docs/images/backgrounds.png" width="600" alt="家與森林背景的白天和夜晚版本">
</p>

按右上角的小畫框，依序切換家、森林、無背景。亮色主題是白天，暗色主題是夜晚。

## 指令

按 `Ctrl+Shift+P` 後輸入「Code Pet」：

| 指令 | 說明 |
| --- | --- |
| Code Pet: 開始番茄鐘 | 開始專注 |
| Code Pet: 暫停或繼續番茄鐘 | 暫停，或從暫停處繼續 |
| Code Pet: 重置番茄鐘 | 停止計時，並清除長休息的累計次數 |
| Code Pet: 跳過休息 | 直接開始下一次專注 |
| Code Pet: 顯示鸚鵡 | 打開鸚鵡面板 |
| Code Pet: 餵鸚鵡 | 補滿飼料 |

## 設定

常用的時間可以直接在齒輪裡調整。所有設定都能在 VS Code 的設定頁搜尋「Code Pet」找到：

| 設定 | 預設值 | 說明 |
| --- | --- | --- |
| `codePet.pomodoro.focusMinutes` | `25` | 每次專注的分鐘數 |
| `codePet.pomodoro.shortBreakMinutes` | `5` | 短休息的分鐘數 |
| `codePet.pomodoro.longBreakMinutes` | `15` | 長休息的分鐘數 |
| `codePet.pomodoro.longBreakInterval` | `4` | 每完成幾次專注後長休息一次 |
| `codePet.reminders.endOfDay.enabled` | `true` | 是否提醒下班 |
| `codePet.reminders.endOfDay.time` | `"18:00"` | 下班時間，24 小時制 |
| `codePet.idleThresholdMinutes` | `5` | 幾分鐘沒有動作後，鸚鵡會睡著 |
| `codePet.background` | `"home"` | 背景：`home`、`forest`、`none` |
| `codePet.reduceMotion` | `false` | 減少動畫，用淡入淡出取代飛行與彈跳 |

## 開發

```bash
npm ci            # 安裝相依套件
npm run compile   # 型別檢查、lint、打包
npm test          # 執行測試
```

按 `F5` 開啟測試視窗，改完程式後在測試視窗按 `Ctrl+R` 重新載入。測試視窗裡多了一個指令「（開發用）切換時間加速」，會把 1 分鐘變成 1 秒，方便測試番茄鐘。

| 資料夾 | 內容 |
| --- | --- |
| `src/core/` | 番茄鐘、提醒與鸚鵡狀態的邏輯，不依賴 VS Code |
| `src/` | VS Code 擴充套件的進入點、設定、狀態列 |
| `webview-ui/` | 側邊欄畫面（React） |
| `webview-ui/pixel/` | 像素圖案與動畫，全部用程式碼畫成 |

完整的規格與開發計畫請看 [SPEC.md](SPEC.md)。

## 授權

[MIT](LICENSE)
