# Code Pet：玄鳳鸚鵡番茄鐘 VS Code 擴充套件規格書

> 給 Claude Code 的說明：這份文件是本專案的需求規格。請依照「開發里程碑」的順序實作，一次只做一個里程碑。每完成一個里程碑，先執行 build 和 lint 確認沒有錯誤，再停下來向我回報，等我確認後才進行下一個。要新增 npm 套件前先問我。

## 0. 目前進度與待辦（更新於 2026-12-26）

> 接手時先讀這一節。每完成一個里程碑就更新這裡。

### 已完成：M1

- 側邊欄的 webview、React 與 esbuild 打包流程、嚴格 CSP。
- 像素風鸚鵡與房間（高低棲木、梯子、飼料盒、水盒）。
- 隨機動作：呼吸、眨眼、張望、理毛、咬腳、用腳抓頭、打哈欠、伸展、抖毛、走動、用嘴爬梯子、飛行。點擊時跳三下並說「啾！」。
- 背景 `home`、`forest`、`none`，含白天與夜晚版，可用設定或右上角按鈕切換。
- 系統偏好 `prefers-reduced-motion` 開啟時，不走動、不飛行、不跳躍。
- 專案名稱由 `code-pet-parot` 改為 `code-pet-parrot`。

### 已完成：M2 番茄鐘與行為狀態（等使用者驗收）

- `src/core/` 不依賴 `vscode`，時鐘可注入，並附單元測試。`petController` 負責串接 `pomodoroTimer`、`petStateMachine`、`activityTracker`、`petNeeds`、`storage`。
- 重開 VS Code 後恢復番茄鐘；電腦睡眠或關閉期間結束的階段會自動補算。
- 狀態由 extension 決定，`webview-ui/pixel/behavior.ts` 只決定動作細節。`idle` 期間仍會隨機短暫理毛與飛行。
- 狀態列、第 6 節的指令、計時按鈕、開始番茄鐘的詢問泡泡，以及番茄鐘、閒置、減少動畫的設定。
- 規格沒寫明、實作時的決定：
  - 專注結束後自動開始休息；按「跳過休息」會直接開始下一個專注。
  - 修改時間長度會立刻套用到進行中的階段；若已超過新的長度，該階段立刻結束。
  - 「重置」會一併清除長休息的累計次數。
- 驗收後的調整（2026-12-26）：
  - 切換背景的按鈕、番茄與齒輪圖示改為彩色像素風，圖案在 `webview-ui/pixel/icons.ts`。
  - 畫面不再顯示飼料與水的量條，改為番茄鐘的倒數方塊。飼料與水的數值仍在 `petNeeds` 內部計算，用來決定鸚鵡何時吃喝。
  - 番茄鐘旁的齒輪可直接設定專注、短休息、長休息與長休息間隔，按「儲存」才寫入 VS Code 設定。
  - 提前完成 M3 的下班提醒（`src/core/offWorkReminder.ts`），同一張表單可開關與設定時間。提醒時狀態列也會變色；VS Code 開啟時若已過下班時間，當天不提醒；4 小時沒有回應就自動收起。
  - 點擊飼料盒或水盒會補滿飼料或水（飼料盒效果同「餵鸚鵡」指令）；飼料堆與水面的高度反映數值。

### 下一步：M3 健康提醒（等 M2 驗收後開始）

- [ ] 內容見第 4.3 節與第 9 節（下班提醒已完成）。

### 之後

- [ ] M4 今日小結與發佈準備：內容見第 4.5 節與第 9 節。README 與 MIT 授權已完成（圖片在 `docs/images/`）。上架資料與圖示（`media/icon.png`）已補齊，`publisher` 須與 Marketplace 建立的發行者 ID 一致；尚未上架，上架時要更新兩份 README 的安裝方式與 Node 版本（打包工具需要 22 以上）。

### 其他待辦

- [ ] Node 升級到 20.19 以上：目前的 20.12.0 低於部分測試工具的要求，但仍可執行。
- [ ] 同時開多個 VS Code 視窗時，各視窗的番茄鐘各自計時，並共用同一份存檔（最後寫入的為準）；尚未處理同步。
- [ ] 發佈前檢查 `npm audit`：安裝時回報 6 個中度警告，尚未處理。

