// 실제로 받은 질문 모음(tests/questions.json)으로 도깨비 대답을 한 번에 확인 — 'bad' 말이 나오거나 'need' 말이 없으면 문제로 표시
// 질문을 더 받으면 questions.json에 한 줄씩 넣으면 됨. 결과 전체는 tests/questions-out.txt 에 저장(눈으로 읽어 보기)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const Q = JSON.parse(fs.readFileSync(path.join(__dirname, 'questions.json'), 'utf8'));
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  await pg.addInitScript(() => { window.__noTtak = true; });
  await pg.goto('file://' + path.resolve(__dirname, '../www/index.html')); await pg.waitForTimeout(800);
  await pg.fill('#nm', '길동'); await pg.click('#sex button[data-v=F]').catch(() => {}); await pg.click('#go'); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { const i = document.querySelector('.qaI[data-k=ask]'); if (i && !i.classList.contains('open')) i.querySelector('.qaQ').click(); });
  const errs = [], out = [];
  for (const it of Q) {
    await pg.evaluate(q => { document.getElementById('askQ').value = q; document.getElementById('askGo').click(); }, it.q); await pg.waitForTimeout(500);
    const a = await pg.evaluate(() => { const c = document.querySelector('#askOut .cur'); if (!c) return ''; const d = c.cloneNode(true); d.querySelectorAll('details,.askFollow').forEach(x => x.remove()); return d.innerText; });
    out.push('Q. ' + it.q + '\n' + a.trim() + '\n');
    if (it.bad && new RegExp(it.bad).test(a)) errs.push('「' + it.q + '」 엉뚱한 말: ' + (a.match(new RegExp(it.bad)) || [])[0]);
    if (it.need && !new RegExp(it.need).test(a)) errs.push('「' + it.q + '」 꼭 있어야 할 말이 없음(' + it.need + ')');
  }
  fs.writeFileSync(path.join(__dirname, 'questions-out.txt'), out.join('\n'));
  console.log(errs.length ? '❌ 질문 모음 ' + errs.length + '건:\n' + errs.join('\n') : '✅ 질문 모음 ' + Q.length + '개 모두 통과');
  await b.close(); process.exit(errs.length ? 1 : 0);
})();
