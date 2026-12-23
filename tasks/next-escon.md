# 接手清單：北海道棒球場與整體體驗（2026-12-23，第 165 版之後）

屋主要求：以玩家角度找出不順、卡住、怪怪的地方並修掉，球場優先；測過就直接推上 GitHub。
這一輪屋主同意由 Claude 直接寫程式（CLAUDE.md「工作分工」那條 Gemini 規則的例外）。

## 照順序做（做完一項打勾）
- [ ] 1. 導覽提示條「下一站（1/7）」沒開導覽也一直顯示。線索：第 116 版每 0.35 秒掃全部 DOM 找「導覽」字樣，疑似誤判，還沒證實。元素是 `#escon-v116-tour-arrow`。
- [ ] 2. 手機上「得到徽章」大標題會被導覽提示條蓋住（第 1 項修好後可能就沒了，要再看一次）。
- [ ] 3. 本壘 (0,745) 附近 3 公尺內互動點太擠；things 第 333（拿球棒揮棒打擊）和 436（下一棒）在同一點。`findNear`（約第 3071 行）只挑最近的一個。要讓每個動作都按得到。things 不能刪、不能改順序；新增的要 `sync:false`。
- [ ] 4. 剛到球場那一格會卡（測試機約 615 ms，平常約 8 ms）。先查是誰：第 161 版的 `lazyEscon161` 會在第一次進球場前跑第 115 版自檢，也可能是別的區塊。
- [ ] 5. 實際玩一輪小遊戲（全壘打大賽、投手丘三振、跑壘、打擊、外野接球、北北熊導覽）：開始→結束／中途離開，看操作有沒有還給玩家、面板有沒有擋住按鈕。完全還沒測。
- [ ] 6. 走進館內、手扶梯、電梯、接駁車之後的鏡頭逐一截圖；手機橫向 812x375 版面。都還沒測。
- [ ] 7. 家裡小地圖在球場藏起來後，第 118／132 版的樓層小標籤也看不到了，看要不要移到球場地圖旁。
- [ ] 8. 開場著色器編譯：屋主電腦（Radeon 780M）量到 74 組、約 3 秒，畫面會停住。
- 先不要動：第 73／124／125 版的先發名單（真實球員名字，等屋主決定）、Three.js 版本。

## 每次改完
1. 新區塊用 `node tools/integrate.js 區塊檔` 接進 `index.html`，再跑 `node tools/make_smooth.js`、`node tools/make_office.js`。
2. 在 `tools/` 跑（電腦版，以及後面加 `375 812` 的手機版）：`scenarios/smoke.js`、`QUERY=xmas=1 … scenarios/v160.js`、`scenarios/escon165.js`。沒有 Playwright 的 Chromium 時用 `CHROME_PATH=/usr/bin/google-chrome`。錯誤只能有 `Failed to load resource`。有動到球場碰撞盒才要跑 `refreeze161.js`。
3. 更新 `CLAUDE.md` 的版本說明和這份清單，提交「第 XX 版：標題」，推 `main`。
4. `gh-pages` 是另一條歷史，不能合併：另開 worktree（`git worktree add /tmp/ghp gh-pages`），把 `index.html`、`smooth/index.html`、`office/index.html`、`sw.js`、`pwa/`、`CLAUDE.md`、`專案說明.md`、`tools/make_smooth.js`、`tools/make_office.js` 複製過去提交再推。網站是從這個分支發布的。