### 開發備忘

- 執行：按 F5。改完程式後在測試視窗按 Ctrl+R；改了 `package.json` 的設定或指令時，重新按 F5。
- 測試時間相關功能：在 F5 的測試視窗執行指令「Code Pet:（開發用）切換時間加速」，1 分鐘變成 1 秒。此時 5 秒沒有活動鸚鵡就會睡著，要看吃飼料和喝水時，請持續打字或移動游標。
- 檢查：`npm run compile`（型別、lint、打包）、`npm test`。
- 改圖案：`webview-ui/pixel/parts.ts`，一個字元等於一個像素。改動作的機率與速度：`webview-ui/pixel/behavior.ts`。

## 1. 產品概述

一個可愛風格的 VS Code 擴充套件，在側邊欄住著一隻**玄鳳鸚鵡**（cockatiel）。它結合了：

- **Code Pet**：鸚鵡會依照主人的開發狀態做出反應（吃飼料、喝水、飛來飛去、睡覺等）。
- **番茄鐘**：專注與休息計時。
- **健康提醒**：隨著時間過去，鸚鵡會提醒主人喝水、上廁所、伸展、下班。

目標感受：療癒、可愛、不打擾。提醒要溫和，絕不打斷正在打字的使用者。

## 2. 技術規格

- 擴充套件本體：TypeScript，使用專案現有的 esbuild 設定打包。
- Webview 畫面：React + TypeScript，**也用 esbuild 打包**（不要另外引入 Vite 或 webpack），輸出到 `media/webview.js` 與 `media/webview.css`。
- 角色繪製：**自己畫的 8-bit 像素風圖案**，以程式碼中的像素零件組合成各種姿勢，用 canvas 逐格播放。不使用任何外部圖片或有版權的角色素材。
- 不連網、不收集任何遙測資料。
- 最低 VS Code 版本沿用專案 `package.json` 中 `engines.vscode` 的設定。

### 建議目錄結構

```
src/
  extension.ts            # activate / deactivate，註冊 view、指令、狀態列
  core/
    pomodoroTimer.ts      # 番茄鐘狀態機
    reminderScheduler.ts  # 喝水、上廁所、伸展、下班提醒
    activityTracker.ts    # 偵測使用者是否在寫 code
    offWorkReminder.ts    # 下班提醒
    petStateMachine.ts    # 決定鸚鵡目前的行為
    petNeeds.ts           # 飼料與水的增減
    petController.ts      # 串接以上模組，不依賴 vscode
    speechTexts.ts        # 鸚鵡說的話
    storage.ts            # globalState 讀寫與每日重置
  settings.ts             # 讀取設定
  statusBar.ts            # 狀態列計時
  webview/
    PetViewProvider.ts    # WebviewViewProvider，含 CSP 設定
  shared/
    messages.ts           # extension 與 webview 共用的訊息型別
    formatTime.ts         # 剩餘時間的顯示格式
webview-ui/
  index.tsx
  App.tsx
  components/
    BoxButton.tsx         # 點擊飼料盒、水盒
    BackgroundButton.tsx  # 切換背景的圖示按鈕
    PetRoom.tsx           # 畫布、動畫播放與點擊
    SpeechBubble.tsx
    TimerDisplay.tsx
    TimerSettings.tsx     # 番茄鐘時間的設定表單
    PixelIcon.tsx         # 顯示像素圖示
  pixel/
    parts.ts              # 調色盤與像素零件
    poses.ts              # 用零件組合出的姿勢
    behavior.ts           # 隨機動作（理毛、咬腳、攀爬、飛行等）
    room.ts               # 棲木、梯子、飼料盒、水盒
    scenery.ts            # 背景：家、森林
    icons.ts              # 番茄、齒輪、背景按鈕的圖示
  styles/
    animations.css
```

## 3. 角色設計：玄鳳鸚鵡

### 外觀

- 8-bit 像素風、側面視角，Q 版比例（頭大、身體小），在畫面中保持小巧，留出活動空間。
- 灰色身體與翅膀，翅膀有白色斑塊。
- 黃色的臉和頭頂羽冠（冠羽是表情的重點）。
- 臉頰上有圓形的橘紅色腮紅。
- 黑色圓眼睛、灰色小嘴。

