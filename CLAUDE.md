# 家裡走走（專案說明給 Claude Code）

請全程使用繁體中文（台灣用語）回覆。

## 這是什麼
「家裡走走」是用 Three.js r149（全域 `THREE`，從 CDN 載入）做的單一 HTML 網頁遊戲。
玩家操作家人角色，在台中的家和其他場景（北海道棒球場、怪獸樂園、海景客房、方塊島等）走動、互動。
目前主要開發的場景是**北海道棒球場**（以 ES CON FIELD HOKKAIDO 為藍本）。

## 檔案
- `index.html`：整個遊戲（約 11.6 萬行，5.9 MB），所有程式都在這一個檔案裡。
- `sw.js`、`pwa/`：第 163 版加的「裝到手機桌面、沒網路也能開」（圖示、安裝設定、離線用的 service worker）。要跟 `index.html` 一起推到 `main` 和 `gh-pages`。
- `tools/`：自動測試工具（Playwright）、`tools/integrate.js`（插入區塊）、`tools/refreeze161.js`（重新產生球場開場計算的存檔，見下方「第 160～163 版」）、`tools/gemini/`（派工給 Gemini）。
- `tasks/`：給 Gemini 的任務單。
- `SETUP.md`：使用者在電腦上的第一次設定步驟。
- `smooth/index.html`：流暢版，改完 `index.html` 後跑 `node tools/make_smooth.js` 重新產生；JIO 辦公室體驗版 `office/index.html` 用 `node tools/make_office.js` 重新產生。`v148/`、`v150-mega/` 這類版本資料夾是存檔，不要改。
- **兩個版本一起更新（使用者 2026-12-25 要求）**：完整版（https://bebenogo.com/ljgo ）與公開版「BEBENO 走走」（家裡進不去，https://bebenogo.com/play/ ）。公開版由 `tools/make_public.js` 從 `index.html` 產生，**不要手改**；發布一律用 `bash tools/release.sh "第 XX 版：標題"`，會一次推 main、gh-pages 和 bebeno-go 的 `play/`（要先 clone `abulaboy/bebeno-go` 到 `../bebeno-go`）。新功能如果提到家裡、家人名字、真實球隊或球員，要在 `make_public.js` 加替換；它最後會檢查禁用字，有殘留就停。
- 線上版（claude.ai Artifact）：https://claude.ai/artifact/1cdN75GmP7uxTT7rEbCAvu
  - 線上同房（room）與使用者名稱（user）功能只在 Artifact 版有效；GitHub 自架版沒有。
  - Claude Code 無法直接發布到 Artifact。要更新線上版，請把改好的 `index.html` 交給 Claude（Cowork／聊天）發布，或由使用者自行處理。

## 程式結構（很重要）
- 主程式在一個外層 IIFE 裡：`<script>\n(function(){\n'use strict'; ... })();\n</script>`。`netStart();` 和 `requestAnimationFrame(frame);` 在中間（約第 10.8 萬行），第 142b 版以後的區塊都接在它們後面。
- 新功能一律寫成**一整段獨立區塊**，接在最後一版之後、主程式結尾這兩行之前（`node tools/integrate.js 區塊檔` 會自己找位置）：
  ```
  })();
  </script>
  ```
  注意：主程式的 `</script>` 後面還有一小段「載入失敗說明」的 `<script>`（第 160 版），不要插到那一段裡。
- 每段開頭註解格式：`// ===== 第 XX 版：標題（作者） =====`。用 `grep -n "// ===== 第 " index.html` 可以看到所有版本；目前最新是第 176 版（第 160～176 版是 2026-12-23～25 加的）。
- 每段用 `(function(){ try{ ... }catch(e){} })();` 包起來，呼叫既有函式前先用 `typeof` 檢查，不可讓整個遊戲當掉。
- 不要改到別的版本的區塊；需要修正舊版時，優先用新區塊覆蓋行為，真的要改舊區塊要在回報裡說明。


