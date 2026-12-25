// 第 174 版：十二月的雪、雪球、海邊溜冰場
//   QUERY=snow=1 node run.js ../index.html scenarios/snow174.js [375 812]
module.exports = async (p) => {
  const W = ms => p.waitForTimeout(ms), E = f => p.evaluate(f);
  const ok = (n, pass, more) => console.log((pass ? 'OK　　 ' : '有問題 ') + n + ' ' + JSON.stringify(more === undefined ? '' : more));
  await W(6000);
  ok('雪季有開、沒有錯誤', await E(() => __v174.on && !__v174.err));
  await E(() => { document.getElementById('goPanel').hidden = false; }); await W(900);
  ok('去哪裡有溜冰場', await E(() => document.getElementById('v174-go').offsetWidth > 0)); await E(() => { document.getElementById('goPanel').hidden = true; }); await W(1500);
  const cover = await E(() => [...document.querySelectorAll('#v174-btns button')].map(b => { const r = b.getBoundingClientRect(); return [[8, 8], [r.width - 8, r.height - 8], [r.width / 2, r.height / 2]].map(q => { const e = document.elementFromPoint(r.x + q[0], r.y + q[1]); return b.contains(e) ? 1 : (e && (e.id || e.className || e.tagName)) + ''; }); }));
  ok('兩顆按鈕沒有被擋住', cover.length === 2 && cover.flat().every(v => v === 1), cover);
  const b = await E(() => { const q = document.querySelectorAll('#v174-btns button'); q[1].click(); const a = __v174.thrown; q[0].click(); const h = __v174.held; q[1].click(); return [a, h, __v174.thrown, __v174.held]; });
  ok('拿雪球、丟雪球', b.join() === '0,1,1,0', b);
  await p.keyboard.press('h'); const k1 = await E(() => __v174.held); await p.keyboard.press('l'); ok('按鍵 H、L', k1 === 1 && await E(() => __v174.held === 0));
  await E(() => __T.travel('ice')); await W(8000);
  ok('到溜冰場', await E(() => __T.pos.x < -600 && __T.pos.z === 14));
  const sk = await E(() => { __dbg.tp(-640, -2, Math.PI); __moreTick2(0.05, 1); for (let i = 0; i < 20; i++) { __T.pos.z -= 0.095; __moreTick2(0.05, 1); } const z = __T.pos.z; for (let i = 0; i < 20; i++) __moreTick2(0.05, 1); return [z, __T.pos.z]; });
  ok('放開還會滑一段', sk[1] < sk[0] - 0.4, sk);
  const wall = await E(() => { for (let i = 0; i < 400; i++) { __T.step(0, -3.2, 0.05); __moreTick2(0.05, 1); } return __T.pos.z; });
  ok('滑不出雪堤', wall > -22.2, wall);
  const rec = await E(() => { __dbg.tp(-640, -4, 0); for (let i = 0; i < 80; i++) __moreTick2(0.1, 1); const a = __v174.ice; __dbg.tp(-640, 11, 0); for (let i = 0; i < 300; i++) __moreTick2(0.1, 1); return [a, __v174.ice]; });
  ok('上岸後冰會凍回來', rec[0] > 7 && rec[1] === 0, rec);
  const cr = await E(() => { __dbg.tp(-640, -4, 0); const s = {}; for (let i = 0; i < 640 && !__v174.fell; i++) { __moreTick2(0.1, 1); s[__v174.stage] = Math.round(__v174.ice); } return [s, __v174.fell]; });
  ok('滿 1 分鐘冰會裂、會掉下去', cr[1] === 1 && Object.keys(cr[0]).length === 4, cr); await W(6000);
  ok('掉到海裡', await E(() => __T.pos.z > 230));
  await E(() => __T.things.find(t => /游回/.test(t.label())).go()); await W(4000);
  ok('游回岸上、冰重新結好', await E(() => __T.pos.z === 11 && __v174.ice === 0 && !__v174.err));
  await E(() => __T.travel('home')); await W(5000); ok('回得了家', await E(() => Math.abs(__T.pos.x) < 20));
};