### 場景

側邊欄畫面是一個簡單的小空間：高低兩根棲木、連接兩者的梯子、一個飼料盒、一個水盒，背景為淡色的 8-bit 像素風，可在設定中切換：`home` 家（預設）、`forest` 森林、`none` 無背景，也可按畫面右上角的圖示按鈕依序切換。`home` 與 `forest` 各有白天與夜晚版本，依 VS Code 主題（亮色、暗色）自動切換。

### 行為狀態

| 狀態 | 觸發時機 | 動畫 |
| --- | --- | --- |
| `idle` 待機 | 預設 | 站在棲木上呼吸、眨眼，並隨機張望、理毛、咬腳、用腳抓頭、打哈欠、伸展翅膀、抖毛、走動、用嘴咬著橫桿爬梯子、短暫飛行 |
| `eating` 吃飼料 | 專注中，每隔一段隨機時間 | 跳到飼料盒，低頭啄食 |
| `drinking` 喝水 | 專注中，每隔一段隨機時間 | 跳到水盒，低頭喝水 |
| `flying` 飛來飛去 | 休息時間開始、或番茄鐘完成時 | 在畫面中繞圈飛行後回到棲木 |
| `preening` 理毛 | 待機一段時間後隨機發生 | 用嘴整理翅膀 |
| `happy` 開心 | 完成一個番茄鐘、主人按「完成」提醒 | 冠羽豎起、上下彈跳 |
| `reminding` 提醒中 | 有提醒觸發時 | 冠羽豎起、揮動翅膀，旁邊出現對話泡泡 |
| `sleeping` 睡覺 | 超過設定時間沒有活動，或下班時間後 | 閉眼、頭縮進羽毛，飄出「Zzz」 |

規則：

- 同一時間只會有一個狀態，`reminding` 優先權最高，其次是 `flying`、`happy`，最後是一般行為。
- 一般行為之間的切換要有隨機性，不要太規律，看起來才像活的。
- 使用者點擊鸚鵡時，會開心地叫一聲（顯示「啾！」泡泡）並短暫切換到 `happy`。

## 4. 功能需求

### 4.1 活動偵測（activityTracker）

- 監聽 `workspace.onDidChangeTextDocument`、`window.onDidChangeTextEditorSelection`、`workspace.onDidSaveTextDocument` 判斷使用者正在開發。
- 超過 `idleThresholdMinutes`（預設 5 分鐘）沒有任何活動，視為閒置。
- 第一次偵測到開發活動時，若番茄鐘尚未啟動，鸚鵡顯示泡泡「要開始工作了嗎？」並提供「開始番茄鐘」按鈕（不自動開始）。

### 4.2 番茄鐘（pomodoroTimer）

- 狀態：`stopped`、`focus`、`shortBreak`、`longBreak`、`paused`。
- 預設：專注 25 分鐘、短休息 5 分鐘、每 4 個專注後長休息 15 分鐘，皆可在設定中修改。
- 計時以「開始時間戳記」計算剩餘時間，不能依賴 setInterval 累加，避免電腦睡眠後時間錯亂。
- 專注結束：鸚鵡切換到 `happy` 再 `flying`，泡泡「辛苦了！休息一下吧～」。
- 休息結束：泡泡「休息結束，繼續加油！」，需要使用者按「開始」才進入下一個專注。
- 狀態列（status bar）顯示鸚鵡 emoji 與剩餘時間，例如 `🐦 18:42`，點擊可暫停或繼續。

### 4.3 健康提醒（reminderScheduler）

| 提醒 | 預設間隔 | 泡泡文字範例 |
| --- | --- | --- |
| 喝水 | 每 30 分鐘 | 「主人～該喝水囉！我也要喝 💧」 |
| 上廁所 | 每 60 分鐘 | 「已經坐一小時了，起來去個廁所吧！」 |
| 伸展 | 每 60 分鐘（與上廁所錯開 30 分鐘） | 「動動肩膀、轉轉脖子～」 |
| 下班 | 每天設定的時間（預設 18:00） | 「下班時間到了！今天辛苦了，快回家吧 🏠」 |
| 太晚了 | 22:00 之後仍在開發 | 「好晚了…我想睡了，主人也早點休息好嗎？」 |