## 工作分工（一定要遵守）
- **功能程式一律由每晚排程的「瀏覽器版 Gemini」撰寫**。Claude 不寫功能程式，也不自己派工（API 金鑰派工目前停用）。
- **Claude 只負責**：提交、推送、合併、測試。
  - 合併：把 Gemini 交出的區塊（`block.js`）接進 `index.html`，遇到版本編號撞號時，本機的改成接在遠端最新版之後。
  - 測試：跑 smoke 與實機測試（電腦版、手機版、截圖看位置有沒有和既有結構重疊），把結果回報給使用者。
  - 提交與推送：訊息寫「第 XX 版：標題」。推到 GitHub 前要先測過；有問題先停下來告訴使用者。
- 測試有問題時，把測試結果、錯誤訊息、截圖觀察寫成修正單（`tasks/vXX-fix.md`），交給使用者帶回 Gemini 修；Claude 不自己改功能程式。
- Claude 只可以做整合用的最小改動（插入區塊、改版本編號、測試用情境檔），並在回報中說明。
- 任務單（`tasks/vXX.md`）由使用者或 Gemini 準備；Claude 只在使用者要求時協助整理。
- 為了節省 Claude 的用量：不要整份讀 `index.html`，用 grep／指定行數讀需要的部分。

## 整合流程（Gemini 交件之後）
1. 把 Gemini 交出的 `block.js`（以及 `report.md`）放到 `tools/gemini/work/vXX/`。
2. 先試整合：`node tools/integrate.js tools/gemini/work/vXX/block.js --dry`；實機測試用暫存副本，不要直接改 index.html（見下方「測試」）。
3. 通過：`node tools/integrate.js tools/gemini/work/vXX/block.js`，提交「第 XX 版：標題」並推到 GitHub。
4. 沒通過：寫修正單，停下來告訴使用者。
- `tools/gemini/dispatch.js`（API 金鑰派工）保留但停用；使用者明說要用時才用，用法見 SETUP.md。

## 「提交並推送昨晚的版本」（每晚排程直接寫進 index.html）
每晚排程的 Gemini 會把測好的新版**直接寫進 `index.html`**（不是交 block.js）。使用者說「提交並推送昨晚的版本」時，依序做：
1. `git diff HEAD -- index.html` 列出新增了哪幾版（看新增行裡的「// ===== 第 XX 版」標頭），告訴使用者版號與標題。
2. 確認只在主程式最後面（最後一版之後、結尾的 `})();` 之前）新增區塊、沒有改到舊版：diff 只能有新增行，且都在最後一個 hunk；如果有刪除行或改到舊區塊，視為異常。
3. 跑 smoke 測試（電腦版與手機版，見下方「測試」），錯誤只能是既有的 `Failed to load resource`。
4. 用「第 XX～YY 版：各版標題」提交（只有一版就寫「第 XX 版：標題」），然後推送到 GitHub。
- 任何一步有異常（改到舊版、版號撞號、smoke 有新錯誤等），**停下來告訴使用者**，不要自己修、不要提交。


