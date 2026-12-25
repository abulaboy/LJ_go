#!/bin/bash
# 一次發布全部版本：bash tools/release.sh "第 XX 版：標題"
#   完整版（家裡走走）：LJ_go 的 main 與 gh-pages → https://bebenogo.com/ljgo
#   公開版（家裡進不去）：bebeno-go 的 play/      → https://bebenogo.com/play/
# 只加參數 --build 就只產生檔案、不推送。發布前請先跑過測試。
# 需要旁邊有 bebeno-go 的資料夾（../bebeno-go，或用環境變數 BEBENO 指定）。
set -e
cd "$(dirname "$0")/.."; ROOT=$PWD; MSG="$1"; BEBENO="${BEBENO:-$ROOT/../bebeno-go}"; GHP="${GHP:-/tmp/ghp}"
[ -n "$MSG" ] || { echo '請給提交訊息，例如：bash tools/release.sh "第 177 版：標題"'; exit 1; }
[ -d "$BEBENO/.git" ] || { echo "找不到 bebeno-go：$BEBENO（公開版沒辦法一起更新，先停下來）"; exit 1; }
node tools/make_smooth.js; node tools/make_office.js
git -C "$BEBENO" fetch -q origin main; git -C "$BEBENO" merge -q --ff-only origin/main
node tools/make_public.js "$BEBENO/play/index.html"
[ "$MSG" = "--build" ] && exit 0
git fetch -q origin; [ -z "$(git log HEAD..origin/main --oneline)" ] || { echo '遠端有新的提交，請先合併'; exit 1; }
git add -A; git diff --cached --quiet || git commit -qm "$MSG"; git push -q origin HEAD:main
[ -e "$GHP/.git" ] || git worktree add -f --detach "$GHP" origin/gh-pages
( cd "$GHP"; for f in CLAUDE.md 專案說明.md index.html smooth/index.html office/index.html sw.js; do cp "$ROOT/$f" "$f"; done; git add -A; git diff --cached --quiet || git commit -qm "$MSG"; git push -q origin HEAD:gh-pages )
( cd "$BEBENO"; git add play CLAUDE.md; git diff --cached --quiet || git -c user.name=abulaboy -c user.email=222924039+abulaboy@users.noreply.github.com commit -qm "BEBENO 走走（公開版）更新：$MSG"; git push -q origin HEAD:main )
echo "發布完成：完整版與公開版都更新了（$MSG）"