規則：

- 間隔只在使用者「有在開發」時累計，閒置時暫停計算。
- 每種提醒可以在設定中個別開關、調整間隔。
- 提醒出現時，泡泡下方有兩個按鈕：「好的，完成了 ✓」與「等等再說（延後 10 分鐘）」。
- 預設只在 webview 顯示泡泡和狀態列閃爍。設定 `showNotifications` 開啟時，才另外跳出 VS Code 通知。
- **使用者正在打字時不跳出通知**：等到 3 秒沒有輸入再顯示。
- 同一時間最多顯示一個提醒，其他排隊。
- 提醒文字放在一個集中的檔案裡，每種提醒準備 3 到 5 句隨機挑選，方便之後擴充與多語系。

### 4.4 鸚鵡的需求值（petNeeds）

- 鸚鵡有「飼料」和「水」兩個數值（0 到 100），目前不顯示在畫面上。
- 專注中隨時間慢慢下降，鸚鵡吃飼料、喝水時回升，用來決定鸚鵡先吃還是先喝，不會讓鸚鵡死掉或生病。
- 主人完成「喝水」提醒時，鸚鵡的水也一起補滿，強化「一起喝水」的感覺。

### 4.5 今日小結（第四個里程碑）

- 記錄今天完成的番茄鐘數、專注總時間、完成了幾次喝水提醒。
- 在 webview 底部可展開「今日小結」卡片。
- 每天第一次開啟時自動重置當日資料（以本地時區日期判斷）。

## 5. 設定（contributes.configuration）

| key | 型別 | 預設值 |
| --- | --- | --- |
| `codePet.pomodoro.focusMinutes` | number | 25 |
| `codePet.pomodoro.shortBreakMinutes` | number | 5 |
| `codePet.pomodoro.longBreakMinutes` | number | 15 |
| `codePet.pomodoro.longBreakInterval` | number | 4 |
| `codePet.reminders.water.enabled` | boolean | true |
| `codePet.reminders.water.intervalMinutes` | number | 30 |
| `codePet.reminders.bathroom.enabled` | boolean | true |
| `codePet.reminders.bathroom.intervalMinutes` | number | 60 |
| `codePet.reminders.stretch.enabled` | boolean | true |
| `codePet.reminders.stretch.intervalMinutes` | number | 60 |
| `codePet.reminders.endOfDay.enabled` | boolean | true |
| `codePet.reminders.endOfDay.time` | string（HH:mm） | "18:00" |
| `codePet.idleThresholdMinutes` | number | 5 |
| `codePet.background` | string（`home`、`forest`、`none`） | "home" |
| `codePet.showNotifications` | boolean | false |
| `codePet.reduceMotion` | boolean | false |

設定變更時要即時生效，不需要重新載入視窗。

## 6. 指令（contributes.commands）

- `codePet.startPomodoro`：開始番茄鐘
- `codePet.pausePomodoro`：暫停或繼續
- `codePet.resetPomodoro`：重置
- `codePet.skipBreak`：跳過休息
- `codePet.showPet`：開啟並聚焦鸚鵡面板
- `codePet.feedPet`：餵鸚鵡（純互動，補滿飼料並播放開心動畫）

## 7. Extension 與 Webview 溝通協定

在 `src/shared/messages.ts` 定義型別，兩邊共用：

```ts
// extension → webview
type ToWebview =
  | { type: 'state'; pet: PetState; timer: TimerState; needs: Needs; speech: Speech | null }
  | { type: 'reminder'; id: string; kind: ReminderKind; text: string }
  | { type: 'settings'; pomodoro: PomodoroSettings; offWork: OffWorkSettings; reduceMotion: boolean; background: Background };

// webview → extension
type FromWebview =
  | { type: 'ready' }
  | { type: 'nextBackground' }
  | { type: 'saveSettings'; settings: EditableSettings }
  | { type: 'offWorkAction'; action: 'done' | 'snooze' }
  | { type: 'fillBox'; box: 'food' | 'water' }
  | { type: 'reminderAction'; id: string; action: 'done' | 'snooze' }
  | { type: 'timerAction'; action: 'start' | 'pause' | 'reset' | 'skipBreak' }
  | { type: 'petClicked' };
```

