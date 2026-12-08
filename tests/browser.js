// 실제 화면 확인: node tests/browser.js  (Playwright 필요) — 입력·명국·질문 열기·운세 탭·전문가 보기에서 오류가 없는지
const { chromium } = require('playwright');
const url = 'file://' + require('path').resolve(__dirname, '../www/index.html');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(() => { window.__noTtak = true; }); // 방망이 뚝딱 화면은 따로 확인
  await pg.goto(url); await pg.waitForTimeout(1200);
  await pg.click('#cal button[data-v=L]'); await pg.selectOption('#dy', '1975'); await pg.selectOption('#dm', '9'); await pg.selectOption('#dd', '6');
  await pg.evaluate(() => { document.getElementById('t').value = '11:00'; });
  await pg.click('#go'); await pg.waitForTimeout(1500);
  const who = await pg.evaluate(() => document.querySelector('#whoBar b').textContent);
  // 첫 화면 한 장면 카드(올해 자네는 OO) · 예고 · 공유 버튼
  if (!(await pg.evaluate(() => { const h = document.querySelector('#heroCard'); return h && h.querySelector('.hTitle b') && h.querySelector('.heroShare') && getComputedStyle(h).display !== 'none'; }))) errs.push('첫 화면 카드 없음');
  // 사람 끌기: 지난 일 맞히기·오늘의 방망이·부적·가족 서열·궁합 링크
  for (const c of ['.hPast', '.bokGo', '.bokHow', '.bjGo', '.withGo']) if (!(await pg.$('#heroCard ' + c))) errs.push('첫 화면 카드에 없음: ' + c);
  if (!(await pg.$('#heroCard .core3 button[data-c=ask]'))) errs.push('핵심 세 가지 버튼 없음');
  await pg.evaluate(() => window.__pg('pgMore'));
  await pg.click('#heroCard .bokGo'); await pg.waitForTimeout(700); if (!(await pg.$('#heroCard .bokRes'))) errs.push('오늘의 방망이 결과 안 나옴');
  await pg.click('#heroCard .bjGo'); await pg.waitForTimeout(200); await pg.click('#heroCard .bjPick'); for (let i = 0; i < 16 && !(await pg.$('#heroCard .bjImg')); i++) await pg.waitForTimeout(500); if (!(await pg.$('#heroCard .bjImg'))) errs.push('부적 그림 안 나옴');
  if (!(await pg.$('#heroCard .bjWall'))) errs.push('바로 배경화면 버튼 없음'); else { await pg.click('#heroCard .bjWall'); await pg.waitForTimeout(300); if (!/배경화면/.test(await pg.evaluate(() => document.querySelector('#heroCard .bjWallMsg').innerText))) errs.push('배경화면 안내가 안 나옴'); }
  // 방망이 뚝딱 화면: 세 번 두드리면 닫힘
  await pg.evaluate(() => { window.__noTtak = false; document.body.classList.add('formOpen'); }); await pg.fill('#nm', '뚝딱'); await pg.click('#go'); await pg.waitForTimeout(400);
  // 운 보기 때는 세 번 두드리기가 안 나와야 함(앱 처음 열 때만) — 열 때 화면은 따로 확인
  if (await pg.$('#ttak.on')) errs.push('운 보기 때 방망이 화면이 또 나옴');
  { const p2 = await b.newPage(); await p2.goto('file://' + require('path').resolve(__dirname, '../www/index.html')); await p2.waitForTimeout(800); if (!(await p2.$('#ttak'))) errs.push('앱 열 때 방망이 화면 안 나옴'); else { for (let i = 0; i < 3; i++) { await p2.click('.tkBtn'); await p2.waitForTimeout(200); } await p2.waitForTimeout(1800); if (await p2.$('#ttak')) errs.push('세 번 두드려도 안 닫힘'); } await p2.close(); }
  await pg.evaluate(() => { window.__noTtak = true; });
  // 첫 화면 첫마디는 世宮 팔괘 근거, 지난 일은 行年 근거가 붙어야 함
  { const h = await pg.evaluate(() => document.getElementById('heroCard').innerText); if (/[宮世鬼]|行年|신수국/.test(h)) errs.push('첫 화면에 어려운 용어가 남음'); if (!/있었을 걸세/.test(h)) errs.push('지난 일 맞히기 없음'); }
  if (!(await pg.$('details.optIn #mar'))) errs.push('결혼·자녀·하는 일 선택 칸 없음');
  // 직업: 실제 직업 이름이 나와야 함
  await pg.evaluate(() => window.__pg('pgQa'));
  { await pg.click('.qaI[data-k=job] .qaQ'); await pg.waitForTimeout(300); const t = await pg.evaluate(() => document.querySelector('.qaI[data-k=job] .qaA').innerText); if (!/공무원|교사|요리사|사업가|프리랜서/.test(t)) errs.push('직업 이름이 안 나옴'); }
  // 사주 명리로 한 번 더·집과 터·가족 관계
  for (const [k, w] of [['sum', /에 태어났고/], ['lucky', /복이 되네/], ['home', /방위|이사운/], ['family', /어머니|형제/]]) { await pg.click('.qaI[data-k=' + k + '] .qaQ'); await pg.waitForTimeout(300); const t = await pg.evaluate(k => document.querySelector('.qaI[data-k=' + k + '] .qaA').innerText, k); if (!w.test(t)) errs.push(k + ' 대답 이상: ' + t.slice(0, 50)); }
  // 결혼 시기·상대 바람기(도화·홍염)
  { await pg.click('.qaI[data-k=marry] .qaQ'); await pg.waitForTimeout(300); const m = await pg.evaluate(() => document.querySelector('.qaI[data-k=marry] .qaA').innerText); if (!/결혼|부부/.test(m) || !/인기 오르는|끌림/.test(m) || /도화|홍염/.test(m)) errs.push('결혼 시기 대답 이상: ' + m.slice(0, 50));
    await pg.click('.qaI[data-k=cheat] .qaQ'); await pg.waitForTimeout(300); const C = '.qaI[data-k=cheat] .qaA ';
    if (await pg.$(C + '.pfSave')) { await pg.selectOption(C + '.pfY', '1990'); await pg.selectOption(C + '.pfM', '5'); await pg.selectOption(C + '.pfD', '5'); await pg.click(C + '.pfSave'); await pg.waitForTimeout(300); }
    const c = await pg.evaluate(() => document.querySelector('.qaI[data-k=cheat] .qaA').innerText); if (/도화|홍염/.test(c) || !/유혹|한눈/.test(c)) errs.push('바람기 대답 이상: ' + c.slice(0, 50)); }
  for (const k of ['sum', 'char', 'money', 'job', 'love', 'health', 'lucky', 'today', 'ask']) { await pg.click('.qaI[data-k=' + k + '] .qaQ'); await pg.waitForTimeout(300); }
  // 도깨비 대화: 질문 뜻을 제대로 알아듣는지
  await pg.evaluate(() => { const i = document.querySelector('.qaI[data-k=ask]'); if (!i.classList.contains('open')) i.querySelector('.qaQ').click(); }); await pg.waitForTimeout(300);
  const askT = async q => { await pg.fill('#askQ', q); await pg.click('#askGo'); await pg.waitForTimeout(800); return pg.evaluate(() => { const d = document.querySelector('#askOut .cur .bub.dk').cloneNode(true); d.querySelectorAll('.dkOpen').forEach(x => x.remove()); return d.innerText; }); };
  for (const [q, want, not] of [['부동산투자 한게있는데 이자만나가고 매매도 안되는데 언제 팔릴까요?', '매도', '주식'], ['주식 투자 해도 될까요?', '투자', '부동산'], ['이사 가려는데 어느 쪽이 좋아요?', '쪽이 좋네', '두 갈래'], ['땅 투자 어때요?', '매물', '주식'], ['갭투자 해도 될까요', '매물', '코인'], ['집 언제 팔릴까요?', '매도', '그 일']]) {
    const a = await askT(q); if (!a.includes(want) || a.includes(not)) errs.push('대화 오답: ' + q + ' → ' + a.slice(0, 80)); }
  // 질문 두 개를 한 번에 물으면 '두 갈래 길'로 견주지 말고 하나씩 답해야 함
  { await askT('금전이 들어오는 시기는 언제일까? 서울로 가서 부동산을 하면 잘될까?'); const all = await pg.evaluate(() => document.getElementById('askOut').innerText); if (/두 갈래/.test(all) || !/두 번째 물음/.test(all)) errs.push('질문 두 개를 하나씩 못 알아들음'); }
  // 이사 물음에 '아까 부동산 매매' 같은 엉뚱한 되짚기가 없어야 하고, 가려는 곳은 좋게 말해 줘야 함
  { await askT('우리식구 이사운은 언제일까요? 서울쪽으로 갈건데 방향은 어디가?'); const all = await pg.evaluate(() => document.getElementById('askOut').innerText); if (/아까 .*얘기에 이어서/.test(all)) errs.push('이전 대화를 엉뚱하게 되짚음'); if (!/서울 쪽으로 마음먹었다면|지금 사는 곳|서울은 /.test(all)) errs.push('가려는 곳(서울)에 대한 말이 없음'); }
  { await pg.selectOption('#homeCity', '대전'); const a = await askT('부산으로 이사 가려는데 어때?'); if (!/대전에서 부산은 남동쪽/.test(a)) errs.push('사는 곳 기준 방향 틀림: ' + a.slice(0, 60)); await pg.selectOption('#homeCity', ''); }
  // 내 질문이 화면에 보여야 하고, '의류소매업이 나한테 맞아?'엔 그 직업으로 답해야 함
  { await askT('의류소매업이 나한테 맞아?'); const vis = await pg.evaluate(() => { const q = document.querySelector('#askOut .cur .bub.me'); return q && getComputedStyle(q).display !== 'none' && q.innerText; }); if (!vis || !/의류소매업/.test(vis)) errs.push('내 질문이 안 보임');
    const a = await pg.evaluate(() => document.querySelector('#askOut .cur .ansV').innerText); if (!/의류소매업/.test(a) || !/맞/.test(a)) errs.push('직업 적합도 대답 이상: ' + a.slice(0, 60)); }
  // 제일 좋은 달과 짚어 준 날짜가 같은 달이어야 함(내년 7월이라면서 11월 날짜를 주면 안 됨)
  for (const q of ['부동산 언제 팔릴까요?', '이직 언제 하면 좋을까요?']) { const a = await askT(q); const m1 = /(?:는|이) (?:내년 |\d{4}년 )?(?:이번 달\()?(\d{1,2})월/.exec(a), m2 = /그 달[^\d]{0,12}(\d{1,2})월 \d{1,2}일/.exec(a); if (m1 && m2 && m1[1] !== m2[1]) errs.push('좋은 달·날짜 엇갈림: ' + q + ' → ' + m1[1] + '월 / ' + m2[1] + '월'); }
  // 질문에 적은 연도로 답해야 함(2027년을 물으면 2027년 얘기)
  { const Y2 = new Date().getFullYear() + 1; const a = await askT(Y2 + '년 재물운 봐주세요'); if (!a.includes(Y2 + '년')) errs.push('연도 오답: ' + Y2 + '년 → ' + a.slice(0, 60)); const a2 = await askT(String(Y2 + 1).slice(2) + '년 이사 운은?'); if (!a2.includes((Y2 + 1) + '년')) errs.push('두 자리 연도 오답: ' + a2.slice(0, 60)); }
  // 결과 묻기: 결론과 달 말이 엇갈리면 안 됨(‘피할 달’ 같은 말 없이), 인사말은 질문 위에 안 남음
  { await askT('올해 12월 시험결과가 나오는데 합격할까'); const a = await pg.evaluate(() => document.querySelector('#askOut .cur').innerText); if (/피할 달|해 볼 만하네|복습/.test(a)) errs.push('시험 결과 대답 앞뒤 안 맞음'); 
    if (await pg.evaluate(() => [...document.querySelectorAll('#askOut .old')].some(x => /왔는가/.test(x.innerText)))) errs.push('질문 위에 인사말이 남음'); }
  // 장신구 질문엔 장신구로 답하기, 자세한 풀이엔 칸·문 같은 어려운 말 없게
  { await askT('금반지나 금목걸이 많이 하고 다니면 좋을까?'); const a = await pg.evaluate(() => document.querySelector('#askOut .cur').innerText); if (!/금|은|장신구|지니/.test(a)) errs.push('장신구 질문에 엉뚱한 답'); }
  { await askT('시험 붙을까?'); const d = await pg.evaluate(() => { const x = document.querySelector('#askOut .cur details'); return x ? x.innerHTML : ''; }); if (/칸에|문\(|자리\(|휴문|공망/.test(d)) errs.push('자세한 풀이에 어려운 말'); }
  { await askT('12월 시험합격운은'); const a = await pg.evaluate(() => document.querySelector('#askOut .cur').innerText); if (/복습|접수 마감|서류는 두 번|피할 달|미루게/.test(a)) errs.push('12월 시험합격에 엇갈린 말'); }
  { await askT('이번달 시험합격'); const a = await pg.evaluate(() => document.querySelector('#askOut .cur').innerText); if (/복습|접수 마감|서류는 두 번/.test(a)) errs.push('이미 친 시험(이번달 합격)에 준비 얘기'); }
  // 삼재 '언제 끝나'엔 해(년)로 답해야 함, '남편 승진'은 승진으로
  { await askT('삼재가 언제 끝나냐'); const a = await pg.evaluate(() => document.querySelector('#askOut .cur .ansV').innerText); if (!/삼재/.test(a) || !/\d{4}년|올해|아닐세/.test(a)) errs.push('삼재 끝 대답 이상: ' + a.slice(0, 60)); }
  { await askT('남편 승진 언제쯤 할까?'); const a = await pg.evaluate(() => document.querySelector('#askOut .cur .ansV').innerText); if (!/승진/.test(a)) errs.push('남편 승진이 승진으로 안 감: ' + a.slice(0, 60)); }
  // 주제 목록에서 고른 것마다 '왜냐면' 줄이 서로 달라야 함
  { const seen = {}; for (const t of ['exam', 'jobget', 'promo', 'jobmove', 'love', 'couple', 'money', 'biz']) { await pg.evaluate(t => { const c = document.querySelector('#askChips button[data-t=' + t + ']'); if (c) c.click(); }, t); await pg.waitForTimeout(350);
      const w = await pg.evaluate(() => { const p = [...document.querySelectorAll('#askOut .cur p')].find(x => /왜냐면/.test(x.innerText)); return p ? p.innerText : ''; });
      if (w && seen[w]) errs.push('주제 ' + t + '·' + seen[w] + ' 대답이 같음'); if (w) seen[w] = t;
      if (t === 'biz' && /딱 맞|잘 맞는 편|석 달만/.test(await pg.evaluate(() => document.querySelector('#askOut .cur').innerText))) errs.push('사업 주제가 직업 적합도로 답함'); } }
  for (const v of ['sin', 'gh', 'jm', 'dm', 'won']) { await pg.evaluate(v => document.querySelector('#mode button[data-v=' + v + ']').click(), v); await pg.waitForTimeout(800);
    if (v === 'jm') { if (!(await pg.$('#jmIntroOv #jmStart'))) errs.push('작명 설명 화면 안 나옴'); else { await pg.click('#jmStart'); await pg.waitForTimeout(300); if (await pg.$('#jmIntroOv')) errs.push('작명 설명 화면이 안 닫힘'); } } }
  // 언제나 보이는 '처음으로' 단추와 '시 모름' 단추
  if (!(await pg.evaluate(() => { const h = document.getElementById('homeBtn'), n = document.getElementById('tUnknown'); return h && getComputedStyle(h).display !== 'none' && n; }))) errs.push('처음으로·시 모름 단추 없음');
  // 전문가 보기는 없앴으므로 늘 쉬운 보기: 스위치가 안 보여야 함
  if (await pg.evaluate(() => { const b = document.querySelector('.proBar'); return b && getComputedStyle(b).display !== 'none'; })) errs.push('전문가 보기 스위치가 보임');
  for (const k of ['deep', 'map', 'wonbi', 'four']) { await pg.evaluate(k => document.querySelector('#mnGrid button[data-k=' + k + ']').click(), k); await pg.waitForTimeout(400); }
  // 다시 켰을 때 첫 화면(오늘 카드)에는 그림이 없어야 함 — 그림은 사주 넣고 풀이한 뒤에만
  await pg.reload(); await pg.waitForTimeout(1200);
  if (await pg.evaluate(() => { const t = document.getElementById('todayTop'); return t && t.style.display !== 'none'; })) errs.push('사주 넣기 전인데 시작 화면에 운세가 나옴');
  console.log('시작 화면 오늘 카드:', await pg.evaluate(() => { const t = document.getElementById('todayTop'); return t && t.style.display !== 'none' ? '보임(그림 ' + t.querySelectorAll('figure').length + '개)' : '없음'; }));
  console.log('맨 위 줄:', who);
  console.log(errs.length ? '❌ 화면 오류:\n' + errs.join('\n') : '✅ 화면 오류 없음');
  await b.close(); process.exit(errs.length ? 1 : 0);
})();