## 第 160～163 版（2026-12-23，使用者直接要求 Claude 檢查並修改，所以這四版是 Claude 寫的）
- 第 160 版：載入畫面（`#jz-loading`，在 `<body>` 開頭；載不起來會顯示原因與「再試一次」）、開場時擋住鏡頭的薄板子會變透明、提示訊息改顯示在新的 `#v160-toast`（原本的 `#toast` 還在、只是看不到；`say()` 照舊用）、很卡時畫面不再兩個位置亂跳、手機右上角按鈕不重疊、大標題在手機上不會太早換行。
- 第 161 版：不會動的物件不再每格重算位置（包住 `THREE.Object3D.prototype.updateMatrixWorld`；物件一移動就會自動重算，不用另外呼叫）；「玩法」選單多了「✨ 畫質：自動／漂亮／流暢」（流暢＝關掉家裡的影子；自動模式太卡會自己切）。`window.__v161.verify(cb)` 可以檢查有沒有算錯。
- 第 162 版：聖誕節（12/1～1/2 自動出現）：客廳的聖誕樹、每天一個小禮物、全家的聖誕帽。存檔在 `BK.xmas`。三個互動點 `sync:false`，非當季時 `label()` 回空字串（不能刪，線上同房靠 `things` 的順序對齊）。
- 第 163 版：登記 `sw.js`（只在 `*.github.io`；claude.ai 版與直接開檔案都不登記）。
- 第 164 版（Claude）：球場看台 3200 位觀眾（第 51 版的 5 個大物件，原本每格 48 萬個三角形、整圈都畫）分成 8 區，鏡頭沒照到的區不畫；人在場外（離球場中心 110 公尺以上、或本壘後方一樓走廊）整圈不畫；頭和加油棒用較簡單的形狀。做法是把第 51 版那 5 個物件藏起來、接手它們的 `setMatrixAt`，第 51 版程式沒改。`window.__v164`（`ready`、`shown`、`count()`）；`?nocrowd164=1` 關掉。
- 第 165 版（Claude）：傳送到球場時鏡頭轉到人後面看正門（原本朝湖面往下看、一片藍綠）；球場內一次移動超過 12 公尺（傳送）也會把鏡頭轉到人後面。在球場時 `body` 有 `v165-escon`：家裡小地圖 `#map` 藏起來（位置保留，第 81 版照舊用它排計分卡）、球場地圖 `#escon-minimap-73` 移到「第一人稱」按鈕下面；手機上球場地圖縮小、導覽提示條移到地圖下面（`#map` 在手機上有行內樣式蓋不過，所以是用 `clip-path` 裁掉，量 opacity 仍是 1）。`?nocam165=1` 關掉鏡頭那一項。
- 第 166 版（Claude）：旁邊有兩個以上互動點時出現「換一個」按鈕（`#v166-next`，電腦按 Z；R 是回家）；換掉 `findNear`，things 沒動。第一次進球場的細節物件改在傳送的黑畫面裡蓋好。
- 第 167 版（Claude）：棒球小遊戲一次只玩一個、走遠或傳送就結束（`window.__v167.ended`）；本壘附近鏡頭不退進看台；揮棒時 `body.v167-bat`、揮棒或投球時 `body.v167-busy`（收掉提示與手機按鈕）；手機版計分卡與導覽面板重排。新的棒球小遊戲要加進這一版的 `GAMES` 清單。
- 第 168 版（Claude）：沒改舊區塊。(1) 「去哪裡 → 球場裡面」（`VEN.esconIn`）改到真正球場的草地 (0,796)，用 `defineProperty` 鎖住（第 142b 版會改回去）；舊的獨立館內場地（z 約 1370～1630）程式還在，但已經沒有入口。(2) 包住 `collide` 與 `window.__jioDoorFunnelV128`：第 128 版的門口吸附會把路過的人拉回門中間（走廊進主臥卡住的原因），現在拉到走不動時會先放開；沿著牆走過家裡開著的門不會滑進門洞；被門框勾到會側滑。`window.__v168`（`slides`、`letGo` 次數）；`?noslide168=1` 關掉走路那兩項。
- 第 169 版（Claude）：沒改舊區塊。舊館內場地的服務台與商店搬到真正球場的看台底下（x ±18～53、z 709～726，紅磚牆內側）：服務台（可帶路到八個地方）、紀念品店（耳朵髮箍，掛在 `A.anim.headG`）、起司飲料吧、洗手間、拉麵、豚丼、便當、六組桌椅。進球場時才蓋（`window.__v169.built`），形狀合成一個物件、招牌一張圖；碰撞在載入時就建好，紅磚牆 x ±18～±53（西側到 -51）加了碰撞；互動點都是 `sync:false`。要加攤位改 `SHOPS` 清單。
- 第 170 版（Claude）：停用舊館內場地。**改到舊區塊**：第 73 版開頭加 `OFF170`，把 `K` 的建築、碰撞、燈、招牌函式換成空的（少約 1300 個物件、790 個碰撞盒），互動點照留（線上同房靠順序對齊），打者廣播、音效、大螢幕、球場地圖不變；`?oldhall=1` 可以照舊蓋回來。到了舊場地位置會被帶到 (0,796)（`window.__v170.moved`）。
- 第 171 版（Claude）：走廊三張圖的板子拿掉；公司門廳打通成一整塊地、茶水間改成一個大開口、影印機靠牆（公司的新東西都在場景群組 `v171_office`，地板與地毯的 `visible` 有鎖住，因為舊版會自動搬走或藏起公司裡「看起來怪」的物件）；小地圖改用自己的 `#v171-mini`；最外層的第一／第三人稱切換 `#v171-view`（預設第三人稱）；「去哪裡」只留一個公司連結 `#v171-go-jio`（清單會被舊版重建，每 0.7 秒補回）；投手站直、滑板車與車頭方向、點球場地圖選樓層 `#v171-pick`。
- 第 172 版（Claude）：公司大會議室螢幕（`window.__v172`；新聞、天氣、GitHub 更新、照片，進公司才抓、15 分鐘更新）；電視直播面板 `#v172-tv`，6 台、預設靜音，客廳、海景客房、球場、美食街、大會議室都能開。頻道清單在區塊裡，YouTube 頻道要能嵌入才可以加。
- 第 173 版（Claude）：小會議室螢幕拿掉；畫面上的「JIO」都改成「BEBENO／BEBENO 公司」（只改看得到的字，變數、id、函式名稱沒改；新程式請寫 BEBENO）。
- 第 171～173 版改到的舊區塊：第 89 版歡迎詞的判斷線（真的進門才出現，2 處）、第 69 版多一行 `window.__VEH69`、第 148 版電台範圍（進門才開）、第 151 版去重複按鈕的關鍵字，以及各版畫面上的 JIO 字樣。
- 第 174 版（Claude）：12/1～12/31 下雪（`window.__v174`；`?snow=1`／`?snow=0` 強制開／關）。積雪是改 three.js 共用著色片段（`THREE.ShaderChunk.lights_*_fragment`），戶外朝上的面變白；材質加 `defines.NOSNOW174` 就不積雪（人物已自動加），室內範圍寫在那段著色碼裡，**新增室內場景要去加範圍**。飄雪是一個點雲。拿雪球／丟雪球按鈕 `#v174-btns`（鍵盤 H、L）。溜冰場 `VEN.ice`（-640,0）、海底（-640,260），第一次去才蓋；冰上累積 60 秒會破（`__v174.ice`、`stage`、`fell`），上岸會凍回來。沒有改到舊區塊。非冬天時互動點 `label()` 回空字串，不能刪。
- 第 175 版（Claude）：直播真的播在電視上（`window.__v175`；`turnOn(0～4)`、`turnOff()`）。畫布在電視的位置挖透明的洞（`v175_hole`），YouTube iframe 墊在畫布後面（`#v175-layer`），每格用 `matrix3d` 照鏡頭對齊，前面的人和家具會自然擋住。五台：客廳、客房、大會議室、球場大看板朝場內那面、美食街；清單在 `TVS`，同時只播一台。遙控器 `#v175-rc`。第 172 版的面板 `#v172-tv` 不再使用。**改到舊區塊**：建立 `renderer` 時加 `alpha:true`；之後不要讓不透明材質輸出 alpha 小於 1，會透出後面。測試工具在手機模擬下跨網域 iframe 會只畫四分之一大，是模擬器的問題。
- 第 176 版（Claude）：公司按鈕 `#v171-go-jio` 的字改用樣式顯示（文字裡有公司名稱會被舊版當重複的刪掉）；球場大螢幕打開時鏡頭自動轉過去，中央看不到時換兩側大螢幕播（第 175 版的 `alts`、`pick`、`face`）；手機打開「去哪裡」時收起右邊圓按鈕；公開版產生器。改在第 171、175 版的區塊裡（都是同一天寫的）。
- 第 166～167 版改到的舊區塊：第 63 版多一行 `window.__TOUR63`；第 115、116 版改看它判斷導覽有沒有開（原本沒開也會算路線、顯示提示）；第 47、71、77、80 版各多一行，把「停止」交出來（`__RUN47`、`__G71`、`__G77`、`__G80`）。
- **有改到舊區塊的地方**（都是為了開場速度，行為不變）：
  - 第 115 版標頭前面多了一段「第 161 版前置」（`lazyEscon161`、`frozenEscon161`、`FROZEN_161` 資料）。
  - 第 115 版：開場的三次導覽自檢改成「第一次進球場時」才跑。
  - 第 117、122 版：開場的球場補牆／補樓梯／補護欄，改成直接套用存在 `FROZEN_161` 的結果；套用前會核對球場碰撞盒的指紋，對不上就照舊重算（只是開場慢 2～3 秒）。
  - **改了會影響球場碰撞盒的東西之後**（例如替換第 47 版球場本體）：`cd tools && node refreeze161.js` 重新產生存檔，再重跑 `make_smooth.js`、`make_office.js`。`node refreeze161.js --check` 只檢查不寫入。
