// 第 160～163 版的健康檢查（電腦、手機都要跑）：
//   QUERY=xmas=1 node run.js ../index.html scenarios/v160.js
//   QUERY=xmas=1 node run.js ../index.html scenarios/v160.js 375 812
// 每一項會印「OK」或「有問題」；最後 run.js 列出的錯誤只能有既有的 Failed to load resource。
module.exports = async (p) => {
  const W = ms => p.waitForTimeout(ms);
  const ok = (name, pass, more) => console.log((pass ? 'OK　　 ' : '有問題 ') + name + (more ? ' ' + JSON.stringify(more) : ''));
  const verify = () => p.evaluate(() => new Promise(res => { if (!window.__v161 || !window.__v161.verify) return res(null); window.__v161.verify(res); setTimeout(() => res(null), 30000); }));
  const brief = v => v && { checked: v.checked, bad: v.bad, first: v.first };
  await W(8000);
  ok('載入畫面收掉了', await p.evaluate(() => window.__jzBooted === true && !document.getElementById('jz-loading')));
  const used = await p.evaluate(() => window.__lazyEscon161 && window.__lazyEscon161.used);
  ok('球場開場計算用的是存檔（沒用上：跑 tools/refreeze161.js）', !!(used && used.v117 && used.v122), used);
  let v = await verify();
  ok('在家：不會動的物件位置都正確', !!v && v.bad === 0, brief(v));
  ok('提示訊息的新位置在', await p.evaluate(() => !!document.getElementById('v160-toast')));
  const xm = await p.evaluate(() => window.__T.things.filter(t => { try { return /聖誕樹：|今天的禮物|禮物盒|聖誕帽/.test(t.label()); } catch (e) { return false; } }).length);
  ok('聖誕樹的三個互動點（12/1～1/2 或 ?xmas=1 才會有字）', xm === 3 || xm === 0, { count: xm });
  await p.evaluate(() => window.__T.travel('escon'));
  await W(14000); // 軟體繪圖很慢，傳送要等久一點
  v = await verify();
  ok('球場：不會動的物件位置都正確', !!v && v.bad === 0, brief(v));
  ok('球場走路自檢報告在', await p.evaluate(() => { const w = window.__JIO_ESCON_WALKCHK2; return !!w && Object.keys(w).length > 0; }));
  await p.screenshot({ path: 'v160.png' });
};