- Webview 只負責顯示，所有計時與狀態邏輯都在 extension 端。
- Webview 重新載入或被隱藏後再顯示時，送出 `ready`，extension 回傳完整的目前狀態。
- 使用 `retainContextWhenHidden: false`，靠狀態同步重建畫面，節省記憶體。

## 8. 非功能需求

- **效能**：面板隱藏時停止動畫；extension 端的計時器每秒最多觸發一次。閒置時 CPU 使用率應接近 0。
- **安全**：Webview 設定嚴格的 Content Security Policy，只允許載入 extension 自己的資源，使用 nonce 載入 script。
- **無障礙**：設定 `reduceMotion` 為 true，或系統偏好 `prefers-reduced-motion` 時，改用淡入淡出取代飛行與彈跳動畫。泡泡文字要能被螢幕閱讀器讀取（`aria-live="polite"`）。
- **主題**：顏色使用 VS Code CSS 變數（例如 `--vscode-editor-background`），鸚鵡本身的顏色固定。
- **持久化**：番茄鐘狀態與今日資料存在 `context.globalState`，重開 VS Code 後能恢復進行中的番茄鐘。

## 9. 開發里程碑

### M1：鸚鵡住進側邊欄

- 在 Explorer 下方註冊 webview view「Code Pet」。
- 設定 React webview 的 esbuild 打包流程，`npm run compile` 一次打包 extension 和 webview。
- 畫出像素風玄鳳鸚鵡與場景（棲木、梯子、飼料盒、水盒），完成 `idle` 的各種隨機動作。
- 點擊鸚鵡會顯示「啾！」。

**驗收**：按 F5 開啟擴充開發主機，側邊欄看到會呼吸眨眼的鸚鵡，亮色與暗色主題都好看。

### M2：番茄鐘與行為狀態

- 完成 `pomodoroTimer`、`petStateMachine`、`activityTracker`。
- 完成 `eating`、`drinking`、`flying`、`preening`、`happy`、`sleeping` 動畫。
- 狀態列計時顯示、指令、webview 上的開始、暫停、重置按鈕。
- 需求值（量條已於驗收後移除）。

**驗收**：開始番茄鐘後鸚鵡會隨機吃飼料、喝水；專注結束會開心飛一圈；閒置 5 分鐘會睡覺。為了方便測試，提供一個只在開發模式出現的指令，把所有時間縮短成秒。

### M3：健康提醒

- 完成 `reminderScheduler` 與所有提醒、泡泡按鈕、延後功能、設定項目。
- 打字中不打擾的機制。

**驗收**：用縮短時間的開發模式，能依序看到喝水、上廁所、伸展提醒；按「完成」鸚鵡開心，按「等等再說」10 分鐘後再提醒；修改設定立即生效。

### M4：今日小結與發佈準備

- 今日小結卡片與每日重置。
- 撰寫 README：功能介紹、GIF 示範（先留位置）、設定說明。
- 補上 `icon`（128×128 鸚鵡頭像 PNG）、`displayName`、`description`、`categories`、`keywords`、`repository`。
- `vsce package` 能成功打包。

## 10. 測試

- `core/` 內的模組要寫單元測試（使用專案已有的 `@vscode/test-cli` 設定），特別是：
  - 番茄鐘在暫停、恢復、電腦睡眠後的剩餘時間計算。
  - 提醒只在活動時累計、延後、排隊邏輯。
  - 跨日重置。
- 時間相關邏輯要能注入假的時鐘（clock），不要直接呼叫 `Date.now()`，方便測試。

## 11. 程式風格

- TypeScript strict mode，不使用 `any`。
- 邏輯（core）與 VS Code API、UI 分離，core 模組不直接 import `vscode`，透過介面注入。
- 所有 disposable 都加入 `context.subscriptions`。
- 每個里程碑完成後 commit，訊息用英文、簡短描述做了什麼。