- 檔頭也有改：語言、說明、圖示、分享卡、字型不擋第一次畫面、three.js 備援來源（jsDelivr 連不上改用 unpkg）。`make_smooth.js` 的補丁現在接在備援那一行之後。
- 除錯用網址參數：`?nofrozen=1`（球場照舊重算）、`?nomf=1`（關掉「不會動的不重算」）、`?xmas=1`／`?xmas=0`（強制開／關聖誕節）、`?sw=1`（在 localhost 測離線功能）。
- 還沒處理、之後可以做：第 151／152 版的手機解析度上限其實沒有生效（對 `const maxPR` 指定新值會出錯）；家裡一格要畫 900～1800 次（可以把同材質的小物件合併）；第 110 版每次補牆都會多加一個重複的南牆碰撞盒。

## 可以使用的全域介面（在 IIFE 內可直接呼叫）
- `scene, camera, renderer, THREE`；`pos`（玩家位置 {x,z}，就是 `A.pos`）；`A`（玩家：`A.pos`、`A.heading`、`A.g` 群組、`A.jh` 跳躍高度）
- `things`：互動點陣列，`push({x,z,r,label:()=>'文字',go(){...}})`，玩家靠近按 E／互動鍵觸發
- `col(x0,x1,z0,z1)` 建立碰撞方塊（回傳 c；`c.on=false` 關閉；`c.top=高度` 可站上）；`colliders` 全部碰撞
- `sit({x,z,ry,h})`、`tpTo(x,z,heading)`、`say('字幕')`、`banner('大標','副標')`、`takePhoto()`、`flash()`
- `notes(頻率陣列, 波形, 每音秒數)`、`noiseBurst(秒數, 濾波Hz, 音量0~1, 濾波類型)`
- `BK` 存檔物件＋`saveBK()`；`BADGES` 徽章陣列，元素一定是 `[id,'名稱','emoji',function(){return false;}]`；`award(id)`
- `ROOMS`（`{id,name,venue,rects,m}`）、`roomAt(x,z)`；`VEN` 場地表、`travel(dest)`、`goHome()`
- 北海道棒球場：`VGRP.escon`、`VLG.escon`、`window.__ESCON`（`OX:0, OZ:800, fieldY:0, home:{x:0,z:745}`；`bases` 是陣列：本壘、一壘(-19.4,764.4)、二壘(0,783.8)、三壘(19.4,764.4)；`mound:(0,763.4)`；`roof`、`screens.flashBanner(...)`）。球場範圍 x:-170～170、z:630～970。
- 怪獸：`window.__MONS`、`window.__MOVES`、`window.__BATTLE`
- 每格更新用串接：`var prev=window.__moreTick2; window.__moreTick2=function(dt,t){ if(prev) prev(dt,t); ... };`（dt 請自己限制最大 0.1）
- 手機判斷：`matchMedia('(hover:none)').matches || innerWidth<=560`
- 測試網址加 `?dbg=1` 會有 `window.__dbg`（`tp(x,z,h)`、`cam(yaw,pitch,dist)`、`day(bool)`、`act()`、`pos()`）

## 版面規則
- 手機（375x812）右上角有 48x48 的 ☰ 按鈕（top:8px right:8px），小地圖在它下面（約 top:62px）。手機版計分卡請放 `top:142px; right:8px`。
- 電腦版小地圖在右上角；第 81 版會自動把黃色邊框（#ffd166）的計分卡移到小地圖下方。
- 左下是搖桿、右下是「互動」與「換人」按鈕，小遊戲面板請放畫面中下方（bottom 約 160～170px），不要擋住它們。
- 空白鍵只在小遊戲需要時才攔截（capture 階段 `preventDefault`＋`stopPropagation`），其他時間不能攔截（會讓角色不能跳）。

## 測試
```
cd tools
npm install            # 安裝 playwright 與 three@0.149.0
npx playwright install chromium
node run.js ../index.html scenarios/smoke.js            # 電腦版
node run.js ../index.html scenarios/smoke.js 375 812    # 手機版
QUERY=xmas=1 node run.js ../index.html scenarios/v160.js           # 第 160～163 版的健康檢查（每項印 OK／有問題；手機版加 375 812）
node run.js ../index.html scenarios/escon165.js   # 球場鏡頭與版面；escon167.js 是互動切換與小遊戲；escon168.js 是走廊進主臥與「球場裡面」；escon169.js 是看台下美食街；escon170.js 是舊館內場地停用；escon171.js 是第 171～173 版；snow174.js（前面加 QUERY=snow=1）是雪、雪球與溜冰場
```
- 軟體繪圖大約每秒 1 格。用 `travel('escon')` 傳送後要等約 12 秒，再用 `__dbg.tp` 移動。
- 依賴 dt 計時的功能，可以在情境裡直接呼叫 `window.__moreTick2(0.1, t)` 加速。
- 小遊戲是否正常：用 `things` 找 label、`go()` 開始，再檢查畫面 DOM 和 `BK` 存檔值，並截圖看外觀（電腦和手機都要看）。

## 必須遵守
- 不可使用任何受版權保護的角色、商標、隊徽、吉祥物或真實球員長相（寶可夢、卡通人物、Minecraft 素材、真實球隊等），一律原創；真實設施與店名可以參考。
- 所有畫面文字用繁體中文（台灣用語），小學一年級看得懂。
- 大場景要「靠近才建立／才顯示」，不要拖慢開場讀取速度。
- 每次提交訊息寫「第 XX 版：標題」。

## 待辦（2026-10-25 時）
- 第 82 版「⚾ 球場玩什麼？」活動總覽面板（任務單在 tasks/v80.md，檔名沿用；尚未派工，等 Gemini 額度）
- 第 80 版三振挑戰的計分卡在電腦版仍會蓋住小地圖
- 方塊島擴充（樓梯、半磚、門、作品拍照；要改寫第 70 版區塊，`BK.blocks` 存檔要相容）
- 球場本體精緻化（替換第 47 版，保持 `__ESCON` 介面與座標）
- 線上同房一起看比賽、一起打球
