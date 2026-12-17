const $=id=>document.getElementById(id);
const NUM=['','一','二','三','四','五','六','七','八','九','十'];
const PN={1:'坎',2:'坤',3:'震',4:'巽',5:'中',6:'乾',7:'兌',8:'艮',9:'離'};
const PK={1:'감궁(북)',2:'곤궁(남서)',3:'진궁(동)',4:'손궁(남동)',5:'중궁',6:'건궁(북서)',7:'태궁(서)',8:'간궁(북동)',9:'이궁(남)'};
const FAM={1:'중남(가운데 아들)',2:'어머니',3:'장남',4:'장녀',6:'아버지',7:'소녀(막내딸)',8:'소남(막내아들)',9:'중녀(가운데 딸)',5:'중심'};
const LQ={世:'나 자신, 가정의 자리예요.',兄:'형제·친구·동료, 경쟁자를 뜻해요. 많으면 재물이 나뉘기 쉬워요.',父:'부모·문서·학업·자격증·집을 뜻해요.',孫:'자녀·아랫사람·재능과 표현, 의식주의 넉넉함을 뜻해요.',財:'재물·사업, 남자에게는 아내·여자를 뜻해요.',官:'직장·명예·관직, 여자에게는 남편을 뜻해요.',鬼:'나를 누르는 힘으로 질병·관재·압박, 여자에게는 남자를 뜻해요.'};
const DM={休門:'쉼과 회복, 귀인의 도움.',生門:'생산과 재물, 일이 자라나는 문.',傷門:'경쟁과 승부, 말을 아끼면 이기는 문.',杜門:'막힘과 숨김, 보안과 은둔.',景門:'드러남과 문서, 명예와 구설.',死門:'끝맺음과 정리, 마무리하기 좋은 문.',驚門:'놀람과 송사, 말로 인한 소란.',開門:'열림과 출발, 직장과 개업.'};
const GU={生氣:'기운이 살아나는 길한 자리.',天宜:'하늘의 도움, 의료·치유와 인연.',絶體:'잠시 숨 고르며 몸을 아끼면 좋은 자리.',遊魂:'떠도는 기운, 이동·여행·변동.',禍害:'말을 아끼면 무난한 자리.',福德:'복과 덕이 모이는 길한 자리.',絶命:'큰일은 잠시 미루면 좋은 자리.',歸魂:'제자리로 돌아오는 기운, 본궁.'};
const EL_KO={水:'수',火:'화',木:'목',金:'금',土:'토'};
let sex='M',cal='S',cur=null,base=null,mode='won',yearSel=new Date().getFullYear(),yInfo=null,dInfo=null;
let LEG0='';
// 음력 ly년 lm월의 가운데(15일)가 들어가는 양력 연·월 — 화면에는 양력 달로 말해요
function smon(ly,lm){try{const s=Lunar.fromYmd(ly,lm,15).getSolar();return {y:s.getYear(),m:s.getMonth()};}catch(e){return {y:ly,m:lm};}}
const MPAL={1:8,2:3,3:4,4:4,5:9,6:2,7:2,8:7,9:6,10:6,11:1,12:8};

// 한국 표준시(동경 135°) 보정 -30분, 서머타임 -60분
const DST=[[1948,'06-01','09-13'],[1949,'04-03','09-11'],[1950,'04-01','09-10'],[1951,'05-06','09-09'],[1955,'05-05','09-09'],[1956,'05-20','09-30'],[1957,'05-05','09-22'],[1958,'05-04','09-21'],[1959,'05-03','09-20'],[1960,'05-01','09-18'],[1987,'05-10','10-11'],[1988,'05-08','10-09']];
function autoAdjust(y,m,d){
  const k=y*10000+m*100+d;let a=0,why=[];
  if(k<19540321||k>=19610810){a-=30;why.push('표준시 −30분');}
  const md=String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  for(const [yy,s,e] of DST) if(yy===y&&md>=s&&md<e){a-=60;why.push('서머타임 −60분');}
  return {a,why};
}
function seg(id,cb){$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;[...$(id).children].forEach(x=>x.classList.toggle('on',x===b));cb(b.dataset.v);});}
seg('sex',v=>sex=v);seg('cal',v=>cal=v);
seg('mode',v=>{mode=v;$('yrWrap').style.display=v==='sin'?'block':'none';$('ilWrap').style.display=v==='il'?'block':'none';if(base)show();});
$('ild').addEventListener('change',()=>{const n=new Date(),P2=v=>String(v).padStart(2,'0'),td=n.getFullYear()+'-'+P2(n.getMonth()+1)+'-'+P2(n.getDate());$('ild').min=td;if($('ild').value&&$('ild').value<td)$('ild').value=td;if(base&&$('ild').value)show();}); // 지난 날은 고르지 않게
$('yr').addEventListener('change',()=>{const v=+$('yr').value;const lo=new Date().getFullYear();if(v>=1900&&v<lo){$('yr').value=lo;yearSel=lo;if(base)show();}else if(v>=1900&&v<=2100){yearSel=v;if(base)show();}});

// 결혼·자녀·하는 일(선택): 풀이 문장을 나이·처지에 맞게 고르는 데만 써요
function profGet(){const v=id=>{const b=document.querySelector('#'+id+' button.on');return b?b.dataset.v:'';};return {mar:v('mar'),kid:v('kid'),job:($('job')&&$('job').value)||''};}
function profSet(p){p=p||{};['mar','kid'].forEach(id=>{const el=$(id);if(el)[...el.children].forEach(b=>b.classList.toggle('on',b.dataset.v===(p[id]||'')));});if($('job'))$('job').value=p.job||'';}
['mar','kid'].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const on=b.classList.contains('on');[...el.children].forEach(x=>x.classList.remove('on'));if(!on)b.classList.add('on');});});
// 처지: 기혼으로 볼지(입력 없으면 40세부터), 자녀 나이대(50세부터 손주), 일 대신 활동(은퇴·주부·65세부터)
function lifeCtx(I,age){I=I||{};return {married:I.mar==='M'||(!I.mar&&age>=40),single:I.mar==='S'||I.mar==='D',senior:age>=50,noKid:I.kid==='N',rest:I.job==='ret'||I.job==='home'||(!I.job&&age>=65)};}
// ── 팔괘 인사(八卦 人事): 궁마다 괘의 성정·신체·인물·터 (「기문둔갑 구궁의 UI디자인 활용방안」 표 2-8의 팔괘 의미를 바탕으로 새로 쓴 문장) ──
const PAL8={
  1:{g:'坎',n:'감',s:'물처럼 아래로 스며들어 속을 잘 드러내지 않는',p:['겉은 조용한데 속으로는 생각이 끝이 없지?','남들 모르게 혼자 속을 끓이는 날이 많지?'],b:'신장·귀·피(혈액순환)',j:'물·술·밤과 이어진 일(물류·수산·음료·주점·상담)',h:'물가나 물이 가까운 집, 찻집·술집이 가까운 동네'},
  2:{g:'坤',n:'곤',s:'땅처럼 묵묵히 품어 주는',p:['남 챙기느라 정작 제 몫은 뒤로 미루지?','싫은 소리 못 하고 다 받아 주다가 속병 나지?'],b:'위장·비장·살',j:'사람을 돌보고 땅·물건을 다루는 일(돌봄·농식품·부동산·창고·유통)',h:'평지의 시골집이나 넓은 마당이 있는 집'},
  3:{g:'震',n:'진',s:'우레처럼 먼저 움직이는',p:['일단 저지르고 보는 편이지? 기다리는 게 제일 힘들지?','목소리가 커서 오해도 받지만 뒤끝은 없지?'],b:'발·간·목소리',j:'앞장서고 단속하는 일(관리·감독·세무·운동·음악)',h:'나무가 무성한 곳, 동쪽이 트인 집'},
  4:{g:'巽',n:'손',s:'바람처럼 어디든 스며드는',p:['사람 사이를 잘 오가지만 정작 결정은 오래 끌지?','이것저것 손대는 건 많은데 마무리가 아쉽지?'],b:'넓적다리·팔·숨(호흡기)',j:'사람 사이를 잇고 가르치는 일(교육·무역·중개·종교·예술)',h:'과수원·숲이 가까운 조용한 집'},
  5:{g:'中',n:'중',s:'한가운데서 판을 잡는',p:['어딜 가든 결국 중심 노릇을 떠맡지?','이쪽저쪽 다 챙기느라 내 실속은 못 차리지?'],b:'위장·비장',j:'가운데서 살림을 맡는 일(총괄·관리·경영 지원)',h:'시내 한가운데, 오가기 편한 집'},
  6:{g:'乾',n:'건',s:'하늘처럼 굳세게 이끄는',p:['남한테 굽히는 건 죽기보다 싫지?','책임은 다 지면서 힘들다는 말은 안 하지?'],b:'머리·폐·뼈',j:'이끌고 판단하는 일(공직·법·관리직·금융)',h:'높은 곳, 전망 좋은 고층'},
  7:{g:'兌',n:'태',s:'연못처럼 사람을 끄는',p:['말 한마디로 분위기를 바꾸지? 대신 입으로 손해도 보지?','웃고 있어도 서운한 건 오래 기억하지?'],b:'입·이·폐(가래)',j:'말로 하는 일(영업·강의·노래·변호·상담)',h:'연못·물가 가까운 서쪽 집'},
  8:{g:'艮',n:'간',s:'산처럼 한자리를 지키는',p:['한 번 정하면 누가 뭐래도 안 움직이지?','속정은 깊은데 표현이 서툴러 오해받지?'],b:'손·손가락·코·허리',j:'한자리를 지키고 쌓는 일(부동산·건축·교관·기술·관리)',h:'산이 가까운 집, 현관이 반듯한 집'},
  9:{g:'離',n:'이',s:'불처럼 환하게 드러나는',p:['남 눈에 띄는 건 좋은데 쉽게 달아오르고 쉽게 식지?','보기 좋은 걸 좋아해서 겉모습에 공을 많이 들이지?'],b:'눈·심장·혈압',j:'드러내고 꾸미는 일(글·디자인·방송·미용·문화)',h:'볕이 잘 드는 남향, 문화 시설이 가까운 곳'}};
function palOfLQ(r,k){const f=o=>Object.keys(o||{}).filter(p=>o[p]===k).map(Number);return f(r.lqE)[0]||f(r.lqH)[0]||0;}
function sePal(r){return palOfLQ(r,'世')||5;}
// ── 사주 명리 보조(논문 분석 반영): 일간·계절(조후)·신강약·많은/없는 십성·양팔통/음팔통·일지 합충 해 ──
const MR=(()=>{const GAN='甲乙丙丁戊己庚辛壬癸',ZHI='子丑寅卯辰巳午未申酉戌亥',GEL='木木火火土土金金水水',ZMAIN='癸己甲乙戊丙丁己庚辛戊壬';
  const ZEL={子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水'};
  const SH={水:'木',木:'火',火:'土',土:'金',金:'水'},KE={水:'火',火:'金',金:'木',木:'土',土:'水'},KO={木:'목',火:'화',土:'토',金:'금',水:'수'};
  const yangG=g=>GAN.indexOf(g)%2===0,yangZ=z=>ZHI.indexOf(z)%2===0;
  const grp=(dg,g)=>{const a=GEL[GAN.indexOf(dg)],b=GEL[GAN.indexOf(g)];return a===b?'비겁':SH[a]===b?'식상':KE[a]===b?'재성':KE[b]===a?'관성':'인성';};
  const CHUNG={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'},HAP={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
  const SEASON=z=>'寅卯辰'.includes(z)?'봄':'巳午未'.includes(z)?'여름':'申酉戌'.includes(z)?'가을':'겨울';
  const NEED={봄:['火','막 돋은 새싹에 햇볕이 필요하듯, 불(火) 기운이 꽃을 피워 주네'],여름:['水','한여름 뙤약볕이라, 열을 식혀 줄 물(水) 기운이 단비가 되네'],가을:['水','마른 가을 들판이라, 촉촉이 적셔 줄 물(水) 기운이 복이 되네'],겨울:['火','꽁꽁 언 한겨울이라, 몸과 마음을 데워 줄 불(火) 기운이 복이 되네']};
  const COLOR={木:'초록',火:'빨강·분홍',土:'노랑·황토',金:'흰색·금색',水:'검정·남색'},DIRE={木:'동쪽',火:'남쪽',土:'가운데(집 안)',金:'서쪽',水:'북쪽'};
  const GPERS={甲:'큰 나무',乙:'풀꽃·덩굴',丙:'한낮의 해',丁:'촛불·등불',戊:'큰 산',己:'기름진 논밭',庚:'무쇠·바위',辛:'보석',壬:'큰 강·바다',癸:'이슬비'};
  const GW={비겁:['자존심·추진력','형제·동료'],식상:['말·손재주·표현','자식(여자)·아랫사람'],재성:['돈 감각·현실성','돈·아버지·아내(남자)'],관성:['책임감·명예','직장·남편(여자)·자식(남자)'],인성:['배움·생각·자격','어머니·윗사람·문서']};
  function calc(r){const P=r.pillars,dg=P[2][0],dz=P[2][1],mz=P[1][1],de=GEL[GAN.indexOf(dg)];
    const cnt={비겁:0,식상:0,재성:0,관성:0,인성:0};let sup=0,tot=0;
    P.forEach((p,i)=>{if(i!==2){const g=grp(dg,p[0]);cnt[g]++;const w=1;tot+=w;if(g==='비겁'||g==='인성')sup+=w;}
      const zg=grp(dg,ZMAIN[ZHI.indexOf(p[1])]);cnt[zg]++;const w=i===1?3:1.5;tot+=w;if(zg==='비겁'||zg==='인성')sup+=w;});
    const strong=sup/tot>=0.45,season=SEASON(mz),need=NEED[season];
    const allY=P.every(p=>yangG(p[0])&&yangZ(p[1])),allN=P.every(p=>!yangG(p[0])&&!yangZ(p[1]));
    const many=Object.keys(cnt).filter(k=>cnt[k]>=3),none=Object.keys(cnt).filter(k=>cnt[k]===0);
    const useful=strong?['식상','재성','관성']:['인성','비겁'];
    const N0=new Date(),Y0=N0.getFullYear()+(N0.getMonth()>=9?1:0),hc=[];
    for(let Y=Y0;Y<Y0+10;Y++){const yz=Lunar.fromYmd(Y,6,1).getYearInGanZhi()[1];if(CHUNG[dz]===yz)hc.push({Y,k:'충'});else if(HAP[dz]===yz)hc.push({Y,k:'합'});}
    return {dg,de,dz,season,need,strong,cnt,many,none,useful,allY,allN,hc,pers:GPERS[dg],color:COLOR[need[0]],dir:DIRE[need[0]],KO,GW,grp};}
  return {calc,GW,KO,grp};})();
// ── 어울리는 직업: 사주 십성(많은 것·나를 살리는 것)+기문 용신+일간·조후 오행으로 실제 직업 이름 고르기 ──
const JOBS=(()=>{const G={
  관성:{t:'조직·명예형',j:['공무원','경찰','군인','소방관','교도관','공기업 직원','대기업 관리직','법무사','감사·인사 담당']},
  인성:{t:'배움·자격형',j:['교사','교수·강사','연구원','약사','간호사','사회복지사','상담사','작가·번역가','공인중개사']},
  식상:{t:'재능·표현형',j:['요리사','디자이너','미용사','방송인·유튜버','프로그램 개발자','학원 강사','작곡·연주가','사진가','영업 전문가']},
  재성:{t:'돈·장사형',j:['사업가','자영업 사장','은행원','회계사·세무사','무역업','부동산 투자','유통·판매 관리','보험 설계사','재무 담당']},
  비겁:{t:'자립·기술형',j:['프리랜서','운동선수·체육 지도자','기술자','자동차 정비사','개인 사업','현장 소장','동업 창업','스포츠 강사','보안·경호']}};
  const EL={木:['교육','출판','조경·원예','의류·패션','가구·목재','복지'],火:['방송·연예','IT·전기','미용·화장품','광고·홍보','요식업','조명·에너지'],土:['부동산','건설','농업·식품','중개·컨설팅','공공기관','창고·물류'],金:['금융','법률','군·경찰','기계·자동차','의료기기','보석·금속'],水:['무역','물류·운송','여행·관광','수산·음료','상담·심리','유통']};
  const ALL=Object.entries(G).flatMap(([g,v])=>v.j.flatMap(x=>x.split('·').map(n=>[n.replace(/ .*/,''),g,x])));
  const LQG={財:'재성',官:'관성',鬼:'관성',父:'인성',孫:'식상',兄:'비겁',世:'비겁'};
  function pick(r){const m=MR.calc(r);let yong='',wk=false;try{const X=Haeseok.interpret(r,r.input.sex,ageNow(r));yong=X.yong;wk=X.strong==='weak';}catch(e){}
    const sc={};for(const g of Object.keys(G))sc[g]=m.cnt[g]*0.8+(m.useful.includes(g)?1.2:0)+(LQG[yong]===g?2:0)+(m.cnt[g]===0?-1:0)+(wk&&g==='비겁'?-3:0); // 도움받아 크는 사람에게 '혼자 내 판' 일은 안 맞다고 하지 않게
    const top=Object.keys(sc).sort((a,b)=>sc[b]-sc[a]).slice(0,2);const de={木:'木',火:'火',土:'土',金:'金',水:'水'}[m.de],ne=m.need[0];
    return {top,G,fields:[...new Set([...EL[de].slice(0,3),...EL[ne].slice(0,3)])].slice(0,5),m,yong};}
  function find(q){q=q||'';const hit=ALL.filter(([n])=>n.length>=2&&q.includes(n));return hit.length?hit.sort((a,b)=>b[0].length-a[0].length)[0]:null;}
  return {pick,find,G};})();
// 기본정보(결혼·나이)에 안 맞는 말 걸러 내기: 기혼이거나 55세 이상이면 '이성 인기·새 인연' 같은 말을 빼고 부부·집안 말로
function fitProf(h){if(!base||!h)return h;const I=base.input||{},age=ageNow(base),cx=lifeCtx(I,age);const off=(cx.married&&!cx.single)||age>=55;if(!off)return h;
  h=h.replace(/돈이 들어오고 이성 인연도 생겨요/g,'돈이 들어와요').replace(/인정받고 이성 인연도 생겨요/g,'인정받아요').replace(/·연애(?=의 시기)/g,'').replace(/돈·이성 문제/g,'돈 문제').replace(/직장·남자 문제/g,'직장 일').replace(/재물·사업·이성/g,'재물·사업').replace(/직장·승진·명예·이성/g,'직장·승진·명예')
   .replace(/\s*이성에게 인기가 많아(?:져요|지네)\./g,'').replace(/\s*이성 인기도? ?따라와요\./g,'').replace(/[,·]?\s*이성 인기/g,'');
  if(cx.married&&!cx.single)h=h.replace(/<p>인연은 [^<]*<\/p>/g,'').replace(/짝으로는 /g,'배우자로는 ').replace(/이성 · 배우자 기운이 나와 잘 맞아 인연이 생기거나 부부 사이가 가까워지는 해예요\./g,'부부 · 배우자 기운이 나와 잘 맞아 부부 사이가 가까워지는 해예요.').replace(/<b>이성<\/b> · 배우자 기운이 나와 잘 맞아 인연이 생기거나 부부 사이가 가까워지는 해예요\./g,'<b>부부</b> · 배우자 기운이 나와 잘 맞아 부부 사이가 가까워지는 해예요.');
  return h;}
// 하는 일·자녀·결혼에 맞춘 풀이 한 줄 (용신 육친 q 기준). 하게체(도깨비)와 해요체 둘 다
const PROF_JOB={
  emp:{n:'직장',e:'🏢',父:'자격·전문성을 쌓을수록 자리가 올라가',官:'조직 안에서 자리를 높여 가는 운이',孫:'기술로 인정받는 자리가 맞아',財:'실적·영업으로 크는 운이',兄:'사람을 잘 두면 크는 운이',鬼:'어려운 일을 맡아 인정받는 운이'},
  biz:{n:'가게·사업',e:'🏪',父:'계약·인허가를 잘 챙기면 사업이 커져',官:'가게 이름·신용을 쌓으면 손님이 늘어',孫:'새 상품·기술로 승부하면 사업이 커져',財:'직접 장사·거래를 키우면 돈이 붙어',兄:'동업·거래처를 잘 두면 사업이 커져',鬼:'남이 꺼리는 일감을 맡으면 돈이 돼'},
  stu:{n:'공부·진로',e:'📚',父:'자격증·시험 공부가 길을 열어',官:'학교·학과 이름을 보고 가면 잘 풀려',孫:'재능·실기를 살리는 진로가 맞아',財:'경영·실무를 배우는 진로가 맞아',兄:'함께하는 공부·팀 활동에서 커',鬼:'남들이 어려워하는 분야가 오히려 맞아'},
  seek:{n:'취업',e:'🧳',父:'자격증·서류를 갖추면 붙어',官:'공채·큰 조직이 잘 맞아',孫:'기술·재능을 쓰는 자리를 찾으면 붙어',財:'영업·실적 자리가 잘 맞아',兄:'지인 소개로 길이 열려',鬼:'남들이 꺼리는 자리가 오히려 기회야'},
  ret:{n:'요즘 할 일',e:'🌿',父:'배우고 싶던 걸 시작하면 보람이 커',官:'모임·봉사 자리를 맡으면 대접받아',孫:'취미·솜씨를 살리면 이름이 나',財:'작은 소일거리가 쏠쏠한 용돈이 돼',兄:'사람들과 어울리는 활동이 복이 돼',鬼:'남들이 꺼리는 일을 도우면 덕이 쌓여'},
  home:{n:'살림·활동',e:'🌿',父:'배움·자격을 하나 따 두면 길이 열려',官:'모임에서 맡는 자리가 생겨',孫:'살림 솜씨를 살린 부업이 맞아',財:'알뜰한 살림이 목돈이 돼',兄:'이웃·모임 사람들이 복이 돼',鬼:'집안의 어려운 일을 풀어내는 힘이 있어'}};
function profLine(I,age,q,hage){const cx=lifeCtx(I,age);const j=I.job||(cx.rest?'ret':'');const P=PROF_JOB[j];if(!P||!P[q])return null;let t=P[q];t=t.replace(/운이$/,'운');
  const s=/운$/.test(t)?t+(hage?'일세':'이에요'):(hage?(t.replace(/올라가$/,'올라가네').replace(/늘어$/,'느네').replace(/커져$/,'커지네').replace(/붙어$/,'붙네').replace(/맞아$/,'맞네').replace(/풀려$/,'풀리네').replace(/열어$/,'여네').replace(/커$/,'크네').replace(/돼$/,'되네').replace(/열려$/,'열리네').replace(/기회야$/,'기회일세').replace(/나$/,'나네').replace(/생겨$/,'생기네').replace(/있어$/,'있네').replace(/쌓여$/,'쌓이네')):(t.replace(/야$/,'예요').replace(/([^요])$/,'$1요')));
  return {e:P.e,n:P.n,t:s};}
function kidLine(I,age,sc,hage){const k=I.kid;if(k==='N'&&(I.mar==='S'||I.mar==='D')&&age<45)return hage?'자녀 얘기는 짝을 만난 뒤에 보세. 지금은 자네 앞길이 먼저일세':'자녀 얘기는 짝을 만난 뒤에 봐요. 지금은 내 앞길이 먼저예요';if(k==='N')return age<50?(hage?'아이 소식은 아래 나이별 흐름의 좋은 때를 보게':'아이 소식은 아래 나이별 흐름의 좋은 때를 보세요'):(hage?'자식 대신 조카·제자 같은 아랫사람 복을 보게':'자식 대신 조카·제자 같은 아랫사람 복으로 봐요');
  if(k==='Y')return sc>=4?(hage?'자식 덕을 보는 사주일세':'자식 덕을 보는 사주예요'):(hage?'자식 일은 다그치기보다 들어 주는 게 먼저일세':'자식 일은 다그치기보다 들어 주는 게 먼저예요');return null;}
// ── 부드러운 말투: 센 말은 약하게, 결론은 희망적으로(모든 풀이 화면에 씀) ──
const SOFT=[
  [/구설·사고·수술 조심/g,'말·안전 살피기'],[/말다툼·사고·다칠 일(?:도|을) 조심(?:하세요|하게)/g,'말과 안전만 살짝 챙기세요'],[/손실·근심·망신살? 조심/g,'돈 관리 살피기'],[/삶에 풍파가[^.<]*/g,'삶에 굴곡이 한 번씩 오지만 잘 넘겨요'],[/가정에 풍파가 일 수 있어요/g,'집안에 작은 바람이 일 수 있지만 금방 잔잔해져요'],[/사고·수술·과로를 조심하세요/g,'안전과 과로만 챙기세요'],[/막혀 /g,'더뎌 '],
  [/돈 잃을 일이나 창피당할 일(?:도|을) 조심하세요/g,'돈 관리만 꼼꼼히 하세요'],[/말다툼·사고/g,'말실수'],[/손해·창피당할 일/g,'작은 손해'],
  [/사고나 수술 운이 있어요\. 운전과 칼을 조심하세요\./g,'안전에만 조금 신경 쓰면 돼요. 운전할 땐 여유를 가지세요.'],
  [/몸에 상처·흉터가 생기기 쉬워요/g,'몸을 조금 아끼면 좋아요'],[/체력이 갑자기 떨어지는 때가 있어요/g,'가끔 쉬어 줘야 힘이 나요'],[/체력이 갑자기 꺾일 수 있어요/g,'가끔은 푹 쉬어 줘야 해요'],
  [/조심할 때일세/g,'한 박자 쉬어 갈 때일세'],[/조심할 때예요/g,'한 박자 쉬어 갈 때예요'],[/조심할 (달|날|때)/g,'쉬어 갈 $1'],[/조심의 날/g,'쉬어 가는 날'],
  [/구설·다툼·사고에 주의하고 무리하지 마세요/g,'말과 안전만 챙기면 무난해요'],
  [/압박·시련이 오는 때예요/g,'단련되며 단단해지는 때예요'],[/압박·시련/g,'단련'],[/압박과 신경 쓸 일이 생기기 쉬운 해/g,'챙길 일이 조금 많은 해'],[/스트레스와 신경 쓸 일이 생기기 쉬운 해/g,'챙길 일이 조금 많은 해'],
  [/사람 때문에 손해 보는 때예요/g,'사람 관계를 한번 정리하면 좋은 때예요'],
  [/돈이 새는 때예요/g,'지출을 챙길 때예요'],[/돈이 새기 쉬운 때/g,'지출을 챙길 때'],[/돈이 새기 쉬워요/g,'지출만 챙기면 괜찮아요'],[/돈이 새요/g,'지출이 늘어요'],
  [/막히는 때예요/g,'한 템포 쉬어 가는 때예요'],[/막히기 쉬워요/g,'조금 더딜 수 있어요'],[/막히기 쉬운/g,'조금 더딘'],[/막혀요/g,'조금 더뎌요'],[/막혀서/g,'더뎌서'],
  [/애쓴 만큼 돈이 안 붙기 쉽/g,'돈이 조금 더디게 붙'],[/애쓴 만큼 안 나올 수 있/g,'조금 더디게 올 수 있'],
  [/틀어지기 쉬워요/g,'살짝 어긋날 수 있어요'],[/꼬이기 쉬워요/g,'조금 더딜 수 있어요'],[/꼬여요/g,'조금 더뎌요'],
  [/부딪히는 자리라, 한바탕 힘겨루기는 각오하게/g,'부딪히는 자리라 조금 바쁘겠지만, 잘 넘기면 크게 얻네'],[/마음고생이 있/g,'신경 쓸 일이 조금 있'],
  [/운이 버거우니 판을 줄이고 실속부터 챙기게/g,'판을 알맞게 줄이고 실속을 챙기면 오히려 남는 해일세'],[/지키기가 버거워요/g,'지키는 게 더 중요해요'],
  [/서두르면 헐값일세/g,'서두르지 않으면 제값 받네'],[/지금은 안 팔리네/g,'조금만 기다리면 임자가 나서네'],
  [/흉해요/g,'약해요'],[/흉한/g,'약한'],[/위험한 자리/g,'쉬어 가는 자리'],[/지치는 자리/g,'숨 고르는 자리'],[/다툼 자리/g,'말조심 자리'],
  [/⚠️ 주의/g,'🌱 쉬어 가기'],[/>주의</g,'>쉬어 가기<'],[/>조심</g,'>쉬어 가기<'],[/오늘 주의/g,'오늘 쉬어 가기'],[/>오늘 주의</g,'>오늘 쉬어 가기<']];
function softTone(h){if(!h)return h;for(const [a,b] of SOFT)h=h.replace(a,b);return nameize(h);}
// 이름을 넣으면 도깨비가 이름을 불러요: 성은 빼고 이름만('김순애'→'순애 자네'), 없으면 '자네'
function myName(){const n=((base&&base.input&&base.input.name)||'').replace(/[^가-힣a-zA-Z]/g,'');if(!n)return '';if(/^(남궁|황보|제갈|선우|독고|사공|서문)[가-힣]{2}$/.test(n))return n.slice(2);if(/^[가-힣]{3}$/.test(n))return n.slice(1);return n;}
function jane(){return '자네';}
// 이름이 있으면 '자네'를 이름으로: 부를 땐 '순애야/지민아', 문장 속에선 '순애는·순애가·순애를…'
function nameize(h){const n=myName();if(!n||!h)return h;const c=n.charCodeAt(n.length-1)-0xAC00,b=c>=0&&c<11172&&c%28!==0;
  const m=b?n+'이':n; // 받침 있는 이름은 '지민이는·지민이 운'처럼 '이'를 붙여 친근하게
  const J={'는':'는','가':'가','를':'를','와':'와','의':'의','도':'도','한테':'한테','에게':'에게','만':'만'};
  return h.replace(/자네,/g,n+(b?'아':'야')+',').replace(/자네(한테|에게|는|가|를|와|의|도|만)/g,(x,p)=>m+J[p]).replace(/자네(?=[\s.!?<…])/g,m);}
function compute(){
  const dv=$('d').value,tv=$('t').value;
  if(!dv||!tv)throw new Error('생년월일과 시각을 입력해 주세요.');
  let [y,m,d]=dv.split('-').map(Number);const [h,mi]=tv.split(':').map(Number);
  if(y<1900||y>2100)throw new Error('1900~2100년 사이로 입력해 주세요.');
  const typed={cal,y,m,d,t:($('tSel')?$('tSel').textContent:'').trim()};
  if(cal!=='S'){
    try{const s=Lunar.fromYmd(y,cal==='LL'?-m:m,d).getSolar();y=s.getYear();m=s.getMonth();d=s.getDay();}
    catch(e){throw new Error('그 음력 날짜를 찾지 못했어요. 윤달 여부를 확인해 주세요.');}
  }
  const ad=$('adj').checked?autoAdjust(y,m,d):{a:0,why:[]};
  const r=Gimun.calc(Solar,y,m,d,h,mi,{adjust:ad.a});
  r.input={y,m,d,h,mi,name:$('nm').value.trim(),sex,adj:ad,typed,noTime:!!window.__noTime,...profGet()};
  return r;
}

function ageNow(r){return (mode==='sin'?yearSel:new Date().getFullYear())-r.input.y+1;}
function yearGZ(y){return Lunar.fromYmd(y,6,1).getYearInGanZhi();}
function sinsu(gzY){const I=base.input;const rs=Gimun.calc(Solar,I.y,I.m,I.d,I.h,I.mi,{adjust:I.adj.a,yearGZ:gzY});rs.input=I;return rs;}
function dayInfo(y,m,d,cache){const l=Solar.fromYmd(y,m,d).getLunar();const gzY=l.getYearInGanZhiByLiChun();
  if(!cache[gzY]){const rs=sinsu(gzY);const yy=Solar.fromYmd(y,m,d).getYear()-(l.getMonth()===12||l.getMonth()===11&&m<3?0:0);cache[gzY]={rs,yi:Haeseok.yearly(rs,base.input.sex,ageAt(gzY))};}
  const c=cache[gzY];return {rs:c.rs,yi:c.yi,d:Haeseok.daily(c.rs,base,l.getDayInGanZhi(),base.input.sex,c.yi.base.strong),lunar:l};}
function ageAt(gzY){/* 그 태세 해의 세는나이 */const by=base.input.y;for(let y=by;y<by+130;y++){if(Lunar.fromYmd(y,6,1).getYearInGanZhi()===gzY&&y>=by)return y-by+1;}return 1;}
function show(){
  if(mode==='gh'){yInfo=null;dInfo=null;render(base);renderGung();return;}
  if(mode==='jm'){yInfo=null;dInfo=null;render(base);renderJm();return;}
  if(mode==='dm'){yInfo=null;dInfo=null;render(base);renderDream();return;}
  if(mode==='won'){yInfo=null;dInfo=null;render(base);return;}
  if(mode==='il'){
    if(!$('ild').value){const n=new Date(),p=v=>String(v).padStart(2,'0');$('ild').value=n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate());}
    const [y,m,d]=$('ild').value.split('-').map(Number);const cache={};const x=dayInfo(y,m,d,cache);
    yearSel=x.lunar.getYear();$('yr').value=yearSel;yInfo=x.yi;dInfo={x,y,m,d,cache};render(x.rs);return;
  }
  dInfo=null;
  const I=base.input;
  const rs=Gimun.calc(Solar,I.y,I.m,I.d,I.h,I.mi,{adjust:I.adj.a,yearGZ:yearGZ(yearSel)});rs.input=I;
  yInfo=Haeseok.yearly(rs,I.sex,ageNow(base));render(rs);
}

// ── 운명 지도 위: 기문둔갑 전문가 해설(구궁도는 그림으로만, 칸 누르기 없음) ──
const GUNG9={1:['坎','一','북쪽','깊은 물처럼 속으로 헤아리는 지혜'],2:['坤','二','남서쪽','땅처럼 품어 주는 넉넉함'],3:['震','三','동쪽','우레처럼 먼저 치고 나가는 추진력'],4:['巽','四','남동쪽','바람처럼 사람 사이를 오가는 융통성'],5:['中','五','가운데','한가운데서 판을 잡는 무게'],6:['乾','六','북서쪽','하늘처럼 앞장서 이끄는 위엄'],7:['兌','七','서쪽','연못처럼 사람을 끄는 말솜씨와 웃음'],8:['艮','八','북동쪽','산처럼 묵직하게 버티는 뚝심'],9:['離','九','남쪽','불처럼 환하게 드러나는 재주']};
const LQW={世:'나 자신',財:'재물·실속',官:'자리·명예',父:'문서·도움',孫:'재능·새 일',兄:'사람·경쟁',鬼:'몸과 마음의 짐'};
const DOORW={休門:'쉬면서 힘을 모으는 문',生門:'재물과 생기가 솟는 문',傷門:'부딪히며 단련되는 문',杜門:'조용히 숨어 실력을 다지는 문',景門:'이름과 문서가 환히 드러나는 문',死門:'묵은 것을 끝맺는 문',驚門:'놀랄 일 속에 기회가 숨은 문',開門:'막힌 길이 활짝 열리는 문'};
const GUAW={生氣:'기운이 솟는',天宜:'하늘이 돕는',福德:'복이 쌓이는',歸魂:'제자리를 찾는',遊魂:'새 길을 찾아 움직이는',絶體:'몸을 아끼며 숨 고르는',禍害:'말을 아껴야 하는',絶命:'크게 쉬어 가며 다지는'};
const gName=p=>{const G=GUNG9[p];return G?G[0]+G[1]+'宮('+G[2]+')':'';};
function mapExpHtml(r,yr){let x;try{x=Haeseok.interpret(base,base.input.sex,ageNow(base));}catch(e){return '';}
  const palOf=(arr,k)=>Object.keys(arr||{}).filter(p=>arr[p]===k).map(Number);
  const seH=palOf(r.lqH,'世')[0],seE=palOf(r.lqE,'世')[0],yong=x.yong||'',yp=palOf(r.lqH,yong).filter(p=>p!==5),cr=x.curRun;
  const P=[];
  P.push(['局','<b>'+(r.yang?'陽遁':'陰遁')+' '+r.ju+'局</b> · '+(r.jqHanja||'')+' '+(r.yuanName||''),(yr?'타고난 '+(r.yang?'陽遁':'陰遁')+' 판 위에 '+yr+'년 태세('+yearGZ(yr)+')를 얹어 한 해의 판을 다시 펼쳤네.':(r.yang?'양의 기운이 자라나는':'음의 기운이 거둬들이는')+' 판에 태어났네. 이 판 하나로 평생의 때와 방위가 정해진다네.')]);
  if(seH||seE)P.push(['世宮','나의 자리 · '+[seH&&'하늘판 '+gName(seH),seE&&'땅판 '+gName(seE)].filter(Boolean).join(', '),'겉으로는 '+(GUNG9[seH]||GUNG9[seE])[3]+(seE&&seE!==seH?'을 보이고, 속으로는 '+GUNG9[seE][3]+'을 품었네.':'을 타고났네.')]);
  if(yong)P.push(['用神','나를 살리는 기운 · '+yong+' ('+(LQW[yong]||'')+')',(LQW[yong]||'이 기운')+'을 손에 쥘 때 운이 열리네.'+(yp.length?' 그 기운이 앉은 <b>'+yp.map(gName).join('·')+'</b> 방위가 길한 방위일세.':'')]);
  P.push(['旺衰',x.strong==='weak'?'世가 약한 명국':'世가 왕한 명국',x.strong==='weak'?'혼자 밀어붙이기보다 사람과 문서의 도움을 받을 때 크게 되는 명국일세.':'기운이 넘쳐 스스로 길을 내는 명국일세. 힘을 나눠 쓰면 더 멀리 가네.']);
  if(yr&&yInfo){const hp=yInfo.out.hangPal,ht=(yInfo.out.hangE||yInfo.out.hang||[])[0]||'';if(hp)P.push(['行年',yr+'년의 큰일 자리 · '+gName(hp)+' · '+(LQW[r.lqH[hp]]||''),'올해 운은 '+gName(hp)+'에 걸렸네. '+String(ht).replace(/<[^>]+>/g,'')]);}
  else if(cr)P.push(['大運','지금 '+cr.from+'~'+cr.to+'세 · '+gName(cr.p)+(cr.door?' · '+cr.door:'')+(cr.gua?' · '+cr.gua:''),'지금 운은 '+gName(cr.p)+'을 지나며'+(cr.door&&DOORW[cr.door]?' <b>'+DOORW[cr.door]+'</b>':'')+(cr.gua&&GUAW[cr.gua]?'을 만나 '+GUAW[cr.gua]+' 때일세.':'을 만났네.')+(cr.theme?' 이 시기 큰일은 <b>'+(lifeCtx(r.input,ageNow(r)).married||ageNow(r)>=55?cr.theme.replace(/·?연애/,''):cr.theme)+'</b>일세.':'')]);
  return '<div class="mapExp"><p class="meTag">'+(yr?'기문둔갑 '+yr+'년 신수국 해설':'기문둔갑 명국 해설')+'</p><h3>'+(yr?'타고난 판 위에<br>'+yr+'년의 하늘 판을 겹쳐 읽네':'사주 여덟 글자가 아니라<br>태어난 순간의 하늘 판을 읽네')+'</h3>'+
    '<p class="meLead">보통 사주는 여덟 글자로 성격을 맞히지만, 기문둔갑은 태어난 그 시각의 하늘·땅·사람 기운을 <b>아홉 궁(九宮)</b>에 펼쳐 놓고 <b>어느 방위에서 무엇이 오고, 몇 살에 어느 문이 열리는지</b>를 짚는다네. 옛 장수들이 싸움터에서 때와 방위를 고르던 바로 그 술법일세.</p>'+
    '<ol class="meList">'+P.map(z=>'<li><span class="meK">'+z[0]+'</span><div><b class="meT">'+z[1]+'</b><p>'+z[2]+'</p></div></li>').join('')+'</ol>'+
    '<p class="meEnd">'+(yr?'아래 판이 '+yr+'년 자네 앞에 펼쳐질 하늘 지도일세.':'아래 판이 바로 자네가 태어난 순간의 하늘 지도일세.')+'</p></div>';}

function render(r){
  cur=r;const I=r.input,age=ageNow(r);
  {const hs=document.querySelector('.dkHead small');if(hs)hs.textContent=nameize('금 나와라 뚝딱! 자네 복 나오는 때를 짚어 주지');}
  $('head').textContent=(I.name?I.name+' · ':'')+(dInfo?'日辰 '+dInfo.x.d.gz+'日 · 身數局('+r.pillars[0]+') , ':yInfo?'身數局 '+yearSel+'年('+r.pillars[0]+') , ':'元命局 , ')+r.jqHanja+' '+r.yuanName+' '+(r.yang?'陽':'陰')+' '+NUM[r.ju]+'局';
  $('saju').innerHTML=['時','日','月','年'].map((k,i)=>{const c=r.pillars[3-i];return '<div><div class="k">'+k+'柱</div><div class="g">'+c[0]+'<br>'+c[1]+'</div></div>';}).join('');
  const p2=v=>String(v).padStart(2,'0');
  $('meta').innerHTML='양력 '+I.y+'.'+I.m+'.'+I.d+' '+p2(I.h)+':'+p2(I.mi)+(I.adj.why.length?' ('+I.adj.why.join(', ')+' 적용)':'')+' · '+(I.sex==='M'?'남':'여')+' · '+(yInfo?yearSel+'년 ':'올해 ')+age+'세<br>'+'음력 '+r.lunarYmd[0]+'.'+(r.lunarYmd[1]<0?'윤'+(-r.lunarYmd[1]):r.lunarYmd[1])+'.'+r.lunarYmd[2]+' · 순수 '+r.xun+' · 공망 '+r.kongZ.join('');
  let html='';
  for(const p of [4,9,2,3,5,7,8,1,6]){
    const tE=r.tagE[p]||[],tH=r.tagH[p]||[];
    const zhiE=tE.some(t=>t.endsWith('支'))||p===r.sePal, zhiH=tH.some(t=>t.endsWith('支'))||p===r.seHeavPal;
    const dong=zhiE||(p===5&&zhiH);
    const tagStr=a=>{const g=[...new Set(a.map(t=>t[1]))];return g.map(k=>a.filter(t=>t[1]===k).map(t=>t[0]).join('')+k).join(' ');};
    const sal=(r.kong.has(p)?'<span class="kong">空亡</span>':'');
    const smk=a=>(a||[]).filter(x=>x!=='空亡').map(x=>'<i>'+x+'</i>').join('');
    html+='<div class="cell p'+p+(dong?' dong':'')+(p===5?' center':'')+(yInfo&&!dInfo&&yInfo.out.hangPal===p?' hang':'')+(dInfo&&dInfo.x.d.p===p?' today':'')+'" data-p="'+p+'">';
    html+='<div class="tags"><span>'+(tE.length?'<span class="tag">'+tagStr(tE)+'</span>':'')+'</span><span class="sal">'+sal+'</span><span>'+(r.zhifuPal===p&&p!==5?'':'')+'</span></div>';
    html+='<div class="box">'+(tH.length?'<span class="ht">'+tagStr(tH)+'</span>':'');
    const hidH=p===5?'<span class="hid">'+NUM[r.heavN[5]>5?r.heavN[5]-5:r.heavN[5]+5]+'</span>':'';
    const hidE=p===5?'<span class="hid">'+NUM[r.earthN[5]>5?r.earthN[5]-5:r.earthN[5]+5]+'</span>':'';
    html+='<div class="ln'+(zhiH&&p!==5?' hbar':'')+'"><span class="st">'+(p===5?'':r.heavS[p])+'</span><span class="nm">'+NUM[r.heavN[p]]+(p===5?Haeseok.touchul(r).filter(t=>t.from===r.heavN[5]).map(t=>'<small class="tc">'+NUM[t.to]+'</small>').join(''):'')+'</span>'+hidH+'<span class="lq'+(r.lqH[p]==='世'?' se':'')+'">'+r.lqH[p]+'</span></div>';
    html+='<div class="ln"><span class="st">'+r.earthS[p]+'</span><span class="nm e">'+NUM[r.earthN[p]]+(p===5?Haeseok.touchul(r).filter(t=>t.from===r.earthN[5]).map(t=>'<small class="tc">'+NUM[t.to]+'</small>').join(''):'')+'</span>'+hidE+'<span class="lq e'+(r.lqE[p]==='世'?' se':'')+'">'+r.lqE[p]+'</span></div>';
    if(p===5){html+='<div class="gm"><span>'+r.taiyi[5][0]+'<br>'+r.taiyi[5][1]+'</span></div>';}
    else{
      const w=[r.door[p],r.star[p],r.god[p],r.taiyi[p],r.gua[p]];
      html+='<div class="gm">'+w.map(x=>'<span>'+x[0]+'<br>'+x[1]+'</span>').join('')+'</div>';
    }
    html+='</div>';
    const [h0,h1]=r.ageH[p],[e0,e1]=r.ageE[p];
    const on=(a,b)=>age>=a&&age<=b?' class="on"':'';
    if(yInfo){const ms=Object.keys(MPAL).filter(m=>MPAL[m]===p);html+='<div class="ages"><span class="mo">'+(yInfo.out.hangPal===p?'행년 ':'')+'</span><span class="mo">'+(ms.length?'음 '+ms.join('·')+'월':'')+'</span></div>';}
    else html+='<div class="ages"><span class="un">'+(r.unseong[p]||[]).map(u=>'<span>'+u+'</span>').join('')+'</span><span class="smk">'+(r.salH&&smk(r.salH[p])?'<span class="h">'+smk(r.salH[p])+'</span>':'')+(r.salE&&smk(r.salE[p])?'<span class="e">'+smk(r.salE[p])+'</span>':'')+'</span><span class="col"><span'+on(h0,h1)+'>('+h0+'~'+h1+')</span><span'+on(e0,e1)+'>('+e0+'~'+e1+')</span></span></div>';
    html+='</div>';
  }
  $('board').innerHTML=html;
  $('out').style.display='block';
  const curPal=[1,2,3,4,5,6,7,8,9].find(p=>{const [a,b]=age<=45?r.ageE[p]:r.ageH[p];return age>=a&&age<=b;});
  {const me=$('mapExp');if(me){const h=dInfo?'':yInfo?mapExpHtml(r,yearSel):mapExpHtml(base||r);me.innerHTML=h?softTone(h):'';me.style.display=h?'block':'none';}}
  $('legend').textContent=dInfo?'⭐ = 사주 지지(동처)가 든 궁 · 주황 테두리 = 그날 일진 지지의 궁 · 칸 아래는 그 궁으로 보는 음력 달이에요.':yInfo?'⭐ = 사주 지지(동처)가 든 궁 · 하얀 표 = 사주 글자 위치 · 보라 테두리 = 올해 행년궁 · 칸 아래는 그 궁으로 보는 음력 달이에요.':LEG0;
  if(dInfo)renderDay();else if(yInfo)renderYear(r);else renderReading(r);
  renderType(r);
  showDetail(dInfo?dInfo.x.d.p:r.sePal,yInfo?null:curPal);
}



// 해요체 → 하게체(할아버지 도깨비 말투)
const hage=(function(){
  const H=0xAC00,cp=c=>c.charCodeAt(0)-H,isH=c=>c&&cp(c)>=0&&cp(c)<11172;
  const dec=c=>{const x=cp(c);return [Math.floor(x/588),Math.floor(x%588/28),x%28];};
  const com=(i,v,t)=>String.fromCharCode(H+i*588+v*28+t);
  const end='(?=[.!?…~,)"”’\\s<]|$)';
  const R=[
    [/하지 마세요/g,'하지 말게'],[/마세요/g,'말게'],
    [/아니에요/g,'아닐세'],[/거예요/g,'걸세'],[/(?:이에요|예요)(?=[.!?…~,)\s<]|$)/g,'일세'],
    [/잖아요/g,'잖나'],[/어때요\?/g,'어떤가?'],[/까요\?/g,'까?'],
  ];
  function verb(w){ // w = 한 낱말의 '…요' 직전 부분
    const a=[...w];const L=a.length;if(!L)return w+'네';const c=a[L-1];if(!isH(c))return w+'네';
    const [i,v,t]=dec(c);const p=a[L-2];
    if(c==='해')return a.slice(0,-1).join('')+'하네';
    if((c==='어'||c==='아')&&L>=2&&isH(p)&&dec(p)[2]){return a.slice(0,-1).join('')+'네';}
    if(t)return w+'네';
    if(c==='워'&&L>=2&&isH(p)){const q=dec(p);if('키세채배비지피싸깨태데메새'.includes(p))return a.slice(0,-1).join('')+'우네';if(!q[2])return a.slice(0,-2).join('')+com(q[0],q[1],17)+'네';}
    if((c==='라'||c==='러')&&L>=2&&isH(p)&&dec(p)[2]===8){const q=dec(p);return a.slice(0,-2).join('')+com(q[0],q[1],0)+'르네';}
    if(v===6)return a.slice(0,-1).join('')+com(i,20,0)+'네';            // ㅕ→ㅣ (생겨→생기, 보여→보이)
    if(v===9)return a.slice(0,-1).join('')+com(i,8,0)+'네';             // ㅘ→ㅗ (와→오, 봐→보)
    if(v===14)return a.slice(0,-1).join('')+com(i,13,0)+'네';           // ㅝ→ㅜ (줘→주)
    if(v===10)return a.slice(0,-1).join('')+com(i,11,0)+'네';           // ㅙ→ㅚ (돼→되)
    if(v===4&&[15,10,4,1,16,17,8].includes(i))return a.slice(0,-1).join('')+com(i,18,0)+'네'; // 커써떠꺼터퍼뻐→ㅡ
    return w+'네';
  }
  return function(s){
    if(!s)return s;
    for(const [re,to] of R)s=s.replace(re,to);
    s=s.replace(/([가-힣]+)세요(?=[.!?…~,)"”\s<]|$)/g,(m,w)=>{const a=[...w];if(a.length>=2&&a[a.length-1]==='으'&&dec(a[a.length-2])[2])return a.slice(0,-1).join('')+'게';return w+'게';});
    s=s.replace(/([가-힣]+)요(?=[.!?…~,)"”’\s<]|$)/g,(m,w)=>{
      if(/(필|중|주|수|개|강|동|소|목)$/.test(w)&&w.length<=2)return m;
      const a=[...w];const L=a.length;const p=a[L-1];
      if(isH(p)&&dec(p)[2]===8&&false)return m;
      if(/[가-힣]게$/.test(w)&&L>=2){const q=dec(a[L-2]);if(q[2]===8)return a.slice(0,-2).join('')+com(q[0],q[1],0)+'겠네';}
      return verb(w);});
    return s;
  };
})();

// ── 옛 그림(김홍도 단원풍속도첩, 18세기·저작권 만료)으로 풀이에 느낌 더하기 ──
const ART={
  ssireum:['씨름','판 한가운데서 힘을 겨루는 사람처럼, 자네도 제 힘으로 판을 뒤집는 때가 오네.'],
  seohwa:['서화감상','그림 한 폭을 두고도 보는 눈이 저마다 다르듯, 사람 속은 겉만 봐선 모르는 법일세.'],
  jangteo:['장터길','장에 다녀오는 길, 짐이 무거울수록 셈이 넉넉하지. 돈은 발로 버는 걸세.'],
  daejang:['대장간','쇠는 달궜을 때 두드려야 모양이 잡히네. 일도 때를 맞춰 쳐야 하지.'],
  seodang:['서당','훈장 앞에서 훌쩍이던 아이도 결국 글을 깨치네. 공부는 버틴 사람 몫일세.'],
  sinhaeng:['신행','가마 타고 시집가는 길처럼, 인연은 제때에 맞춰 찾아오네.'],
  gilssam:['길쌈','한 올 한 올 베를 짜듯, 집안 일과 자식 일은 꾸준함이 전부일세.'],
  jeomsim:['점심','일하다 둘러앉아 먹는 밥 한 그릇이 보약일세. 몸은 쉬어야 버티네.'],
  naruteo:['나룻배','강을 건너려면 배 떠나는 때를 알아야 하네. 옮기는 데도 때가 있지.'],
  giwa:['기와이기','기와를 한 장씩 올려야 집이 서듯, 집과 땅 일은 차근차근 쌓아야 하네.'],
  mudong:['무동','장단이 맞으면 춤이 절로 나오지. 운이 맞는 달엔 몸을 움직이게.'],
  jeomgwae:['점괘','옛사람들도 갈림길에선 점을 쳐 봤네. 오늘 하루 길도 한번 짚어 보세.'],
  nongali:['논갈이','봄에 논을 갈아야 가을에 거두네. 지금 애쓴 게 다음 해 밥이 되지.'],
  tajak:['벼타작','거둘 땐 거둬야 하네. 땀 흘린 만큼 곳간이 차는 법일세.'],
  jumak:['주막','길 가다 주막에 들르듯, 사람 사이도 쉬어 가며 정이 드는 법일세.'],
  umulga:['우물가','우물가에서 물 한 바가지 청하다 인연이 닿기도 하지. 먼저 말을 건네게.'],
  haengsang:['행상','등짐 지고 길 떠나는 장사꾼처럼, 밖으로 나가야 길이 열리는 운일세.'],
  bbalrae:['빨래터','묵은 때는 빨아야 빠지네. 묵은 감정도 털어 내야 다시 이어지지.'],
  // 신윤복 풍속화
  wolha:['월하정인','달빛 아래 마주 선 두 사람처럼, 마음은 서로 아는 법일세. 먼저 한마디 건네게.'],
  munyeo:['무녀신무','굿판에서 액을 털어 내듯, 묵은 걱정은 털어 내야 새 복이 들어오네.'],
  geom:['쌍검대무','칼춤도 장단이 맞아야 아름답지. 맞설 땐 맞서되 선은 지키게.'],
  yeonso:['연소답청','봄나들이 나선 젊은이들처럼, 밖으로 나서면 새 바람이 부네.'],
  jusa:['주사거배','술잔이 오가는 자리에 사람도 오가지. 다만 말은 아껴 두게.'],
  cheonggeum:['청금상련','거문고 소리 아래 모인 벗들처럼, 좋은 사람 곁에 좋은 운이 붙네.'],
  nojung:['노중상봉','길에서 우연히 마주친 인연이 큰 인연이 되기도 하지.'],
  // 민화
  hojak:['까치호랑이','까치가 울면 반가운 소식이 온다 했지. 기다리던 소식이 오는 운일세.'],
  moran:['모란도','모란은 부귀를 뜻하는 꽃일세. 쌓아 둔 복이 피어나는 때가 오네.'],
  chaek:['책거리','책 쌓인 서가처럼, 쌓아 온 공부와 서류가 자네 밑천일세.'],
  yeon:['연화도','연꽃은 진흙 속에서도 맑게 피지. 어지러운 때일수록 마음을 맑게 두게.'],
  hwajo:['화조도','꽃 사이에 짝지어 앉은 새처럼, 둘이 함께 가면 길이 덜 고되네.'],
  jangsaeng:['장생도','해·소나무·학·거북은 오래 사는 것들일세. 몸을 아끼면 복이 오래가네.'],
  baekja:['백자도','아이들 뛰노는 그림은 집안에 웃음이 늘라는 뜻일세.'],
  sansin:['산신도','산신령이 호랑이를 거느리듯, 큰 어른의 도움이 자네를 지켜 주네.'],
  sasum:['녹귀도','사슴과 거북은 오래 사는 짐승일세. 서두르지 말고 길게 보게.'],
  munja:['문자도','효·제·충·신, 옛사람이 글자로 새긴 도리일세. 기본을 지키면 탈이 없네.'],
  // 무신도(굿당에 모시던 신 그림)
  cheonja:['천자','하늘 임금이 자네를 내려다보네. 큰 운이 자네 쪽으로 기울었네.'],
  jeseok:['제석','복과 명을 내려 주는 제석님일세. 곳간과 집안에 복이 드는 운일세.'],
  bongung:['본궁','집과 터를 지키는 신일세. 집 일, 터 일이 든든해지네.'],
  sanggun:['상군','장수 신이 칼을 쥐었네. 맞서야 할 때는 물러서지 말되, 칼끝은 다스리게.'],
  gamchal:['감찰','잘잘못을 살피는 신일세. 서류와 말은 한 번 더 살피고 도장은 천천히 찍게.'],
  suryeong:['수령','고을을 다스리는 신일세. 자리와 직함이 따라오는 운일세.'],
  wonmang:['원망','맺힌 원을 풀어 주는 신일세. 묵은 서운함은 자네가 먼저 풀어야 길이 트이네.'],
  jungjeon:['중전','안방을 지키는 중전 신일세. 짝과 집안의 화목이 복의 뿌리일세.'],
  sangsa:['상사','그리움을 맡은 신일세. 마음 둔 사람이 있으면 숨기지 말게.'],
  honga:['홍아','붉은 옷의 신이 액을 막아 서 있네. 큰 탈은 비켜 가니 무리만 말게.'],
  changbu:['창부','재주와 흥을 맡은 창부신일세. 끼를 내보이면 사람과 돈이 모이네.'],
  ilwol:['일월','해와 달을 받든 신일세. 어두운 때가 지나면 반드시 밝은 때가 오네.']
};
// 풀이 결과에 맞는 그림: 좋음(g) / 버거움(b). 같은 사람·같은 질문엔 같은 그림
const pickArt=(L,seed)=>{if(!L||!L.length)return null;let h=7;for(const c of String(seed||''))h=(h*31+c.charCodeAt(0))>>>0;return L[h%L.length];};
const SECART={sum:[['ssireum','cheonja','ilwol'],['ilwol','munyeo']],char:[['seohwa','munja','changbu'],['munja','gamchal']],money:[['jangteo','moran','jeseok'],['honga','gamchal']],
  job:[['daejang','suryeong'],['sanggun','gamchal']],love:[['sinhaeng','hwajo','jungjeon'],['wonmang','sangsa']],health:[['jangsaeng','sasum'],['honga','sansin']],lucky:[['hojak','jeseok','ilwol'],['hojak','jeseok','ilwol']]};
let _secX=null,_secB=null;
function secArt(k){const L=SECART[k];if(!L||!base)return '';
  try{if(_secB!==base){_secX=Haeseok.interpret(base,base.input.sex,ageNow(base));_secB=base;}}catch(e){return '';}
  const key={sum:'total',love:'spouse'}[k]||k,n=_secX&&_secX.SC?_secX.SC[key]:0;
  const I=base.input;return artFig(pickArt(n&&n<=2?L[1]:L[0],I.y+'-'+I.m+'-'+I.d+'-'+I.h+k));}
window.__secArt=secArt;
function artFig(k,cap){const a=ART[k];if(!a)return '';
  return '<figure class="art"><img src="img/art/'+k+'.jpg" alt="옛 그림 '+a[0]+'" loading="lazy" onerror="this.parentNode.remove()" onload="if(this.naturalWidth<500)this.classList.add(\'sm\')"><figcaption>'+(cap||a[1])+'</figcaption></figure>';}

// ── 항목별 평생 나이 흐름 ──
function lifeHtml(x,k,sex,age){
  const W=x.strong==='weak',SPK=sex==='F'?['官','鬼']:['財'];
  // 좋은 육친·나쁜 육친은 종합 풀이의 전성기·조심할 때 고르는 기준(pickRun)과 같게 맞춰요
  const CFG={
    total:{n:'인생',from:1,good:[],bad:[],t:['인생의 황금기 — 큰일을 벌이고 크게 얻어요','잘 풀리는 때 — 계획한 일이 순조로워요','평범한 때 — 꾸준히 쌓아 가요','몸을 낮출 때 — 무리하지 말고 지켜요']},
    luck:{n:'운',from:1,good:[],bad:[],t:['인생의 황금기 — 큰일을 벌이고 크게 얻어요','잘 풀리는 때 — 계획한 일이 순조로워요','평범한 때 — 꾸준히 쌓아 가요','몸을 낮출 때 — 무리하지 말고 지켜요']},
    money:{n:'재물운',from:15,good:W?['父','兄','財']:['財','孫'],bad:W?['鬼']:['兄','鬼'],t:['돈이 크게 붙는 때 — 종잣돈을 키우고 굴리세요','수입이 늘어요 — 저축·투자에 좋아요','들어오는 만큼 나가요 — 지출 관리가 중요해요','돈이 새기 쉬워요 — 보증·빌려주기·큰 투자 금지']},
    job:{n:'직업운',from:15,good:W?['父','官']:['官','財','孫'],bad:['鬼'],t:['일로 이름을 날리는 때 — 승진·이직·창업 모두 좋아요','인정받는 때 — 성과가 눈에 보여요','제자리를 다지는 때 — 실력을 쌓아요','일이 꼬이기 쉬워요 — 큰 이동은 미루세요']},
    spouse:{n:'애정운',from:18,good:SPK,bad:sex==='F'?['孫']:['兄'],t:['인연이 활짝 피는 때 — 결혼·연애에 가장 좋아요','좋은 사람을 만나기 쉬워요','잔잔한 때 — 지금 관계를 가꿔요','다투거나 멀어지기 쉬워요 — 말을 아끼세요']},
    child:{n:'자녀운',from:20,good:['孫'],bad:['父'],t:['자녀 복이 크게 들어오는 때 — 임신·출산·자녀 경사','자녀와 사이가 좋고 기쁜 일이 생겨요','무난한 때 — 아이와 시간을 늘려요','자녀 일로 마음 쓸 때 — 다그치기보다 들어 주세요']},
    health:{n:'건강운',from:1,good:[],bad:['鬼'],t:['몸이 가볍고 힘이 넘치는 때','건강한 편 — 운동 시작하기 좋아요','무리하면 티가 나요 — 잠과 식사를 챙기세요','몸을 특히 지킬 때 — 검진·안전 꼭 챙기세요']}
  };
  const C=CFG[k];if(!C||!x.runs||!x.runs.length)return '';
  {const I1=(base&&base.input)||{};if(k==='child'&&I1.kid==='N'&&(I1.mar==='S'||I1.mar==='D')&&age<45)return '';}
  const TH={父:'문서·도움',兄:'사람·경쟁',孫:'재능·새 일',財:'재물',官:'직장·명예',鬼:'압박·시련'};
  const F=sex==='F';
  // 항목 × 그 시기 육친마다 [좋을 때, 나쁠 때] 문장 — 단계 문장 4개를 돌려 쓰지 않게
  const PH={
    money:{父:['문서·부동산으로 돈이 불어나요 — 집·땅·계약을 잡으세요','계약·서류에 돈이 묶여요 — 보증·서명 조심'],兄:['사람이 돈을 물어 와요 — 동업·모임에서 기회','돈이 사람 따라 나가요 — 빌려주기·보증 금지'],孫:['재주·장사로 버는 때 — 부업·창업 수입','벌인 일이 많아 새요 — 새 사업은 작게'],財:['현금이 직접 들어와요 — 종잣돈을 키우세요','들어온 만큼 나가요 — 큰 지출은 미루세요'],官:['월급·직위로 돈이 붙어요 — 직장에서 올리세요','일은 많은데 돈은 그대로 — 세금·벌금 조심'],鬼:['남이 꺼리는 일에서 돈이 나와요','사고·병원비로 돈이 새요 — 보험부터 점검']},
    job:{父:['자격·시험이 길을 열어요 — 공부·자격증','서류·평가에서 막혀요 — 꼼꼼히 준비'],兄:['동료·인맥이 자리를 만들어 줘요','경쟁자에게 밀리기 쉬워요 — 내 몫 챙기기'],孫:['재능이 드러나요 — 창업·전문직 도전','윗사람과 부딪혀요 — 말 조심, 이직은 신중'],財:['성과가 돈으로 찍혀요 — 영업·사업 확장','돈 때문에 자리를 옮기고 싶어져요 — 조건부터'],官:['승진·발령의 때 — 자리를 잡으세요','책임만 무거워져요 — 감당할 만큼만'],鬼:['어려운 일을 맡아 인정받아요','압박·구설이 따라요 — 큰 이동은 미루세요']},
    spouse:{父:['어른 소개·혼인 문서로 인연이 묶여요','집안 반대·서류 문제로 늦어져요'],兄:['친구·모임에서 인연이 와요','경쟁자·제3자가 끼어들어요'],孫:[F?'연애는 즐겁지만 남자가 오래 안 가요':'연애가 즐거운 때 — 데이트·여행',F?'남자 일이 꼬여요 — 기대를 낮추세요':'즐거움만 좇다 놓쳐요'],財:[F?'시댁·돈 문제가 풀려요':'여자 인연이 강하게 와요 — 결혼·연애 적기',F?'돈 문제로 부부가 다퉈요':'돈 때문에 여자와 다퉈요'],官:[F?'좋은 남자가 와요 — 결혼·연애 적기':'일·체면에 치여 집에 소홀해요',F?'남자가 바빠 멀어져요':'일 때문에 관계가 식어요'],鬼:[F?'강한 남자를 만나요 — 끌림이 커요':'긴장 속에 정이 들어요','집착·압박하는 관계 조심']},
    child:{父:['자녀 교육·진학 일이 풀려요','자녀를 누르기 쉬워요 — 잔소리 줄이기'],兄:['자녀 친구·형제 사이가 좋아요','자녀 일로 돈이 나가요'],孫:['자녀 경사 — 임신·출산·합격 소식','자녀 일로 마음 쓸 때 — 들어 주세요'],財:['자녀에게 돈 쓸 일이 기쁨이 돼요','자녀 뒷바라지에 허리가 휘어요'],官:['자녀가 자리를 잡아요','자녀 직장·진로 걱정'],鬼:['자녀가 고비를 넘기고 단단해져요','자녀 건강·안전 챙기기']},
    health:{父:['쉬면서 회복하는 때 — 보약·휴식','약·수술 서류 일이 생겨요 — 검진 챙기기'],兄:['운동 친구가 생겨 몸이 가벼워요','무리한 경쟁으로 지쳐요 — 과로 금지'],孫:['기운이 넘쳐요 — 운동 시작하기 좋아요','먹고 노는 데 몸이 상해요 — 술·야식 줄이기'],財:['몸 관리에 돈 쓸 여유가 생겨요','돈 걱정이 몸으로 와요 — 잠부터 챙기기'],官:['규칙적인 생활로 건강해져요','일 스트레스가 몸으로 와요'],鬼:['고비를 넘기고 회복해요','병원 갈 일 — 검진·안전 필수']},
    total:{父:['문서·도움으로 크게 얻는 때','문서·계약에서 막히는 때'],兄:['사람을 얻어 판을 키우는 때','사람 때문에 손해 보는 때'],孫:['재능으로 이름을 내는 때','벌인 일이 많아 지치는 때'],財:['돈과 실속을 챙기는 때','돈이 새는 때 — 지출을 묶으세요'],官:['자리와 명예가 오르는 때','책임이 무거운 때'],鬼:['고비를 넘어 단단해지는 때','압박·시련이 오는 때 — 몸을 낮추세요']}
  };PH.luck=PH.total;
  // 나이·처지에 맞게: 기혼(입력 없으면 40세부터)은 부부운, 50세부터 자녀는 결혼·손주, 은퇴·주부(입력 없으면 65세부터)는 일 대신 활동
  const cx=lifeCtx(base&&base.input,age),I0=(base&&base.input)||{};
  // 칸(나이)마다 그 나이에 맞는 문장 묶음을 고름: 기혼이면(입력 없으면 40세 이후) 부부, 미혼으로 55세 이후면 말벗·동반자, 자녀는 50세 이후 결혼·손주, 일은 은퇴·주부이거나 65세 이후면 활동, 돈은 65세 이후 지키기
  const PHM={父:['집안 어른 도움으로 부부 사이가 편해져요 — 양가 일에 함께 나서세요','집안·서류 문제로 부부가 신경 써요 — 서로 탓하지 마세요'],兄:['부부가 함께 어울리는 모임이 늘어요 — 같이 나가세요','남 때문에 부부 사이에 금이 가기 쉬워요 — 남의 말은 걸러 들으세요'],
      孫:['부부가 함께 즐길 일이 늘어요 — 취미를 같이 해 보세요',F?'남편과 사이가 서먹해지기 쉬워요 — 먼저 말을 건네세요':'밖의 재미에 빠져 집에 소홀해져요 — 일찍 들어가세요'],
      財:[F?'살림이 늘고 집안 돈 문제가 풀려요 — 큰 살림 장만에 좋아요':'아내와 사이가 좋아지고 살림이 늘어요 — 함께 재테크를 의논하세요',F?'돈 문제로 부부가 다퉈요 — 돈 관리는 함께 정하세요':'돈 때문에 아내와 다퉈요 — 돈 관리는 함께 정하세요'],
      官:[F?'남편 일이 잘 풀려 집안이 펴요 — 남편을 밀어 주세요':'일이 잘 풀려 집안이 편해요 — 바빠도 가족 시간을 지키세요',F?'남편이 바빠 멀어지기 쉬워요 — 서운한 건 그때그때 말하세요':'일에 치여 집에 소홀해요 — 주말만큼은 집에 계세요'],
      鬼:['고비를 함께 넘기며 정이 깊어져요 — 서로 기대세요','서로 몰아붙이기 쉬워요 — 말을 아끼세요']};
  const PHS={父:['지인 소개로 좋은 사람을 만나요','주변 반대로 마음고생해요 — 내 마음을 믿으세요'],兄:['모임·취미에서 말벗이 생겨요','남의 말에 흔들리기 쉬워요 — 내 마음을 믿으세요'],孫:['함께 즐길 사람이 생겨요 — 여행·취미를 함께 해 보세요','즐거움만 좇다 마음을 다쳐요 — 천천히 가세요'],
      財:F?['형편 넉넉한 사람과 인연이 닿아요','돈 문제가 끼어들어요 — 돈거래는 하지 마세요']:['마음 맞는 여성과 인연이 닿아요','돈 때문에 인연이 틀어져요 — 돈거래는 하지 마세요'],
      官:F?['믿음직한 남성과 인연이 닿아요','고집 센 사람에게 휘둘리기 쉬워요 — 선을 그으세요']:['일로 만난 사람과 정이 들어요','책임만 지우는 관계는 피하세요'],鬼:['어려울 때 곁을 지켜 줄 사람이 생겨요','집착하는 관계는 조심하세요']};
  const PHC=Object.assign({},PH.child,{孫:['자녀에게 경사가 있어요 — 자녀 결혼이나 손주 소식이 와요','자녀 일로 마음 쓸 때 — 들어 주세요'],父:['자녀가 공부·자격으로 자리 잡아요','자녀에게 간섭하기 쉬워요 — 한발 물러서세요']});
  const PHJ={父:['배움·자격이 새 활동을 열어 줘요 — 배우고 싶던 걸 시작하세요','서류 일에서 막혀요 — 꼼꼼히 준비'],兄:['사람들과 함께하는 활동이 늘어요 — 모임에 나가 보세요','남과 비교하며 지치기 쉬워요 — 내 속도대로 가세요'],孫:['취미·재능으로 이름이 나요 — 솜씨를 보여 주세요','벌인 일이 많아 지쳐요 — 하나만 고르세요'],
      財:['작은 일거리로 용돈이 생겨요 — 소일거리를 잡으세요','돈 욕심에 무리하기 쉬워요 — 감당할 만큼만'],官:['맡아 달라는 자리가 생겨요 — 봉사·모임 자리를 맡아 보세요','책임만 늘어나요 — 거절도 하세요'],鬼:['어려운 일을 맡아 인정받아요 — 끝까지 해내세요','몸과 마음이 지쳐요 — 쉬세요']};
  const PHMo={父:['집·땅으로 재산이 지켜져요 — 문서를 잘 챙기세요','계약·서류에 돈이 묶여요 — 보증·서명 조심'],兄:['자식·친지가 살뜰히 챙겨 줘요','돈이 사람 따라 나가요 — 빌려주기·보증 금지'],孫:['솜씨로 용돈이 생겨요 — 소일거리를 잡으세요','벌인 일이 많아 새요 — 일을 줄이세요'],
      財:['현금이 들어와요 — 쓸 곳에 쓰고 나머지는 지키세요','들어온 만큼 나가요 — 큰 지출은 미루세요'],官:['연금·고정 수입이 든든해요','책임질 돈이 늘어요 — 큰 지출은 미루세요'],鬼:['남이 꺼리는 일에서 돈이 나와요 — 감당할 만큼만','사고·병원비로 돈이 새요 — 보험부터 점검']};
  const PHKP={孫:['아이 소식이 들리기 좋은 때 — 임신·출산 계획을 세워 보세요','아이 계획이 늦어지기 쉬워요 — 몸부터 챙기세요'],父:['아이를 맞을 집과 준비가 갖춰져요','걱정이 앞서요 — 서두르지 마세요'],兄:['형제·조카와 정이 깊어져요','남의 집 아이와 비교하지 마세요'],
      財:['아이를 위한 돈이 모여요 — 미리 모아 두세요','아이 준비에 돈이 많이 들어요 — 계획을 세우세요'],官:['부부가 마음을 모으는 때예요','책임감에 짓눌리기 쉬워요 — 부부가 나눠 지세요'],鬼:['고비를 넘기면 좋은 소식이 와요','몸이 지치기 쉬워요 — 검진부터 받으세요']};
  const PHKJ={孫:['아끼는 아랫사람이 잘돼요 — 조카·제자를 챙기세요','아랫사람 일로 마음 쓸 때 — 들어 주세요'],父:['가르치고 이끄는 일에 보람이 있어요','아랫사람을 다그치기 쉬워요 — 한발 물러서세요'],兄:['형제·조카와 사이가 좋아요','형제 일로 돈이 나가요 — 선을 그으세요'],
      財:['아랫사람에게 쓴 정이 복으로 돌아와요','아랫사람 일에 돈이 새요 — 빌려주지 마세요'],官:['아랫사람이 자리를 잡아 고마워해요','아랫사람 걱정이 늘어요 — 믿고 맡기세요'],鬼:['아랫사람이 고비를 넘기고 단단해져요','아랫사람 건강·안전을 챙겨 주세요']};
  const PHKY=Object.assign({},PH.child,{孫:['자녀에게 경사가 생겨요 — 합격·상 같은 기쁜 소식이 와요','자녀 일로 마음 쓸 때 — 들어 주세요']});
  const PHB={父:['계약·인허가가 술술 풀려요 — 큰 계약을 잡으세요','계약서에서 탈이 나요 — 도장은 천천히'],兄:['동업자·거래처가 손님을 몰고 와요','경쟁 가게에 손님을 뺏기기 쉬워요 — 단골부터 챙기세요'],孫:['새 상품·새 메뉴가 잘 팔려요 — 새로 내 보세요','일을 너무 벌여 새요 — 하나에 집중하세요'],
      財:['매출이 쑥 올라요 — 가게를 넓혀 보세요','들어온 만큼 나가요 — 재고·지출을 줄이세요'],官:['가게 이름이 나고 단골이 늘어요','세금·관청 일로 골치 아파요 — 장부를 정리하세요'],鬼:['남이 꺼리는 일감으로 돈을 벌어요','손님 불만·사고가 생기기 쉬워요 — 꼼꼼히 챙기세요']};
  const PHSt={父:['시험·자격증 운이 좋아요 — 큰 시험에 도전하세요','공부가 손에 안 잡혀요 — 계획표부터 다시 짜세요'],兄:['친구와 함께 공부하면 잘돼요','친구와 비교하며 지쳐요 — 내 속도대로 가세요'],孫:['재능이 드러나요 — 대회·발표에 나가 보세요','놀 거리에 마음이 쏠려요 — 폰을 멀리하세요'],
      財:['장학금·아르바이트 운이 있어요','돈 쓸 데가 많아 공부가 밀려요'],官:['원하는 학교·학과에 붙어요','선생님·윗사람과 부딪혀요 — 말을 아끼세요'],鬼:['어려운 과목을 넘어서요 — 끝까지 버티세요','시험 압박에 지쳐요 — 잠부터 챙기세요']};
  const PHSk={父:['서류 합격이 잘 나와요 — 지원서를 많이 내세요','서류에서 자꾸 떨어져요 — 자기소개서를 고치세요'],兄:['지인 소개로 일자리가 와요 — 주변에 알리세요','경쟁자가 많아요 — 자격증을 하나 더 따 두세요'],孫:['재능을 살릴 일이 보여요 — 전공 밖도 보세요','눈높이가 높아 놓쳐요 — 조건을 조금 낮추세요'],
      財:['급여 좋은 자리가 와요','돈 때문에 아무 데나 가기 쉬워요 — 조건을 따져 보세요'],官:['합격 소식이 와요 — 면접에 힘을 쏟으세요','면접에서 미끄러지기 쉬워요 — 연습을 더 하세요'],鬼:['힘든 곳이지만 붙어서 버티면 커요','지쳐서 포기하고 싶어져요 — 쉬어 가며 하세요']};
  const jobSet=u=>I0.job==='biz'&&u.from<65?PHB:I0.job==='stu'&&u.from<30?PHSt:I0.job==='seek'&&u.from<=age+5?PHSk:null;
  const kidSet=u=>I0.kid==='N'?(u.from>=50?PHKJ:PHKP):I0.kid==='Y'&&u.from<50?PHKY:null;
  const setOf=u=>k==='child'?(kidSet(u)||(u.from>=50?PHC:null)):k==='job'&&!cx.rest&&jobSet(u)?jobSet(u):k==='spouse'?((I0.mar==='M'||(!I0.mar&&u.from>=40))?PHM:(u.from>=55?PHS:null)):k==='child'?(u.from>=50?PHC:null):k==='job'?((cx.rest||u.from>=65)?PHJ:null):k==='money'?(u.from>=65?PHMo:null):null;
  if(k==='spouse'&&cx.married&&!cx.single){CFG.spouse.n='부부운';}
  if(k==='job'&&cx.rest)CFG.job.n='일·활동운';
  if(k==='job'&&!cx.rest)CFG.job.n={biz:'사업운',stu:'공부·진로운',seek:'취업운'}[I0.job]||CFG.job.n;
  if(k==='child'&&I0.kid==='N')CFG.child.n=age>=50?'아랫사람·조카운':'자녀 계획운';
  const relOfWhy=w=>{const m=/(삼합|반합|육합)/.exec(w||'');if(m)return m[1];if(/를 생|을 생/.test(w||''))return '생';if(/충극/.test(w||''))return '충극';return '';};
  const cls=v=>v>=3?0:v>=1.5?1:v>-0.5?2:3;
  const segs=[];
  for(const u of x.runs){if(u.to<C.from)continue;const from=Math.max(u.from,C.from);
    const v=u.g+(C.good.includes(u.k)?1:0)-(C.bad.includes(u.k)?1:0);const c=cls(v);const L=segs[segs.length-1];
    if(L&&L.c===c&&L.k===u.k&&L.to+1>=from){L.to=u.to;}
    else segs.push({from,to:u.to,c,k:u.k,th:[TH[u.k]],why:u.why,marks:u.marks||[]});}
  { for(let i=segs.length-1;i>=0;i--) if(segs[i].to<age) segs.splice(i,1); if(segs.length&&segs[0].from<age) segs[0].from=age;
    for(let i=segs.length-1;i>=0;i--){if(segs[i].from>age+5)segs.splice(i,1);else if(segs[i].to>age+5)segs[i].to=age+5;} } // 앞날은 5년 안만 // 언제나 지금 나이부터
  if(!segs.length)return '';
  const WHO={父:'문서',兄:'사람',孫:'재능',財:'돈',官:'직장',鬼:'골치 아픈',세:'내'};
  // 짧은 말(단어 나열)을 쉬운 완성 문장으로
  const SEN={'감당할 만큼만':'감당할 만큼만 하세요','검진 챙기기':'검진을 꼭 받으세요','검진·안전 필수':'검진과 안전은 꼭 챙기세요','결혼·연애 적기':'결혼·연애하기 딱 좋은 때예요','공부·자격증':'공부하고 자격증을 따 두세요',
    '과로 금지':'무리해서 일하지 마세요','꼼꼼히 준비':'꼼꼼히 준비하세요','일을 줄이세요':'일을 줄이세요','내 몫 챙기기':'내 몫은 꼭 챙기세요','데이트·여행':'데이트나 여행을 즐기세요','동업·모임에서 기회':'동업이나 모임에서 기회가 와요',
    '말 조심, 이직은 신중':'말을 조심하고, 이직은 신중히 하세요','보약·휴식':'보약 먹고 푹 쉬세요','보증·서명 조심':'보증과 서명은 조심하세요','보험부터 점검':'보험부터 점검하세요','부업·창업 수입':'부업이나 창업으로 돈이 들어와요',
    '빌려주기·보증 금지':'돈을 빌려주거나 보증 서지 마세요','새 사업은 작게':'새 사업은 작게 시작하세요','세금·벌금 조심':'세금과 벌금을 조심하세요','술·야식 줄이기':'술과 야식을 줄이세요','영업·사업 확장':'영업과 사업을 넓혀 보세요',
    '임신·출산·합격 소식':'임신·출산·합격 같은 기쁜 소식이 와요','잔소리 줄이기':'잔소리를 줄이세요','잠부터 챙기기':'잠부터 챙기세요','조건부터':'옮기기 전에 조건부터 따져 보세요','창업·전문직 도전':'창업이나 전문직에 도전해 보세요','직장에서 올리세요':'직장에서 몸값을 올리세요',
    '보증·빌려주기·큰 투자 금지':'보증, 돈 빌려주기, 큰 투자는 하지 마세요','임신·출산·자녀 경사':'임신·출산 같은 자녀 경사가 있어요','인생의 황금기':'인생의 황금기예요',
    '병원 갈 일':'병원 갈 일이 생겨요','승진·발령의 때':'승진·발령이 나는 때예요','일은 많은데 돈은 그대로':'일은 많은데 돈은 그대로예요','자녀 건강·안전 챙기기':'자녀 건강과 안전을 챙기세요',
    '자녀 경사':'자녀에게 경사가 생겨요','자녀 직장·진로 걱정':'자녀 직장·진로가 걱정되는 때예요','집착·압박하는 관계 조심':'집착하거나 몰아붙이는 관계는 조심하세요'};
  const sen1=f=>{f=f.trim();let o=SEN[f]||(/때$/.test(f)?f+'예요':f);return /[.!?]$/.test(o)?o:o+'.';};
  const sen=t=>t.split(' — ').map(sen1).join(' ');
  const partner=w=>{const m=/가 (.+?)(와|를|을) (삼합|반합|육합|생|극)/.exec(w||'');if(!m)return '';const ks=[...m[1].matchAll(/\((.)\)/g)].map(z=>WHO[z[1]]).filter(Boolean);if(!ks.length)return '';const who=[...new Set(ks)].join('·');
    const gw=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c%28?'과':'와');};return m[3]==='생'?who+' 일에도 힘이 실려요.':m[3]==='극'?who+' 일과는 부딪히기 쉬워요.':who+' 일이 함께 풀려요.';};
  const seen={},salSeen=x._salSeen||(x._salSeen=new Set());let nMid=(x._nMid=(x._nMid||0)+1)-1,nSame=nMid;
  const textOf=u=>{const ph=(setOf(u)||PH[k]||PH.total)[u.k]||[C.t[u.c],C.t[u.c]];const raw=u.c<=1?ph[0]:u.c===3?ph[1]:ph[0];
    const MID=['다만 크게 기대하진 마세요.','욕심을 줄이면 무난해요.','큰 기대보다 꾸준함이 이겨요.','조금씩 쌓아 가면 돼요.','서두르지만 않으면 괜찮아요.'];
    let s=u.c===2?sen1(raw.split(' — ')[0])+' '+MID[(nMid++)%MID.length]:sen(raw);
    const key=u.k+u.c;if(seen[key]){const SAME=['세 때와 같은 흐름이 다시 와요.','세 때와 비슷한 때예요.','세 때 흐름이 한 번 더 와요.'];return seen[key]+SAME[(nSame++)%SAME.length]+' '+sen1(raw.split(' — ').pop());}seen[key]=rg(u).replace('세','');
    const pt=partner(u.why);if(pt&&document.body.classList.contains('pro'))s+=' '+pt;
    const wantBad=u.c>=2;const sw=(window.Haeseok&&Haeseok.salWords?Haeseok.salWords(u.marks):[]).filter(z=>wantBad?/⚡|🌀/.test(z[0]):/🌸|🛫|🙏/.test(z[0])).filter(z=>!/🌸/.test(z[0])||((k==='spouse'||k==='total'||k==='luck')&&u.from<60)).filter(z=>!salSeen.has(z[1]));
    if(sw.length&&(k!=='money'||wantBad)){salSeen.add(sw[0][1]);s+=' '+({'🛫':'해외나 먼 곳으로 나갈 일도 생겨요.','🌸':'이성에게 인기가 많아져요.','⚡':'말다툼·사고·다칠 일도 조심하세요.','🌀':'돈 잃을 일이나 창피당할 일도 조심하세요.','🙏':'도와주는 귀한 사람이 나타나요.'}[sw[0][0]]||'');}
    return s;};
  const GL=[['아주 좋음','lv0'],['좋음','lv1'],['보통','lv2'],['조심','lv3']];
  const span=segs[segs.length-1].to-segs[0].from+1;
  const rg=u=>u.from+(u.to>u.from?'~'+u.to:'')+'세';
  const now=u=>age>=u.from&&age<=u.to;
  let h='<div class="life"><p class="lifeH">🗓️ '+(document.body.classList.contains('pro')?'평생 ':'앞으로의 ')+C.n+' 흐름 <span>(나이별)</span></p><div class="lifeBar">'+segs.map(u=>'<i class="'+GL[u.c][1]+(now(u)?' nw':'')+'" style="flex:'+(u.to-u.from+1)+'" title="'+rg(u)+'"></i>').join('')+'</div>';
  h+='<div class="lifeAx"><span>'+segs[0].from+'세</span><span>'+Math.round(segs[0].from+span/2)+'세</span><span>'+segs[segs.length-1].to+'세</span></div>';
  h+='<div class="lifeL">'+segs.map(u=>'<div class="lifeR'+(now(u)?' nw':'')+'"><b>'+rg(u)+(now(u)?' <em>지금</em>':'')+'</b><span class="lp '+GL[u.c][1]+'">'+GL[u.c][0]+'</span><p>'+textOf(u)+'<small class="proOnly"> · '+u.th.join('·')+' 기운</small></p></div>').join('')+'</div>';
  const best=segs.filter(u=>u.c===0).map(rg),bad=segs.filter(u=>u.c===3).map(rg);
  h+='<p class="note" style="margin:6px 0 0">대운(나이별 궁의 수)과 이 항목에 맞는 육친으로 계산한 참고용 흐름이에요.</p><p class="lifeSum">'+(best.length?'🌟 <b>가장 좋은 때</b> '+best.join(', '):'🌟 크게 튀는 때 없이 고른 편이에요')+(bad.length?'<br>⚠️ <b>조심할 때</b> '+bad.join(', '):'<br>⚠️ 크게 조심할 때는 없어요')+'</p></div>';
  return h;
}
function wbHtml(r,x,age){
  const w=Haeseok.wonbi(r,age,x.strong);const GL={2:['좋음','g2'],1:['무난·좋음','g1'],0:['보통','g0'],'-1':['주의','gm1']};const lab=g=>GL[g]||GL[0];
  const dir=p=>{const m=/\((.+)\)/.exec(PK[p]);return m?m[1]:'가운데';};
  let h='<p class="wbHead"><b>'+age+'세</b>는 홍국수 <b>'+NUM[w.X]+'</b>의 나이예요. '+(w.heav?'46세부터는 <b>천반</b>':'45세까지는 <b>지반</b>')+'에서 찾아요.</p>';
  h+='<p>'+(w.pals.length?'자리: '+w.pals.map(p=>PK[p]).join(', '):'이 판의 '+(w.heav?'천반':'지반')+'에 '+NUM[w.X]+'이(가) 없어요. 수의 기운만으로 봤어요.')+'</p>';
  const c=lab(w.g);h+='<p><span class="lp '+c[1]+'">'+c[0]+'</span> '+w.j.txt+'</p>';
  if(w.rels.length)h+='<p class="wbRel">작용 순서 (삼합 → 반합 → 육합 → 생 → 충극): '+w.rels.map(q=>q.type+' '+q.with.map(n=>NUM[n]).join('·')).join(' → ')+'</p>';
  h+='<table class="runs wbT"><tr><th>달</th><th>수</th><th>작용</th><th>흐름</th></tr>'+w.months.map(m=>{const c=lab(m.g);return '<tr><td>'+m.m+'월'+(m.which==='first'?'<small>선</small>':m.which==='second'?'<small>후</small>':'')+'</td><td>'+NUM[m.n]+'</td><td>'+m.txt.replace(/^\S+\s*/,'')+'</td><td class="'+c[1]+'">'+c[0]+'</td></tr>';}).join('')+'</table>';
  h+='<p class="note">원국비기 방식: 나이 끝자리 수(十은 0)를 45세까지 지반, 46세부터 천반에서 찾아요. 달은 그 수를 음력 1월로 두고 '+(w.heav?'수를 하나씩 줄여 가며(역행)':'수를 하나씩 늘려 가며(순행)')+' 붙이고, 11·12월은 1·2월과 같은 수예요. 같은 수의 두 달은 앞선 달(1·2월)이 합(없으면 생), 뒤 달(11·12월)이 그다음 순서(생, 없으면 충극)로 갈려요. 짝이 되는 수는 동처(사주가 놓인 궁·世궁·중궁)의 수 '+w.dong.map(n=>NUM[n]).join('·')+'예요. 46세 이후 역행을 "수가 줄어드는 방향"으로 본 것과 좋음·주의 판정 점수는 앱의 해석이에요.</p>';
  return h;
}
function wbDayHtml(r,x,ds){
  try{const [y,m,d]=ds.split('-').map(Number);const o=Haeseok.wonbiDay(r,y,m,d,x.strong);const GL={2:['좋음','g2'],1:['무난·좋음','g1'],0:['보통','g0'],'-1':['주의','gm1']};const c=GL[o.g]||GL[0];
    const JQK={立春:'입춘',惊蛰:'경칩',清明:'청명',立夏:'입하',芒种:'망종',小暑:'소서',立秋:'입추',白露:'백로',寒露:'한로',立冬:'입동',大雪:'대설',小寒:'소한'};
    return '<p><span class="lp '+c[1]+'">'+c[0]+'</span> <b>'+m+'월 '+d+'일</b>은 '+o.age+'세, 절기로 '+o.idx+'월('+(JQK[o.jie]||o.jie)+' '+o.jieYmd.slice(5).replace('-','/')+'부터 '+(o.days+1)+'일째)이라 그 달의 수 '+NUM[o.mn]+'에서 '+(o.heav?'하루씩 줄여':'하루씩 늘려')+' 이날의 수는 <b>'+NUM[o.n]+'</b>. '+o.txt+'</p>';}
  catch(e){return '<p class="note">이 날짜는 계산할 수 없어요.</p>';}
}
function deepHtml(r,x){
  const H=Haeseok,EK={水:'수',火:'화',木:'목',金:'금',土:'토'},COL={水:'검정·파랑',木:'초록',火:'빨강·분홍',土:'노랑·황토',金:'흰색·은색'};
  const PALC={1:'중남(가운데 자식) 자리 — 소통·조율·끈기',9:'중녀 자리 — 소통·조율·끈기',3:'장남 자리 — 추진력·리더십',4:'장녀 자리 — 추진력·리더십',8:'소남 자리 — 천진함·순수함',7:'소녀 자리 — 천진함·순수함',6:'부친 자리 — 근엄·강직·책임',2:'모친 자리 — 보살핌·포용',5:'중궁 — 중심'};
  const ok=v=>v?'✅':'❌',w=x.wang||{};
  let h='<p><b>① 世의 왕쇠</b> · '+x.strongKo+'</p><p class="dpRow">'+ok(w.geo)+' 거왕(자리) '+ok(w.seung)+' 승왕(달) '+ok(w.susaeng)+' 수생·겸왕(천반) — 셋 중 둘 이상이면 왕이에요.</p>';
  const YK={父:'인성(父)',兄:'비겁(兄)',孫:'식상(孫)',財:'재성(財)',官:'관성(官)',鬼:'편관(鬼)'};
  h+='<p><b>② 용신·진용</b> · 용신은 <b>'+(YK[x.yong]||x.yong)+'</b>이에요('+(x.strong==='weak'?'世가 약하면 인성을 써요':'世가 왕하면 재·관·손 중 왕한 것을 써요')+').</p>';
  const J=H.jinyong(r,x.yong);
  if(J.cand.length){h+='<p>진용 후보: '+J.cand.map(c=>'<b>'+NUM[c.n]+'('+c.k+')</b> — '+c.q.type+(c.q.with?'('+c.q.with.map(n=>NUM[n]).join('·')+')':'')+'으로 용신 '+EK[J.yE]+' 기운을 왕성하게 해요').join('; ')+'</p>';
    const c=J.cand[0],pp=c.pals[0];if(pp)h+='<p>🍀 개운: <b>'+PK[pp]+'</b>을 취해요 — '+(pp===5?'집·가게의 한가운데를 밝고 단정하게':(PALC[pp]||'')+'의 태도로, 방향은 '+(/\((.+)\)/.exec(PK[pp])||['',''])[1]+'쪽')+', 색은 '+COL[EL4(c.n)]+'.</p>';}
  else h+='<p>동처에서 용신을 더 왕성하게 하는 합이 보이지 않아 진용 후보가 없어요. 용신 자체를 쓰면 돼요.</p>';
  const TC=H.touchul(r);if(TC.length)h+='<p><b>중궁 투출</b> · '+TC.map(t=>'중궁의 '+NUM[t.from]+'에서 '+NUM[t.to]+'이(가) 투출돼 동처로 함께 봐요').join(', ')+'</p>';
  const JD=H.junDong(r);h+='<p><b>준동</b> · '+(JD.length?JD.map(j=>PK[j.p]+'의 '+NUM[j.n]+'·'+NUM[j.h]+'(겸왕, '+j.why+')').join(', ')+' — 사지·중궁처럼 동한 것으로 함께 풀이해요.':'겸왕하면서 왕한 외궁 수가 없어 준동은 없어요.')+'</p>';
  const M=H.missingLq(r);
  h+='<p><b>③ 없는 육신</b> · '+(M.length?M.map(m=>m.ko+'이(가) 동처에 없어 '+(m.sub?'<b>'+m.subKo+'</b>이(가) 대신해요':'대신할 육신도 없어요')).join(' / '):'동처에 다섯 육신이 모두 있어요.')+'</p>';
  const SL=H.sals(r);
  h+='<p><b>④ 살</b> · '+(SL.length?'':'동처에 七五九 삼살, 三二九 삼형살, 화금상전, 자형·육파가 보이지 않아요.')+'</p>'+SL.map(q=>'<p class="dpRow">'+(q.bad?(q.light?'▫️':'⚠️'):'🌟')+' <b>'+q.name+'</b> · '+q.txt+'</p>').join('');
  const SS0=H.salsung(r),SS=[];SS0.forEach(q=>{const o=SS.find(z=>z.base===q.base&&z.br===q.br);if(o){o.lab='년지·일지';o.dbl=true;if(o.base==='역마')o.nm='역마';}else SS.push(Object.assign({},q));});
  h+='<p><b>⑤ 살성 궁</b> (년지·일지 기준)</p><table class="runs dpT"><tr><th>살</th><th>기준</th><th>궁</th><th>그 지지의 수(육친)</th></tr>'+SS.map(q=>'<tr><td>'+(q.dbl?'쌍':'')+q.nm+'</td><td>'+q.lab+'</td><td>'+PK[q.pal]+'</td><td>'+NUM[q.n]+'('+(q.k==='世'?'세':q.k)+')'+(q.tags.length?' · '+q.tags.join(','):'')+'</td></tr>').join('')+'</table>';
  h+='<p class="dpRow">🐎 <b>마궁(=천마)</b> · '+[...new Set(SS.filter(q=>q.base==='역마').map(q=>PK[q.pal]))].join(', ')+'</p>'+['도화','역마','겁살','망신'].map(n=>'<p class="dpRow"><b>'+n+'</b> · '+SS.find(q=>q.base===n).mean+'</p>').join('')+(SS.some(q=>q.dbl)?'<p class="dpRow">‘쌍’은 년지와 일지 기준이 겹친 것으로, 작용이 배가 돼요.</p>':'');
  h+='<p class="note">전통 홍연기문 원리로 본 부분이에요. 동처는 사주가 놓인 궁·世궁·중궁(암장 포함)·준동으로, 살성은 년지·일지의 12신살로 계산했어요. 참고용 풀이예요.</p>';
  return h;
}
const EL4=n=>['水','火','木','金','土'][(n-1)%5];
function renderReading(r){
  const x=Haeseok.interpret(r,r.input.sex,ageNow(r));
  try{const EK={水:'수',火:'화',木:'목',金:'금',土:'토'};const hp=r.seHeavPal;
    let t='🌀 <b>세기(世氣)</b> · 世는 '+PK[r.sePal]+'의 지반 '+NUM[r.se]+'이고, 천반의 같은 수 자리('+PK[hp]+')로 올라가 함께 나를 나타내요.';
    if(r.heavN[hp]!==r.se)t='🌀 <b>세기(世氣)</b> · 世는 '+PK[r.sePal]+'의 지반 '+NUM[r.se]+'이에요. 천반에 같은 수가 없어서 같은 오행의 '+NUM[r.heavN[hp]]+'('+PK[hp]+')를 세기 자리로 대신 봤어요. 이 대체 규칙은 앱이 정한 규칙이에요.';
    const hs=Haeseok.relations(r,r.se).filter(q=>q.type==='삼합'||q.type==='육합');
    if(hs.length)t+=' 세궁 수가 동처의 '+hs.map(q=>q.with.map(n=>NUM[n]).join('·')+'와 '+q.type).join(', ')+'을 이뤄 세기가 <b>'+[...new Set(hs.map(q=>EK[q.el]))].join('·')+'</b> 기운으로 바뀌어 작용할 수 있어요(삼합이 먼저예요).';
    x.S.total.push(t);}catch(e){console.error(e);}
  {const I=r.input||{},a=ageNow(r),pl=profLine(I,a,x.yong,false);if(pl&&x.SH&&x.SH.job){x.SH.job[0]=pl.n+(c=>{const v=c.charCodeAt(0)-0xAC00;return v>=0&&v%28&&v%28!==8?'으로':'로';})(pl.n.slice(-1))+' 보면, '+pl.t+'.';
      const WH={biz:'가게를 넓히거나 새로 벌이기 좋은 때는 ',stu:'진로를 정하고 크게 도전하기 좋은 때는 ',seek:'취업 운이 센 때는 ',ret:'새 활동을 시작하기 좋은 때는 ',home:'새 활동을 시작하기 좋은 때는 '}[I.job||(lifeCtx(I,a).rest?'ret':'')];
      if(WH)x.SH.job=x.SH.job.map(t=>t.replace(/^(<b>[^<]+<\/b>)에 이직·창업·승진을 노려 보세요\.$/,WH+'$1예요.'));}
    const kl=kidLine(I,a,x.SC&&x.SC.child,false);if(kl&&x.SH){x.SH.child=[kl+'.'].concat(I.kid==='N'?[]:(x.SH.child||[]).slice(1));}}
  const T={total:'총평',char:'성격',money:'재물',job:'직업·적성',spouse:'배우자',child:'자녀',health:'건강',luck:'대운 흐름',lucky:'🍀 행운 처방'};
  {const I=r.input||{},cx=lifeCtx(I,ageNow(r));if(cx.married&&!cx.single)T.spouse='부부';if(I.kid==='N'&&ageNow(r)>=50)T.child='아랫사람·조카';const jn={biz:'사업',stu:'공부·진로',seek:'취업',ret:'일·활동',home:'살림·활동'}[I.job||(cx.rest?'ret':'')];if(jn)T.job=jn;}
  const star=n=>n?'<span class="rdStar">'+'★'.repeat(n)+'<i>'+'★'.repeat(5-n)+'</i></span>':'';
  let h='<h2>📜 종합 풀이</h2><span class="badge">'+(x.strong==='weak'?'도움받아 크는 사람':'스스로 길을 내는 사람')+' · '+({財:'돈·실속',官:'일·자리',鬼:'일·자리',父:'문서·배움',孫:'재능·새 일',兄:'사람',世:'내 힘'}[x.yong]||'')+'이 복</span>';
  try{const HL=x.HL||{},cr=x.curRun,st=v=>String(v||'').replace(/^[^\s가-힣「]+\s*/,'');
    const bat=w=>{const c=String(w).replace(/[^가-힣]/g,'').slice(-1);return c&&((c.charCodeAt(0)-0xAC00)%28)?'이에요':'예요';};
    const L=[];if(HL.char)L.push('🙂 <b>자네는</b> · '+st(HL.char)+'일세');
    if(HL.money)L.push('💰 <b>돈</b> · '+st(HL.money));{let jt=st(HL.job);try{const g=JOBS.pick(r).top[0],a=ageNow(r); // '나한테 맞는 일'과 같은 묶음으로 말함
      jt={관성:'조직에서 자리로 승부하는 관리자형',인성:a>=55?'쌓아 온 경험과 노하우로 인정받는 실속형':'배운 것과 자격으로 인정받는 전문가형',식상:'손재주와 말솜씨로 먹고사는 재주꾼형',재성:'돈 흐름을 읽고 굴리는 장사꾼형',비겁:'내 판에서 실력으로 승부하는 독립형'}[g]||jt;}catch(e){}
      if(jt)L.push('💼 <b>일</b> · '+jt);}
    if(cr)L.push('⏳ <b>지금('+Math.max(cr.from,ageNow(r))+(cr.to>Math.max(cr.from,ageNow(r))?'~'+cr.to:'')+'세)</b> · '+cr.theme+'의 시기고, 흐름은 <b>'+(cr.g>=2?'좋네':cr.g>=1?'괜찮은 편일세':cr.g<=-1?'조심할 때일세':'보통일세')+'</b>');
    {const I=r.input||{},a=ageNow(r),pl=profLine(I,a,x.yong,true);if(pl)L.push(pl.e+' <b>'+pl.n+'</b> · '+pl.t);
      const cx=lifeCtx(I,a);if(cx.married&&!cx.single){const sc=x.SC&&x.SC.spouse;L.push('🏡 <b>부부</b> · '+(sc>=4?'금실이 좋은 짝일세':sc&&sc<=2?'서로 한발씩 물러서야 오래가네':'무난한 짝일세. 마음을 자주 표현하게'));}
      const kl=kidLine(I,a,x.SC&&x.SC.child,true);if(kl)L.push('👶 <b>'+(I.kid==='N'&&a>=50?'아랫사람':'자식')+'</b> · '+kl);}
    if(HL.luck)L.push('🧭 <b>지금 할 일</b> · '+st(HL.luck));
    if(L.length)h+='<div data-sec="sum" class="bub dk rdTalk"><span class="av"></span><div><p class="ansV"><b>허허, '+(myName()?jane()+'를 ':'')+'한마디로 정리해 주겠네.</b></p>'+L.map(t=>'<p>'+t+'</p>').join('')+'<p class="note">궁금한 게 있으면 위에서 이 도깨비한테 그냥 물어보게.</p></div></div>';}catch(e){console.error(e);}
  const sec=k=>'<div data-sec="'+k+'" class="rdSec'+(k==='total'?' top':k==='lucky'?' lucky':'')+'"><h4>'+T[k]+'</h4>'+star(x.SC&&x.SC[k])+(x.HL&&x.HL[k]?'<p class="rdHL">'+x.HL[k]+'</p>':'')+(x.SH&&x.SH[k]&&x.SH[k].length?'<div class="sh">'+x.SH[k].map(s=>'<p>'+s+'</p>').join('')+'</div>':'')+lifeHtml(x,k,r.input.sex,ageNow(r))+x.S[k].map(t=>'<p'+(/^📌/.test(t)?' class="note"':'')+'>'+t+'</p>').join('')+'</div>';
  for(const k of Object.keys(T)){if(k==='lucky'||!x.S[k]||!x.S[k].length)continue;h+=sec(k);}
  const gc=g=>g>=2?['g2','좋음']:g>=1?['g1','무난·좋음']:g<=-1?['gm1','주의']:['g0','보통'];
  h+='<div data-sec="deep" class="rdSec"><h4>🔎 원리 풀이</h4><p class="rdHL">왕쇠·용신·진용·없는 육신·살·살성을 근거와 함께</p>'+deepHtml(r,x)+'</div>';
  {const a0=ageNow(r);h+='<div data-sec="wonbi" class="rdSec"><h4>🗓️ 나이·달 보기</h4><p class="rdHL">원명국 수만으로 그 나이와 달의 일을 짚어 봐요</p><label class="wbSel">나이 <select id="wbAge">'+Array.from({length:90},(_,i)=>i+1).filter(a=>a>=a0).map(a=>'<option'+(a===a0?' selected':'')+'>'+a+'</option>').join('')+'</select> 세</label><div id="wbOut">'+wbHtml(r,x,a0)+'</div><h4 style="margin-top:14px">📆 하루 일운</h4><label class="wbSel">날짜 <input type="date" id="wbDay" value="'+(()=>{const t=new Date(),P=v=>String(v).padStart(2,'0');return t.getFullYear()+'-'+P(t.getMonth()+1)+'-'+P(t.getDate());})()+'"></label><div id="wbDayOut">'+wbDayHtml(r,x,(()=>{const t=new Date(),P=v=>String(v).padStart(2,'0');return t.getFullYear()+'-'+P(t.getMonth()+1)+'-'+P(t.getDate());})())+'</div><p class="note">하루 일운: 절기로 바뀌는 달의 첫날(절입일)을 그 달의 수로 두고, 45세까지는 하루에 수를 하나씩 늘리고(순행) 46세부터는 줄여요(역행). 판정은 그날 수의 합·생·충극 작용으로 봐요.</p></div>';}
  h+='<div data-sec="luck" class="rdRuns"><h4>대운표</h4><table class="runs"><tr><th>나이</th><th>궁</th><th>수·육친</th><th>중심 주제</th><th>흐름</th></tr>';
  const DKr={休門:'휴문',生門:'생문',傷門:'상문',杜門:'두문',景門:'경문',死門:'사문',驚門:'경문(驚)',開門:'개문'},GKr={生氣:'생기',天宜:'천의',絶體:'절체',遊魂:'유혼',禍害:'화해',福德:'복덕',絶命:'절명',歸魂:'귀혼'};
  const SSr=Haeseok.salsung(r),salAt=q=>[...new Set(SSr.filter(z=>z.pal===q).map(z=>z.base==='역마'?'마궁':z.base==='도화'?'도궁':z.base==='겁살'?'겁궁':'망궁'))];
  const aR=ageNow(r);for(const u of x.runs){if(u.to<aR)continue;const uf=Math.max(u.from,aR);const c=gc(u.g);const sl=salAt(u.gp);h+='<tr'+(u===x.curRun?' class="now"':'')+'><td>'+uf+(u.to>uf?'~'+u.to:'')+'</td><td>'+PN[u.p]+(u.lv==='천반'?'(天)':'')+'</td><td>'+NUM[u.n]+' '+u.k+'</td><td>'+u.theme+'<small class="mRel">'+(DKr[u.door]||'')+(u.gua?'·'+GKr[u.gua]:'')+(u.gp!==u.p?' ('+PN[u.gp]+' 지반 기준)':'')+(sl.length?' · '+sl.join('·'):'')+'</small></td><td class="'+c[0]+'">'+c[1]+'</td></tr>';}
  h+='</table></div>'+(x.S.lucky&&x.S.lucky.length?sec('lucky'):'')+'<p class="note" data-sec="total">이 풀이는 홍국수의 생극·합충과 世의 강약을 규칙으로 판단해 자동으로 만든 참고용이에요. 실제 감정은 삼합·삼형·신살·동처 관계를 함께 봐야 해서 전문가 풀이와 다를 수 있어요.</p>';
  $('reading').innerHTML=softTone(fitProf(h));
  {const sel=$('wbAge');if(sel)sel.addEventListener('change',()=>{$('wbOut').innerHTML=wbHtml(r,x,+sel.value);if(window.__hangulize)window.__hangulize($('wbOut'));});
   const dd=$('wbDay');if(dd)dd.addEventListener('change',()=>{if(!dd.value)return;$('wbDayOut').innerHTML=wbDayHtml(r,x,dd.value);if(window.__hangulize)window.__hangulize($('wbDayOut'));});}
  try{document.querySelectorAll('#mnGrid .ms').forEach(el=>{const k=el.dataset.s,n=x.SC&&x.SC[k];el.textContent=n?'★'.repeat(n)+'☆'.repeat(5-n):'';});}catch(e){}
}

// 도깨비 말투에서는 '나/내'를 '자네'로
const toJane=h=>nameize(h.replace(/(^|[\s>(·,])내 (힘|편|일|칸|기운|마음|몫|자리|계획)/g,'$1자네 $2').replace(/(^|[\s>(·,])나와 /g,'$1자네와 ').replace(/(^|[\s>(·,])내가 /g,'$1자네가 '));
function renderYear(r){
  const o=yInfo.out,b=yInfo.base;
  let h='<h2>'+yearSel+'년 운세</h2><span class="badge">'+r.pillars[0]+'년 · '+ageNow(base)+'세 · '+b.strongKo+'</span>';
  const proY=false; // 올해 운세는 전문가 보기여도 쉬운 말로 짧게
  const nowM=(()=>{try{const l=Solar.fromDate(new Date()).getLunar();return l.getYear()===yearSel?Math.abs(l.getMonth()):0;}catch(e){return 0;}})();
  const futM=t=>{const m=/^(좋은|조심할) 달은 음력 (.+)이에요\.$/.exec(t);if(!m)return t;const L=m[2].split('·').map(x=>parseInt(x)).filter(x=>!nowM||x>=nowM);if(!L.length)return '';if(proY)return m[1]+' 달은 음력 '+L.map(x=>x+'월').join('·')+'이에요.';const S=L.map(x=>{const t=smon(yearSel,x),n=new Date();if(t.y===n.getFullYear()&&t.m===n.getMonth()+1)return '이번 달('+t.m+'월)';return (t.y>yearSel?'내년 ':'')+t.m+'월';});return m[1]+' 달은 '+S.join('·')+'이에요.';};
  {const T0=(o.totalE||o.total).map(futM).filter(Boolean),mo=T0.filter(t=>/달은 /.test(t)),tx=T0.filter(t=>!/달은 /.test(t));
    h+='<h4>한 해 총운</h4><p>'+tx.join(' ')+'</p>'+(mo.length?'<p><b>'+mo.map(t=>t.replace(/ 달은 /,' 달: ').replace(/이에요\.$/,'')).join(' · ')+'</b></p>':'');}
  const FT={재물:'money',직장:'promo',문서:'estate',건강:'health',이성:'love',배우자:'couple',부부:'couple',자녀:'child',사람:'people'};
  h+='<h4>분야별</h4>'+(proY||!o.fieldE?o.field:o.fieldE).map(t=>{const i=t.indexOf(' · '),lab=t.slice(0,i),tk=FT[lab];let sc='';
    if(tk&&window.__scoreOf){const v=window.__scoreOf(tk,yearSel);if(v!=null)sc=sceneOf(tk,v>=0.95?1:v>=0.37?0.5:0,yearSel+lab);}
    return '<p><b>'+lab+'</b> · '+t.slice(i+3)+(sc?'<br><span class="scene2">🎬 '+sc+'</span>':'')+'</p>';}).join('');
  h+='<h4>'+(proY?'행년 (그해의 큰일)':'올해 가장 큰 일')+'</h4>'+(proY||!o.hangE?o.hang:o.hangE).map(t=>'<p>'+t+'</p>').join('');
  const gc=g=>g>=2?['g2','좋음']:g>=1?['g1','무난·좋음']:g<=-1?['gm1','주의']:['g0','보통'];
  // 달별 운: 앞으로 좋은 달 중 가장 센 3달만, 한두 단어로
  {const MK={財:['💰','돈 들어옴'],官:['🏅','승진·인정'],父:['📜','계약·문서'],孫:['🌱','새 일·재능'],兄:['🤝','귀인·모임'],鬼:['🌿','건강 회복'],世:['🔥','기운 상승']};if(ageNow(base)>=60)MK.官=['🏅','인정·대접'];
    let cand=o.months.filter(m=>!(nowM&&m.m<nowM)).map(m=>({...m,ly:yearSel,i:m.m}));
    if(cand.length<12){try{const n1=Haeseok.yearly(sinsu(yearGZ(yearSel+1)),base.input.sex,ageNow(base)+1).out.months;cand=cand.concat(n1.slice(0,12-cand.length).map(m=>({...m,ly:yearSel+1,i:12+m.m})));}catch(e){}}
    const pool=cand.filter(m=>m.g>=1).sort((a,b)=>b.g-a.g||a.i-b.i),top=[];
    for(const m of pool){if(top.length>=3)break;if(!top.some(x=>x.k===m.k))top.push(m);}
    for(const m of pool){if(top.length>=3)break;if(!top.includes(m))top.push(m);}
    top.sort((a,b)=>a.i-b.i);
    h+='<h4>좋은 달 BEST 3</h4>'+(top.length?'<div class="mTop">'+top.map(m=>{const k=MK[m.k]||['✨','좋은 흐름'];const t=smon(m.ly,m.m),n=new Date();const lab=(t.y===n.getFullYear()&&t.m===n.getMonth()+1)?'이번 달':(t.y>n.getFullYear()&&yearSel===n.getFullYear()?'내년 ':'')+t.m+'월';
      return '<div class="mT"><b class="mTm">'+lab+'</b><span class="mTe">'+k[0]+'</span><b class="mTk">'+k[1]+'</b></div>';}).join('')+'</div>':'<p>올해 남은 달은 고르게 무난하네. 날을 골라 쓰면 되네.</p>');}
  if(yearSel!==new Date().getFullYear())h=h.replace(/올해는/g,yearSel+'년은').replace(/올해가/g,yearSel+'년이').replace(/올해의/g,yearSel+'년의').replace(/올해/g,yearSel+'년');
  $('reading').innerHTML=toJane(hage(softTone(fitProf(h)).replace(/(<\/h2>(?:<span class="badge">[^<]*<\/span>)?)/,'$1'+'<p class="dkOpen">'+yearSel+'년 '+jane()+' 운을 방망이로 두드려 보세. 뚝딱! 한 해가 이렇게 나오네.</p>'+(window.__yearCard?window.__yearCard(yearSel):''))));
}

function renderDay(){
  const {x,y,m,d,cache}=dInfo;const gc=g=>g>=1.5?['g2','좋음']:g>=0.5?['g1','무난·좋음']:g<=-1?['gm1','주의']:['g0','보통'];
  const c=gc(x.d.g);const l=x.lunar;
  let h='<h2>☀️ '+y+'.'+m+'.'+d+' 일진</h2><span class="badge">'+x.d.gz+'일 · 음력 '+Math.abs(l.getMonth())+'.'+l.getDay()+' · '+c[1]+'</span>';
  // 계산 설명은 빼고 그날 뜻만 쉬운 말로
  const easyL=x.d.lines.map(t=>{if(/홍국수로 바꾸면/.test(t))return t.replace(/^.*?에 해당해요\. /,'');if(/^일진 천간/.test(t))return '';
    const m=/그날 (.+?) 쪽 일이 눈에 띄어요/.exec(t);if(m){if(m[1]==='돈·실속'&&/^(兄|鬼)$/.test(x.d.k))return '그날은 돈 나갈 일이 눈에 잘 띄니 지갑을 단단히 하세요.';if(m[1]==='걱정거리'&&x.d.g>=0.5)return '좋은 날이지만 작은 걱정거리 하나는 끼어 있으니 한 번 더 살피세요.';return '그날은 '+m[1]+' 쪽 일이 눈에 잘 들어와요.';}
    return t.replace(/^(?:일진이 世와 (?:육합|충)이라|태어난 날의 지지\([^)]*\)와 충하는 날이라|그날 자리가 공망이라) /,'');}).filter(Boolean);
  // 그날 운 중 가장 두드러진 한 가지를 빨간 글씨로 크게(기억에 남게)
  {const D=x.d,K={財:['💰','돈 냄새 나는 날!','미뤄 둔 돈 얘기·거래는 오늘 꺼내게.'],父:['📜','도장 찍기 좋은 날!','계약·서류·윗사람 부탁은 오늘 하게.'],兄:['👛','지갑 단속하는 날!','어울리되 한턱·보증·돈 빌려주기는 오늘 하지 말게.'],孫:['🌱','첫발 떼는 날!','미뤄 둔 일을 오늘 시작하게.'],官:['🏅','인정받는 날!','맡은 일 하나를 오늘 확실히 끝내게.'],鬼:['🛑','몸조심·말조심하는 날!','큰 결정과 무리한 일정은 내일로 미루게.']};
    let P=K[D.k]||K.孫;if(D.rw&&D.rw.includes('충')||D.zchong)P=['⚡','계획이 틀어지기 쉬운 날!','약속이 바뀌어도 웃고 넘기면 오히려 일이 풀리네.'];else if(D.rw&&D.rw.includes('육합')&&D.g>=0.5)P=[P[0],P[1].replace(/!$/,'')+' — 술술 맞아떨어지네!',P[2]];
    if(D.kong)P=[P[0],P[1],P[2]+' 다만 기대는 반만 하게.'];
    const n0=new Date(),td=n0.getFullYear()===y&&n0.getMonth()+1===m&&n0.getDate()===d,W=t=>td?t:t.replace(/오늘/g,'이날');
    h+='<div class="dayHit"><small>'+W('오늘 이것 하나만 기억하게')+'</small><b>'+P[0]+' '+P[1]+'</b><span>'+W(P[2])+'</span></div>';}
  h+='<p class="ansV">'+x.d.gz+'일 · '+c[1]+'</p>'+easyL.map(t=>'<p>'+t+'</p>').join('');
  h+='<h4>'+y+'년 '+m+'월 일진 달력</h4><div class="cal">'+['일','월','화','수','목','금','토'].map(w=>'<div class="wd">'+w+'</div>').join('');
  const first=new Date(y,m-1,1).getDay(),last=new Date(y,m,0).getDate();
  for(let i=0;i<first;i++)h+='<div></div>';
  for(let dd=1;dd<=last;dd++){const z=dayInfo(y,m,dd,cache);const g=z.d.g;const cls=g>=1.5?'c2':g>=0.5?'c1':g<=-1?'cm':'';
    h+='<button class="'+cls+(dd===d?' sel':'')+'" data-d="'+dd+'">'+dd+'<small>'+z.d.gz+'</small></button>';}
  h+='</div><p class="note">진한 초록 = 좋은 날, 연한 초록 = 무난한 날, 분홍 = 조심할 날이에요. 날짜를 누르면 그날 운이 나와요.</p>';
  $('reading').innerHTML=toJane(hage(softTone(fitProf(h)).replace(/(<\/h2>(?:<span class="badge">[^<]*<\/span>)?)/,'$1'+'<p class="dkOpen">오늘 하루는 어떤가, 방망이로 한번 두드려 보세. 뚝딱!</p>')));
  $('reading').querySelectorAll('.cal button').forEach(b=>b.addEventListener('click',()=>{const p=v=>String(v).padStart(2,'0');$('ild').value=y+'-'+p(m)+'-'+p(+b.dataset.d);show();}));
}

const GM_TYPES={
  ESTJ:['⛰️','큰 산 같은','지휘관형'],ESTP:['⚡','번개 같은','도전가형'],ESFJ:['🌞','햇살 같은','살림꾼형'],ESFP:['🎆','불꽃놀이 같은','분위기 메이커형'],
  ENTJ:['🔥','횃불 같은','리더형'],ENTP:['🌪️','회오리 같은','아이디어형'],ENFJ:['🌈','무지개 같은','이끄미형'],ENFP:['🌸','봄꽃 같은','자유영혼형'],
  ISTJ:['🪨','바위 같은','원칙주의형'],ISTP:['⚔️','칼날 같은','해결사형'],ISFJ:['🌾','논밭 같은','수호자형'],ISFP:['🍃','잎새 같은','예술가형'],
  INTJ:['🌙','달빛 같은','전략가형'],INTP:['💧','깊은 물 같은','탐구자형'],INFJ:['⭐','별빛 같은','선견자형'],INFP:['🫧','맑은 샘물 같은','이상가형']};
function renderType(r){
  if(yInfo||dInfo){$('typecard').style.display='none';$('fourcard').style.display='none';return;}
  $('typecard').style.display='';$('fourcard').style.display='';
  const t=Saju4.personality(r.pillars,r);
  const TY=GM_TYPES[t.code]||['🔮','나만의','유형'];
  let h='<h2>💖 사주로 본 나의 기질</h2><span class="badge">사주 여덟 글자로 본 타고난 기질</span>';
  h+='<div class="tp tp2"><span class="tyEm">'+TY[0]+'</span><span class="tyName"><small>'+TY[1]+'</small>'+TY[2]+'</span></div>';
  h+=t.axes.map(a=>{const l=a.side==='a';const w=a.pct;const A=a.a.replace(/^[A-Z] /,''),B=a.b.replace(/^[A-Z] /,'');return '<div class="ax"><span class="'+(l?'on':'')+'">'+A+'</span><span class="bar"><i style="'+(l?'left:0;width:'+w+'%':'right:0;width:'+w+'%')+'"></i></span><span class="'+(!l?'on':'')+'">'+B+'</span></div>';}).join('');
  h+='<h4>성격</h4><p>'+t.core+'</p>';
  h+='<h4>연애 스타일</h4><p>'+t.love+'</p>';
  h+='<h4>일하는 스타일</h4><p>'+t.work+'</p>';
  h+='<h4>잘 맞는 사람</h4><p>'+t.match.map(c=>GM_TYPES[c]?GM_TYPES[c][0]+' '+GM_TYPES[c][1]+' '+GM_TYPES[c][2]:c).join(', ')+'과 서로 부족한 점을 채워 줘요. '+t.matchEl+'</p>';
  h+='<h4>한마디 조언</h4><p>'+t.advice+'</p>';
  h+='<p class="note">심리 검사 결과가 아니라, '+t.whyEl+'의 분포와 다섯 가지 힘(경쟁·재능·돈·직장·도움)을 네 가지 성향으로 바꿔 풀어 본 도깨비 사주만의 기질 유형이에요. 참고로 비슷한 성격 유형 코드는 '+t.code+'예요.</p>';
  $('typecard').innerHTML=h;
  const F=Saju4.fourPillars(r.pillars);
  let f='<h2>🏛️ 4주 풀이</h2><span class="badge">년주 · 월주 · 일주 · 시주</span>';
  for(const x of F){f+='<div class="pl"><div class="t"><span class="gz">'+x.gz+'</span><b>'+x.name+'</b><span class="rl">'+x.ko+' · '+x.role+'</span></div>';
    f+='<div class="chips">천간 '+x.sg+' · 지지 '+x.sz+' · 12운성 '+x.un+'</div>'+x.lines.filter(Boolean).map(t=>'<p>'+t+'</p>').join('')+'</div>';}
  f+='<p class="note">십신은 일간(태어난 날의 천간)을 기준으로, 지지는 본기(대표 천간)로 봤어요.</p>';
  $('fourcard').innerHTML=f;
}

function showDetail(p,curPal){
  const r=cur;if(!r)return;
  document.querySelectorAll('.cell').forEach(c=>c.classList.toggle('sel',+c.dataset.p===p));
  const el=n=>EL_KO[Gimun.EL(n)];
  let h='<h3>'+PN[p]+' · '+PK[p]+'</h3>';
  {const PI={4:['화궁','손위풍(巽爲風)','유순·공손·장녀','辰巳월 · 음력 3·4월 · 청명·입하','동남'],9:['화궁','이위화(離爲火)','떼어 놓다·가르다·끊다·나누다·헤어짐·물러남·떠나감·배반·반작용·중녀','午월 · 음력 5월 · 망종(하지)','남'],2:['금궁','곤위지(坤爲地)','땅·대지·포용·흡수·모친','未申월 · 음력 6·7월 · 소서·입추','서남'],3:['목궁','진위뢰(震爲雷)','벼락·천둥·떨다·움직임·놀람·두려움·성냄·지진·장남','卯월 · 음력 2월 · 경칩','동'],5:['토궁','중궁(中宮)','가운데·중심','',''],7:['금궁','태위택(兌爲澤)','빛남·기름지다·바꾸다·기쁨·지름길·소녀','酉월 · 음력 8월 · 백로','서'],8:['목궁','간위산(艮爲山)','어긋남·거스르다·그침·어려워하다·소남','寅丑월 · 음력 1·12월 · 소한·입춘','동북'],1:['수궁','감위수(坎爲水)','구덩이·험난·험하다·중남','子월 · 음력 11월 · 동지','북'],6:['수궁','건위천(乾爲天)','하늘·임금·부친','戌亥월 · 음력 9·10월 · 한로·입동','서북']}[p];
   if(PI)h+='<p class="tagline">'+PI[0]+' · '+PI[1]+' · '+PI[2]+(PI[3]?' · '+PI[3]:'')+(PI[4]?' · '+PI[4]:'')+'</p>';}
  h+='<p class="tagline">천반 '+(p===5?'':r.heavS[p]+' ')+NUM[r.heavN[p]]+'('+el(r.heavN[p])+') '+r.lqH[p]+' · 지반 '+r.earthS[p]+' '+NUM[r.earthN[p]]+'('+el(r.earthN[p])+') '+r.lqE[p]+'</p><p class="tagline">세부 육친 · 천반 '+Haeseok.subLq(r.heavN[p],r.se)+' · 지반 '+Haeseok.subLq(r.earthN[p],r.se)+'</p>';
  const tags=[...(r.tagE[p]||[]).map(t=>t+'(지반)'),...(r.tagH[p]||[]).map(t=>t+'(천반)')];
  if(tags.length)h+='<p><b>사주 글자</b> · '+tags.join(', ')+'</p>';
  if(p===r.sePal)h+='<p><b>世궁(나의 자리)</b> · '+PK[p]+'은 가족으로 치면 '+FAM[p]+'의 자리예요. 世의 홍국수는 '+NUM[r.se]+'('+el(r.se)+')예요.</p>';
  h+='<p><b>천반 '+r.lqH[p]+'</b> · '+LQ[r.lqH[p]]+'</p>';
  if(r.lqE[p]!==r.lqH[p])h+='<p><b>지반 '+r.lqE[p]+'</b> · '+LQ[r.lqE[p]]+'</p>';
  if(p!==5){
    h+='<p><b>'+r.door[p]+'</b> · '+DM[r.door[p]]+'</p>';
    h+='<p><b>'+r.gua[p]+'</b> · '+GU[r.gua[p]]+'</p>';
    h+='<p class="tagline">'+r.star[p]+' · '+r.god[p]+' · '+r.taiyi[p]+'</p>';
  }
  if(r.kong.has(p))h+='<p><b>공망</b> · 이 궁의 육친은 힘을 제대로 쓰지 못하는 것으로 봐요(왕하면 면공).</p>';
  const [e0,e1]=r.ageE[p],[h0,h1]=r.ageH[p];
  if(yInfo){const ms=Object.keys(MPAL).filter(m=>MPAL[m]===p);if(ms.length)h+='<p><b>월운</b> · 음력 '+ms.join('·')+'월은 이 궁의 천반 '+NUM[r.heavN[p]]+'('+r.lqH[p]+')로 봐요.</p>';if(yInfo.out.hangPal===p)h+='<p><b>행년궁</b> · 올해 큰일이 이 궁에서 드러나요.</p>';}
  else{const a0=base?ageNow(base):0,L=[[e0,e1],[h0,h1]].filter(([a,c])=>c>=a0&&a<=a0+5).map(([a,c])=>{const f=Math.max(a,a0),t=Math.min(c,a0+5);return (f===t?t:f+'~'+t)+'세';});if(L.length)h+='<p><b>이 칸이 힘을 받는 나이</b> · '+L.join(', ')+'</p>';}
  if(curPal&&curPal!==p)h+='<p class="tagline">올해 '+ageNow(r)+'세 대운은 '+PN[curPal]+'궁이에요. 그 칸을 눌러 보세요.</p>';
  $('detail').innerHTML=h;
}

$('board').addEventListener('click',e=>{const c=e.target.closest('.cell');if(c)showDetail(+c.dataset.p);});

function go(){
  const e=$('err');e.style.display='none';
  try{if(typeof Solar==='undefined')throw new Error('만세력 라이브러리를 불러오지 못했어요.');base=compute();show();$('out').scrollIntoView({behavior:'smooth'});}
  catch(err){e.textContent=err.message;e.style.display='block';}
}
$('go').addEventListener('click',go);
$('edit').addEventListener('click',()=>$('form').scrollIntoView({behavior:'smooth'}));
$('now').addEventListener('click',()=>{const n=new Date(),p=v=>String(v).padStart(2,'0');$('d').value=n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate());$('t').value=p(n.getHours())+':'+p(n.getMinutes());[...$('cal').children].forEach((x,i)=>x.classList.toggle('on',i===0));cal='S';go();});

// 저장
const KEY='hongmyeongguk.saved';
function loadSaved(){try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return [];}}
function drawSaved(){
  const list=loadSaved();$('savedWrap').style.display=list.length?'block':'none';
  $('saved').innerHTML=list.map((s,i)=>'<button data-i="'+i+'">'+(s.name||'이름 없음')+' '+s.d.slice(2)+'</button>').join('');
}
$('saved').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=loadSaved()[+b.dataset.i];
  $('nm').value=s.name;$('d').value=s.d;$('t').value=s.t;sex=s.sex;cal='S';$('adj').checked=s.adj!==false;profSet(s);
  [...$('sex').children].forEach(x=>x.classList.toggle('on',x.dataset.v===sex));[...$('cal').children].forEach((x,i)=>x.classList.toggle('on',i===0));go();});
$('save').addEventListener('click',()=>{if(!cur)return;const I=cur.input,p=v=>String(v).padStart(2,'0');
  const item={name:I.name,d:I.y+'-'+p(I.m)+'-'+p(I.d),t:p(I.h)+':'+p(I.mi),sex:I.sex,adj:$('adj').checked,mar:I.mar||'',kid:I.kid||'',job:I.job||''};
  const list=loadSaved().filter(s=>!(s.d===item.d&&s.t===item.t&&s.name===item.name));list.unshift(item);
  try{localStorage.setItem(KEY,JSON.stringify(list.slice(0,30)));$('save').textContent='저장했어요';setTimeout(()=>$('save').textContent='이 명국 저장',1500);}catch(e){$('save').textContent='저장할 수 없어요';}
  drawSaved();});

// ── 언제나 보이는 '처음으로' 단추: 생일 입력 화면으로 ──
(function(){const hb=document.createElement('button');hb.type='button';hb.id='homeBtn';hb.textContent='🏠 처음으로';document.body.appendChild(hb);
  hb.addEventListener('click',()=>{document.body.classList.remove('pgQa','pgMore');const b=$('mode')&&$('mode').querySelector('button[data-v="won"]');if(b&&mode!=='won')b.click();if(base)document.body.classList.remove('formOpen');else document.body.classList.add('formOpen'); // 사주를 넣었으면 입력 칸 없이 첫 화면(핵심 3가지)으로
window.scrollTo({top:0,behavior:'smooth'});});})();
// ── 매일 일진 알림 (앱으로 설치했을 때 동작) ──
const AL_KEY='hongmyeongguk.alarm';
const LN=(()=>{try{const C=window.Capacitor;if(!C||!(C.isNativePlatform&&C.isNativePlatform()))return null;return (C.Plugins&&C.Plugins.LocalNotifications)||(C.registerPlugin&&C.registerPlugin('LocalNotifications'))||null;}catch(e){return null;}})();
function alLoad(){try{return JSON.parse(localStorage.getItem(AL_KEY)||'null');}catch(e){return null;}}
function alStore(v){try{localStorage.setItem(AL_KEY,JSON.stringify(v));return true;}catch(e){return false;}}
function profileOf(I){const p=v=>String(v).padStart(2,'0');return {name:I.name,d:I.y+'-'+p(I.m)+'-'+p(I.d),t:p(I.h)+':'+p(I.mi),sex:I.sex,adj:I.adj.a!==0||I.adj.why.length>0,mar:I.mar||'',kid:I.kid||'',job:I.job||''};}
function baseFromProfile(pr){const [y,m,d]=pr.d.split('-').map(Number),[h,mi]=pr.t.split(':').map(Number);const ad=pr.adj?autoAdjust(y,m,d):{a:0,why:[]};const r=Gimun.calc(Solar,y,m,d,h,mi,{adjust:ad.a});r.input={y,m,d,h,mi,name:pr.name,sex:pr.sex,adj:ad,mar:pr.mar||'',kid:pr.kid||'',job:pr.job||''};return r;}
function buildNotifications(al,days,exact){
  const keep=base;base=baseFromProfile(al.profile);const cache={},out=[];
  const [hh,mm]=al.time.split(':').map(Number),now=new Date();
  let YG0=null;try{YG0=JSON.parse(localStorage.getItem('hongmyeongguk.yeogo')||'null');}catch(e){}
  try{
    for(let i=0;i<days;i++){
      const at=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,hh,mm,0);
      if(at<=now)continue;
      const y=at.getFullYear(),m=at.getMonth()+1,d=at.getDate(),x=dayInfo(y,m,d,cache);
      const g=x.d.g,grade=g>=1.5?'좋음':g>=0.5?'무난·좋음':g<=-1?'주의':'보통';
      const p=v=>String(v).padStart(2,'0');
      const ds=y+'-'+p(m)+'-'+p(d),yg=YG0&&YG0.d===al.profile.d?YG0.list.filter(z=>z.s===ds):[];const pre=yg.length?'🔨 도깨비 방망이 두드릴 달이 왔네! '+yg.map(z=>z.txt).join(' / ')+'\n':'';
      out.push({id:1000+i,title:(yg.length?'도깨비 방망이 달 · ':'')+(al.profile.name?al.profile.name+'님 ':'')+'오늘의 일진 · '+m+'월 '+d+'일 '+x.d.gz+'일 ('+grade+')',body:pre+x.d.summary,largeBody:pre+x.d.summary,schedule:{at,allowWhileIdle:true},isExactNotification:exact!==false,isExactMandatory:false,extra:{date:y+'-'+p(m)+'-'+p(d)}});
    }
  }finally{base=keep;}
  return out;
}
// 정해진 시각에 딱 오게: 안드로이드 '알람 및 리마인더'(정확한 알람) 허용이 있어야 함.
// 사용자가 직접 저장할 때만 허용 화면을 띄우고(ask), 앱을 열 때 자동 재예약은 화면 없이(허용 안 됐으면 그대로 두고 안내)
async function exactOk(){try{if(!LN.checkExactNotificationSetting)return true;const r=await LN.checkExactNotificationSetting();return !r||r.exact_alarm!=='denied';}catch(e){return true;}}
async function alSchedule(al,ask){
  if(!LN){return '휴대폰에 앱으로 설치하면 이 설정대로 매일 알림이 와요. (지금 화면은 웹 미리보기라 알림이 오지 않아요.)';}
  let perm=await LN.checkPermissions();if(perm.display!=='granted')perm=await LN.requestPermissions();
  if(perm.display!=='granted')return '알림 권한이 꺼져 있어요. 휴대폰 설정 → 앱 → 도깨비 사주 → 알림을 켜 주세요.';
  const pend=await LN.getPending();if(pend.notifications&&pend.notifications.length)await LN.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
  if(!al||!al.on)return '알림을 껐어요.';
  let ex=await exactOk();
  if(!ex&&ask&&LN.changeExactNotificationSetting){try{const r=await LN.changeExactNotificationSetting();ex=!r||r.exact_alarm!=='denied';}catch(e){}}
  const list=buildNotifications(al,60,ex);await LN.schedule({notifications:list});
  return ex?'매일 '+al.time+'에 딱 맞춰 '+(al.profile.name||'이 명국')+'의 일진 알림이 와요. 앱을 열 때마다 앞으로 60일치가 새로 예약돼요.'
    :'⚠️ 휴대폰이 "정확한 시간 알림"을 막고 있어서 알림이 '+al.time+'보다 늦게 올 수 있어요. 휴대폰 설정 → 앱 → 도깨비 사주 → "알람 및 리마인더"를 허용한 뒤 저장을 한 번 더 눌러 주세요.';
}
function alDraw(){const al=alLoad();$('alOn').checked=!!(al&&al.on);if(al&&al.time)$('alTime').value=al.time;
  $('alMsg').textContent=al&&al.on?('설정된 명국: '+(al.profile.name||'이름 없음')+' '+al.profile.d+' · 매일 '+al.time+(LN?'':' (앱으로 설치하면 알림이 와요)')):'켜면 지금 보고 있는 명국으로 매일 아침 그날 일진을 알려 드려요.';}
async function alApply(){
  if(!base){$('alMsg').textContent='먼저 명국을 세워 주세요.';return;}
  const al={on:$('alOn').checked,time:$('alTime').value||'09:00',profile:profileOf(base.input)};
  alStore(al);
  try{$('alMsg').textContent=await alSchedule(al,true);}catch(e){$('alMsg').textContent='알림 예약 중 문제가 생겼어요: '+e.message;}
}
$('alSave').addEventListener('click',alApply);
$('alOn').addEventListener('change',alApply);
function openDay(date){
  const al=alLoad();if(!al)return;const pr=al.profile;
  $('nm').value=pr.name||'';$('d').value=pr.d;$('t').value=pr.t;sex=pr.sex;cal='S';$('adj').checked=pr.adj!==false;profSet(pr);
  [...$('sex').children].forEach(x=>x.classList.toggle('on',x.dataset.v===sex));[...$('cal').children].forEach((x,i)=>x.classList.toggle('on',i===0));
  // 알림을 누르고 들어오면: 시작 화면(방망이 세 번)·작은 뚝딱 없이 바로 그날 '오늘 운세' 화면
  window.__fromNotif=true;try{sessionStorage.setItem('hm.tm','1');}catch(e){}try{typeof ttak!=='undefined'&&ttak.close&&ttak.close();}catch(e){}
  $('go').click();
  setTimeout(()=>{$('ild').value=date;const b=$('mode').querySelector('button[data-v="il"]');if(b)b.click();
    const toDay=()=>{const o=[...document.querySelectorAll('#out h2,#out h3')].find(h=>/하루 운/.test(h.textContent)&&h.offsetParent)||$('out');if(o)o.scrollIntoView({block:'start',behavior:'auto'});};
    setTimeout(()=>{try{ttak.close&&ttak.close();}catch(e){}toDay();},300);setTimeout(toDay,900);setTimeout(toDay,1600);},150);
}
// 알림을 눌러 앱이 켜지면 이 이벤트가 화면 준비보다 먼저 올 수 있음 → 시작 화면만 먼저 막고, 화면이 다 준비된 뒤(load) 그날 하루 운을 엶
window.__onNotif=function(d){window.__fromNotif=true;try{sessionStorage.setItem('hm.tm','1');}catch(e){}
  if(!d){const n=new Date(),P=v=>String(v).padStart(2,'0');d=n.getFullYear()+'-'+P(n.getMonth()+1)+'-'+P(n.getDate());}
  const run=()=>setTimeout(()=>{try{openDay(d);}catch(err){console.warn(err);}},350);
  if(document.readyState==='complete')run();else window.addEventListener('load',run,{once:true});};
if(LN){
  try{LN.addListener('localNotificationActionPerformed',e=>{const d=e&&e.notification&&e.notification.extra&&e.notification.extra.date;window.__onNotif(d);});}catch(e){}
  const al=alLoad();if(al&&al.on)alSchedule(al).catch(()=>{});
  let lastRs=Date.now();document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||Date.now()-lastRs<60000)return;lastRs=Date.now();const a=alLoad();if(a&&a.on)alSchedule(a).catch(()=>{});});
}
alDraw();

// ── 생년월일 고르기 + 12지 시 고르기 ──
(function(){
  const ZHI=[['子','자','🐭'],['丑','축','🐮'],['寅','인','🐯'],['卯','묘','🐰'],['辰','진','🐲'],['巳','사','🐍'],['午','오','🐴'],['未','미','🐑'],['申','신','🐵'],['酉','유','🐔'],['戌','술','🐶'],['亥','해','🐷']];
  const P=v=>String(v).padStart(2,'0');
  const dy=$('dy'),dm=$('dm'),dd=$('dd'),tx=$('tx');
  const thisY=new Date().getFullYear();
  let h='<option value="">년</option>';
  for(let y=2100;y>=1900;y--)h+='<option value="'+y+'"'+(y===1990?' data-def="1"':'')+'>'+y+'년</option>';
  dy.innerHTML=h;
  h='<option value="">월</option>';for(let m=1;m<=12;m++)h+='<option value="'+m+'">'+m+'월</option>';dm.innerHTML=h;
  function fillDays(){
    const y=+dy.value,m=+dm.value,keep=+dd.value;
    let n=31;
    if(m){n=(typeof cal!=='undefined'&&cal!=='S')?30:new Date(y||2000,m,0).getDate();}
    let o='<option value="">일</option>';for(let d=1;d<=n;d++)o+='<option value="'+d+'">'+d+'일</option>';
    dd.innerHTML=o;if(keep&&keep<=n)dd.value=String(keep);
  }
  fillDays();
  // 년도를 처음 열 때 1990년 근처가 보이게
  dy.addEventListener('focus',()=>{if(!dy.value){dy.value='1990';dy.dataset.tmp='1';}});
  dy.addEventListener('blur',()=>{if(dy.dataset.tmp){delete dy.dataset.tmp;}});
  const dEl=$('d');
  Object.defineProperty(dEl,'value',{configurable:true,
    get(){return (dy.value&&dm.value&&dd.value)?dy.value+'-'+P(dm.value)+'-'+P(dd.value):'';},
    set(v){const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v||'');if(!m){dy.value='';dm.value='';dd.value='';fillDays();refresh();return;}
      dy.value=String(+m[1]);dm.value=String(+m[2]);fillDays();dd.value=String(+m[3]);refresh();}});
  [dy,dm].forEach(e=>e.addEventListener('change',()=>{delete dy.dataset.tmp;fillDays();refresh();}));
  dd.addEventListener('change',refresh);

  // 보정값(분): 앱의 '한국 표준시·서머타임 자동 보정'과 똑같이 계산
  function adjMin(){
    if(!$('adj').checked)return 0;
    let y=+dy.value,m=+dm.value,d=+dd.value;
    if(!(y&&m&&d))return -30;
    try{
      if(typeof cal!=='undefined'&&cal!=='S'){const s=Lunar.fromYmd(y,cal==='LL'?-m:m,d).getSolar();y=s.getYear();m=s.getMonth();d=s.getDay();}
      return autoAdjust(y,m,d).a;
    }catch(e){return -30;}
  }
  const fmt=mins=>{mins=((mins%1440)+1440)%1440;return P(Math.floor(mins/60))+':'+P(mins%60);};
  function range(i,a){const st=(i*120-60)-a,en=(i*120+60)-a;return [fmt(st),fmt(en)];}
  function zhiOf(tv,a){if(!/^\d{1,2}:\d{2}$/.test(tv||''))return -1;const [hh,mm]=tv.split(':').map(Number);const adj=hh*60+mm+a;return Math.floor((((adj+60)%1440)+1440)%1440/120);}
  let tVal='',exact=false;
  const zw=$('zhi');
  zw.innerHTML=ZHI.map((z,i)=>'<button type="button" data-i="'+i+'"><span class="e">'+z[2]+'</span><span class="n"><b>'+z[0]+'</b>'+z[1]+'시</span><span class="r"></span></button>').join('');
  // 태어난 시를 모를 때: 낮 12시(午시)로 봐요
  const nt=document.createElement('button');nt.type='button';nt.id='tUnknown';nt.innerHTML='❓ 태어난 시를 몰라요 <small>낮 12시로 볼게요</small>';zw.after(nt);
  // 생년월일처럼 눌러서 고르는 칸(12지 단추·시 모름 단추는 숨겨 두고 이 칸으로 고름)
  const tz=document.createElement('select');tz.id='tz';tz.setAttribute('aria-label','태어난 시');
  tz.innerHTML='<option value="">시를 골라요</option>'+ZHI.map((z,i)=>'<option value="'+i+'"></option>').join('')+'<option value="u">❓ 시를 몰라요 (낮 12시로 볼게요)</option>';
  const tw=document.createElement('div');tw.className='ymd tzRow';tw.appendChild(tz);zw.before(tw);zw.style.display='none';nt.style.display='none';
  tz.addEventListener('change',()=>{const v=tz.value;if(v==='u')nt.click();else if(v!=='')zw.children[+v].click();});
  window.__noTime=false;
  nt.addEventListener('click',()=>{const a=adjMin();exact=false;tx.style.display='none';$('tExact').textContent='⌚ 정확한 시각 입력';tEl.value=fmt(720-a);window.__noTime=true;refresh();});
  function refresh(){
    const a=adjMin();
    [...zw.children].forEach((b,i)=>{const r=range(i,a);b.querySelector('.r').textContent=r[0]+'~'+r[1];});
    const k=zhiOf(tVal,a);
    [...zw.children].forEach((x,i)=>{const r=range(i,a);tz.options[i+1].textContent=ZHI[i][2]+' '+ZHI[i][1]+'시 ('+ZHI[i][0]+')  '+r[0]+'~'+r[1];});
    tz.value=window.__noTime?'u':(k>=0?String(k):'');
    [...zw.children].forEach((b,i)=>b.classList.toggle('on',i===k));
    nt.classList.toggle('on',!!window.__noTime);if(window.__noTime){[...zw.children].forEach(b=>b.classList.remove('on'));}
    if(window.__noTime&&k>=0){$('tSel').innerHTML='<b>❓ 시 모름</b> 낮 12시(午시)로 봐요';}
    else if(k<0){$('tSel').textContent='태어난 시를 골라 주세요';}
    else{const r=range(k,a);$('tSel').innerHTML='<b>'+ZHI[k][2]+' '+ZHI[k][0]+ZHI[k][1]+'시</b> '+r[0]+'~'+r[1]+(exact?' · 입력 '+tVal:'');}
    const z=range(0,a);
    $('tHint').textContent=a===0?'시간대는 입력한 시각 그대로 나눠요. (보정 꺼짐)':
      ((a<=-90?'그해는 서머타임 기간이라 시간대가 1시간 늦춰져 있어요. ':'')+'밤 '+z[0]+'~자정 사이에 태어났다면 \'정확한 시각 입력\'으로 넣어 주세요.');
  }
  const tEl=$('t');
  Object.defineProperty(tEl,'value',{configurable:true,
    get(){return tVal;},
    set(v){tVal=/^\d{1,2}:\d{2}$/.test(v||'')?P(+v.split(':')[0])+':'+v.split(':')[1]:'';tx.value=tVal;refresh();}});
  zw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,a=adjMin();
    // 그 시의 가운데 시각으로 넣어요 (자시는 자정 이후 쪽)
    const mid=(i===0?30:i*120)-a;exact=false;tx.style.display='none';$('tExact').textContent='⌚ 정확한 시각 입력';
    window.__noTime=false;tEl.value=fmt(mid);});
  $('tExact').addEventListener('click',()=>{exact=tx.style.display==='none';tx.style.display=exact?'block':'none';$('tExact').textContent=exact?'12지로 고르기':'⌚ 정확한 시각 입력';if(exact){tx.value=tVal;try{tx.focus();tx.showPicker&&tx.showPicker();}catch(e){}}refresh();});
  tx.addEventListener('change',()=>{if(tx.value){exact=true;window.__noTime=false;tEl.value=tx.value;}});
  tx.addEventListener('input',()=>{if(tx.value){exact=true;window.__noTime=false;tEl.value=tx.value;}});
  $('adj').addEventListener('change',refresh);
  $('cal').addEventListener('click',()=>setTimeout(()=>{fillDays();refresh();},0));
  refresh();
})();
// ── 명국·신수·일진 쉬운 설명 ──
(function(){
  const EXP={
    won:'🔮 <span><b>명국</b>은 태어난 날과 시로 그린 <b>나만의 운명 지도</b>예요. 타고난 성격, 잘 맞는 일, 평생의 큰 흐름을 보여 줘요. 9칸 중 한 칸을 누르면 그 칸의 뜻이 나와요.</span>',
    sin:'🎊 <span><b>신수</b>는 고른 해 <b>1년 동안의 운세</b>예요. 그해에 잘 풀리는 일, 조심할 일, 좋은 기회를 알려 줘요. 위 연도 칸에서 다른 해도 볼 수 있어요.</span>',
    gh:'💞 <span><b>궁합</b>은 두 사람의 사주를 나란히 놓고 <b>마음·생활·띠·오행</b>이 얼마나 잘 맞는지 보는 거예요. 위 칸에 상대방 생일을 넣고 궁합 보기를 눌러 주세요.</span>',
    jm:'✍️ <span><b>작명</b>은 위에 넣은 생년월일시의 사주에 맞춰 <b>81수리 원형이정</b>이 모두 좋은 이름을 골라 드려요. 마음에 드는 이름은 <b>도깨비작명연구소 작명증서</b>로 만들 수 있어요.</span>',
    dm:'🌙 <span><b>꿈해몽</b>은 간밤에 꾼 꿈이 무슨 뜻인지 풀어 드려요. 집·사람·손님 꿈까지 대표적인 꿈 41가지 중에 고르거나 꿈 내용을 써서 찾아보세요.</span>',
    il:'☀️ <span><b>일진</b>은 고른 날 <b>하루의 운세</b>예요. 그날 기분, 일, 사람 관계, 돈 흐름이 어떨지 가볍게 볼 수 있어요. 위 날짜 칸에서 다른 날도 볼 수 있어요.</span>'
  };
  const upd=()=>{const e=$('modeExp');if(e)e.innerHTML=EXP[mode]||'';};
  const _show=show;show=function(){const r=_show.apply(this,arguments);upd();return r;};
  $('mode').addEventListener('click',()=>setTimeout(upd,0));
  upd();
})();
// ── 오늘 나의 운세 한 줄 요약 ──
(function(){
  const LAST='hongmyeongguk.last';
  const P=v=>String(v).padStart(2,'0');
  const loadLast=()=>{try{return JSON.parse(localStorage.getItem(LAST)||'null');}catch(e){return null;}};
  function todayInfo(b){
    const keep=base;base=b;
    try{const n=new Date();const x=dayInfo(n.getFullYear(),n.getMonth()+1,n.getDate(),{});return {n,x};}
    finally{base=keep;}
  }
  function grade(g){
    if(g>=1.5)return {t:'좋음',c:'g3',e:'😆',w:'기분 좋은 일이 생기는 날'};
    if(g>=0.5)return {t:'무난·좋음',c:'g2',e:'🙂',w:'술술 풀리는 편안한 날'};
    if(g<=-1)return {t:'주의',c:'g0',e:'🧐',w:'한 번 더 조심하면 괜찮은 날'};
    return {t:'보통',c:'g1',e:'😌',w:'평소처럼 지내면 좋은 날'};
  }
  // 오늘의 그림: 그날 일진 지지가 나에게 어떤 육친인지로 고르는 그림과 도깨비 한마디
  const DAYART={財:['jangteo','오늘은 <em class="k">장터길</em> 날일세. 셈이 오가는 날이니 지갑은 단단히, 기회는 놓치지 말게.'],官:['daejang','오늘은 <em class="k">대장간</em> 날일세. 일이 몰려오니 쇠뿔도 단김에 빼게.'],
    父:['seodang','오늘은 <em class="k">서당</em> 날일세. 서류·공부·계약은 오늘 손대면 잘 풀리네.'],孫:['mudong','오늘은 <em class="k">무동</em> 날일세. 새 일 벌이고 즐기는 데 기운이 실리네.'],
    兄:['ssireum','오늘은 <em class="k">씨름</em> 날일세. 겨룰 일이 생기니 말다툼은 한 발 물러서게.'],鬼:['nongali','오늘은 <em class="k">논갈이</em> 날일세. 몸이 무거우니 무리 말고 묵묵히 하게.'],
    世:['haengsang','오늘은 <em class="k">행상</em> 날일세. 밖에 나가 사람을 만나면 길이 열리네.']};
  function dayArt(b,x){try{const dn={子:1,丑:10,寅:3,卯:8,辰:5,巳:2,午:7,未:10,申:9,酉:4,戌:5,亥:6}[x.d.gz[1]];const q=Gimun.liuqin(dn,b.se);const a=DAYART[q]||DAYART.世;
    if(x.d.g<=-1){const W=[['honga','오늘은 <em class="k">액막이</em> 날일세. 붉은 옷의 신이 막아 서 있으니, 구설·다툼만 피하면 무탈하네.'],['gamchal','오늘은 <em class="k">감찰</em> 날일세. 말 한마디, 도장 하나도 한 번 더 살피게.'],['sansin','오늘은 <em class="k">산신</em>께 비는 날일세. 큰일은 내일로 미루고 몸을 아끼게.']][(x.d.gz.charCodeAt(0)+x.d.gz.charCodeAt(1))%3];return artFig(W[0],W[1]);}
    const tail=x.d.g>=1.5?' 오늘 운이 세니 미뤄 둔 일을 하게.':'';return artFig(a[0],a[1]+tail);}catch(e){return '';}}
  function html(b,who,top){
    const {n,x}=todayInfo(b);const G=grade(x.d.g);
    const pct=Math.max(8,Math.min(100,Math.round((x.d.g+2.5)/5*100)));
    const nm=who?who+'님의 ':'나의 ';
    return '<div class="tdHead"><span class="tdDate">'+(n.getMonth()+1)+'월 '+n.getDate()+'일 ('+'일월화수목금토'[n.getDay()]+') · '+x.d.gz+'일</span><span class="tdBadge '+G.c+'">오늘 '+G.t+'</span></div>'+
      '<div class="tdMain"><div class="tdEmoji">'+G.e+'</div><div><p class="tdTitle">'+nm+'오늘: '+G.w+'</p><p class="tdSum">'+x.d.summary+'</p></div></div>'+
      '<div class="tdMeter"><i style="width:'+pct+'%"></i></div>'+(top?'':dayArt(b,x))+
      '<div class="tdBtns">'+(top?'<button type="button" data-a="open">🔮 내 명국 열기</button><button type="button" class="sec" data-a="new">✏️ 다른 생일 보기</button>':'<button type="button" data-a="il">☀️ 오늘 일진 자세히 보기</button>')+'</div>';
  }
  function drawOut(){
    const el=$('todayOut');if(!el)return;
    if(!base||mode==='sin'||mode==='il'||mode==='gh'||mode==='jm'||mode==='dm'){el.style.display='none';return;}
    try{el.innerHTML=html(base,base.input.name,false);el.style.display='block';}catch(e){el.style.display='none';}
  }
  function drawTop(){ // 사주를 넣기 전에는 아무 운세도 보여 주지 않아요(지난번 사람 카드도 숨김)
    {const el=$('todayTop');if(el)el.style.display='none';return;}
    const el=$('todayTop');const pr=loadLast()||(typeof alLoad==='function'&&alLoad()&&alLoad().profile);
    if(!pr){el.style.display='none';return;}
    try{el.innerHTML=html(baseFromProfile(pr),pr.name,true);el.style.display='block';el._pr=pr;}catch(e){el.style.display='none';}
  }
  function openDayToday(){
    const n=new Date();$('ild').value=n.getFullYear()+'-'+P(n.getMonth()+1)+'-'+P(n.getDate());
    const b=$('mode').querySelector('button[data-v="il"]');if(b)b.click();
    $('out').scrollIntoView({behavior:'smooth'});
  }
  $('todayOut').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.a==='il')openDayToday();});
  $('todayTop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const pr=$('todayTop')._pr;
    if(b.dataset.a==='new'){$('nm').value='';$('form').scrollIntoView({behavior:'smooth'});return;}
    if(b.dataset.a==='open'&&pr){$('nm').value=pr.name||'';$('d').value=pr.d;$('t').value=pr.t;sex=pr.sex;cal='S';$('adj').checked=pr.adj!==false;profSet(pr);
      [...$('sex').children].forEach(x=>x.classList.toggle('on',x.dataset.v===sex));[...$('cal').children].forEach((x,i)=>x.classList.toggle('on',i===0));go();}});
  // 명국을 세우면 다음에 앱을 열 때 바로 보이게 기억해 둬요
  $('go').addEventListener('click',()=>{if(base&&$('err').style.display==='none'){try{localStorage.setItem(LAST,JSON.stringify(profileOf(base.input)));}catch(e){}drawTop();}});
  const _show=show;show=function(){const r=_show.apply(this,arguments);drawOut();return r;};
  drawTop();
})();
// ── 쉬운 9칸 지도 + 누르면 바로 뜨는 풀이 창 + 한자 줄이기 ──
(function(){
  const HZ={'甲':'갑','乙':'을','丙':'병','丁':'정','戊':'무','己':'기','庚':'경','辛':'신','壬':'임','癸':'계',
    '子':'자','丑':'축','寅':'인','卯':'묘','辰':'진','巳':'사','午':'오','未':'미','申':'신','酉':'유','戌':'술','亥':'해',
    '木':'목','火':'화','土':'토','金':'금','水':'수','財':'재','官':'관','鬼':'귀','孫':'손','父':'부','兄':'형','世':'세',
    '休':'휴','生':'생','傷':'상','杜':'두','景':'경','死':'사','驚':'경','開':'개','門':'문','日':'일','月':'월','年':'년','時':'시','柱':'주',
    '局':'국','空':'공','亡':'망','天':'천','地':'지','陰':'음','陽':'양','命':'명','元':'원','數':'수','身':'신','中':'중','宮':'궁',
    '乾':'건','坤':'곤','艮':'간','巽':'손','坎':'감','離':'리','震':'진','兌':'태','氣':'기','宜':'의','絶':'절','體':'체','遊':'유',
    '魂':'혼','禍':'화','害':'해','福':'복','德':'덕','歸':'귀','合':'합','冲':'충','沖':'충','刑':'형','破':'파','支':'지','干':'간',
    '辰':'진','和':'화','弱':'약','多':'다','強':'강','强':'강','旺':'왕','衰':'쇠','用':'용','神':'신','喜':'희','忌':'기','吉':'길','凶':'흉','大':'대','運':'운','歲':'세','正':'정','偏':'편','印':'인','比':'비','劫':'겁','食':'식','殺':'살','星':'성','太':'태','小':'소','人':'인','少':'소','老':'노','虛':'허','實':'실','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9','十':'10'};
  const HZRE=new RegExp('['+Object.keys(HZ).join('')+']','g');
  function hangulize(root){
    if(!root)return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
    while((n=w.nextNode())){const v=n.nodeValue;let t=v.replace(HZRE,c=>HZ[c]);if(t!==v){t=t.replace(/([가-힣]+)\(\1\)/g,'$1');n.nodeValue=t;}}
  }
  const KW={世:['🙋','나의 자리'],財:['💰','재물·사업'],官:['🏢','직장·명예'],鬼:['⚡','시련·압박'],孫:['🌱','자녀·재능'],父:['📜','문서·도움'],兄:['🤝','친구·경쟁']};
  const DOOR={休門:'🍀 좋은 문',生門:'🍀 좋은 문',開門:'🍀 좋은 문',景門:'✨ 드러나는 문',傷門:'조심',杜門:'조심',驚門:'조심',死門:'조심'};
  const dirOf=p=>{const m=/\((.+)\)/.exec(PK[p]);return m?m[1]+'쪽':'가운데';};
  const kw=r=>p=>KW[r.lqH[p]]||['🔮',r.lqH[p]];
  function curPalOf(r){const age=ageNow(r);return [1,2,3,4,5,6,7,8,9].find(p=>{const [a,b]=age<=45?r.ageE[p]:r.ageH[p];return age>=a&&age<=b;});}
  function drawSimple(){
    const r=cur;if(!r)return;const K=kw(r);const age=ageNow(r);const cp=curPalOf(r);
    let h='';
    for(const p of [4,9,2,3,5,7,8,1,6]){
      const [em,word]=K(p);
      const tE=r.tagE[p]||[],tH=r.tagH[p]||[];
      const star=tE.some(t=>t.endsWith('支'))||p===r.sePal||(p===5&&tH.some(t=>t.endsWith('支')));
      let badge='',ag='',now=false;
      if(dInfo){if(dInfo.x.d.p===p){badge='오늘의 칸';now=true;}ag='';}
      else if(yInfo){const ms=Object.keys(MPAL).filter(m=>MPAL[m]===p);if(yInfo.out.hangPal===p){badge='올해 큰일';now=true;}ag=ms.length?'음력 '+ms.join('·')+'월':'';}
      else{const [e0,e1]=r.ageE[p],[h0,h1]=r.ageH[p];ag=e0+'~'+e1+'세 · '+h0+'~'+h1+'세';if(p===cp){badge='지금 내 운';now=true;}}
      h+='<div class="sc p'+p+(now?' now':'')+'" data-p="'+p+'" role="button" tabindex="0" aria-label="'+dirOf(p)+' 칸, '+word+'">'+
        (badge?'<span class="bd">'+badge+'</span>':'')+(star?'<span class="st" title="내 사주의 중심 기운이 있는 칸">⭐</span>':'')+
        '<span class="dir">'+dirOf(p)+'</span><span class="em">'+em+'</span><span class="kw">'+word+'</span>'+
        (p!==5&&DOOR[r.door[p]]?'<span class="dm">'+DOOR[r.door[p]]+'</span>':'')+(ag?'<span class="ag">'+ag+'</span>':'')+'</div>';
    }
    $('sboard').innerHTML=h;
    const I=r.input,p2=v=>String(v).padStart(2,'0');
    $('mapInfo').textContent=(I.name?I.name+' · ':'')+I.y+'.'+I.m+'.'+I.d+' '+p2(I.h)+':'+p2(I.mi)+' · '+(I.sex==='M'?'남':'여')+' · '+(yInfo?yearSel+'년 ':'올해 ')+age+'세';
    $('sleg').textContent=dInfo?'⭐ 내 사주의 중심 기운이 있는 칸 · 분홍 테두리는 그날 운이 드러나는 칸이에요.':
      yInfo?'⭐ 내 사주의 중심 기운이 있는 칸 · 분홍 테두리는 올해 큰일이 생기는 칸, 칸 아래는 그 칸으로 보는 음력 달이에요.':
      '⭐ 내 사주의 중심 기운이 있는 칸 · 분홍 테두리는 지금 나이의 운이 흐르는 칸이에요. 칸 아래 나이는 그 칸의 운이 오는 시기예요.';
  }
  const sheet=$('sheet');
  function openCell(p){
    const r=cur;if(!r)return;
    showDetail(p,yInfo||dInfo?null:curPalOf(r));
    const [em,word]=kw(r)(p);
    let sub=dirOf(p)+' 칸';
    if(!yInfo&&!dInfo){const [e0,e1]=r.ageE[p],[h0,h1]=r.ageH[p];sub+=' · '+e0+'~'+e1+'세, '+h0+'~'+h1+'세의 운';}
    $('shHead').innerHTML='<span class="em">'+em+'</span><div><b>'+word+'의 칸</b><small>'+sub+'</small></div>';
    hangulize($('detail'));
    if(!sheet.classList.contains('pro')){const w=document.createTreeWalker($('detail'),NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){n.nodeValue=n.nodeValue.replace(/\(지반\)/g,'(속)').replace(/\(천반\)/g,'(겉)').replace(/천반 /g,'겉으로 드러난 운 ').replace(/지반 /g,'바탕이 되는 운 ').replace(/(드러난 운|되는 운) ([세재관귀손부형])$/,(m,x,y)=>x+' · '+({세:'나',재:'재물',관:'직장',귀:'압박',손:'자녀',부:'문서',형:'친구'})[y]).replace(/([년월일시])[간지]/g,(m,x)=>'태어난 '+({년:'해',월:'달',일:'날',시:'시'})[x]);}}
    document.querySelectorAll('.sc').forEach(c=>c.classList.toggle('sel',+c.dataset.p===p));
    sheet.classList.add('open');sheet.setAttribute('aria-hidden','false');
    sheet.querySelector('.sheetPanel').scrollTop=0;
  }
  function closeSheet(){sheet.classList.remove('open');sheet.setAttribute('aria-hidden','true');}
  $('sboard').addEventListener('click',e=>{const c=e.target.closest('.sc');if(c)openCell(+c.dataset.p);});
  $('sboard').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const c=e.target.closest('.sc');if(c){e.preventDefault();openCell(+c.dataset.p);}}});
  // 구궁도는 그림으로만 보여 줌(칸 누르기 풀이는 사용자 요청으로 없앰)
  $('sheetBg').addEventListener('click',closeSheet);$('sheetX').addEventListener('click',closeSheet);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();});
  $('viewSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const easy=b.dataset.v==='easy';
    [...$('viewSeg').children].forEach(x=>x.classList.toggle('on',x===b));
    $('easyView').style.display=easy?'block':'none';$('expert').style.display=easy?'none':'block';
    $('mapCard').querySelector('.mapH').textContent=easy?'🗺️ 9칸 운명 지도':'🔮 구궁도';});
  const _render=render;render=function(){const out=_render.apply(this,arguments);
    try{drawSimple();['todayOut','reading','typecard','fourcard'].forEach(id=>hangulize($(id)));}catch(e){console.error(e);}return out;};
  // 탭을 누르면 풀이가 바로 보이게
  $('mode').addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(()=>{$('ctl').scrollIntoView({behavior:'smooth',block:'start'});},50);});
  const _show2=show;show=function(){const r=_show2.apply(this,arguments);try{hangulize($('todayOut'));hangulize($('todayTop'));}catch(e){}return r;};
  $('go').addEventListener('click',()=>setTimeout(()=>hangulize($('todayTop')),0));
  hangulize($('todayTop'));
  window.__hangulize=hangulize;
})();
// ── 명국·신수·일진을 더 쉽게 고르기: 큰 버튼, 앞뒤 넘기기, 아래 고정 메뉴 ──
(function(){
  const P=v=>String(v).padStart(2,'0');
  const fire=el=>el.dispatchEvent(new Event('change',{bubbles:true}));
  function stepper(input,btns){
    const w=document.createElement('div');w.className='step';input.parentNode.insertBefore(w,input);
    const mk=(t,cls,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(cls)b.className=cls;b.addEventListener('click',fn);return b;};
    w.appendChild(mk(btns[0].t,'',btns[0].f));w.appendChild(input);btns.slice(1).forEach(x=>w.appendChild(mk(x.t,x.c||'',x.f)));
  }
  const yr=$('yr'),ild=$('ild');
  const pro=()=>document.body.classList.contains('pro');
  stepper(yr,[{t:'‹',f:()=>{const Y0=new Date().getFullYear();yr.value=Math.max(Y0,(+yr.value||Y0)-1);fire(yr);}},{t:'›',f:()=>{yr.value=(+yr.value||new Date().getFullYear())+1;fire(yr);}},{t:'올해',c:'tx',f:()=>{yr.value=new Date().getFullYear();fire(yr);}}]);
  const shift=n=>{const v=ild.value?new Date(ild.value+'T12:00:00'):new Date();v.setDate(v.getDate()+n);{const t=new Date();t.setHours(0,0,0,0);if(v<t)v.setTime(t.getTime()+432e5);}ild.value=v.getFullYear()+'-'+P(v.getMonth()+1)+'-'+P(v.getDate());fire(ild);};
  stepper(ild,[{t:'‹',f:()=>shift(-1)},{t:'›',f:()=>shift(1)},{t:'오늘',c:'tx',f:()=>{const n=new Date();ild.value=n.getFullYear()+'-'+P(n.getMonth()+1)+'-'+P(n.getDate());fire(ild);}}]);
  $('yrWrap').querySelector('label').textContent='몇 년 운세를 볼까요?';
  $('ilWrap').querySelector('label').textContent='어느 날 운세를 볼까요?';
  // 아래 고정 메뉴
  const nav=document.createElement('nav');nav.className='bnav';nav.setAttribute('aria-label','운세 종류');
  nav.innerHTML='<div class="in"><button type="button" data-v="won">🔮 명국</button><button type="button" data-v="sin">🎊 신수</button><button type="button" data-v="il">☀️ 일진</button><button type="button" data-v="gh">💞 궁합</button><button type="button" data-v="jm">✍️ 작명</button><button type="button" data-v="dm">🌙 해몽</button></div>';nav.classList.add('six');
  document.body.appendChild(nav);
  // 아래 메뉴: 그림은 위, 글자는 아래 한 줄로(‘타고난 운’이 두 줄로 꺾이지 않게)
  const navLbl=()=>{nav.querySelectorAll('button').forEach(b=>{if(b.querySelector('.bt'))return;const t=b.textContent.trim(),i=t.indexOf(' ');if(i<0)return;b.innerHTML='<span class="bi">'+t.slice(0,i)+'</span><span class="bt">'+t.slice(i+1)+'</span>';});};
  navLbl();new MutationObserver(navLbl).observe(nav,{childList:true,subtree:true});
  const sync=()=>{[...nav.querySelectorAll('button')].forEach(b=>b.classList.toggle('on',b.dataset.v===mode));[...$('mode').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===mode?'true':'false'));};
  nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=$('mode').querySelector('button[data-v="'+b.dataset.v+'"]');if(t)t.click();});
  $('mode').addEventListener('click',()=>setTimeout(sync,0));
  let ctlVisible=true;
  const upd=()=>{const on=$('out').style.display!=='none'; // 위 큰 메뉴는 숨겼으니 아래 메뉴는 늘 보임
nav.classList.toggle('show',on);document.body.classList.toggle('hasnav',$('out').style.display!=='none');};
  if('IntersectionObserver' in window){new IntersectionObserver(es=>{ctlVisible=es[0].isIntersecting;upd();},{threshold:0}).observe($('ctl'));}
  const _show3=show;show=function(){const r=_show3.apply(this,arguments);sync();upd();return r;};
  sync();
})();
// ── 궁합 ──
(function(){
  const ST='甲乙丙丁戊己庚辛壬癸',BR='子丑寅卯辰巳午未申酉戌亥';
  const ELN=['목','화','토','금','수'];
  const sEl=g=>Math.floor(ST.indexOf(g)/2);const bEl=z=>[4,2,0,0,2,1,1,2,3,3,2,4][BR.indexOf(z)];
  const pairIn=(L,a,b)=>L.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
  const GANHAP=[[0,5],[1,6],[2,7],[3,8],[4,9]];
  const LIUHE=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
  const SANHE=[[8,0,4],[2,6,10],[5,9,1],[11,3,7]];
  const WONJIN=[[0,7],[1,6],[2,9],[3,8],[4,11],[5,10]];
  const HYEONG=[[2,5],[5,8],[2,8],[1,10],[10,7],[1,7],[0,3]];
  const HAE=[[1,6],[2,5],[3,4],[8,11],[9,10]];
  const ANI=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
  function brRel(a,b){const i=BR.indexOf(a),j=BR.indexOf(b);
    if(i===j)return 'same';if((i+6)%12===j)return 'chong';if(pairIn(LIUHE,i,j))return 'liuhe';
    if(SANHE.some(g=>g.includes(i)&&g.includes(j)))return 'sanhe';if(pairIn(WONJIN,i,j))return 'wonjin';
    if(pairIn(HYEONG,i,j))return 'hyeong';if(pairIn(HAE,i,j))return 'hae';return 'normal';}
  function elCount(r,hasTime){const c=[0,0,0,0,0];r.pillars.forEach((p,k)=>{if(k===3&&!hasTime)return;c[sEl(p[0])]++;c[bEl(p[1])]++;});return c;}
  const P=v=>String(v).padStart(2,'0');
  // 상대방 입력칸 채우기
  const gy=$('ghY'),gm=$('ghM'),gd=$('ghD');let gcal='S',gsex='F';
  let h='<option value="">년</option>';for(let y=2100;y>=1900;y--)h+='<option value="'+y+'">'+y+'년</option>';gy.innerHTML=h;
  h='<option value="">월</option>';for(let m=1;m<=12;m++)h+='<option value="'+m+'">'+m+'월</option>';gm.innerHTML=h;
  function days(){const y=+gy.value,m=+gm.value,k=+gd.value;let n=31;if(m)n=gcal!=='S'?30:new Date(y||2000,m,0).getDate();
    let o='<option value="">일</option>';for(let d=1;d<=n;d++)o+='<option value="'+d+'">'+d+'일</option>';gd.innerHTML=o;if(k&&k<=n)gd.value=String(k);}
  days();[gy,gm].forEach(e=>e.addEventListener('change',days));
  gy.addEventListener('focus',()=>{if(!gy.value)gy.value='1990';});
  const segSel=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;[...$(id).children].forEach(x=>x.classList.toggle('on',x===b));fn(b.dataset.v);});
  segSel('ghSex',v=>gsex=v);segSel('ghCal',v=>{gcal=v;days();});
  const KEY='hongmyeongguk.partner';
  function loadP(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return null;}}
  function setForm(p){if(!p)return;$('ghName').value=p.name||'';gcal=p.cal||'S';[...$('ghCal').children].forEach(x=>x.classList.toggle('on',x.dataset.v===gcal));
    gy.value=String(p.y);gm.value=String(p.m);days();gd.value=String(p.d);$('ghT').value=p.t||'';gsex=p.sex||'F';[...$('ghSex').children].forEach(x=>x.classList.toggle('on',x.dataset.v===gsex));}
  function partnerFromForm(){
    const y=+gy.value,m=+gm.value,d=+gd.value;if(!(y&&m&&d))throw new Error('상대방 생년월일을 골라 주세요.');
    return {name:$('ghName').value.trim(),y,m,d,cal:gcal,t:$('ghT').value,sex:gsex};
  }
  function calcPartner(p){
    let y=p.y,m=p.m,d=p.d;
    if(p.cal!=='S'){try{const s=Lunar.fromYmd(y,p.cal==='LL'?-m:m,d).getSolar();y=s.getYear();m=s.getMonth();d=s.getDay();}catch(e){throw new Error('상대방 음력 날짜를 찾지 못했어요. 윤달 여부를 확인해 주세요.');}}
    const [hh,mi]=(p.t||'12:00').split(':').map(Number);const ad=autoAdjust(y,m,d);
    const r=Gimun.calc(Solar,y,m,d,hh,mi,{adjust:ad.a});r.input={y,m,d,h:hh,mi,name:p.name,sex:p.sex,adj:ad};r.hasTime=!!p.t;return r;
  }
  let partner=null;
  $('ghGo').addEventListener('click',()=>{const e=$('ghErr');e.style.display='none';
    try{const p=partnerFromForm();partner=calcPartner(p);try{localStorage.setItem(KEY,JSON.stringify(p));}catch(_){ }show();$('reading').scrollIntoView({behavior:'smooth'});}
    catch(err){e.textContent=err.message;e.style.display='block';}});
  // 탭 바뀔 때 입력칸 보이기
  $('mode').addEventListener('click',()=>setTimeout(()=>{$('ghWrap').style.display=mode==='gh'?'block':'none';
    if(mode==='gh'&&base){if(!gsex||!$('ghWrap').dataset.init){gsex=base.input.sex==='M'?'F':'M';[...$('ghSex').children].forEach(x=>x.classList.toggle('on',x.dataset.v===gsex));const p=loadP();if(p){setForm(p);try{partner=calcPartner(p);show();}catch(_){}}$('ghWrap').dataset.init='1';}}},0));
  const pill=g=>g>=2?['g3','아주 좋아요']:g>=1?['g2','좋아요']:g<=-1?['g0','노력이 필요해요']:['g1','무난해요'];
  // AI 궁합 대화: 궁합 결과(점수·등급·항목별 풀이)를 주고 두 사람에 대한 질문을 이어서 물음
  const GSYS=['너는 한국 전통 도깨비 "방망이 도깨비"다. 사주 앱의 궁합 화면에서 두 사람 궁합에 대한 질문에 답한다.',
    '말투: 친근한 하게체("~일세", "~하게", "~네"). 사람 이름은 절대 부르지 마라(필요하면 "자네", 상대는 "그 사람"). 인사·맞장구로 시작하지 마라.',
    '반드시 지킬 것:',
    '1) [궁합 결과]에 있는 점수·등급·항목별 풀이만 근거로 쓴다. 없는 날짜·나이·점수를 지어내지 마라. 앱이 낸 등급(좋다/노력이 필요하다)의 방향을 뒤집지 마라.',
    '2) 질문에 바로 답한다. 첫 줄은 짧고 힘 있는 결론 한 문장(**굵게**), "~도 좋지만" 같은 흐린 말로 시작하지 마라. 물음이 여러 개면 하나도 빼지 말고 "▶ (물음 짧게)" 줄로 하나씩 짧게 답한다(이때는 줄 수 제한을 늘려도 된다). 앞대화와 같은 말을 되풀이하지 마라.',
    '3) 결혼·이별 같은 큰 결정은 단정하지 말고 "두 사람 마음이 제일 중요하네"를 깔고 말한다. 상대를 나쁜 사람으로 몰지 마라.',
    '4) 쉬운 생활 말로. 일간·일지·세기·원진·육합 같은 용어는 쓰지 말고 "타고난 성품", "생활 리듬", "띠"처럼 풀어 말한다.',
    '5) [궁합 결과].앞대화가 있으면 이어지는 대화로 답한다. 앞날 얘기는 5년 안만.',
    '6) 짧게 4~6줄. 형식: 결론 줄(표시 없음) / "🔍 " 왜 그런지(궁합 항목을 쉬운 말로) / "💞 " 두 사람 사이에 생기기 쉬운 장면 한 문장 / "💡 " 도깨비의 한 수(오늘 바로 할 수 있는 일 하나).',
    '7) 마크다운 제목·목록 기호·표는 쓰지 말고, 굵게(**)만 쓴다.'].join('\n');
  let ghFacts=null,ghLog=[],ghLogKey='';
  const ghBox=()=>!(window.__ai&&window.__ai.on())?'':'<div class="aiBox ghAsk"><h4>💬 이 궁합, 도깨비에게 물어보기 <small>🤖 AI</small></h4><div class="aiChips">'+['결혼해도 될까?','자주 싸우는데 어떻게 해?','올해 둘 사이는 어때?','서로 뭘 조심하면 좋아?'].map(q=>'<button type="button" class="aiChip" data-q="'+q+'">'+q+'</button>').join('')+'</div>'+
    '<div id="ghAiLog">'+ghLog.map((x,i)=>'<div class="bub me">'+x.q.replace(/</g,'&lt;')+'</div><div class="aiAns" id="ghAi'+i+'">'+(x.html||'<p class="aiWait">🤖 도깨비가 두 사람을 살펴보는 중… 뚝딱</p>')+'</div>').join('')+'</div>'+
    '<div class="askFree"><input id="ghQ" placeholder="두 사람에 대해 궁금한 것 · 예: 이 사람이랑 결혼해도 될까?" aria-label="궁합 질문"><button type="button" id="ghAskGo">묻기</button></div><p class="aiMsg">'+window.__ai.usageTxt()+'</p></div>';
  function ghAsk(q){q=(q||'').trim();if(!q||!ghFacts||!window.__ai)return;const i=ghLog.length;ghLog.push({q,html:''});
    const prev=ghLog.slice(Math.max(0,i-2),i).filter(x=>x.html).map(x=>({질문:x.q,대답:x.html.replace(/<p class="aiUse">[\s\S]*$/,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}));
    window.renderGung();const el=$('ghAi'+i);if(el)el.scrollIntoView({behavior:'smooth',block:'center'});
    window.__ai.ask(q,Object.assign({},ghFacts,{앞대화:prev}),'ghAi'+i,html=>{ghLog[i].html=html;},{sys:GSYS,noHist:true,tag:'궁합 결과',qtag:'질문'});}
  document.addEventListener('click',e=>{const c=e.target.closest('.ghAsk .aiChip');if(c){ghAsk(c.dataset.q);return;}if(e.target.closest('#ghAskGo')){ghAsk($('ghQ').value);}});
  document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='ghQ'&&e.key==='Enter')ghAsk(e.target.value);});
  window.renderGung=function(){
    $('typecard').style.display='none';$('fourcard').style.display='none';
    const R=$('reading');
    if(!partner){R.innerHTML='<h2>💞 궁합</h2><p>위에 <b>상대방 생년월일</b>을 고르고 <b>궁합 보기</b>를 눌러 주세요. 태어난 시를 몰라도 볼 수 있어요.</p>';return;}
    const A=base,B=partner;const hon=(n,d)=>n?(n.endsWith('님')?n:n+'님'):d;const an=hon(A.input.name,'나'),bn=hon(B.input.name,'상대방');const anS=A.input.name||'나',bnS=B.input.name||'상대방';
    const aSt=A.pillars[2][0],bSt=B.pillars[2][0],aBr=A.pillars[2][1],bBr=B.pillars[2][1],aY=A.pillars[0][1],bY=B.pillars[0][1];
    const ea=sEl(aSt),eb=sEl(bSt);let score=52;const parts=[];
    // 1. 마음(일간)
    let g1,t1;const ia=ST.indexOf(aSt),ib=ST.indexOf(bSt);
    if(pairIn(GANHAP,ia,ib)){g1=2;score+=22;t1='두 사람의 일간이 서로 <b>합</b>을 이뤄요. 처음 만나도 오래 알던 사람처럼 마음이 끌리고, 서로에게 자연스럽게 기대게 되는 인연이에요.';}
    else if((ea+1)%5===eb){g1=1;score+=14;t1=an+'의 '+ELN[ea]+' 기운이 '+bn+'의 '+ELN[eb]+' 기운을 북돋아 줘요. '+an+'이 먼저 챙기고 베푸는 사이가 되기 쉬워요. 고마움을 말로 표현해 주면 더 오래가요.';}
    else if((eb+1)%5===ea){g1=1;score+=14;t1=bn+'의 '+ELN[eb]+' 기운이 '+an+'의 '+ELN[ea]+' 기운을 북돋아 줘요. '+bn+' 곁에 있으면 힘이 나고 든든해요. 받은 만큼 마음을 표현해 주세요.';}
    else if(ea===eb){g1=aSt===bSt?0:1;score+=aSt===bSt?6:8;t1='두 사람 모두 '+ELN[ea]+' 기운의 일간이라 생각하는 방식과 속도가 비슷해요. 친구처럼 편하지만, 둘 다 고집을 부리면 부딪힐 수 있어요.';}
    else if((ea+2)%5===eb){g1=-1;score-=6;t1=an+'의 기운이 '+bn+'의 기운을 누르는 관계예요. 이끌어 주는 힘이 되기도 하지만, 상대가 답답하지 않게 의견을 먼저 물어봐 주세요.';}
    else{g1=-1;score-=6;t1=bn+'의 기운이 '+an+'의 기운을 누르는 관계예요. 배울 점이 많은 사이지만, 서운한 마음이 들면 참지 말고 부드럽게 말해 주세요.';}
    parts.push(['💗 마음 궁합','두 사람의 타고난 성품(일간)',g1,t1]);
    // 2. 생활(일지)
    const r2=brRel(aBr,bBr);const T2={liuhe:[2,14,'생활 궁합이 아주 좋아요. 집에서의 습관과 하루 리듬이 잘 맞아 함께 있을수록 편안해요.'],
      sanhe:[2,10,'생활 속에서 같은 방향을 바라보는 사이예요. 함께 목표를 세우면 힘이 크게 붙어요.'],
      same:[1,4,'생활 방식이 비슷해서 편해요. 서로의 혼자 있는 시간도 존중해 주면 더 좋아요.'],
      normal:[0,0,'생활 궁합은 무난해요. 서로 맞춰 가는 만큼 좋아지는 사이예요.'],
      hae:[0,-4,'작은 오해가 생기기 쉬운 사이예요. 말투에 조금만 신경 쓰면 금방 좋아져요.'],
      hyeong:[-1,-6,'서로 바로잡으려다 부딪히기 쉬워요. 잔소리보다 칭찬을 먼저 해 보세요.'],
      wonjin:[-1,-10,'가까울수록 사소한 일로 서운해지기 쉬운 원진 관계예요. 섭섭한 마음은 쌓아 두지 말고 그때그때 부드럽게 말해 주세요.'],
      chong:[-1,-12,'생활 리듬이 정반대예요. 다른 점이 끌림이 되기도 하지만, 다투면 그날 안에 풀고 넘어가는 약속을 해 두세요.']}[r2];
    score+=T2[1];parts.push(['🏠 생활 궁합','함께 지낼 때의 습관과 리듬(일지)',T2[0],T2[2]]);
    // 3. 띠
    const r3=brRel(aY,bY);const ay=ANI[BR.indexOf(aY)],by=ANI[BR.indexOf(bY)];
    const T3={liuhe:[2,6,ay+'띠와 '+by+'띠는 서로 끌어당기는 육합이에요. 첫인상부터 호감이 가는 사이예요.'],sanhe:[2,6,ay+'띠와 '+by+'띠는 삼합으로 한 팀처럼 잘 맞아요.'],
      same:[1,2,'같은 '+ay+'띠라 공감대가 커요.'],normal:[0,0,ay+'띠와 '+by+'띠는 무난한 사이예요.'],hae:[0,-2,ay+'띠와 '+by+'띠는 가끔 엇갈리기 쉬워요. 약속을 분명히 해 두세요.'],
      hyeong:[0,-3,ay+'띠와 '+by+'띠는 서로 고치려 들기 쉬워요. 있는 그대로 봐 주세요.'],wonjin:[-1,-4,ay+'띠와 '+by+'띠는 원진이라 서운함이 쌓이기 쉬워요. 작은 표현이 큰 힘이 돼요.'],
      chong:[-1,-5,ay+'띠와 '+by+'띠는 충이라 부딪힐 때가 있어요. 대신 서로를 크게 바꿔 주는 인연이기도 해요.']}[r3];
    score+=T3[1];parts.push(['🐾 띠 궁합',ay+'띠 · '+by+'띠',T3[0],T3[2]]);
    // 4. 오행 보완
    const ca=elCount(A,true),cb=elCount(B,!!B.hasTime);const fill=[];let g4=0;
    ca.forEach((v,i)=>{if(v===0&&cb[i]>=2){fill.push(an+'에게 없는 <b>'+ELN[i]+'</b> 기운을 '+bn+'이 채워 줘요.');score+=4;}});
    cb.forEach((v,i)=>{if(v===0&&ca[i]>=2){fill.push(bn+'에게 없는 <b>'+ELN[i]+'</b> 기운을 '+an+'이 채워 줘요.');score+=4;}});
    if(fill.length>=2)g4=2;else if(fill.length===1)g4=1;
    const t4=fill.length?fill.join(' ')+' 서로에게 꼭 필요한 사람이 되어 주는 사이예요.':'두 사람 모두 비슷한 기운을 많이 가지고 있어요. 서로 채워 주기보다는 같은 마음으로 공감하는 사이예요.';
    parts.push(['☯️ 오행 보완','서로 부족한 기운을 채워 주는지',g4,t4]);
    // 6. 기문 겉궁합·속궁합: 겉은 세기 오행이 같을 때(一六水=五土, 二七火=十土로 같게 봄), 속은 일간끼리 상생 > 합
    {const GE=n=>({1:'水',6:'水',5:'水',2:'火',7:'火',10:'火',3:'木',8:'木',4:'金',9:'金'})[n];const EK={水:'수',火:'화',木:'목',金:'금'};
     const igN=r=>{const p=Object.keys(r.tagE||{}).map(Number).find(q=>(r.tagE[q]||[]).includes('日干'));return p?r.earthN[p]:null;};
     const SG={水:'木',木:'火',火:'土',土:'金',金:'水'},EL5=n=>['水','火','木','金','土'][(n-1)%5];
     const outer=GE(A.se)===GE(B.se);let tO=outer?'두 사람의 세기가 같은 '+EK[GE(A.se)]+' 기운이라 생각과 가치관, 세상을 보는 눈이 비슷해요. 남 보기에도 잘 어울리는 겉궁합이에요.':'세기가 '+EK[GE(A.se)]+'·'+EK[GE(B.se)]+(['목','금'].includes(EK[GE(B.se)])?'으로':'로')+' 달라 생각하는 방식이 달라요. 서로의 관점을 존중하면 오히려 넓어져요.';
     const ia=igN(A),ib=igN(B);let gI=0,tI='일간 자리를 찾지 못했어요.';
     if(ia&&ib){const ea2=EL5(ia),eb2=EL5(ib);const he=[[1,10],[3,6],[8,5],[5,4],[2,9],[7,10]].some(([x,y])=>(x===ia&&y===ib)||(x===ib&&y===ia))||[[9,1,5],[3,7,5],[2,4,10],[6,8,10]].some(g=>g.includes(ia)&&g.includes(ib)&&ia!==ib);
       if(SG[ea2]===eb2||SG[eb2]===ea2){gI=2;tI='두 사람의 일간('+NUM[ia]+'·'+NUM[ib]+')이 서로 생해 줘요. 애정이 식지 않고 가정에 생기를 주는 속궁합이에요(합보다 더 길해요).';}
       else if(he){gI=1;tI='두 사람의 일간('+NUM[ia]+'·'+NUM[ib]+')이 합을 이뤄요. 서로 끌리고 잘 어울리는 속궁합이에요.';}
       else if(ea2===eb2){gI=0;tI='두 사람의 일간이 같은 오행이라 친구처럼 편하지만 설렘은 노력으로 지켜야 해요.';}
       else{gI=-1;tI='두 사람의 일간이 서로 극하는 관계라 애정 표현이 엇갈리기 쉬워요. 작은 표현을 자주 해 주세요.';}}
     score+=(outer?6:0)+[-4,0,4,8][gI+1];
     parts.push(['🔮 기문 겉궁합','세기(世氣) 오행이 같은지',outer?2:0,tO]);
     parts.push(['❤️‍🔥 기문 속궁합','일간끼리 상생·합하는지',gI,tI+(outer&&gI===2?' 세기도 같아 더욱 길한 짝이에요.':'')+'']);}
    // 5. 기질
    const ta=Saju4.personality(A.pillars,A),tb=Saju4.personality(B.pillars,B);const TY=typeof GM_TYPES!=='undefined'?GM_TYPES:{};
    const nm=t=>(TY[t.code]?TY[t.code][0]+' '+TY[t.code][1]+' '+TY[t.code][2]:t.nick);
    let g5=0,t5;if(ta.code===tb.code){g5=1;score+=3;t5='두 사람의 기질이 같아요. 말하지 않아도 통하는 게 많지만, 둘 다 약한 부분도 같으니 서로 챙겨 주세요.';}
    else if(ta.match.includes(tb.code)||tb.match.includes(ta.code)){g5=2;score+=6;t5='서로 부족한 점을 채워 주는 기질 조합이에요. 함께 있으면 서로 성장하는 사이예요.';}
    else{t5='기질이 달라서 서로에게 새로운 면을 보여 줄 수 있어요. 다른 점을 재미있게 받아들이면 좋은 짝이 돼요.';}
    score=Math.max(28,Math.min(98,Math.round(score)));
    const grade=score>=88?['천생연분','💘']:score>=75?['찰떡궁합','💞']:score>=62?['좋은 인연','💗']:score>=48?['노력하면 좋은 사이','🤝']:['서로 배려가 필요한 사이','🌱'];
    let html='<h2>💞 '+anS+' · '+bnS+' 궁합</h2>';
    html+='<div class="ghScore"><span class="num">'+score+'<small>점</small></span><div><div class="gr">'+grade[1]+' '+grade[0]+'</div><div class="who">'+an+'('+aSt+aBr+'일) · '+bn+'('+bSt+bBr+'일)</div></div></div>';
    html+='<div class="ghBar"><i style="width:'+score+'%"></i></div>';
    parts.forEach(([t,sub,g,txt])=>{const pl=pill(g);html+='<div class="ghRow"><h4>'+t+'</h4><span class="ghPill '+pl[0]+'">'+pl[1]+'</span></div><p class="note" style="margin:0 0 2px">'+sub+'</p><p>'+txt+'</p>';});
    html+='<div class="ghRow"><h4>💖 두 사람의 기질</h4><span class="ghPill '+pill(g5)[0]+'">'+pill(g5)[1]+'</span></div>';
    html+='<div class="ghPair"><div class="p"><b>'+an+'</b><span>'+nm(ta)+'</span></div><div class="h">💞</div><div class="p"><b>'+bn+'</b><span>'+nm(tb)+'</span></div></div><p>'+t5+'</p>';
    const tips=[];const low=parts.map((p,i)=>[p[2],i]).sort((a,b)=>a[0]-b[0]);
    const TIP=['서로의 다른 성격을 탓하기보다 "그럴 수 있지"라고 먼저 말해 보세요.','생활 습관은 대화로 규칙을 정해 두면 다툼이 크게 줄어요.','처음의 설렘을 기억할 수 있게 작은 기념일을 챙겨 보세요.','서로에게 없는 기운을 가진 만큼, 상대의 강점을 칭찬해 주세요.'];
    low.slice(0,2).forEach(([g,i])=>tips.push(TIP[Math.min(i,3)]));tips.push('고마운 일은 그날 바로 말로 표현하는 게 가장 좋은 궁합 비결이에요.');
    html+='<h4>💌 잘 지내는 팁</h4>'+[...new Set(tips)].map(t=>'<p>· '+t+'</p>').join('');
    if(!B.hasTime)html+='<p class="note">상대방 태어난 시를 몰라서 시주를 빼고 봤어요. 시를 알면 더 정확해져요.</p>';
    html+='<p class="note">궁합은 두 사람의 일간·일지·띠·오행·기질과 기문 겉궁합(세기)·속궁합(일간)을 전통 역학 원리로 비교한 참고용 풀이예요. 좋은 관계는 결국 두 사람의 마음과 노력으로 만들어져요.</p>';
    {const strip=x=>String(x).replace(/<[^>]+>/g,'').trim(),key=anS+'|'+B.input.y+'-'+B.input.m+'-'+B.input.d;if(key!==ghLogKey){ghLog=[];ghLogKey=key;}
     ghFacts={나:{부름:'자네',성별:A.input.sex==='F'?'여자':'남자'},상대:{부름:'그 사람',성별:B.input.sex==='F'?'여자':'남자',태어난시앎:!!B.hasTime},점수:score,등급:grade[0],
       항목:parts.map(([t,sub,g,txt])=>({항목:strip(t),판정:pill(g)[1],풀이:strip(txt)})).concat([{항목:'두 사람의 기질',판정:pill(g5)[1],풀이:strip(t5)}]),잘지내는팁:[...new Set(tips)],
       내올해운:window.__aiBase?window.__aiBase():null};}
    html+=ghBox();
    R.innerHTML=html;
    if(window.__hangulize)window.__hangulize(R);
  };
})();
// ── 작명 (도깨비작명연구소) ──
(function(){
  const JMD={"bysur":{"姜":["勝之","叡晳","寶升","導憲","怡化","曉燃","柄朱","渽奕","渽雄","頭顯"],"金":["代勳","伸蹊","値佑","受志","受胤","周炫","址娟","垂永","太炫","姝美","娜昀","導熹","導緣","憺憘","抒演","抒進","旻煐","旼徐","明儁","明震","晁顯","河延","渽憲","炫抒","熹練","玄徐","珍熙","甫運","補定","補炅","詵旿","赴昇","逵唎","逵盡","采原","錦美","除勳","除憲","除熹","預玹","頭暎","首賢"],"具":["垂永","導煥","導緣","徒麾","抒進","旼徐","昇賢","明儁","覩煜","赴昇","采原"],"權":["世頂","乘熙","尹志","志叡","玄徐","竪玹","素筵"],"南":["厦連","叡林","叡潾","炫抒","茶然"],"盧":["俊怜","俊性","受志","熹練","輝性","預玹"],"柳":["厚成","叡晳","周炫","炫抒","頭現"],"樑":["佶京","垂映","徒熀","扶旼","昇炫","致羽"],"文":["怡化","舒煐","解林"],"朴":["在泓","夏蓮","彩原","志玹","昶炫","昶薰","智船","曙彬","材鴻","泫曙","炫曙","炫舒","營慧","祗輪","祚永","線優","舒彬","貞玟"],"裵":["孚升","明震","珤震"],"徐":["亞見","例嬋","侑正","在希","垂志","如敏","岫忍","岫賢","曉忍","曉賢","進周"],"石":["旼書","舒軫","雅然"],"成":["倫亞","印偕","字玹","抒河","曉燕","殷綵","洗靜","炫周","營慧","珉至"],"申":["例熹","註嵋"],"孫":["亞見","例嬋","垂志","彰隨","氶再","詣勳","誾呼"],"卞":["尹志","渽雄","炫舒","理綏","舒晛","舒炫"],"李":["例周","例炫","僖盡","受顯","叡勳","周炫","員熺","在耿","埈西","導員","度緣","彩原","彩銀","承禧","抒和","抒河","曉燃","營盡","玹收","珠銀","睿原","知昇","祐珍","至敏","采原","靜受","靜玟"],"吳":["引領","炫亞","蕁僖"],"梁":["曳住","陞現"],"全":["夏蓮","庶言","至現","輝營"],"鄭":["勝之","叡援","懸暎","曉燃","曉鉉","璿財","補頻"],"崔":["峴瑛","忍領","曳住","生愛","眞宇","眞彛","祐在","解圓","高愿"],"韓":["僖珍","叡林","曉賢","理首","茶尹"],"張":["允雅","有拿"],"房":["周炫","抒進","渽憲","玄徐"],"禹":["堵允","導潤"],"蔡":["叡林","曉賢","茶尹"],"宣":["兌沿","怡化","曉燃"],"沈":["抒進","玄徐","預玹"],"宋":["丞栽","彩原","曉燃","柄受","柔弦","玹收"],"方":["怡化","柳璨","舒晛"],"林":["抒進","玄徐","采原"],"白":["旼書","舒軫","雅然"],"尹":["怡化","渽雄","炫舒","理綏","舒煐","解林"],"表":["優周","徐進","明儁"]},"suri":[["태초격","두령운","太初格·頭領運",2,"모든 수 가운데 기본이 되며 우주 본원의 으뜸에 해당하는 수이다. 만물의 시작 또는 출발을 나타내는 수로써 성공을 암시하는 길한 수이다. 시작과 창조의 수이다. 무에서 유를 창조해 낸다는 의미이다. 투자와 노력이 요구되고 또 그 만큼 발전의 이득과 영예를 누리게 된다는 뜻이다."],["분산격","재액운","分散格·災厄運",0,"삶을 영위함에 고달픈 일이 계속되며 장래성이 없어 앞일이 막막한 수이다. 음양이 상합되지 못하고 둘로 쪼개지는 수리이다. 따라서 2수의 의미는 모든 것이 분리분산과 불화대립의 흉수이다. 매사가 헛수고요 공로가 없으며 안정되지 못한 형상으로 몸의 손상, 재물 분탈, 자립의 의지가 없으며 뜻한 일은 어렵고 우유부단, 불화, 고독하다."],["명예격","복록운","名譽格·福祿運",2,"남달리 지혜와 용기가 뛰어남은 물론 큰일을 처리함에 있어 과감한 결단력으로 만인의 우상이 되는 수이다. 음양이 처음으로 형상을 이루는 정족수로서 안정된 수라고 한다. 3수는 어느 쪽으로도 기울어지지 않는다는 의미로 기반이 단단하다는 뜻이 내포되어 있다."],["부정격","파괴운","否定格·破壞運",0,"의지가 약하고 결단을 내림에 있어 불분명한 성격이라 처세술(處世術)이 뛰어나지 못해 대인관계에서 실패가 잦을 수이다. 4는 2의 배수로서 음으로만 구성된 수이다. 2가 둘로 나누어진 분리의 의미라면 4는 아예 사방으로 흩어지는 4산(四散)의 의미를 담고 있다. 동서남북에서 풍파가 겹친다."],["통어격","명재운","通御格·名財運",2,"성품이 어질고 덕(德)과 지혜를 갖추고 있으니 직장인이나 공직에 종사하는 이는 상사로부터 늘 칭송을 받게 되는 수이다. 음양이 화합하는 길한 수리이므로 가정의 화합을 이루고 성격도 원만하며 매사를 주도 면밀하게 주관하므로 주위로부터 두터운 신망과 인정을 받는다. 아울러 어떤 곳에서나 중심적 위치에서 군림하여 단체나 집단의 지도자로서 탁월한 리더십을 발휘한다."],["계승격","덕후운","繼承格·德厚運",2,"온후 독실한 성격을 지니고 있어 만인과 우애를 돈독하게 지내는 수이다. 6수는 생수(生數) 1에 5를 더하여 만들어진 성수(成數)로서 1의 수를 계승한 수이다. 그러므로 가업을 물려받거나 부모에게 유산상속을 받아 착실히 발전시키거나 직위를 계승하며 명예를 확장해 나갈 암시가 있는 수리이다. 6은 횡재나 투기로 성공할 확률이 높은 수리이기도 하다. 귀인의 도움으로 집안이 일어나고 지덕을 겸비하여 만인이 따르니 대업을 성취할 수 있다."],["강성격","발전운","剛成格·發展運",2,"정신력이 아주 강하고 독립심이 뛰어나 빠른 시기에 성공을 거두고 막강한 권위를 누리게 되는 수이다. 굳세고 강직한 성품으로 추진력과 박력이 있어 만난을 극복하여 성공한다. 독립심이 강하기 때문에 동업 또는 종속된 사업은 피하는 것이 좋다. 여성의 경우 직업 부인형으로 가정과 사회에 큰 몫을 할 것이다. 7수는 독단적인 권위와 힘 그리고 고집도 겸하고 있어서 친화력이 다소 모자라서 주위와 화합하는 지혜를 길러야 한다. 다만, 이상과 현실의 괴리로 인하여 정신적인 고통에 시달릴 소지가 많으며 반드시 노력이 따라야 결실을 볼 수 있다."],["발달격","전진운","發達格·前進運",2,"성품이 곧고 자신에게 철저한 성격이라 강한 의지와 끈질긴 인내력, 그리고 추진력을 겸비하여 끝까지 자신의 목표를 달성하여 수명과 복덕을 겸하여 누릴 수 있는 운이다. 17획 명망사해가 외유내강형의 고집으로 일면 타협과 설득이 가능한데 비하여 8획 壽福겸전은 무조건적인 고집이므로 설득이 쉽지 않다."],["종국격","시휴운","終局格·時虧運",0,"큰 뜻을 품었으나 주변에서 알아주지 않으니 이를 펼쳐 보일 기회조차 주어지지 않는 쓸모없는 재목이 되어버린다. 내실보다 겉치레가 많고 행동에 비하여 실속이 없다. 부모덕이 없어 단신 객지에 나가 설령 일시적으로 성공하더라도 오래가지 못한다. 남이 보기에는 크게 이룬 듯 보이나 내용은 빈약하다. 스스로 아직 완성되지 못한 재목임을 알고 부단히 노력하여 실력 양성에 힘쓴 후에 때를 기다려야 한다. 자신은 대재(큰 그릇)이라 생각하고 있으므로 작은 것들은 시시해 보이고 무엇을 해도 이룰 수 있을 것 같은 착각에 빠져 있는데 현실에서는 계속 실패를 거듭하게 되어 답답한 세월을 보내게 된다. 다만, 부단히 노력하고 실력양성에 힘쓰면 다음 운에서 결실을 맺는 경우가 많다."],["귀공격","공허운","歸空格·空虛運",0,"포부가 남달리 크고 재주가 뛰어나 매사에 알차고 계획성 있는 삶을 추구해 나가나, 세월이 갈수록 일관성 없는 추진력으로 공허한 결과를 맞이하게 되는 수이다. 10이나 20수는 마감을 짓고 있는 수로서 텅 비어 있다는 뜻과 함께 무엇도 없다는 것으로 만사허망운, 공허운 이라 한다. 이 수리는 이상하게도 잘 나가다가도 결정적인 순간에 실수를 하여 상심을 겪는 일이 있다. 하는 일마다 헛수고요 공로가 없다. 모든 것이 암흑지경으로 변해 허공을 헤매듯 끝이 보이지 않는 형국이다. 정신적으로 물질적으로 허망한 일을 당해 마음의 상처가 되는 경우가 많다."],["갱신격","재흥운","更新格·再興運",2,"천성이 성실, 근면하고 대인관계 또한 원만하니 타인들로부터 많은 인정을 받게 된다. 11수는 극에서 다시 시작하여 번영하는 의미를 지닌다. 마치 초목이 새봄을 맞아 새 잎과 새 가지가 돋아나는 것과 같다. 굳은 의지와 성실한 사고로 사람들의 관심과 사랑을 한 몸에 받고 그들이 나를 좋아하고 우러러 보면서 내 주위에 모여 들으니 인기가 있다. 정치인, 연예인, 영업사원들에게 좋은 수리이다."],["유약격","고수운","柔弱格·孤愁運",0,"남 다른 능력은 갖추어 일시적으로 성공했다고 해도 멀지않은 시기에 의외의 일이 벌어져 실패 수가 뒤따르게 된다. 12수리는 2수의 연장이다. 매사가 흩어지고 분리되며 힘도 나누어져 약하고 의지도 박약해지기 때문에 박복 운이라서 사람들한테 실컷 잘해놓고도 욕을 먹는 일이 많다. 해당하는 운(원격, 형격, 이격, 정격)에 인생의 시련이나 건강불안을 겪기 쉽다. 일반적으로 미남미녀가 많고 바람둥이 기질을 가지며 특히 남자일 경우에 더욱 바람 끼가 많으므로 이로 인해 가정 불안이 조성되기 쉽다."],["총명격","지달운","聰明格·智達運",2,"탁월한 두뇌와 지혜로 사물의 이치에 통달하여 미래를 내다보는 판단력으로 세상의 흐름과 대세를 정확히 간파하고 그 정확함으로 추진하는 일들이 성공하여 출세의 길로 나아간다. 총운에 있을 경우에는 거의 천재형이며 특유의 카리스마를 보유하여 강력한 리더쉽으로 집단에서 우두머리 역할을 잘 맡는다."],["이산격","파괴운","離散格·破壞運",0,"의협심이 강하여 남의 어려움을 자신의 일처럼 도맡아 하지만, 액운이 따라 심신이 고달프게 된다. 부침파재(浮沈破財)의 운수에 해당하므로 노력을 기울여도 결실이 풍요롭지 않은 수이다. 육친과의 생리사별 후 가정적 파탄을 일으켜 매우 고독하고 괴로운 번뇌의 인생살이를 산다. 20대에 결혼을 하였으면 부부 싸움이 잦고 별거내지는 이혼도 할 수 있다. 이씨나 고씨의 경우에는 총운에서 나올 가능성이 있고 나머지 성씨에서는 주로 세운에서 나온다."],["통솔격","복수운","統率格·福壽運",2,"음양이 화합하는 운이니 타고난 재능과 인덕 그리고 지혜를 겸비하였다. 수많은 닭 가운데 학과 같은 존재라 남보다 눈에 띨 만큼 준수한 용모와 뛰어난 재능을 발휘하는 등 두각을 나타내어 뭇 사람들로 부터 추앙과 신뢰를 한 몸에 받아 사람들의 으뜸이 되며 성공, 발전하여 부귀영화를 누리며 빛나는 인생을 산다. 다만, 자신만 잘났다고 교만한 생각을 품는 경우가 많다."],["덕망격","유재운","德望格·裕財運",2,"마음이 어질고 너그러워 어려운 환경에 있는 사람들을 직접 찾아 다니며 돌보아주고 선을 베푸는 기질을 갖추고 있어서 다른 사람들로 부터 호인 또는 착한 사람이라는 말을 많이 듣는다. 또한 사람이 좋아서 남의 부탁을 들으면 겉으로는 거절하면서도 결국 남을 도와준다. 이 수리는 여성에게 아주 좋은 수리이다. 이 수리는 무해무덕하고 무덤덤하고 착한 사람으로 사업보다는 직장생활에 잘 맞으며 융화를 잘한다. 실속은 없더라도 남에게 베풀어주는 착한 사람이므로 다른 사람들과의 융화력은 뛰어나지만 사업가로 나서기에는 문제가 있다."],["용진격","창달운","勇進格·暢達運",2,"의지가 굳세고 박력이 넘치며 적극적이고 출세를 위해 매진하게 되므로 대업을 성취하여 많은 사람들로부터 존경을 받게 된다. 강한성품으로 어려움을 극복하고 초지일관하여 모든 일을 성사시켜 대업을 이룬다. 자립으로 대성하여 이름을 천하에 떨치고 여러 사람의 추앙을 받는다. 활동적이며 의지가 굳어 한번 품은 뜻은 어떠한 어려움이 닥치더라도 불굴의 노력과 인내로 끝내 관철시켜 목적을 달성한다. 불굴의 의지로 자신의 주장과 목표를 끝까지 관철시키는 강한 수리이므로 여자가 감당하기에는 부담스러운 경우이다. 자기주장과 고집이 강하므로 타인의 말을 들어주는 척만 할뿐 결코 타인의 조언을 쉽게 받아들이지 않는다. 또한 신경이 예민하고 자존심이 강하므로 마음의 상처도 받기 쉬운 유형이다. 외국에 나가 성공한 사례가 많다."],["발전격","융창운","發展格·隆昌運",2,"확고한 신념과 뛰어난 지모로 점차 자신의 일을 발전시켜 그 명성을 널리 떨치고 자신이 하는 분야에서 최고의 자리에 올라 부귀영달하는 운이다. 예체능에 재능이 있는 기운이나 손재주가 많고 세심하고 민감하며 감수성이 풍부하다. 이 수리는 풍부한 감수성, 탁월한 예술감각, 타인에 대한 배려심을 갖춘 마음이 따듯한 사람으로 여성에게 가장 적합한 수리이다."],["성패격","병악운","成敗格·病惡運",0,"명석한 두뇌와 남다른 실천력을 바탕으로 부단한 노력을 기울이기는 하지만 이상하게도 운이 따라주지 않으니 예기치 못한 고난이 닥쳐와 중도에 좌절해 버리고 마는 안타까운 수리다. 일시적인 성공이 오는가 싶어도 의외의 일이 발생하여 그간의 수고도 수포로 돌아가므로 인생이 고난뿐이라 생각할 때가 많다. 비극적 환경속에서 외롭다는 말을 입에 달고 살 팔자이며 혼자 생각하는 시간이 많은 기운이다."],["공허격","허망운","空虛格·虛妄運",0,"이 수리는 흉한 수리로 성명학상으로 가장 꺼려하는 수리이다. 20수리는 음끼리 만난 수이므로 남녀간의 인연이 어긋나고 길함은 적고 흉사만 많은 수이다. 19수리와 마찬가지로 아무리해도 이루어지지 않는 운이다. 탁월한 아이디어를 가진 똑똑한 사람이지만 돈을 추구하면 반드시 망한다. 창의력을 바탕으로 사업성을 시도하지만 끊임없이 성공과 몰락을 반복하다가 결국은 망한다. 다만, 자선이나 베푸는 일(성직자, 자선사업가)또는 법률가, 군인, 의사, 교사(타고난 칼의 기운을 활용하는 등의 직업)등으로 활용하면 흉을 면할 수 있다.(다만 건강불안은 항상 주의하여야 한다). 일반적으로 자아가 강하고 고집이 세며 교만하여 타인에게 쉽게 설득되지 않는다."],["자립격","두령운","自立格·頭領運",2,"솔직한 태도와 매사에 적극적인 사고방식으로 능력을 발휘하니 부귀공명을 힘들지 않고도 얻음은 물론 사회적 국가적으로도 매우 중요한 위치에 오르게 된다. 뛰어난 지모와 덕성, 성실성은 뭇 사람들의 선망의 대상이 되어 존경심을 한 몸에 받으며 지도자로 추대되는 두령운의 기운을 갖는 수리이다. 이와같이 만인의 추대를 받은 지도자로서 높은 위치에서 많은 사람들을 거느리고 자신의 역량을 남김없이 발휘한다. 대장의 기운이니 무리 속에서 언제나 높은 자리에서 살아가며 부귀영화를 누린다. 여성의 경우 전업주부 보다 사회활동을 하는 것이 좋다."],["중절격","박약운","中折格·薄弱運",0,"외모가 수려하고 재능과 지혜 또한 탁월하여 맡은 임무를 처리해 나감에 있어 남보다 빠른 추진력을 보이기는 하나, 항상 결실이 풍요롭지 않은 수이다. 비상한 재주를 가졌으나 때를 만나지 못해 재주를 펼 수 없으므로 세상에 대한 비관과 근심 걱정, 원망만 가득한 삶이 된다. 모든 일이 뜻대로 되지 않아 말짱 헛수고로 돌아가고 뜻하여 바란 일은 중도에서 좌절과 실패를 맞게 된다. 도모하는 일마다 거의 이룰 수 없다. 꿈은 크고 허세가 심하며 칭찬에 인색하고 남의 결점에 민감하다. 아웃사이더 기질이 강하여 비판적 성향을 띤다. 사주명리학에서 원진살과 유사한 성질이다."],["혁신격","왕성운","革新格·旺盛運",2,"명석(明晳)한 두뇌와 끈기 있는 적극적인 행동이 젊은 나이에 입신양명(立身揚名)의 길에 들어서게 한다. 하늘 중간에 해가 높이 떠있는 형상으로 일약 출세의 기운으로 많은 사람들의 중심이 되어 그들을 통솔하고 즉 영도자의 역할을 하면서 태양처럼 크게 빛나며 성공한다. 좌절하더라도 반드시 극복하는 강한 의지력을 가졌다. 여자의 경우에는 강한 기질이긴 하지만 의지가 굳고 생활력이 강하여 직업 전선에 나서면 다른 사람들에게 뒤지지 않고 열심히 살아가는 장점도 있으며여자라도 생활력이 매우 강하다."],["출세격","축재운","出世格·蓄財運",2,"무에서 유를 창조하는 수리다. 따라서 맨손으로 시작해서 꾸준히 노력하여 재산을 모아 큰 부를 축적하고 성공해서 이름을 널리 날린다. 자수성가로 부자가 되는 수다. 상황을 헤아려 꾀를 내는 계교능력이 탁월하여 여러 가지 어려운 일을 잘 헤쳐나간다. 여자는 현모양처나 또순이 기질이 있다. 재물운과 여복을 의미하므로 주로 한자 획수에서 초년에 오면 부자집에서 태어나거나 당사자를 낳고 나서 집이 부자가 되는 경우가 많고 총획에서 오면 자수성가로 부를 축적하는 경우가 많다. 31획 자수성가 보다는 자수성가의 의미(힘든 정도)가 수월하다."],["안강격","재록운","安康格·財祿運",2,"지모 출중격으로 지략이 뛰어난 수리다. 이겨놓고 싸우는 수리라 지모로 성공한다. 싸움도 꼭 이기는 싸움을 하는 운이다. 아무리 어려운 일도 능히 잘해 나가면서 처신을 한다. 자기가 꾸민 일은 거의 성공한다. 영리한 계교로 모든 일을 계획대로 순풍에 돛단 듯이 순조롭게 성공시킨다. 언제나 주변의 어려움을 기지로 잘 해결한다. 머리가 뛰어난 지략가의 수리로 이순신(李舜臣) 장군의 총운이다. 남녀공히 가정을 중시하는 수리이기 때문에 여자들은 현모양처이며 남자들도 가정을 소중히 여기는 가정제일주의자이다."],["만달격","영웅운","晩達格·英雄運",2,"의협심이 강하고 용맹하여 보스기질이 강하여 자기 몸을 돌보지 않고 희생하더라도 앞장서기를 잘한다. 큰일을 도모하고 실천하기를 좋아하여 승승장구하여 영웅호걸의 지위에 까지 오르게 되지만 평탄한 일상을 추구하는 순탄한 삶을 일구어 나간다."],["대인격","중절운","大人格·中折運",1,"대인의 풍모를 지니고 영리하고 비범한 자질에 강한 자아심과 지도력을 겸비하여 큰 야망을 가지고 대업을 이루고 출세하여 부귀영달 한다. 대인의 형상이니 야망이 커서 스케일이 크다. 따라서 사소한 일에 신경도 쓰지 않고 흔들리지도 않는다. 대인격이라 해당 분야에서 최고의 명망을 유지 할 수 있다. (※ 영리, 비범, 대범, 야망, 지도력, 인기 → 운동이나 예능분야에 재능)"],["풍파격","파란운","風波格·波瀾運",0,"만경창파에 일엽편주가 떠 있어 큰 파도를 만난 형상이니 모든 것이 쓸려나갈 수 있다. 좋은 기회를 타고 일약 천하에 이름을 떨치는 호걸이나 풍운아 격으로 인생에 파란곡절이 있다."],["성공격","향복운","成功格·享福運",2,"권력의 수리다. 포부가 원대하고 지모와 활동력이 탁월하여 중단 없이 발전을 이룩해 대업을 성취하게 되고 부귀장수하기 때문에 더 할 나위 없는 길한 수리이다. 권력의 수리이며 강한 권력욕을 가진다. (※ 대표적인 재물수리 → 24획 부귀영화, 대표적인 권력수리 → 29획 권력재물 ⇒ 24획+29획 = 부와 권력을 동시에 갖음.)"],["불측격","불안운","不測格·不安運",1,"길과 흉의 양극단을 달리는 운명이다. 특이한 발상과 권모술수로 큰 일을 성취하여 한 때 성공의 가도를 달리는가 싶다가도 재난과 악운이 일시에 겹쳐 온갖 어려움을 겪게되며 또 얼마 안가서 어려움을 딛고 성공의 기회를 잡는다.(※ 초반이 좋으면 후반이 않좋고 초반이 않좋으면 후반이 좋다. 마음이 따듯한 사람들이다.)"],["세찰격","흥가운","世察格·興家運",2,"부모의 도움을 받기 보다는 자수성가하는 수리이다. 즉 지혜와 용기 그리고 굳건한 의지와 불굴의 정신을 바탕으로 자신의 힘으로 어려움을 극복하고 최선을 다하여 자립 대성하여 부귀안락하고 공명을 떨치며 수복강령하는 운이다. 도움없이 성공하는 대표적인 수리이다.(※ 성공의 규모는 주역괘에 영향을 받음(산천대축 - 대흥, 풍천소축 - 소흥)"],["순풍격","왕성운","順風格·旺盛運",2,"뜻밖의 행운으로 인생을 성공의 길로 바꿔놓는 귀인을 만나거나 승진을 하고 생각지도 않은 곳에서 재물이 들어오거나 뜻밖의 성공의 기회를 얻는 등 재물과 명예를 얻고 상하의 신망과 존경을 받는다.(※ 기회포착에 민첩하다. 정주영 회장에 있는 수리)"],["등용격","융성운","登龍格·隆盛運",2,"권위가 하늘을 찌를 지경의 수리이고 타고난 머리에 호탕한 기질을 가지고 권위 있는 자리에 올라 이름을 널리 알린다. 재주와 덕성을 겸비하고 용기와 결단성 그리고 추진력을갖추고 있다. 어떤 난관이 있더라도 능히 돌파하고 타개하여 마침내 큰 뜻을 이루어 그 명성과 위세가 온 세상에 진동하는 운수다. 여성이 이 수리를 가지면 사회적으로 우두머리가 되고 남자의 능력에 버금가는 그릇이 큰 여성이긴 하지만 수리가 너무 강하여 남편을 이길 수 있으니 그것이 흠이다. 남자에게는 매우 길한 수리이지만 여자에게 가장 부담스러운 수리로 여자의 경우에는 독신의 기운이 강하다.여자가 독신으로 산다면 큰 무리는 없다."],["변란격","파멸운","變亂格·破滅運",0,"4나 14수리와 마찬가지로 분리, 파산의 흉한 작용이 미치고 있으므로 가족 간의 이합집산, 반목과 불화, 패가, 직업상의 잦은 변동과 좌천, 실직, 병고, 등이 발생한다. 부모형제 및 처자와의 이별로 외롭고 고독할 수이다. 주관적이기 보다는 객관적이고 타인의 조언도 귀담아 들을 줄 아는 열린 마음이 필요하다."],["태평격","안강운","泰平格·安康運",2,"이 수리는 일을 처리하는데 엄격함과 신중함이 있어 주어진 직분에 대해 평생을 통해 성실히 종사하는 유형의 사람에게서 많다. 학문과 지혜를 겸비하였으니 비록 영웅호걸은 안 될 지언정 행복하고 편안한 일생을 영위하게 된다. 남자에게는 박력이 부족하고 잔소리가 많은 것이 흠이다. 여자가 이수리가 있으면 매력을 발산하여 주위의 많은 남성들이 따르게 되며 결혼 후에도 현모양처로서 내조를 잘하며 가정의 화목을 위하여 최선을 다하므로 여성으로서는 가장 안전되고 편안한 좋은 수리이다. 성실하고 온유하므로 전형적인 여성의 수리이고 남자일 경우에는 잔소리가 많고 좀생이 기질이 있으며 여성적인 직업(디자이너, 요리사, 미용사 등)에 종사하는 경우가 많다.(※ 말을 많이 필요로 하고 따듯함을 필요로 하는 정신과 의사나 카운셀러 등에 종사하면 좋고 꼼꼼함을 요구하는 회계사나 연구직도 좋다.)"],["영웅격","파란운","英雄格·波瀾運",0,"타인을 위한 희생정신이나 의협심이 있는 영웅적 기질이므로 타인을 위해 사는 이타적인 삶으로 동분서주하는 생활로 분주하게 움직이지만 바쁜 만큼의 실속이 없고 고난이 따르며 승패의 운이 자주 바뀌고 희비의 쌍곡선이 돌고 도는 무상한 운수다.종교, 철학이나 사회사업에 적합하다."],["정치격","출세운","政治格·出世運",2,"자기 분야에서는 권위가 대단하고 매우 충실하여 큰 성공을 거두는 형상으로 비할 바가 없이 좋은 운수이다. 만 가지 어려움을 돌파하고 큰 업적을 이룰 뿐만 아니라 남을 배려하는 넓은 마음의 소유자이며 자상하고 인정이 많고 덕망과 자비, 포용력이 있어서 많은 사람들이 훌륭한 사람이라고 칭송한다."],["문예격","학사운","文藝格·學士運",2,"온화한 성격을 가지고 있으며 재주가 뛰어나고 총명할 뿐만 아니라 섬세한 감수성을 가지고 있어 자신과의 싸움으로 명성을 얻는 문학, 예술, 창작, 과학, 기술, 서예 등으로 나아가면 큰 업적을 남겨 명성을 날리게 된다."],["장성격","지휘운","將星格·指揮運",2,"장군의 풍모로서 재주와 계략이 탁월하고 발군이라 만난을 극복하고 기회를 얻으면 파죽시세로 일약 성공을 거두어 위세와 명성을 천하에 떨쳐 세인의 존경을 한 몸에 받는다. 구름이 걷히고 달이 나타난 형상이다."],["변화격","공허운","變化格·空虛運",0,"운기가 공허하고 변화무쌍하다. 한번 길운이 오면 뒤이어 쇠운이 오므로 한때의 성공도 오래가지 못한다. 더구나 투기적 욕심도 있어서 일확천금을 꿈꾸다가 패가망신하는 일도 있게 된다."],["고명격","제중운","高名格·濟衆運",2,"앞날을 예측하는 능력과 세상의 만사를 통찰하는 안목이 깊고 선견지명이 있어 지도자적 자질이 뛰어난 수리이다. 용기, 지혜, 덕망을 모두 겸비했으니 명성이 천하에 떨쳐서 수명장수하고 부귀영화를 누리면서 가문이 날로 번창한다. 신중한 처세와 큰 일을 도모하는 대담함으로 후세에 까지 그 이름을 떨치고 자식이 잘되는 수이다. 41획 선견고명, 45획 통달사해, 48획 배후조정은 교육자나 정치가 등에 적합한 지도자적 수리로서 유사성을 갖는다. 자식들이 잘되는 수리이기도 하다."],["신고격","수난운","辛苦格·受難運",0,"타고난 재주가 많아 다방면으로 박학다식 하다보니 의욕이 넘쳐서 여러가지 일에 손을 대지만 결과적으로는 한 가지 일도 마무리가 되지 못해서 좌절감만 커진다. (※ 초지일관이 필요한 수리이다.)"],["성쇠격","산재운","盛衰格·散財運",0,"외화내빈이라고 겉으로는 화려하고 그럴싸해 보이지만 안으로는 내면의 근심이 많고 재액이 겹치므로 삶에 대한 회의를 많이 느끼게 된다. 더구나 의지까지 박약하여 파란과 조난으로 어려움에 닥칠때 자포자기하게 되며 허황된 유혹에 쉽게 빠진다. 43획 패가망신이나 44획 백전백패는 20획 백사실패와 유사하다."],["침마격","파멸운","侵魔格·破滅運",0,"인생을 통해 겪을 수 있는 모든 고난을 겪는 수이다. 하는 일마다 마가 끼어 잘되던 일도 뜻밖으로 실패로 끝나게 되고 설령 물려받은 유산이 있다해도 추풍낙엽 처럼 흔적도 없이 흩어져 버려서 생활고를 면할 수 없게 된다."],["대각격","현달운","大覺格·顯達運",2,"지혜가 출중하고 의지가 확고하여 부귀영화를 누린다. 세상의 이치를 꿰뚫는 선견지명과 천재적인 재능으로 만민의 우두머리로서 대업을 성취하여 이름을 사해에 떨치게 된다."],["미운격","비수운","未運格·悲愁運",0,"비록 천재적인 발상과 재능이 있어도 때를 만나지 못한 체 암흑에 갖혀 이리저리 방황만 하고 있는 형상이 되므로 비관과 근심만 가득한 나날을 보내게 된다. 소극적이고 비사교적인 성품으로 인해 사회적으로도 출세 운과는 거리가 멀다. 다만 내면의 심리를 탐구하거나 발명 등의 독자적인 창작분야 등의 일에서는 특유의 성품과 재능을 이용하여 적지 않은 성취감을 가질 수 있다."],["출세격","득시운","出世格·得時運",2,"물고기가 대해를 만난 격이니 만물이 소생하는 봄기운과 같은 소생과 활력의 기운이 넘치게 된다. 귀인의 도움이 있어서 큰 실패를 모르고 문제를 해결하게 되며 도모하는 일마다 순풍에 돛단 듯 순조롭게 진행되어 대부대길(大富大吉)한 수이다. (※ 대인관계를 중시하는 업종에 적합하다.(사업가, 카운슬러))"],["제중격","영달운","濟衆格·榮達運",2,"성품이 원만하고 정직하여 다른 사람들의 모범이 되므로 추앙과 신망을 잃지 않는다. 무슨 일이든 너그럽게 받아들이고 포용하는 성질이 있어 남을 선도하는 상담역이나 고문, 지도자, 스승의 역할을 하면 좋다."],["변화격","성패운","變化格·盛敗運",0,"행운과 불운이 동시에 존재하는 운수로서 조건의 여하에 따라 행운이 될 수도 있고 불운이 될 수도 있다. 어느 정도의 성공을 이루면 반드시 실패가 따르는 수리이며 변화무쌍한 기운을 의미하기 때문에 정치가나 투기꾼들에게 많은 수리이다."],["상반격","길흉운","相半格·吉凶運",0,"한 번은 크게 성공하나 그 후에는 실패가 많아 패가망신하는 수이다. 갈수록 형편이 나빠지는 대흉의 수리이다."],["길흉격","성패운","吉凶格·盛敗運",1,"파란변동이 많고 행, 불행의 기복이 심한 수리이다."],["승룡격","시승운","昇龍格·時乘運",2,"무에서 유를 이끌어내듯이 뛰어난 지략과 선견지명으로 큰 일을 성취한다. 세상의 흐름을 간파하는 통찰력과 식견이 밝고 일을 도모하는 능력이 탁월하여 기회가 주어지면 놓치지 않고 상승과 발전의 발판으로 삼아 승승장구하면서 권위와 명예를 얻는다. 이름에서는 나오기 어렵지만 호와 함께하면 가능한 수리이다. (※ 통찰력과 식견 → 교육자, 학자, 타고난 재능 → 예술가 등에 적합하다.)"],["내허격","반길운","內虛格·半吉運",0,"겉으로는 화려하고 크게 성공한 듯 보이지만 실제로는 금방 실패하여 안으로는 근심과 걱정만 가득차서 어떤 즐거움도 없는 형상이다."],["무공격","패가운","無功格·敗家運",0,"인간이 감내 할 수 있는 고통의 한계를 넘어서 재난이 닥쳐오는 수리이다. 역마살이 끼어 고향을 떠나 타향에서 분주히 노력하는데도 성공의 운이 없고 매사에 실패만 거듭한다."],["미달격","불안운","未達格·不安運",1,"대길수인 5와 대흉수인 50이 합친 운수로 길흉이 반반이다. 자칫 잘못하다가는 신기루만 쫓다가 일생을 허비 할 수도 있다."],["한탄격","패망운","恨歎格·敗亡運",0,"의지가 약하고 인내력도 부족한데다가 주변으로부터의 도움도 받기 힘들어져 매사가 좌절감만 커지게 되고 현실적으로는 곤궁한 생활을 면치 못한다."],["봉시격","강성운","逢時格·强盛運",2,"비록 벗어나기 힘든 시련이라도 어느 정도 시간이 흐르고 때가 되면 운세가 전환되어 매사가 순조롭게 풀려 나간다. 일확천금을 꿈꾸는 체질이 아니라 처음부터 한 발짝 씩만 나가는 노력형이다. 근면하기 때문에 지위를 더하고 재물을 불려 나간다."],["선곤격","후복운","先困格·後福運",1,"길흉이 반반인 수리이지만 시작보다 결과가 좋게 되므로 인생의 말년으로 갈수록 노력한 만큼의 성취감을 맛보게 된다."],["재화격","불성운","災禍格·不成運",0,"의지가 박약하고 인내력이 부족하여 모든 일이 이루어지지 않고 재화가 속출해서 역경에 빠지며 가산을 탕진하는 비운의 수리다."],["동요격","재난운","動搖格·災難運",0,"동서남북을 돌아다녀도 성사되는 것보다 실패되는 것이 많다."],["이지격","재리운","理智格·財利運",2,"지혜가 출중하고 지략이 있어서 재물운과 영예운을 겸비한 부귀영화격의 매우 길한 수리이다.(※호를 넣어 지을때 선택하는 수리(52획 비룡승천 또는 61획 부귀영달))"],["화락격","쇠퇴운","花落格·衰退運",0,"한 마디로 쇠퇴와 실패의 운세를 암시한다. 사회적으로는 신망을 잃게되고 고난과 번민으로 인해 사업장으로는 발전하기 어려워지므로 기력이 노쇠한 가운데 횡액이 가중되어 일신상으로는 고독하게 될 수리이다. 여자는 구설수를 조심하여야 한다. 종교, 철학, 단순연구직에 적합하다."],["순성격","발전운","順成格·發展運",2,"만물을 변화시키고 생육시키는 번영의 형상이므로 뜻하는 모든 것이 순조롭게 발전해 간다. 행복을 누리는 행운의 길수이다."],["봉상격","쇠멸운","逢霜格·衰滅運",0,"침체와 파멸이 중첩될 수이므로 가장 흉한 수리중의 하나이다. 의욕이 앞서다보니 생각이 수시로 바뀌어 일의 처음은 있어도 끝은 없다."],["휘양격","흥가운","輝陽格·興家運",2,"원만한 성품과 성실한 자세로 인해 주변의 신뢰와 존경을 받으면서 젊어서부터 성공과 출세의 길로 들어서게 되며 중년 이후에는 사회적인 명사로서 이름을 널리 떨치게 된다."],["암야격","실등운","暗夜格·失登運",0,"우둔하고 계획성이 없는 천성으로 인해 빈곤과 역경이 계속되며 재난이 겹쳐서 진퇴양난의 현상이 오래 지속된다."],["천복격","영달운","天福格·榮達運",2,"만사가 의지대로 되므로 하늘로부터 복을 타고난 것처럼 이름을 사해에 떨치게 된다."],["명지격","발명운","明智格·發明運",2,"생각이 깊고 주도면밀한 계획을 세워서 일을 진행하므로 좋은 기회가 왔을 때 그 기회를 놓치지 않고 성공과 재물축적의 발판으로 연결시킨다."],["종말격","정지운","終末格·停止運",0,"의지가 견고하지 못해 마음은 항상 불안과 근심으로 흔들리고 우유부단한 성격 탓에 주관없이 일을 처리하다가 타인의 유혹이나 함정에 빠져 곤란을 면하기 어렵게 된다."],["공허격","암야운","空虛格·暗夜運",0,"도모하는 일마다 참담한 결과를 가져올 뿐이다. 하나의 재난을 피해 돌아서면 생각지도 않은 재난이 다시 버티고 서 있는 형국이라서 극도의 인내와 노력으로 삶을 개척하려 하여도 만사가 여의치 않고 처자와도 생리사별하게 되어 고향을 떠나 먼 적막강산의 객지에서 홀로 외로울 수리이다."],["현룡격","발전운","見龍格·發展運",1,"길흉이 반반인 격으로 난관을 헤쳐 나가는 의지와 용기로 인생의 험준한 봉우리들을 넘다보면 반드시 중년 이후에 노력한 만큼의 성공을 거둬서 부귀영화를 누리게 된다."],["상반격","후곤운","相半格·後困運",0,"길흉이 함께 섞여 있으니 인생의 희비가 교차한다. 겉으로는 길하나 속으로는 불안하며 길흉이 상반이라 처음에는 행복하나 후반에는 불행한 운이다."],["평길격","안과운","平吉格·安過運",2,"인생의 초반에는 다소 운세가 약하여 심리적인 어려움이 크지만 후반부로 갈수록 운세가 순조롭고 호운이 계속되므로 입지전적인 인물은 못되더라도 평범함 속에서 만족을 느낄 수 있는 안라과 작은 행복이 보장된 삶을 영위한다."],["우매격","불우운","愚昧格·不遇運",0,"지혜가 없는 가운데 매사를 무계획과 무위도식으로 일관하므로 곤궁한 생활을 면하지 못한다."],["적시격","평화운","適時格·平和運",1,"강한 운세가 이어지다가도 그 속에 흉운이 되어 재난이 닥칠수 있으나 늘 분수를 지키고 신중한 자세로 내일을 계획한다면 심신 모두 안정과 건강을 유지할 수 있게 된다."],["선곤격","후성운","先困格·後盛運",1,"중년까지는 곤경이 계속되나 이에 좌절하지 않고 모든 흉사를 견뎌낸 사람에게는 중년 이후부터 서서히 운이 열리기 시작하여 후반 인생은 평범한 복을 누린다."],["전후격","길흉운","前後格·吉凶運",0,"의지가 박약하고 세상풍파와는 거리가 먼 귀공자격의 성품이라서 의존적이고 실속이 없는 생활을 하게 된다."],["선길격","평복운","先吉格·平福運",1,"타고난 재능과 노력으로 중년 이전에는 성공의 기쁨을 만끽하며 부귀영화를 누린다."],["종극격","종말운","終極格·終末運",0,"희망의 서광이 비춰주지 않으므로 아무리 노력을 해도 성취한 결과는 너무나 가볍고 미미한 것이어서 기력만 소진한 채 삶의 의욕마저 상실하게 된다."],["종결격","은둔운","終結格·隱遁運",0,"수리의 끝으로 만사가 종결된다는 뜻이다."],["환원격","성대운","還元格·盛大運",2,"이 81 수리는 다시 1로 환원하는 수이다. 9의 9승으로 최극수이다. 따라서 81 수가 암시하는 의미는 1이 의미한 바와 대동소이하여 소생과 창조의 기운을 나타낸다. 즉 사업을 다시 일으킨다거나 잃었던 명예와 재산을 되찾는 데에 가장 알맞은 수리이다. 한마디로 1과 맞먹는 강한 운세를 암시하는데 대길수이다. 80이 지나면 다시 새로운 운이 되돌아오게 된다. 양기가 다시 돌아와 메마른 초목에 춘풍이 일고 봄비가 내려 다시 서서히 풀리기 시작하고 신용이 회복되어 뜻한 바 소원을 성취한다."]],"hj":{"導":[16,"이끌","도"],"頭":[16,"머리","두"],"寶":[20,"보배","보"],"柄":[9,"자루","병"],"憲":[16,"법","헌"],"顯":[23,"나타날","현"],"升":[4,"되","승"],"朱":[6,"붉을","주"],"采":[8,"캘","채"],"垂":[8,"드리울","수"],"抒":[8,"풀","서"],"河":[9,"물","하"],"玄":[5,"검을","현"],"原":[10,"근원","원"],"永":[5,"길","영"],"進":[15,"나아갈","진"],"延":[7,"끌","연"],"徐":[10,"천천할","서"],"赴":[9,"나아갈","부"],"明":[8,"밝을","명"],"補":[13,"도울","보"],"憺":[17,"편안할","담"],"昇":[8,"오를","승"],"儁":[15,"준걸","준"],"緣":[15,"인연","연"],"定":[8,"정할","정"],"憘":[16,"기뻐할","희"],"旼":[8,"화할","민"],"珍":[10,"보배","진"],"代":[5,"대신","대"],"炅":[8,"빛날","경"],"熙":[13,"빛날","희"],"勳":[16,"공","훈"],"暎":[13,"비칠","영"],"震":[15,"진동할","진"],"首":[9,"머리","수"],"値":[10,"값","치"],"詵":[13,"많을","선"],"晁":[10,"아침","조"],"演":[15,"통할","연"],"賢":[15,"어질","현"],"佑":[7,"도울","우"],"旿":[8,"밝을","오"],"逵":[15,"한길","규"],"除":[15,"덜","제"],"姝":[9,"예쁠","주"],"錦":[16,"비단","금"],"盡":[14,"다될","진"],"美":[9,"아름다울","미"],"唎":[10,"가는소리","리"],"熹":[16,"성할","희"],"例":[8,"법식","예"],"渽":[13,"맑을","재"],"旻":[8,"하늘","민"],"煐":[13,"빛날","영"],"覩":[16,"볼","도"],"徒":[10,"무리","도"],"煥":[13,"밝을","환"],"煜":[13,"빛날","욱"],"麾":[15,"지휘할","휘"],"世":[5,"인간","세"],"尹":[4,"다스릴","윤"],"竪":[13,"세울","수"],"素":[10,"흴","소"],"乘":[10,"탈","승"],"志":[7,"뜻","지"],"頂":[11,"정수리","정"],"玹":[10,"옥돌","현"],"筵":[13,"장소","연"],"娟":[10,"예쁠","연"],"叡":[16,"밝을","예"],"炫":[9,"빛날","현"],"茶":[12,"차","다"],"然":[12,"그러할","연"],"林":[8,"수풀","림"],"厦":[12,"큰집","하"],"連":[14,"이을","연"],"卿":[12,"벼슬","경"],"潾":[16,"맑을","린"],"預":[13,"미리","예"],"受":[8,"받을","수"],"練":[15,"익힐","연"],"柳":[9,"버들","유"],"周":[8,"두루","주"],"厚":[9,"두터울","후"],"現":[12,"나타날","현"],"晳":[12,"밝을","석"],"成":[7,"이룰","성"],"佶":[8,"바를","길"],"致":[10,"이를","치"],"扶":[8,"도울","부"],"京":[8,"서울","경"],"熀":[14,"환히빛날","엽"],"映":[9,"비칠","영"],"羽":[6,"깃","우"],"怡":[9,"기쁠","이"],"解":[13,"풀","해"],"舒":[12,"펼","서"],"化":[4,"될","화"],"彩":[11,"채색","채"],"營":[17,"경영할","영"],"智":[12,"지혜","지"],"曙":[18,"새벽","서"],"線":[15,"줄","선"],"祚":[10,"복","조"],"慧":[15,"지혜","혜"],"船":[11,"배","선"],"彬":[11,"빛날","빈"],"優":[17,"넉넉할","우"],"孚":[7,"미쁠","부"],"珤":[11,"보배","보"],"岫":[8,"산굴","수"],"侑":[8,"너그러울","유"],"忍":[7,"참을","인"],"正":[5,"바를","정"],"如":[6,"같을","여"],"在":[6,"있을","재"],"敏":[11,"민첩할","민"],"希":[7,"바랄","희"],"亞":[8,"버금","아"],"見":[7,"뵈올","현"],"嬋":[15,"고울","선"],"曉":[16,"새벽","효"],"雅":[12,"맑을","아"],"書":[10,"글","서"],"軫":[12,"수레","진"],"倫":[10,"인륜","윤"],"字":[6,"글자","자"],"璉":[16,"호연","연"],"印":[6,"도장","인"],"珉":[10,"옥돌","민"],"洗":[10,"씻을","세"],"殷":[10,"성할","은"],"偕":[11,"함께","해"],"燕":[16,"제비","연"],"至":[6,"이를","지"],"靜":[16,"고요할","정"],"綵":[14,"비단","채"],"註":[12,"주낼","주"],"嵋":[12,"산이름","미"],"氶":[5,"도울","승"],"彰":[14,"밝을","창"],"詣":[13,"이를","예"],"誾":[15,"화평할","은"],"再":[6,"거듭","재"],"隨":[21,"따를","수"],"準":[14,"법도","준"],"呼":[8,"부를","호"],"理":[12,"다스릴","이"],"綏":[13,"편안할","수"],"雄":[12,"수컷","웅"],"沇":[8,"물이름","연"],"西":[6,"서녘","서"],"淨":[12,"맑을","정"],"沚":[8,"물가","지"],"燃":[16,"불탈","연"],"埈":[10,"높을","준"],"收":[6,"거둘","수"],"祐":[10,"도울","우"],"僖":[14,"기쁠","희"],"引":[4,"이끌","인"],"蕁":[18,"지모","담"],"領":[14,"거느릴","영"],"曳":[6,"끌","예"],"住":[7,"살","주"],"陞":[15,"오를","승"],"輝":[15,"빛날","휘"],"夏":[10,"여름","하"],"庶":[11,"여러","서"],"蓮":[17,"연꽃","연"],"言":[7,"말씀","언"],"懸":[20,"달릴","현"],"璿":[19,"아름다운옥","선"],"勝":[12,"이길","승"],"援":[13,"당길","원"],"頻":[16,"자주","빈"],"財":[10,"있을","재"],"之":[4,"갈","지"],"峴":[10,"고개","현"],"瑛":[14,"옥빛","영"],"眞":[10,"참","진"],"生":[5,"날","생"],"高":[10,"높을","고"],"彛":[16,"떳떳할","이"],"愛":[13,"사랑","애"],"愿":[14,"삼갈","원"],"晟":[11,"밝을","성"],"度":[9,"법도","도"],"知":[8,"알","지"],"珠":[11,"구슬","주"],"睿":[14,"슬기","예"],"銀":[14,"은","은"],"善":[12,"착할","선"],"仁":[4,"어질","인"],"和":[8,"화할","화"],"秀":[7,"빼어날","수"],"自":[6,"스스로","자"],"松":[8,"소나무","송"],"岸":[8,"언덕","안"],"多":[6,"많을","다"],"民":[5,"백성","민"],"慈":[13,"사랑","자"],"昭":[9,"밝을","소"],"有":[6,"있을","유"],"允":[4,"진실로","윤"],"拿":[10,"잡을","나"],"俊":[9,"준걸","준"],"性":[8,"성품","성"],"承":[8,"이을","승"],"禧":[17,"복","희"],"耿":[10,"빛날","경"],"員":[10,"둥글","원"],"堵":[12,"담","도"],"潤":[16,"윤택할","윤"],"娜":[10,"아리따울","나"],"昀":[8,"햇빛","윤"],"宣":[9,"","선"],"兌":[7,"빛날","태"],"沿":[9,"따를","연"],"熺":[16,"성할","희"],"奕":[9,"클","혁"],"柔":[9,"부드러울","유"],"圓":[13,"둥글","원"],"玟":[9,"옥돌","민"],"材":[10,"재물","재"],"鴻":[17,"큰기르기","홍"],"泓":[9,"깊을","홍"],"晛":[11,"햇살","현"],"鉉":[13,"솥귀","현"],"璨":[18,"빛날","찬"],"宇":[6,"집","우"],"紫":[11,"자줏빛","자"],"泫":[9,"빛날","현"],"貞":[9,"곧을","정"],"怜":[8,"영리할","영"],"甫":[7,"클","보"],"運":[16,"돌","운"],"昶":[9,"밝을","창"],"祗":[10,"공경할","지"],"輪":[15,"바퀴","윤"],"拏":[9,"잡을","나"],"丞":[6,"도울","승"],"栽":[10,"심을","재"],"弦":[7,"활시위","현"],"太":[4,"클","태"],"胤":[11,"이을","윤"],"薰":[20,"향기","훈"],"伸":[7,"펼","신"],"址":[7,"터","지"],"蹊":[17,"기름길","혜"],"珢":[11,"옥돌","은"],"元":[4,"으뜸","원"],"澄":[16,"맑을","징"],"煇":[13,"빛날","휘"],"國":[11,"나라","국"],"值":[10,"값","치"]},"sur":[["김","金",8],["이","李",7],["박","朴",6],["최","崔",11],["정","鄭",19],["정","丁",2],["강","姜",9],["강","康",11],["조","趙",14],["조","曺",11],["윤","尹",4],["장","張",11],["장","蔣",17],["임","林",8],["임","任",6],["한","韓",17],["오","吳",7],["서","徐",10],["신","申",5],["신","辛",7],["신","愼",14],["권","權",22],["황","黃",12],["안","安",6],["송","宋",7],["류","柳",9],["유","兪",9],["유","劉",15],["전","全",6],["전","田",5],["홍","洪",10],["고","高",10],["문","文",4],["양","梁",11],["양","楊",13],["손","孫",10],["배","裵",14],["백","白",5],["허","許",11],["남","南",9],["심","沈",8],["노","盧",16],["하","河",9],["곽","郭",15],["성","成",7],["차","車",7],["주","朱",6],["주","周",8],["우","禹",9],["구","具",8],["민","閔",12],["진","陳",16],["진","秦",10],["나","羅",20],["지","池",7],["엄","嚴",20],["채","蔡",17],["원","元",4],["천","千",3],["방","方",4],["방","房",8],["공","孔",4],["현","玄",5],["함","咸",9],["변","卞",4],["염","廉",13],["여","呂",7],["추","秋",9],["도","都",16],["소","蘇",22],["석","石",5],["선","宣",9],["설","薛",19],["마","馬",10],["길","吉",6],["연","延",7],["위","魏",18],["표","表",8],["명","明",8],["기","奇",8],["반","潘",16],["왕","王",5],["금","琴",13],["옥","玉",5],["육","陸",16],["인","印",6],["맹","孟",8],["제","諸",16],["탁","卓",8],["모","牟",6],["국","鞠",17],["은","殷",10],["편","片",4],["용","龍",16],["경","慶",15],["봉","奉",8],["사","史",5],["예","芮",10],["경","景",12],["어","魚",11],["여","余",7],["하","夏",10]],"names":[["導","憲","도헌","d"],["頭","顯","두현","d"],["寶","升","보승","d"],["柄","朱","병주","d"],["采","原","채원","d"],["垂","永","수영","d"],["抒","進","서진","d"],["河","延","하연","d"],["玄","徐","현서","d"],["赴","昇","부승","d"],["明","儁","명준","d"],["導","緣","도연","d"],["補","定","보정","d"],["憺","憘","담희","d"],["補","炅","보경","d"],["旼","徐","민서","d"],["珍","熙","진희","d"],["代","勳","대훈","d"],["頭","暎","두영","d"],["明","震","명진","d"],["抒","演","서연","d"],["首","賢","수현","d"],["値","佑","치우","d"],["詵","旿","선오","d"],["晁","顯","조현","d"],["逵","盡","규진","d"],["除","勳","제훈","d"],["姝","美","주미","d"],["除","憲","제헌","d"],["渽","憲","재헌","d"],["旻","煐","민영","d"],["導","煥","도환","d"],["覩","煜","도욱","d"],["徒","麾","도휘","d"],["昇","賢","승현","d"],["世","頂","세정","d"],["尹","志","윤지","d"],["竪","玹","수현","d"],["素","筵","소연","d"],["乘","熙","승희","d"],["志","叡","지예","d"],["炫","抒","현서","d"],["茶","然","다연","d"],["叡","林","예림","d"],["厦","連","하연","d"],["叡","潾","예린","d"],["預","玹","예현","d"],["熹","練","희연","d"],["受","志","수지","d"],["周","炫","주현","d"],["頭","現","두현","d"],["叡","晳","예석","d"],["厚","成","후성","d"],["佶","京","길경","d"],["徒","熀","도엽","d"],["垂","映","수영","d"],["昇","炫","승현","d"],["致","羽","치우","d"],["扶","旼","부민","d"],["怡","化","이화","d"],["解","林","해림","d"],["舒","煐","서영","d"],["彩","原","채원","d"],["營","慧","영혜","d"],["炫","舒","현서","d"],["智","船","지선","d"],["曙","彬","서빈","d"],["線","優","선우","d"],["祚","永","조영","d"],["孚","升","부승","d"],["珤","震","보진","d"],["岫","忍","수인","d"],["垂","志","수지","d"],["侑","正","유정","d"],["進","周","진주","d"],["如","敏","여민","d"],["在","希","재희","d"],["亞","見","아현","d"],["例","嬋","예선","d"],["曉","賢","효현","d"],["雅","然","아연","d"],["旼","書","민서","d"],["舒","軫","서진","d"],["抒","河","서하","d"],["炫","周","현주","d"],["倫","亞","윤아","d"],["字","玹","자현","d"],["印","偕","인해","d"],["曉","燕","효연","d"],["珉","至","민지","d"],["洗","靜","세정","d"],["殷","綵","은채","d"],["例","熹","예희","d"],["註","嵋","주미","d"],["氶","再","승재","d"],["彰","隨","창수","d"],["詣","勳","예훈","d"],["誾","呼","은호","d"],["理","綏","이수","d"],["舒","炫","서현","d"],["渽","雄","재웅","d"],["曉","燃","효연","d"],["例","周","예주","d"],["例","炫","예현","d"],["叡","勳","예훈","d"],["玹","收","현수","d"],["埈","西","준서","d"],["靜","受","정수","d"],["祐","珍","우진","d"],["僖","盡","희진","d"],["至","敏","지민","d"],["營","盡","영진","d"],["引","領","인영","d"],["蕁","僖","담희","d"],["炫","亞","현아","d"],["曳","住","예주","d"],["陞","現","승현","d"],["至","現","지현","d"],["輝","營","휘영","d"],["夏","蓮","하연","d"],["庶","言","서언","d"],["叡","援","예원","d"],["補","頻","보빈","d"],["懸","暎","현영","d"],["璿","財","선재","d"],["勝","之","승지","d"],["忍","領","인영","d"],["峴","瑛","현영","d"],["眞","彛","진이","d"],["生","愛","생애","d"],["高","愿","고원","d"],["僖","珍","희진","d"],["茶","尹","다윤","d"],["理","首","이수","d"],["受","顯","수현","d"],["度","緣","도연","d"],["知","昇","지승","d"],["珠","銀","주은","d"],["彩","銀","채은","d"],["睿","原","예원","d"],["有","拿","유나","d"],["允","雅","윤아","d"],["俊","性","준성","d"],["岫","賢","수현","d"],["曉","忍","효인","d"],["承","禧","승희","d"],["在","耿","재경","d"],["導","員","도원","d"],["導","潤","도윤","d"],["堵","允","도윤","d"],["娜","昀","나윤","d"],["兌","沿","태연","c"],["抒","和","서화","c"],["員","熺","원희","c"],["渽","奕","재혁","c"],["解","圓","해원","c"],["靜","玟","정민","c"],["材","鴻","재홍","c"],["在","泓","재홍","c"],["舒","晛","서현","c"],["曉","鉉","효현","c"],["柳","璨","유찬","c"],["祐","在","우재","c"],["眞","宇","진우","c"],["志","玹","지현","c"],["泫","曙","현서","c"],["俊","怜","준영","c"],["輝","性","휘성","c"],["甫","運","보운","c"],["昶","炫","창현","c"],["炫","曙","현서","c"],["貞","玟","정민","c"],["祗","輪","지윤","c"],["舒","彬","서빈","c"],["柄","受","병수","c"],["丞","栽","승재","c"],["柔","弦","유현","c"],["太","炫","태현","c"],["受","胤","수윤","c"],["昶","薰","창훈","c"],["逵","唎","규리","c"],["除","熹","제희","c"],["導","熹","도희","c"],["伸","蹊","신혜","c"],["址","娟","지연","c"],["錦","美","금미","c"],["優","周","우주","c"],["徐","進","서진","c"],["素","珢","소은","d"],["多","珉","다민","d"],["厚","連","후연","d"]],"interp":{"효연":"‘모든 인연에서 기쁨이 찾아온다.’는 뜻으로 속뜻은 향상한 발전으로 나아감을 말합니다. 앞으로 큰 축복이 다가오길 기원하는 이름입니다.","이화":"‘기쁨을 향해 나간다는.’뜻으로 재물과 명예가 크고 길게 부족함 없이 들어옴을 의미합니다. 행운이 계속되길 바라는 대길한 이름입니다.","태연":"크게 이끈다는 뜻으로 나와 가정에 화목과 평온은 물론 많은 이들을 따르게 하는 덕망을 갖춘 이름에서 향후 일상의 안락이 늘 함께한다는 대길명의 이름입니다.","승지":"‘인생을 윤택하게 이끈다는’는 뜻으로 속뜻은 성실로 윤택한 삶을 더해 나감을 말합니다. 가치 있는 인생으로 나아가길 바라는 대길격의 이름입니다.","재혁":"크게 맑힌다는 뜻으로 나와 가정에 화목과 평온을 의미함에서 향후 일상의 안락이 찾아오길 기원하는 대길명의 이름입니다.","재웅":"어둠을 몰아낸다는 뜻으로 나와 가정에 화목과 평온을 의미함에서 향후 일상의 안락이 찾아오길 기원하는 대길명의 이름입니다.","서진":"한자의 의미는‘진취적 삶으로 나아감의’뜻으로 그 의미에‘꼭 필요한 존재’라는 의미가 내포되어 있습니다. 화목과 안락을 꾸민다는 깊은 뜻이 담긴 길명입니다.","예현":"한자의 의미는‘세상의 빛이라는’뜻으로 그 의미에‘풍족한 광명’이라는 의미가 내포되어 있습니다. 화목과 안락을 꾸민다는 깊은 뜻이 담긴 길명입니다.","현서":"‘화평을 이룬다’는 뜻으로 속뜻은 신뢰로 인해 세상의 신망을 받는다는 것을 말합니다. 가치 있는 인생으로 나아가길 바라는 대길격의 이름입니다.","수현":"모든 일들이 스스로 조복되어 참되게 나아간다는 길명으로, 행복과 장수를 부른다는 뜻으로 나와 가정에 화목과 평온을 더한다는 대길명의 이름입니다.","해원":"어려운 고비마다 행운을 부르는 길명으로, 가정의 안락과 만인의 존경을 받는다는 대길격의 수리로 풍족한 인생으로 나아가게 하는 최상격의 이름입니다.","다윤":"한자의 의미는‘대중의 리더가 된다는’뜻으로 그 의미는‘풍족과 만족’함이 내포되어 있음에서 건강과 수명, 재복을 두루 갖춘 대길명입니다.","예림":"‘가치 있는 삶으로의 행복’이라는 뜻으로 그 속뜻은 인연의 길함으로 삶의 안정을 꾀한다는 대길격의 수리로 발전 삶을 도모해 간다는 길명입니다.","효현":"한자의 의미는‘존경의 대상이 된다는’뜻으로 그 의미는‘화평한 인생’라는 의미가 내포되어 있습니다. 가정의 화목과 안정된 삶을 이어간다는 뜻이 담긴 길명입니다.","예원":"한자의 의미는‘세상의 리더가 된다는’뜻으로 그 의미는‘풍족과 만족’함이 내포되어 있음에서 건강과 수명, 재복을 두루 갖춘 대길명입니다.","보빈":"‘좋은 인연들의 만남’이라는 뜻으로 그 속뜻은 인연의 길함으로 삶의 안정을 꾀한다는 대길격의 수리로 발전 삶을 도모해 간다는 길명입니다.","지현":"한자의 의미는‘뜻하는 바를 들어낸다는’뜻으로 그 의미에‘꼭 필요한 존재’라는 의미가 내포되어 있습니다. 화목과 안락을 꾸민다는 깊은 뜻이 담긴 길명입니다.","자운":"‘자줏빛 인연들의 만남’이라는 뜻으로 속뜻은 인덕의 복덕이 쌓임에서 이르는 곳마다 안락을 얻는다는 것을 말합니다. 삶을 아름답게 꾸민다는 길명으로 인생여정의 족함을 기원하는 이름입니다.","진이":"참된 것으로 드러남을 말함에서 인기와 명성을 얻는다는 대길격의 수리이다. 향후 삶의 평탄을 기원하는 길명입니다.","생애":"살아있는 사랑에서, 사랑 받음이 식지 않음의 항상 함으로의 인기와 명성 얻음의 길명이다. 건강과 인기를 염원하는 대길격의 수리를 더한 삶을 이끄는 성취자로 나아가는 명호입니다.","고원":"뜻하는 바의 지향함을 얻을 수 있다는 성취와 성공의 대길명이 됩니다. 하는 일의 선두와 정상을 지향하게 하는 길명입니다.","재헌":"‘세상의 밝힘’이라는 뜻으로 속뜻은 인덕의 복덕이 쌓임에서 이르는 곳마다 존경과 명성을 얻는다는 것을 말합니다. 삶을 아름답게 꾸민다는 길명으로 인생여정의 족함을 기원하는 이름입니다.","수인":"한자의 의미는‘세상의 빛이라는’뜻으로 그 의미에‘꼭 필요한 존재’라는 의미가 내포되어 있습니다. 화목과 안락을 꾸민다는 깊은 뜻이 담긴 길명입니다.","유정":"‘화평을 이룬다’는 뜻으로 속뜻은 신뢰로 인해 세상의 신망을 받는다는 것을 말합니다. 가치 있는 인생으로 나아가길 바라는 대길격의 이름입니다.","아현":"언제 어디서나 ‘자신의 존재를 드러낸다는’뜻으로 그 의미에‘존재의 성취’라는 의미가 내포되어 있습니다. 만족에서의 평온한 삶으로 나아가길 바라는 뜻이 담긴 길명입니다.","예선":"순리를 따르는 삶으로 큰 고난 없음을 말하는 것으로 속뜻은 건강에 안락을 더하는 삶의 순탄을 이끌게 하다는 대길명이다. 하는 일 마다 곧고 바름으로 나아감에서 가정의 화목과 재물을 기원하는 이름입니다.","여민":"지혜롭게 인생을 꾸며 나가는다는 뜻으로 정신적 안정과 물질적 충족을 조화롭게 이끈다는 길명으로 보다 진취적 삶으로 나아가길 바란다는 나와 이웃에 이롭게 하는 대길성의 이름입니다.","준영":"뛰어난 재주에 영리함을 더한 길명으로 그 의미는‘존경과 신망이 내포된 것으로’밖으로 통솔과 안으로 평온을 이어준다는 대길격의 수리입니다.","휘성":"더 높은 명성을 드러낸다는 대길격의 수리로 의미에 담긴 속뜻은‘참 된 인격자로서의 평온한 삶’의 향유가 됩니다. 보다 진취적인 삶으로 이끈다는 대길명입니다.","채원":"한자의 의미는‘족함을 드러낸다는’뜻으로 그 의미에‘훤칠한 행복’이라는 의미가 내포되어 있습니다. 크게 행복하길 바라는 뜻을 담은 길명입니다.","보운":"세상에 이름을 새기는 길명으로 부귀와 장수는 물론 많은 무리들을 이끄는 대길격의 수리입니다. 행복을 지향하는 명호입니다.","수윤":"사회에 덕망을 얻는 다는 길명으로 장수와 안락한 생활을 영위하는 부모덕이 있는 명호로 집안을 부흥시키 대길격의 수리입니다.","인영":"모든 일들이 스스로 조복되어 참되게 나아간다는 길명으로, 행복과 장수를 부른다는 뜻으로 나와 가정에 화목과 평온을 더한다는 대길명의 이름입니다.","현영":"어려운 고비마다 행운을 부르는 길명으로, 가정의 안락과 만인의 존경을 받는다는 대길격의 수리로 풍족한 인생으로 나아가게 하는 최상격의 이름입니다.","예주":"많은 식솔을 거느린다는 길명으로 삶을 윤택하게 꾸민다는 대길격의 수리이다.","서하":"강물이 흐르듯 근심은 풀리고, 수명은 장수하는 대길격의 수리로 안녕과 복록이 열린다는 대길명이다","주현":"‘두루 한 밝음이라’는 뜻으로 어두운 기운을 몰아내고 점진적 밝음으로 나아간다는 대길격의 수리로 가정의 안녕과 행운을 부른다는 이름입니다.","우주":"삶의 여정에서 언제나 빛나는 윤택함을 취한다는 길명으로, 풍족한 재리에 가정의 화목을 꾀한다는 대길격의 수리이다.","명준":"조상의 덕과 스스로의 노력으로 성공 출세한다는 길명으로, 하는 일마다 성공하고 출세한다는 대길격의 수리이다.","서빈":"천우신조의 보살핌으로 난관을 극복해 나가는 길명으로 삶의 윤택과 안락을 꾀한다는 길격이다.","하연":"여름에 무성한 연꽃처럼 삶의 청정한 성취와 무병으로 인생을 아름답게 꾸며 나간다는 대길격의 수리이다.","제헌":"인생평탄의 길을 암시하는 뜻과 막힘없는 대길격의 수리로","서연":"원하는 바의 뜻을 이룬다는 길명으로 성공과 출세에 막힘이 없는 대길격의 수리이다.","치우":"인생의 흐름에서 인기와 덕망이 차오른다는 길명으로 삶을 보다 풍족하게 이끈다는 대길격의 수리이다.","선오":"조상의 음덕으로 윤택한 삶을 이어간다는 길명으로 복락과 장수를 누린다는 대길격의 수리이다.","조현":"아침의 밝은 햇살처럼 근심을 물리치는 길명으로 화목과 안락을 꾀한다는 대길격의 수리이다.","부승":"부족함 없는 삶의 여정을 살아가게 하는 대길명의 수리로 주변에 호응을 얻어 성취한다는 대길격의 수리이다.","수영":"건강과 행복이 장구히 깃들고, 부족함 없는 삶의 여정을 살아가게 하는 대길명의 수리이다.","두성":"사람들을 이끄는 리더로서 명성과 재복을 취한다는 대길격의 수리로 주변인들을 윤택하게 한다는 대길명이다.","도연":"삶에 두루 한 인연들이 모여 들여 인생을 풍족하게 꾸민다는 대길격의 수리로 복과 장수를 누리는 대길명이다.","보정":"인덕이 많아 뜻을 이루고 성취하는 윤택함을 이루는 대길격의 수리로, 가정 또한 안락함을 가꾼다는 선길명이다.","담희":"안팎으로 심신의 평온과 만족함으로 인생을 진락하는 대길격의 수리로, 안정과 발전을 꾀하는 대길명이다.","보경":"주변인들의 도움이 따르고, 하는 일마다 성취를 얻는다는 대길격의 수리로, 가정의 안락과 화목을 더하는 길명이다.","민서":"삶의 평탄을 이루는 길명으로, 안팎의 화락과 평온을 가져다준다는 대길격의 수리이다.","진희":"재물의 성취와 안정으로 삶의 풍족함이 따른다는 길명으로, 나날이 행복을 더한다는 대길격의 수리이다.","세정":"삶의 굴곡에서 평정과 안정을 꾀한다는 吉名으로, 무리의 중심에서 언제나 신망을 받고 부귀와 권세를 누린다는 대길격이다.","윤지":"지향한바 뜻을 이루고 나와 세상을 다스린다는 대길격의 수리로 나날이 덕과 복이 쌓인다는 大吉名이다.","두현":"머리가 총명하여 두루 밝지 않음이 없고, 많은 이들의 존경과 신망을 받아 마침내 뜻을 성취한다는 대길격의 수리명이다.","예석":"가정과 사회에 두루 한 밝음으로 행복한 일생을 꾸민다는 대길격의 수리로 재물과 장수를 뜻하는 길명이다.","후성":"사회에 신망을 얻고, 가정의 안락과 뜻을 이룬다는 대성취의 길명으로 많은 사람들의 존경을 받고 수명 또한 길어 장수다는 길수이다.","서영":"삶의 질액을 파하는 길명으로, 난관을 극복하여 마침내 뜻을 이룬다는 대길격의 수리이다.","해림":"재물은 쌓이고, 고충은 풀리는 대길명으로 가정의 화목을 꾀한다는 대길격의 수리이다.","영혜":"모든 경영하는 일에서 뜻을 이루고 지혜로 모든 난관을 극복하여 마침내 부귀와 영달을 이루는 대길성이다","지선":"어떤 경에도 지혜롭게 대처한다는 길명으로 부귀와 영달을 이룬다는 대길격의 수리이다.","수지":"모든 경영하는 일에서 뜻을 이루고 지혜로 모든 난관을 극복하여 마침내 부귀와 영달을 이루는 대길성이다","아연":"곧고 바름에서 뜻의 성취를 이룬다는 길격의 수리로, 삶을 풍족하게 꾸민다는 대길명이다.","예희":"뜻하는 일에서 성취를 이룬다는 대길격의 수리로, 안팎에 두루 행운을 부른다는 길명이다.","주미":"존경과 풍족함이 견고한 태산처럼 무너지지 않는다는 대길격의 수리이다.","채영":"세상사 일들이 옥빛처럼 투명한 맑음이 되라는 길수로 신심의 평안과 장수를 누리게 하는 대길명이다.","이수":"어려운 난제를 극복한다는 길수로 삶의 안락과 영달을 이루고 순탄의 생을 꾸민다는 대길명이다.","우진":"삶의 여정에서 많은 사람들의 도움으로 뜻을 이루고, 삶을 윤택하게 한다는 대길격의 수리로 가정의 화목을 이루는 吉名이다.","희진":"삶의 풍족함과 기쁨을 연다는 길수로, 안팎의 조화로 상하가 화합한다는 대길명의 수리이다.","지민":"행운과 기쁨이 깃들게 하는 길명으로, 화목과 안락을 꾀하는 대길격의 수리이다","영진":"하는 일마다 일의 성취를 이룬다는 길명으로 가정의 화목과 성취를 이루는 대길격의 수리이다.","승현":"뜻의 성취를 이룬다는 길명으로","연화":"뭇사람들을 이끌어 꽃피게 한다는 길명으로 안팎에 두루 한 행복과 행운이 깃든다는 대길명이다.","휘영":"모든 경영하는 일에서 뜻을 이루고 지혜로 모든 난관을 극복하여 마침내 부귀와 영달을 이루는 대길성이다","서언":"말로 많은 사람들을 교화하는 보응의 삶으로 존경과 신뢰를 받고, 삶을 윤택하게 꾸민다는 대길명이다.","소은":"스스로의 밝음의 맑음에서 주변까지 맑고 밝히니,","다민":"인연을 밝힌다는 길명으로 기쁨을 안긴다는 여의주의 대명호이다.","천예":"활기찬 튼실함으로 건강","후연":"만사의 길함에서 건강과 일상에 기쁨을 이어가는 대길호.","유나":"한자의 의미는‘자신의 재능발휘라는 ’뜻으로","윤아":"인생의 안팎에서 보다 나은 삶으로의 영위를 의미하는"},"strong":{"光":"부모형제 복이 없고, 배우자복이 박하다","九":"수의 종말을 고하는 수로서 대재가 무용격이요 조난을 당하기 쉽다","貴":"변덕이 심하고 재산손실이 따른다","龜":"단명할 수가 있다","極":"부모덕이 없고 빈천해지기 쉽다","吉":"천한 격이며 인품이 고결하지 못하다","男":"배우자 덕이 없고 가정불화가 잦다","乭":"천한 인상을 준다","童":"인품이 천하다","了":"사물의 종말격이다","龍":"태몽에 용이 오르는 형상을 본 경우 외에는 불길하며, 특히 진·해생(辰亥生)은 쓰지 않는다","六":"불용한자","馬":"빈천격이다","滿":"달이 차면 기운다는 뜻으로 선부후빈격이다","末":"사물의 종말격이다","梅":"예부터 꺼려 온 글자다","福":"천명에 복성이 왕하지 않으면 오히려 복을 깨뜨린다","分":"분리의 뜻이 있어 꺼린다","粉":"분리의 뜻이 있어 꺼린다","四":"단명, 조난 등의 흉운을 당하기 쉽다","星":"단명한 자가 많다","壽":"단명과 천함을 암시한다","順":"눈물격으로 부부지간 이별 수가 많다","玉":"일시적으로 대성할 수 있으나 오래가기 어렵다","蕓":"동기간에 우애가 없고 재물의 집산이 많다(아호·상호에는 길하다)","寅":"선천명에 寅이 필요한 경우 외에는 성격이 불순해지며 특히 신·유생(申酉生)에 불길하다","子":"오·미생(午未生)의 이름에 함부로 쓰지 않는다","天":"부모 덕이 없고 빈천해지기 쉽다","春":"일시적으로 대성할 수 있으나 허영심이 많아 실패한다","風":"재산손실이 크게 발생한다","豊":"재산이 일시에 사라진다","海":"인생행로에 파란이 많다","虎":"성격이 불손해지며 특히 신·유생(申酉生)에 불길하다","華":"부부운이 불길하다"},"weak":{"花":"예부터 천직에 많이 쓰던 글자라 꺼린다","冬":"종말의 뜻이 있어 꺼린다","命":"좋은 뜻이지만 반대로 작용한다고 하여 꺼린다","孝":"좋은 뜻이지만 반대로 작용한다고 하여 꺼린다","喜":"좋은 뜻이지만 반대로 작용한다고 하여 꺼린다","二":"흉한 수리를 상징하는 숫자다","十":"흉한 수리를 상징하는 숫자다","一":"숫자를 상징하는 글자다","狗":"짐승을 나타내는 글자다","地":"자연과 관계된 글자라 꺼린다","水":"자연과 관계된 글자라 꺼린다","火":"자연과 관계된 글자라 꺼린다","雲":"자연과 관계된 글자라 꺼린다","秋":"예부터 천직에 많이 쓰던 글자라 꺼린다","月":"예부터 천직에 많이 쓰던 글자라 꺼린다","死":"뜻이 흉하다","亡":"뜻이 흉하다","滅":"뜻이 흉하다","萬":"전통적으로 꺼리는 글자다","千":"숫자를 상징하는 글자다"},"eldest":["元","大","長"]};
  const H=JMD.hj,SURI=JMD.suri,IT=JMD.interp;
  const ST='甲乙丙丁戊己庚辛壬癸',BR='子丑寅卯辰巳午未申酉戌亥';
  const ELN=['목','화','토','금','수'],ELH=['木','火','土','金','水'];
  const sEl=g=>Math.floor(ST.indexOf(g)/2);const bEl=z=>[4,2,0,0,2,1,1,2,3,3,2,4][BR.indexOf(z)];
  const GR=['흉','반길','길'],GC=['g0','g1','g3'];
  const norm=n=>{while(n>81)n-=80;return n;};
  const suri=n=>{n=norm(n);const s=SURI[n-1];return {n,gy:s[0],un:s[1],hj:s[2],g:s[3],t:s[4]};};
  const four=(s,a,b)=>[['원격','초년운 (0~20세)',norm(a+b)],['형격','청년운 (20~40세)',norm(s+a)],['이격','중년운 (40~60세)',norm(s+b)],['정격','말년운·평생 총운',norm(s+a+b)]];
  // 발음오행 (소리 오행)
  const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const SND={'ㄱ':0,'ㄲ':0,'ㅋ':0,'ㄴ':1,'ㄷ':1,'ㄸ':1,'ㄹ':1,'ㅌ':1,'ㅇ':2,'ㅎ':2,'ㅅ':3,'ㅆ':3,'ㅈ':3,'ㅉ':3,'ㅊ':3,'ㅁ':4,'ㅂ':4,'ㅃ':4,'ㅍ':4};
  const sndOf=ch=>{const c=ch.charCodeAt(0)-0xAC00;if(c<0||c>11171)return -1;const v=SND[CHO[Math.floor(c/588)]];return v===undefined?-1:v;};
  // 이름 성별 (자료에서 쓰인 쓰임 기준, 나머지는 함께 써요)
  const MALE=new Set('규진 대훈 도헌 도환 도휘 도욱 도원 도윤 도엽 두영 두현 명준 명진 병수 병주 보승 보운 보진 부민 부승 선오 선재 승재 승현 예석 예훈 우재 우진 은호 재경 재웅 재헌 재혁 재홍 제헌 제훈 정수 조현 준서 준성 준영 진우 창수 창현 창훈 치우 태현 현수 후성 휘성 휘영 길경 영진 지승 유찬 고원'.split(' '));
  const FEMALE=new Set('규리 금미 나경 나윤 다민 다연 다윤 담희 도희 도연 민서 민영 민지 보경 보빈 보정 서빈 서연 서영 서하 서현 서화 세정 소연 소은 수영 수인 수지 승희 승지 신혜 아연 아현 여민 영혜 예린 예림 예선 예원 예주 예현 예희 원희 유나 유정 유현 윤아 윤지 은채 이수 이화 인해 인영 자현 정민 제희 조영 주미 주은 주현 지선 지연 지예 지윤 지현 진이 진주 진희 채원 채은 태연 하연 해림 해원 현서 현아 현영 현주 효연 효인 효현 후연 희연 희진 생애'.split(' '));
  const sexOf=k=>MALE.has(k)?'M':FEMALE.has(k)?'F':'U';
  const STRONG=JMD.strong,WEAK=JMD.weak,ELDEST=new Set(JMD.eldest);
  const P2=v=>String(v).padStart(2,'0');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const SURS=JMD.sur;
  let jsex='M',jtab='rec',picked=[],lastList=[],showN=3,chkRes=null;
  const KEY='hongmyeongguk.jakmyeong';

  // ── 사주 오행 ──
  function elCount(r){const c=[0,0,0,0,0];r.pillars.forEach(p=>{c[sEl(p[0])]++;c[bEl(p[1])]++;});return c;}
  function weakEls(r){const c=elCount(r);const mn=Math.min(...c);return c.map((v,i)=>v===mn?i:-1).filter(i=>i>=0);}
  // ── 이름 평가 ──
  function evalName(sur,a,b,weak){
    const s=sur[2],ha=H[a],hb=H[b];if(!ha||!hb)return null;
    const f=four(s,ha[0],hb[0]).map(([n,d,v])=>({n,d,v,s:suri(v)}));
    const k=ha[2]+hb[2];
    const warn=[];[a,b].forEach(c=>{if(STRONG[c])warn.push([c,STRONG[c],2]);else if(WEAK[c])warn.push([c,WEAK[c],1]);if(ELDEST.has(c))warn.push([c,'장남·장녀에게는 써도 되지만 둘째부터는 쓰지 않는 글자예요',1]);});
    const odd=[s,ha[0],hb[0]].map(v=>v%2);const yy=!(odd[0]===odd[1]&&odd[1]===odd[2]);
    const snd=[sndOf(k[0]),sndOf(k[1])];const comp=(weak||[]).filter(e=>snd.includes(e));
    const score=f.reduce((t,x)=>t+x.s.g,0);
    return {sur,a,b,k,ha,hb,f,warn,yy,comp,score,bad:f.some(x=>x.s.g===0)||warn.some(w=>w[2]===2),it:IT[k]||''};
  }
  function candidates(sur,sex,weak){
    const byRead={};JMD.names.forEach(([a,b,k,src])=>{(byRead[k]=byRead[k]||[]).push([a,b,src]);});
    const HB={};for(const c in H)(HB[H[c][2]]=HB[H[c][2]]||[]).push(c);
    const docSur=new Set(JMD.bysur[sur[1]]||[]);
    const out=[];
    for(const k in byRead){
      if(k[0]===sur[0])continue;
      const sx=sexOf(k);if((sex==='M'&&sx==='F')||(sex==='F'&&sx==='M'))continue;
      const m=new Map();byRead[k].forEach(([a,b,src])=>m.set(a+b,src));
      (HB[k[0]]||[]).forEach(a=>(HB[k[1]]||[]).forEach(b=>{if(!m.has(a+b))m.set(a+b,'x');}));
      let best=null;const alts=[];
      m.forEach((src,ab)=>{const a=ab[0],b=ab[1];if(a===b)return;const e=evalName(sur,a,b,weak);if(!e||e.bad)return;
        e.src=src;e.docSur=docSur.has(ab);
        e.sc=e.score*2+(src==='x'?0:3)+(e.docSur?4:0)+(e.yy?1:0)+(e.comp.length?1:0)+(e.it?1:0)-e.warn.length*2;
        alts.push(e);if(!best||e.sc>best.sc)best=e;});
      if(best){best.alts=alts.sort((x,y)=>y.sc-x.sc);out.push(best);}
    }
    return out.sort((x,y)=>y.sc-x.sc||x.k.localeCompare(y.k));
  }
  // ── 풀이 글 ──
  function nameText(e){
    if(e.it)return e.it;
    const tot=e.f[3].s,good=e.f.every(x=>x.s.g>0);
    const jo=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c%28?'과':'와';};
    return e.ha[1]+' '+e.ha[2]+'('+e.a+')'+jo(e.ha[2])+' '+e.hb[1]+' '+e.hb[2]+'('+e.b+')의 뜻을 담은 이름이에요. 평생 총운은 '+tot.gy+'·'+tot.un+'으로, '+firstSent(tot.t)+(good?' 원형이정 네 격이 모두 흉한 수리 없이 짜인 길명이에요.':'');
  }
  function firstSent(t){const m=/^(.+?[다요]\.)/.exec(t||'');return m?m[1]:t;}
  function myeongguk(names){
    try{
      const x=Haeseok.interpret(base,base.input.sex,1);
      const PS={1:'감',2:'곤',3:'진',4:'손',5:'중',6:'건',7:'태',8:'간',9:'이'};
      const YK={官:'관',鬼:'귀',財:'재',父:'인',兄:'형',孫:'손'};
      const yp=(x.where&&x.where[x.yong]&&x.where[x.yong][0])||base.sePal;
      const PUR={官:'명예와 신심',鬼:'명예와 신심',財:'재물과 신심',父:'신심',兄:'신심',孫:'재물과 신심'};
      const lbl=(PS[yp]||'')+(YK[x.yong]||'')+'용';
      const st=x.strong==='weak'?'사주의 기운이 약한 가운데 '+(PS[yp]||'')+(YK[x.yong]||'')+'을 용함으로써 ':x.strong==='strong'?'사주의 기운이 왕성한 가운데 '+(PS[yp]||'')+(YK[x.yong]||'')+'을 용함으로써 ':'사주의 기운이 중화를 이룬 가운데 '+(PS[yp]||'')+(YK[x.yong]||'')+'을 용함으로써 ';
      const cs=[...new Set((names||[]).flatMap(e=>e.comp||[]))];const w=cs.map(i=>ELN[i]).join('·');
      return {lbl,text:'귀하의 명국은 '+lbl+' 사주입니다. '+st+(PUR[x.yong]||'신심')+'의 안정을 꾀하는 명국이 되고, '+(w?'사주에 부족한 '+w+' 기운을 이름 소리로 보하여 ':'')+'가정과 사회의 부조화를 해소하고 삶을 진취적으로 이끌 수 있도록 조화를 이루는 음양오행의 작명법을 따라 지어진 대길격의 수리로, 향후 운세의 흐름을 순조롭게 다져 나아가게 하는 매우 좋은 이름입니다.'};
    }catch(err){return {lbl:'',text:'음양오행의 조화를 이루는 작명법을 따라 지어진 대길격의 수리로, 향후 운세의 흐름을 순조롭게 다져 나아가게 하는 매우 좋은 이름입니다.'};}
  }

  // ── 입력칸 ──
  const sel=$('jmSur');
  sel.innerHTML=SURS.map((s,i)=>'<option value="'+i+'">'+s[0]+' '+s[1]+' ('+s[2]+'획)</option>').join('');
  function loadPref(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return null;}}
  function savePref(){try{localStorage.setItem(KEY,JSON.stringify({sur:+sel.value,sex:jsex}));}catch(e){}}
  function setSex(v){jsex=v;[...$('jmSex').children].forEach(x=>x.classList.toggle('on',x.dataset.v===v));}
  function guessSur(){const p=loadPref();if(p&&SURS[p.sur]){sel.value=String(p.sur);setSex(p.sex||'M');return;}
    const nm=(base&&base.input.name||'').trim();const i=nm?SURS.findIndex(s=>s[0]===nm[0]):-1;sel.value=String(i>=0?i:0);setSex(base&&base.input.sex==='F'?'F':'M');}
  const segOn=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;[...$(id).children].forEach(x=>x.classList.toggle('on',x===b));fn(b.dataset.v);});
  segOn('jmSex',v=>{jsex=v;savePref();if(jtab==='rec'&&lastList.length)run();});
  segOn('jmTab',v=>{jtab=v;$('jmChkBox').style.display=v==='chk'?'block':'none';$('jmGo').textContent=v==='chk'?'🔍 이 이름 풀어 보기':'🌟 좋은 이름 받기';$('jmSexRow').style.display=v==='chk'?'none':'';chkRes=null;if(mode==='jm')show();});
  sel.addEventListener('change',()=>{savePref();picked=[];if(mode==='jm'&&(lastList.length||chkRes))run();});
  // 이름 풀이: 글자마다 한자 고르기
  function drawPick(){
    const v=$('jmName').value.replace(/[^가-힣]/g,'').slice(0,2);const box=$('jmPick');
    if(v.length<2){box.innerHTML=v?'<p class="note">이름 두 글자를 넣어 주세요.</p>':'';return;}
    box.innerHTML=[...v].map((ch,i)=>{const opts=Object.keys(H).filter(c=>H[c][2]===ch).sort((x,y)=>H[x][0]-H[y][0]);
      return '<div class="jmPk"><span class="jmCh">'+ch+'</span><select data-i="'+i+'">'+opts.map(c=>'<option value="'+c+'">'+c+' · '+esc(H[c][1])+' '+ch+' ('+H[c][0]+'획)'+(STRONG[c]||WEAK[c]?' ⚠️':'')+'</option>').join('')+'<option value="">✏️ 직접 입력</option></select>'+
      '<div class="jmMan" style="display:'+(opts.length?'none':'flex')+'"><input maxlength="1" placeholder="한자" aria-label="'+ch+' 한자"><input type="number" min="1" max="40" placeholder="획수" aria-label="'+ch+' 획수"></div></div>';}).join('');
    box.querySelectorAll('select').forEach(s=>{if(!s.options.length||s.value==='')s.nextElementSibling.style.display='flex';s.addEventListener('change',()=>{s.nextElementSibling.style.display=s.value?'none':'flex';});});
  }
  $('jmName').addEventListener('input',drawPick);
  function readPick(){
    const box=$('jmPick');const v=$('jmName').value.replace(/[^가-힣]/g,'').slice(0,2);
    if(v.length<2)throw new Error('풀어 볼 이름 두 글자를 넣어 주세요. (성은 위에서 골라요)');
    return [...box.querySelectorAll('.jmPk')].map((d,i)=>{const s=d.querySelector('select');
      if(s.value)return s.value;
      const [c,n]=d.querySelectorAll('.jmMan input');const ch=(c.value||'').trim(),st=+n.value;
      if(!ch||!(st>0))throw new Error((i+1)+'번째 글자 "'+v[i]+'"의 한자와 획수를 넣어 주세요. 획수는 부수를 원래 모양으로 세는 원획법이에요.');
      if(!H[ch])H[ch]=[st,'',v[i]];else if(H[ch][2]!==v[i])H[ch]=[st,H[ch][1],v[i]];
      return ch;});
  }
  function run(){
    const e=$('jmErr');e.style.display='none';
    try{
      if(!base)throw new Error('먼저 위에서 생년월일을 넣고 명국을 열어 주세요.');
      const sur=SURS[+sel.value];
      if(jtab==='chk'){const [a,b]=readPick();chkRes=evalName(sur,a,b,weakEls(base));}
      else{lastList=candidates(sur,jsex,weakEls(base)).slice(0,3);showN=3;picked=[];}
      show();$('reading').scrollIntoView({behavior:'smooth',block:'start'});
    }catch(err){e.textContent=err.message;e.style.display='block';}
  }
  $('jmGo').addEventListener('click',run);
  let jmIntroDone=false;
  // 작명을 누르면 먼저: 기문둔갑(홍연기문) 명국으로 어떻게 이름을 짓는지 전문가 설명 → '이름 지으러 가기'를 누르면 입력 화면
  function jmIntro(){const r=base,w=weakEls(r).map(i=>ELN[i]),nm=myName();let yong='';try{yong=Haeseok.interpret(r,r.input.sex,ageNow(r)).yong||'';}catch(e){}
    const kuk=(r.yang?'양둔(陽遁) ':'음둔(陰遁) ')+r.ju+'국';
    const S=[['🔮','타고난 기운 살피기','태어난 해·달·날·시로 타고난 기운을 펼쳐, 어떤 기운이 많고 어떤 기운이 모자란지 먼저 보네.'],
      ['☯️','모자란 기운 채우기','모자란 기운을 이름 소리로 채워 넣어, 한쪽으로 쏠린 기운의 균형을 잡네.'],
      ['🔢','좋은 획수만 고르기','성과 이름의 획수로 어릴 때·젊을 때·중년·노년 운을 따져, 나쁜 수가 하나도 없는 이름만 남기네.'],
      ['⚖️','짝 맞추기','획수의 홀짝이 한쪽으로 몰리지 않게 맞추고, 이름에 안 좋은 글자는 걸러 내네.'],
      ['📜','작명증서','마음에 드는 이름은 도깨비작명연구소 작명증서와 풀이 한 장으로 만들어 주네.']];
    return softTone('<div class="jmIntro"><p class="jiTag">도깨비작명연구소</p><h2>기문둔갑으로 사주를 풀어<br>이름을 짓네</h2>'+
      '<p class="jiLead">자네 생년월일시로 타고난 기운을 펼쳐 보니 <b>'+w.join('·')+'</b> 기운이 모자라네. 이름으로 이 기운을 채워 주는 것부터 시작하겠네.</p>'+
      '<ol class="jiSteps">'+S.map((x,i)=>'<li><span class="jiN">'+(i+1)+'</span><div><b>'+x[0]+' '+x[1]+'</b><p>'+x[2]+'</p></div></li>').join('')+'</ol>'+
      '<p class="jiNote">흔한 작명은 획수만 맞추지만, 여기선 <b>무엇이 모자란지</b>부터 보고 짓는다네.</p>'+
      '<button type="button" id="jmStart">✍️ 이름 지으러 가기</button></div>');}
  window.__jmInfo=()=>{const r=base;return {kuk:(r.yang?'양둔 ':'음둔 ')+r.ju+'국',weak:weakEls(r).map(i=>ELN[i]).join('·'),sur:(SURS[+sel.value]||[''])[0],sex:jsex};};
  const jiClose=()=>{const o=$('jmIntroOv');if(o)o.remove();document.body.classList.remove('jiOpen');};
  document.addEventListener('click',e=>{if(!e.target.closest('.jiBack'))return;jiClose();const b=$('mode').querySelector('button[data-v="won"]');if(b)b.click();window.scrollTo({top:0});});
  $('mode').addEventListener('click',()=>setTimeout(()=>{if(mode!=='jm')jiClose();},0));
  document.addEventListener('click',e=>{if(!e.target.closest('#jmStart'))return;jiClose();jmIntroDone=true;$('jmWrap').style.display='block';if(!$('jmWrap').dataset.init){guessSur();$('jmWrap').dataset.init='1';}window.renderJm();
    setTimeout(()=>$('jmWrap').scrollIntoView({block:'start'}),50);});
  $('mode').addEventListener('click',()=>setTimeout(()=>{$('jmWrap').style.display=mode==='jm'&&jmIntroDone?'block':'none';
    if(mode==='jm'&&!$('jmWrap').dataset.init){guessSur();$('jmWrap').dataset.init='1';}},0));

  // ── 결과 그리기 ──
  const pill=s=>'<i class="jmG '+GC[s.g]+'">'+GR[s.g]+'</i>';
  function gyLine(e){return '<div class="jmGy">'+e.f.map(x=>'<span><b>'+x.n+'</b> '+x.v+pill(x.s)+'</span>').join('')+'</div>';}
  function badges(e){const b=[];if(e.docSur)b.push('📜 작명 자료에서 이 성씨에 쓴 이름');else if(e.src&&e.src!=='x')b.push('📜 작명 자료 추천 이름');
    if(e.comp.length)b.push('🌿 사주 보완 ('+e.comp.map(i=>ELN[i]).join('·')+')');if(e.yy)b.push('☯️ 음양 조화');
    return b.length?'<div class="jmBd">'+b.map(x=>'<span>'+x+'</span>').join('')+'</div>':'';}
  function detail(e){return e.f.map(x=>'<h4>'+x.n+' '+x.v+'수 · '+x.s.gy+', '+x.s.un+' <small>'+x.s.hj+'</small> '+pill(x.s)+'</h4><p class="jmD">'+x.d+'</p><p>'+esc(x.s.t)+'</p>').join('');}
  function card(e,i,withPick){
    const key=e.a+e.b,on=picked.some(p=>p.a+p.b===key);
    return '<div class="jmItem'+(on?' on':'')+'" data-i="'+i+'">'+
      '<div class="jmTop"><div class="jmNm"><b>'+e.sur[0]+' '+e.k[0]+' '+e.k[1]+'</b><span>'+e.sur[1]+' '+e.a+' '+e.b+'</span></div>'+
      (withPick?'<button type="button" class="jmPkBtn'+(on?' on':'')+'" data-k="'+key+'">'+(on?'✅ 증서에 넣음':'📜 증서에 넣기')+'</button>':'')+'</div>'+
      '<p class="jmHun">'+esc(e.ha[1])+' '+e.ha[2]+' <small>'+e.ha[0]+'획</small> · '+esc(e.hb[1])+' '+e.hb[2]+' <small>'+e.hb[0]+'획</small></p>'+
      gyLine(e)+badges(e)+'<p class="jmTx">'+esc(nameText(e))+'</p>'+
      (e.warn.length?'<p class="jmWarn">'+e.warn.map(w=>''+w[0]+': '+esc(w[1])).join('<br>')+'</p>':'')+
      (e.alts&&e.alts.length>1?'<p class="jmAlt">같은 소리 다른 한자: '+e.alts.slice(1,5).map(x=>'<button type="button" class="jmAltB" data-i="'+i+'" data-ab="'+x.a+x.b+'">'+x.a+x.b+'</button>').join(' ')+'</p>':'')+
      '<details><summary>수리 풀이 자세히 보기</summary>'+detail(e)+'</details></div>';
  }
  function elLine(){const c=elCount(base);const w=weakEls(base);
    return '<div class="jmEl">'+c.map((v,i)=>'<span class="'+(w.includes(i)?'lo':'')+'">'+ELH[i]+' '+ELN[i]+' <b>'+v+'</b></span>').join('')+'</div><p class="note">사주 여덟 글자의 오행이에요. 부족한 <b>'+w.map(i=>ELN[i]).join('·')+'</b> 기운을 이름 소리(발음오행)로 보하면 <b>🌿 사주 보완</b> 표시가 붙어요.</p>';}
  function certBar(){return '<div class="jmCert"><button type="button" id="jmMake">📜 작명증서 출력</button><p class="note">위 이름 3개가 도깨비작명연구소 작명증서 1장과 해석 1장에 자동으로 들어가 PDF 파일로 나와요.</p></div>';}
  // AI 이름 풀이: 고른 이름 3개(한자 뜻·수리·사주 보완)를 그 사람 사주 오행과 함께 주고 왜 좋은지 풀어 줌(버튼을 눌렀을 때만)
  const JSYS=['너는 "도깨비작명연구소"의 작명 도깨비다. 사주 앱이 골라 준 이름 3개를 아이(또는 개명하는 사람)의 사주에 맞춰 풀어 준다.',
    '말투: 품위 있는 하게체("~일세", "~하네"). 작명가다운 믿음직한 느낌으로. 인사로 시작하지 말고 첫 줄부터 힘 있게.',
    '반드시 지킬 것:',
    '1) [작명 자료]에 있는 한자 뜻·획수 풀이(수리)·사주 보완·음양만 근거로 쓴다. 한자 뜻이나 획수를 지어내지 마라.',
    '2) 원형이정·수리·발음오행 같은 작명 말은 써도 되지만, 쓸 때는 바로 쉬운 말로 풀어 준다.',
    '3) 형식: 첫 줄 결론(**굵게**, 세 이름이 이 사주에 왜 맞는지 한 문장) / 이름마다 한 줄씩 "🌟 이름(漢字) — " 뒤에 글자 뜻과 이 사주에 좋은 점 두 문장 / "👑 " 도깨비 추천 한 이름과 그 까닭 한 문장 / "💡 " 이름을 정할 때 한 가지 조언(가족이 불러 보기 등).',
    '4) 다른 이름을 새로 지어 주지 마라. 이 세 이름만 다룬다. 이름은 가족과 충분히 상의하라는 뜻을 💡에 담는다.',
    '5) 마크다운 제목·목록 기호·표는 쓰지 말고, 굵게(**)만 쓴다.'].join('\n');
  const jmAiDone={};let jmAiKey='';
  function jmFacts(list){const sur=SURS[+sel.value],c=elCount(base),w=weakEls(base),strip=x=>String(x||'').replace(/<[^>]+>/g,'').trim();
    return {성:sur[0]+'('+sur[1]+')',성별:jsex==='M'?'남자':'여자',사주오행:Object.fromEntries(c.map((v,i)=>[ELN[i],v])),모자란기운:w.map(i=>ELN[i]),
      이름들:list.map(e=>({이름:sur[0]+e.k,한자:sur[1]+e.a+e.b,글자뜻:[e.ha[1]+' '+e.ha[2]+'('+e.a+')',e.hb[1]+' '+e.hb[2]+'('+e.b+')'],
        수리:e.f.map(x=>x.n+' '+x.v+'수 '+(x.s.gy||'')+(x.s.un?'·'+x.s.un:'')),사주보완:(e.comp||[]).map(i=>ELN[i]||i),음양조화:!!e.yy,앱풀이:strip(nameText(e))}))};}
  document.addEventListener('click',e=>{if(!e.target.closest('#jmAiGo')||!window.__ai)return;const list=lastList.slice(0,3),k=list.map(x=>x.a+x.b).join(',');jmAiKey=k;
    const b=$('jmAi');if(b)b.innerHTML='<p class="aiWait">🤖 작명 도깨비가 세 이름을 풀어 보는 중… 뚝딱</p>';const gb=e.target.closest('#jmAiGo');if(gb.nextElementSibling&&gb.nextElementSibling.classList.contains('aiMsg'))gb.nextElementSibling.remove();gb.remove();
    window.__ai.ask('이 세 이름이 이 사주에 왜 좋은지 풀어 주게.',jmFacts(list),'jmAi',html=>{jmAiDone[k]=html;},{sys:JSYS,noHist:true,tag:'작명 자료',qtag:'부탁'});});
  const jmAiBox=()=>{if(!(window.__ai&&window.__ai.on())||!lastList.length)return '';const k=lastList.slice(0,3).map(x=>x.a+x.b).join(','),done=jmAiDone[k];
    return '<div class="aiBox jmAiBox"><h4>🤖 작명 도깨비의 이름 풀이</h4>'+(done||jmAiKey===k?'':'<button type="button" id="jmAiGo">🤖 이 세 이름, 도깨비에게 자세히 듣기</button><p class="aiMsg">'+window.__ai.usageTxt()+'</p>')+'<div class="aiAns" id="jmAi">'+(done||(jmAiKey===k?'<p class="aiWait">🤖 작명 도깨비가 세 이름을 풀어 보는 중… 뚝딱</p>':''))+'</div></div>';};
  window.renderJm=function(){
    ['typecard','fourcard','mapCard'].forEach(id=>{const el=$(id);if(el)el.style.display='none';});
    const R=$('reading');const sur=SURS[+sel.value];
    if(!jmIntroDone){R.innerHTML='';if(!$('jmIntroOv')){const o=document.createElement('div');o.id='jmIntroOv';o.innerHTML='<div class="jiPage"><button type="button" class="jiBack">← 돌아가기</button>'+jmIntro()+'</div>';document.body.appendChild(o);document.body.classList.add('jiOpen');o.scrollTop=0;}return;}
    let h='<h2>✍️ 도깨비작명연구소</h2>';
    if(jtab==='chk'){
      if(!chkRes){R.innerHTML=h+'<p>위에서 <b>성</b>을 고르고 <b>이름 두 글자</b>와 한자를 넣은 다음 <b>이 이름 풀어 보기</b>를 눌러 주세요.</p>'+elLine();return;}
      const e=chkRes;const nG=e.f.filter(x=>x.s.g===2).length,nB=e.f.filter(x=>x.s.g===0).length;
      const v=nB===0&&!e.warn.some(w=>w[2]===2)?(nG>=3?['🌟','대길한 이름이에요','원형이정 네 격이 모두 좋은 수리로 짜여 있어요.']:['👍','좋은 이름이에요','흉한 수리 없이 무난하게 짜여 있어요.']):nB>=2?['🌱','보완이 필요해요','흉한 수리가 '+nB+'곳 있어요. 개명을 생각한다면 아래 추천 이름도 살펴보세요.']:['🤔','아쉬운 점이 있어요','흉한 수리나 꺼리는 글자가 있어요. 어느 시기 운인지 아래 풀이를 확인해 보세요.'];
      h+='<div class="jmVerdict"><span>'+v[0]+'</span><div><b>'+v[1]+'</b><p>'+v[2]+'</p></div></div>';
      h+=card(e,0,false)+elLine();
      h+='<p class="note">'+(e.yy?'☯️ 획수의 음양(홀수·짝수)이 고루 섞여 조화로워요.':'☯️ 성과 이름 획수가 모두 '+(e.f[0].v%2?'홀수':'짝수')+'라 음양이 한쪽으로 치우쳐 있어요.')+'</p>';
      h+='<div class="jmCert"><button type="button" id="jmMakeOne">📜 작명증서 출력</button></div>';
      R.innerHTML=h;
      $('jmMakeOne').addEventListener('click',()=>makeCert([e]));
      return;
    }
    if(!lastList.length){R.innerHTML=h+'<p>위에서 <b>성씨</b>와 <b>성별</b>을 고르고 <b>좋은 이름 받기</b>를 눌러 주세요. 명국에 넣은 생년월일시로 사주 오행까지 함께 봐 드려요.</p>'+elLine();return;}
    h+='<p class="jmSub"><b>'+sur[0]+'('+sur[1]+', '+sur[2]+'획)</b> 씨 '+(jsex==='M'?'남자':'여자')+' 이름 · 원형이정 네 격에 흉한 수리가 없는 이름 중 <b>가장 좋은 3개</b>를 골랐어요. 다시 누르면 같은 결과가 나오고, 한자는 <b>같은 소리 다른 한자</b>에서 바꿀 수 있어요.</p>'+elLine();
    h+=lastList.slice(0,showN).map((e,i)=>card(e,i,false)).join('');
    h+=jmAiBox()+certBar()+'<p class="note">수리 풀이는 81수리 길흉, 이름 자료와 획수는 도깨비작명연구소 작명 자료(원획법)를 따랐어요. 이름은 평생 쓰는 것이니 가족과 충분히 상의해 정해 주세요.</p>';
    R.innerHTML=h;
    R.querySelectorAll('.jmPkBtn').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k;const i=picked.findIndex(p=>p.a+p.b===k);
      if(i>=0)picked.splice(i,1);else{if(picked.length>=3){alert('증서에는 이름을 3개까지 넣을 수 있어요.');return;}const e=lastList.find(x=>x.a+x.b===k);if(e)picked.push(e);}
      const y=window.scrollY;renderJm();window.scrollTo(0,y);}));
    R.querySelectorAll('.jmAltB').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;const cur=lastList[i];const alt=cur.alts.find(x=>x.a+x.b===b.dataset.ab);if(!alt)return;
      alt.alts=cur.alts;lastList[i]=alt;const p=picked.findIndex(x=>x.a+x.b===cur.a+cur.b);if(p>=0)picked[p]=alt;const y=window.scrollY;renderJm();window.scrollTo(0,y);}));
    R.querySelectorAll('#jmMake').forEach(b=>b.addEventListener('click',()=>makeCert(lastList.slice(0,3))));
  };
  const _showJ=show;show=function(){const r=_showJ.apply(this,arguments);if(mode!=='jm'){const m=$('mapCard');if(m)m.style.display='';}return r;};

  // ── 작명증서 그리기 (A4, 200dpi) ──
  const W=1654,PH=2339,RED='#a3171d',INK='#2a1d14',GOLD='#b08a3e';
  const SERIF='"Noto Serif KR","Noto Serif CJK KR","Nanum Myeongjo","NanumMyeongjo","Batang","AppleMyungjo",serif';
  const f=(px,w)=>(w||'')+' '+px+'px '+SERIF;
  function page(){const c=document.createElement('canvas');c.width=W;c.height=PH;const x=c.getContext('2d');
    x.fillStyle='#fffdf6';x.fillRect(0,0,W,PH);
    x.strokeStyle=RED;x.lineWidth=10;x.strokeRect(60,60,W-120,PH-120);
    x.lineWidth=3;x.strokeRect(84,84,W-168,PH-168);
    x.strokeStyle=GOLD;x.lineWidth=2;x.strokeRect(98,98,W-196,PH-196);
    // 모서리 무늬
    x.strokeStyle=RED;x.lineWidth=4;
    [[98,98,1,1],[W-98,98,-1,1],[98,PH-98,1,-1],[W-98,PH-98,-1,-1]].forEach(([px,py,sx,sy])=>{
      x.beginPath();x.moveTo(px+sx*18,py+sy*70);x.lineTo(px+sx*18,py+sy*18);x.lineTo(px+sx*70,py+sy*18);x.stroke();
      x.beginPath();x.moveTo(px+sx*34,py+sy*52);x.lineTo(px+sx*34,py+sy*34);x.lineTo(px+sx*52,py+sy*34);x.stroke();});
    x.textBaseline='alphabetic';x.fillStyle=INK;return [c,x];}
  function ctext(x,t,cx,y,font,color,sp){x.font=font;x.fillStyle=color||INK;
    if(!sp){x.textAlign='center';x.fillText(t,cx,y);return;}
    const ch=[...t];const ws=ch.map(c=>x.measureText(c).width);const tot=ws.reduce((a,b)=>a+b,0)+sp*(ch.length-1);let px=cx-tot/2;x.textAlign='left';
    ch.forEach((c,i)=>{x.fillText(c,px,y);px+=ws[i]+sp;});x.textAlign='center';}
  function wrap(x,t,X,y,maxW,lh,font,color){x.font=font;x.fillStyle=color||INK;x.textAlign='left';
    const words=t.split(/\s+/);let line='';const lines=[];
    words.forEach(w=>{const tryL=line?line+' '+w:w;if(x.measureText(tryL).width<=maxW){line=tryL;return;}
      if(line)lines.push(line);line='';
      if(x.measureText(w).width>maxW){let part='';[...w].forEach(c=>{if(x.measureText(part+c).width>maxW){lines.push(part);part=c;}else part+=c;});line=part;}else line=w;});
    if(line)lines.push(line);lines.forEach((l,i)=>x.fillText(l,X,y+i*lh));x.textAlign='center';return y+lines.length*lh;}
  function seal(x,cx,cy,sz){
    x.save();x.globalAlpha=.88;x.strokeStyle=RED;x.fillStyle=RED;x.lineWidth=sz*.06;
    const r=sz*.08,h=sz/2;x.beginPath();x.moveTo(cx-h+r,cy-h);x.arcTo(cx+h,cy-h,cx+h,cy+h,r);x.arcTo(cx+h,cy+h,cx-h,cy+h,r);x.arcTo(cx-h,cy+h,cx-h,cy-h,r);x.arcTo(cx-h,cy-h,cx+h,cy-h,r);x.closePath();x.stroke();
    const cols=['獨脚鬼','作名硏','究所印'];const cw=sz*.82/3;x.font=f(Math.round(cw*.86),'900');x.textAlign='center';x.textBaseline='middle';
    cols.forEach((col,ci)=>{const colX=cx+sz*.41-cw*(ci+.5);[...col].forEach((c,ri)=>x.fillText(c,colX,cy-sz*.41+cw*(ri+.5)));});
    x.restore();x.textBaseline='alphabetic';}
  function footer(x){
    ctext(x,'도깨비작명연구소',W/2,PH-250,f(60,'700'),INK,14);
    ctext(x,'도깨비 사주',W/2,PH-190,f(30),'#6b5a4a',10);
    seal(x,W/2+430,PH-240,170);}
  function cell(x,X,Y,w,h){x.strokeRect(X,Y,w,h);}
  function drawCert(names){
    const [c,x]=page();const I=base.input,r=base,now=new Date();
    ctext(x,'作名證書',W/2,330,f(118,'900'),INK,46);
    x.strokeStyle=GOLD;x.lineWidth=2;x.beginPath();x.moveTo(W/2-330,375);x.lineTo(W/2+330,375);x.stroke();
    ctext(x,'下記 성명은 도깨비작명연구소 작명법에 따라 작명하였음을 증명합니다.',W/2,470,f(38));
    ctext(x,now.getFullYear()+'년 '+(now.getMonth()+1)+'월 '+now.getDate()+'일',W/2,540,f(36));
    const zhi=r.pillars[3][1];
    ctext(x,'【 생년월일시  陽 ('+(I.sex==='M'?'男':'女')+')  '+I.y+'年 '+I.m+'月 '+I.d+'日 '+zhi+'時 】',W/2,630,f(38,'700'));
    const lun=r.lunarYmd;ctext(x,'(음력 '+lun[0]+'년 '+(lun[1]<0?'윤'+(-lun[1]):lun[1])+'월 '+lun[2]+'일)',W/2,680,f(28),'#6b5a4a');
    // 사주표
    ctext(x,'四  柱',W/2,780,f(46,'700'),RED,8);
    const tx=W/2-520,ty=810,cw=208,lw=208;x.strokeStyle=INK;x.lineWidth=2.5;
    const heads=['時柱','日柱','月柱','年柱'];
    cell(x,tx,ty,lw,60+150*2);ctext(x,I.sex==='M'?'乾':'坤',tx+lw/2,ty+250,f(96,'900'),RED);ctext(x,I.sex==='M'?'(男命)':'(女命)',tx+lw/2,ty+310,f(26),'#6b5a4a');
    heads.forEach((hd,i)=>{const X=tx+lw+i*cw;cell(x,X,ty,cw,60);ctext(x,hd,X+cw/2,ty+43,f(30,'700'));
      const p=r.pillars[3-i];cell(x,X,ty+60,cw,150);cell(x,X,ty+210,cw,150);
      ctext(x,p[0],X+cw/2,ty+60+108,f(92,'900'));ctext(x,p[1],X+cw/2,ty+210+108,f(92,'900'));});
    // 이름표
    const n=names.length;ctext(x,'作  名',W/2,1290,f(46,'700'),RED,8);
    const nw=Math.min(380,1040/n),nx=W/2-nw*n/2,ny=1320,rh=170;
    names.forEach((e,i)=>{const X=nx+i*nw;
      [[e.sur[1],e.sur[2],'',e.sur[0]],[e.a,e.ha[0],e.ha[1],e.ha[2]],[e.b,e.hb[0],e.hb[1],e.hb[2]]].forEach((ch,k)=>{const Y=ny+k*rh;cell(x,X,Y,nw,rh);
        ctext(x,ch[0],X+nw/2-20,Y+112,f(96,'900'));x.font=f(30,'700');x.fillStyle=RED;x.textAlign='left';x.fillText(String(ch[1]),X+nw/2+42,Y+58);x.textAlign='center';
        ctext(x,(ch[2]?ch[2]+' ':'')+ch[3],X+nw/2,Y+152,f(30),'#4a3b2e');});
      const Y=ny+3*rh;cell(x,X,Y,nw,120);
      ctext(x,'총 '+e.f[3].v+'획',X+nw/2,Y+52,f(38,'700'));
      ctext(x,'원'+e.f[0].v+' 형'+e.f[1].v+' 이'+e.f[2].v+' 정'+e.f[3].v,X+nw/2,Y+98,f(25),'#6b5a4a');});
    footer(x);return c;
  }
  function drawRead(names){
    const [c,x]=page();const mg=myeongguk(names);
    ctext(x,'해  석',W/2,300,f(104,'900'),INK,40);
    x.strokeStyle=GOLD;x.lineWidth=2;x.beginPath();x.moveTo(W/2-260,345);x.lineTo(W/2+260,345);x.stroke();
    let y=wrap(x,mg.text,190,450,W-380,62,f(36))+40;
    const gap=names.length>2?40:70;
    names.forEach(e=>{
      y+=gap;ctext(x,e.sur[0]+e.k,W/2,y+40,f(64,'900'),INK,46);
      ctext(x,e.sur[1]+' '+e.a+' '+e.b,W/2,y+92,f(30),'#6b5a4a',14);
      y=wrap(x,nameText(e),210,y+160,W-420,56,f(34))+6;
      y=wrap(x,e.f.map(t=>t.n+' '+t.v+' '+t.s.gy+'('+GR[t.s.g]+')').join(' · '),210,y+10,W-420,44,f(26),'#7a2a20');});
    return c; // 해석 장에는 맨 밑 연구소 이름·도장을 넣지 않음(글과 겹침)
  }
  // ── PDF (JPEG 2장) ──
  function b64ToBytes(b){const s=atob(b);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
  function bytesToB64(u){let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s);}
  function makePdf(canvases){
    const enc=new TextEncoder();const parts=[];let len=0;const off=[];
    const push=d=>{const u=typeof d==='string'?enc.encode(d):d;parts.push(u);len+=u.length;};
    const obj=(id,body)=>{off[id]=len;push(id+' 0 obj\n');body.forEach(push);push('\nendobj\n');};
    push('%PDF-1.4\n');push(new Uint8Array([37,226,227,207,211,10]));
    const n=canvases.length,PW=595.28,PHt=841.89;
    const kids=canvases.map((_,i)=>(3+i*3)+' 0 R').join(' ');
    obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
    obj(2,['<< /Type /Pages /Kids ['+kids+'] /Count '+n+' >>']);
    canvases.forEach((cv,i)=>{const pid=3+i*3,cid=pid+1,iid=pid+2;
      const jpg=b64ToBytes(cv.toDataURL('image/jpeg',.9).split(',')[1]);
      obj(pid,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PHt+'] /Resources << /XObject << /Im'+i+' '+iid+' 0 R >> >> /Contents '+cid+' 0 R >>']);
      const cs='q '+PW+' 0 0 '+PHt+' 0 0 cm /Im'+i+' Do Q';
      obj(cid,['<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream']);
      obj(iid,['<< /Type /XObject /Subtype /Image /Width '+cv.width+' /Height '+cv.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream']);});
    const total=3+n*3;const xref=len;
    let xr='xref\n0 '+total+'\n0000000000 65535 f \n';for(let i=1;i<total;i++)xr+=String(off[i]).padStart(10,'0')+' 00000 n \n';
    push(xr+'trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');
    const out=new Uint8Array(len);let p=0;parts.forEach(u=>{out.set(u,p);p+=u.length;});return out;
  }
  async function saveFile(bytes,name){
    const C=window.Capacitor;
    if(C&&C.isNativePlatform&&C.isNativePlatform()){
      const FS=(C.Plugins&&C.Plugins.Filesystem)||C.registerPlugin('Filesystem');const SH=(C.Plugins&&C.Plugins.Share)||C.registerPlugin('Share');
      const w=await FS.writeFile({path:name,data:bytesToB64(bytes),directory:'CACHE'});
      await SH.share({title:name,text:'도깨비작명연구소 작명증서',files:[w.uri],dialogTitle:'작명증서 저장·보내기'});
      return 'share';
    }
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    return 'download';
  }
  let lastPdf=null;
  async function makeCert(names){
    if(!names.length)return;
    const ov=$('jmOv');ov.classList.add('open');$('jmOvBody').innerHTML='<p style="text-align:center;padding:40px 0">📜 증서를 만들고 있어요…</p>';
    await new Promise(r=>setTimeout(r,30));
    try{
      if(document.fonts&&document.fonts.ready)await document.fonts.ready;
      const p1=drawCert(names),p2=drawRead(names);
      const nm=(names[0].sur[0]+names[0].k);
      lastPdf={bytes:makePdf([p1,p2]),name:'도깨비작명증서_'+nm+(names.length>1?'_외'+(names.length-1):'')+'.pdf'};
      $('jmOvBody').innerHTML='<p class="jmOvT">📜 작명증서 · 해석 미리보기</p><img src="'+p1.toDataURL('image/jpeg',.8)+'" alt="작명증서"><img src="'+p2.toDataURL('image/jpeg',.8)+'" alt="해석">';
    }catch(err){console.error(err);$('jmOvBody').innerHTML='<p class="err" style="display:block">증서를 만들지 못했어요: '+esc(err.message)+'</p>';}
  }
  $('jmOvSave').addEventListener('click',async()=>{if(!lastPdf)return;const b=$('jmOvSave');b.disabled=true;
    try{const how=await saveFile(lastPdf.bytes,lastPdf.name);$('jmOvMsg').textContent=how==='share'?'저장하거나 보낼 곳을 골라 주세요. (내 파일·드라이브·카카오톡 등)':'PDF 파일을 내려받았어요.';}
    catch(err){if(!/cancel/i.test(err&&err.message||''))$('jmOvMsg').textContent='저장하지 못했어요: '+(err&&err.message||err);}
    finally{b.disabled=false;}});
  const closeOv=()=>{$('jmOv').classList.remove('open');$('jmOvMsg').textContent='';};
  $('jmOvX').addEventListener('click',closeOv);$('jmOvBg').addEventListener('click',closeOv);
  window.__jm={candidates,evalName,makePdf,drawCert,drawRead,SURS,weakEls};
})();
// ── 꿈해몽 ──
(function(){
  const D=[
    {e:'🐷',n:'돼지 꿈',g:2,kw:['돼지','멧돼지','새끼돼지'],t:'돼지는 예부터 재물과 복을 뜻해요. 돼지가 집으로 들어오거나 품에 안기면 뜻밖의 돈이 들어오거나 일이 잘 풀리는 대표적인 길몽이에요. 새끼를 많이 낳는 돼지는 재물이 불어나는 꿈이에요.',v:'돼지가 집 밖으로 나가거나 놓치면 들어올 재물이 새어 나갈 수 있으니 지출을 조심하세요.',tip:'이런 꿈을 꾼 날은 미뤄 둔 계약이나 거래를 진행해 보기 좋아요.'},
    {e:'🐉',n:'용 꿈',g:2,kw:['용','이무기','승천'],t:'용은 가장 큰 길몽 중 하나로 출세, 승진, 큰 성공을 뜻해요. 용이 하늘로 오르는 꿈은 오래 준비한 일이 크게 이루어지는 꿈이고, 태몽으로는 크게 될 아이를 뜻해요.',v:'용이 땅에 떨어지거나 다치면 기대했던 일이 늦어질 수 있어요. 서두르지 말고 때를 기다리세요.',tip:'시험, 승진, 면접을 앞두고 꾸면 좋은 소식을 기대해도 돼요.'},
    {e:'🐍',n:'뱀 꿈',g:2,kw:['뱀','구렁이','독사'],t:'뱀, 특히 큰 구렁이는 재물과 태몽을 뜻하는 길몽이에요. 뱀이 몸을 감거나 집으로 들어오면 재물이나 좋은 인연이 찾아와요. 태몽으로는 지혜롭고 재주 많은 아이를 뜻해요.',v:'뱀에게 물려 아프기만 하거나 뱀을 피해 도망치면 주변 사람과의 갈등, 구설을 조심하세요.',tip:'새로 들어오는 제안을 너무 빨리 거절하지 말고 한 번 더 살펴보세요.'},
    {e:'💩',n:'똥 꿈',g:2,kw:['똥','대변','변기','배설'],t:'더러워 보이지만 똥은 대표적인 재물 꿈이에요. 똥을 밟거나 몸에 묻거나 많이 쌓여 있으면 돈이 들어오는 꿈이에요. 양이 많을수록 재물도 크다고 봐요.',v:'똥을 깨끗이 씻어 내거나 화장실을 찾지 못해 헤매면 재물이 잠시 머물다 나갈 수 있어요.',tip:'복권보다는 일한 만큼 들어오는 돈, 받을 돈이 들어올 때가 많아요.'},
    {e:'🔥',n:'불 꿈',g:2,kw:['불','화재','불길','불타'],t:'불이 활활 타오르는 꿈은 사업 번창과 운이 크게 일어나는 길몽이에요. 내 집이 타는데 다치지 않았다면 집안이 일어나고 재물이 늘어나요.',v:'불이 꺼지거나 연기만 자욱하면 일이 지지부진해지거나 오해가 생길 수 있어요.',tip:'새로운 일을 시작하거나 홍보를 하기에 좋은 기운이에요.'},
    {e:'💧',n:'맑은 물 꿈',g:2,kw:['물','강','바다','샘','맑은'],t:'맑고 깨끗한 물은 재물, 건강, 마음의 평화를 뜻해요. 맑은 물을 마시거나 물이 넘치도록 차오르면 재물과 행운이 들어와요.',v:'흙탕물이나 더러운 물은 걱정거리나 몸의 피로를 뜻하니 건강을 챙기세요.',tip:'물을 맑게 본 날은 관계를 회복하거나 화해하기에 좋아요.'},
    {e:'🦷',n:'이가 빠지는 꿈',g:0,kw:['이빨','치아','이가 빠','이빨 빠','이가 흔들','앞니','어금니'],t:'이가 빠지는 꿈은 가까운 사람이나 가족에게 걱정거리가 생기거나 내가 지키던 것을 잃을까 불안한 마음을 뜻해요. 윗니는 윗사람, 아랫니는 아랫사람으로 봐요.',v:'빠진 이가 아프지 않고 새 이가 나면 오히려 낡은 것을 정리하고 새 출발을 하는 꿈이에요.',tip:'부모님이나 가족에게 안부 연락을 한 번 드려 보세요.'},
    {e:'⚰️',n:'내가 죽는 꿈',g:2,kw:['죽는','죽음','죽었','장례','관'],t:'놀랍지만 내가 죽는 꿈은 길몽이에요. 지금까지의 어려움이 끝나고 새롭게 다시 태어나는 것, 즉 큰 변화와 새 출발을 뜻해요. 장례를 치르는 꿈도 일이 잘 마무리된다는 뜻이에요.',v:'죽기 직전에 너무 무섭고 괴로웠다면 요즘 스트레스가 많다는 신호일 수 있어요.',tip:'이직, 이사, 새 공부처럼 바꾸고 싶던 일을 시작하기 좋은 때예요.'},
    {e:'👴',n:'돌아가신 조상님 꿈',g:1,kw:['조상','돌아가신','할아버지','할머니','부모님','죽은 사람'],t:'조상님이 밝은 얼굴로 나타나 무언가를 주거나 웃어 주면 도움과 복이 들어오는 길몽이에요. 중요한 일을 앞두고 꾸면 일이 잘 풀린다는 뜻이에요.',v:'조상님이 화를 내거나 슬퍼하거나 나를 데려가려 하면 건강과 안전을 조심하라는 경고로 봐요.',tip:'조상님이 하신 말씀이 기억나면 적어 두세요. 의외로 힌트가 될 때가 많아요.'},
    {e:'🏃',n:'쫓기는 꿈',g:0,kw:['쫓기','쫓겨','도망','추격'],t:'누군가에게 쫓기는 꿈은 마음속 부담, 마감, 피하고 싶은 문제가 있다는 뜻이에요. 쫓아오는 존재가 바로 내가 마주하기 싫은 일인 경우가 많아요.',v:'끝까지 도망쳐 숨거나 맞서서 이기면 그 문제를 곧 해결하게 된다는 좋은 꿈이에요.',tip:'미뤄 둔 일 하나를 오늘 끝내면 마음이 한결 가벼워져요.'},
    {e:'🕳️',n:'떨어지는 꿈',g:0,kw:['떨어지','추락','낭떠러지','절벽','높은 곳'],t:'높은 곳에서 떨어지는 꿈은 자신감이 떨어졌거나 지금 자리가 불안하다는 마음을 뜻해요. 몸이 많이 피곤할 때도 자주 꿔요.',v:'떨어졌는데 다치지 않고 사뿐히 내려앉으면 걱정하던 일이 무사히 지나가요.',tip:'무리한 투자나 큰 결정은 며칠 미루고 충분히 쉬세요.'},
    {e:'🕊️',n:'하늘을 나는 꿈',g:2,kw:['날아','하늘','나는 꿈','비행'],t:'하늘을 자유롭게 나는 꿈은 소원 성취, 승진, 자유를 뜻하는 길몽이에요. 높이 날수록 뜻하는 바가 크게 이루어져요.',v:'날다가 떨어지거나 잘 날지 못하면 욕심을 조금 줄이고 차근차근 가라는 뜻이에요.',tip:'큰 목표를 세우거나 새 계획을 발표하기에 좋은 기운이에요.'},
    {e:'🩸',n:'피 꿈',g:2,kw:['피','출혈','코피'],t:'꿈에서 피는 재물과 생명력을 뜻해요. 피를 많이 흘리거나 피가 옷에 묻으면 재물이 들어오거나 막혔던 일이 시원하게 풀리는 꿈이에요.',v:'피가 검거나 상처가 아파서 괴로웠다면 몸의 피로나 건강을 살펴보세요.',tip:'받지 못한 돈이나 결과를 기다리던 일에 좋은 소식이 올 수 있어요.'},
    {e:'💰',n:'돈 줍는 꿈',g:1,kw:['돈','지폐','동전','줍','금','보석'],t:'지폐나 금, 보석을 줍는 꿈은 뜻밖의 행운과 기회를 뜻해요. 특히 지폐를 많이 주우면 좋은 일이 생겨요.',v:'동전만 잔뜩 줍는 꿈은 오히려 자잘한 지출이나 잔걱정이 늘어나는 것으로 보기도 해요.',tip:'좋은 기회가 와도 꼼꼼히 확인하고 잡으세요.'},
    {e:'📝',n:'시험 보는 꿈',g:1,kw:['시험','시험지','수능','문제','답안'],t:'시험 보는 꿈은 지금 평가받거나 결과를 기다리는 일이 있다는 뜻이에요. 문제를 술술 풀었다면 실제로도 좋은 결과가 나와요.',v:'답을 못 쓰거나 늦어서 시험을 못 보면 준비가 부족하다고 느끼는 불안이에요. 실제 결과와는 다를 때가 많아요.',tip:'준비물이나 일정, 서류를 한 번 더 점검해 보세요.'},
    {e:'💍',n:'결혼하는 꿈',g:1,kw:['결혼','웨딩','신부','신랑','결혼식'],t:'결혼은 새로운 결합, 계약, 동업을 뜻해요. 기쁜 마음으로 결혼식을 올리면 새 일이나 좋은 인연이 잘 맺어져요.',v:'원치 않는 결혼이나 결혼식이 엉망이면 억지로 하는 약속이나 계약을 조심하세요.',tip:'함께할 사람이나 회사를 고를 때 마음이 편한 쪽을 택하세요.'},
    {e:'👶',n:'아기 꿈',g:1,kw:['아기','아이','갓난','출산','임신'],t:'건강하고 웃는 아기는 새로운 시작, 새 계획, 기쁜 소식을 뜻해요. 임신이나 출산 꿈은 새 일이 생기고 그것이 결실을 맺는 꿈이에요.',v:'아기가 울며 보채면 신경 쓸 일이나 돌봐야 할 일이 늘어날 수 있어요.',tip:'새로 시작한 일은 정성을 들인 만큼 자라요. 꾸준히 챙겨 주세요.'},
    {e:'🐯',n:'호랑이 꿈',g:2,kw:['호랑이','범','사자'],t:'호랑이는 권력, 명예, 귀인을 뜻해요. 호랑이가 나를 따르거나 집에 들어오면 높은 자리에 오르거나 힘 있는 사람의 도움을 받아요. 태몽으로는 씩씩하고 리더십 있는 아이예요.',v:'호랑이에게 물리거나 쫓기면 윗사람과의 마찰이나 경쟁자를 조심하세요.',tip:'윗사람에게 의견을 내거나 도움을 청하기 좋은 때예요.'},
    {e:'🎣',n:'물고기 잡는 꿈',g:2,kw:['물고기 잡','고기 잡','고기잡','물고기를 잡','고기를 잡','낚시','낚았','낚아','그물','손으로 잡','통발','잉어를 잡','큰 고기'],t:'물고기를 잡는 꿈은 손에 재물이 들어오는 대표 길몽이에요. 크고 싱싱한 고기나 잉어를 잡으면 큰돈·좋은 일자리·반가운 소식이 오고, 태몽으로는 건강하고 복 많은 아이를 뜻해요. 그물로 한가득 잡으면 여러 곳에서 돈과 기회가 한꺼번에 들어오고, 낚싯대로 낚아 올리면 오래 기다린 일이 드디어 이뤄져요. 맨손으로 잡으면 내 힘으로 번 돈이 들어와요.',v:'잡았다가 놓치거나 그물이 찢어지면 다 된 일이 마지막에 어긋날 수 있으니 계약·약속을 한 번 더 확인하세요. 작거나 죽은 고기만 잡히면 애쓴 만큼 이익이 작을 수 있어요.',tip:'이 꿈을 꾼 뒤엔 미뤄 둔 연락·지원·거래를 먼저 해 보세요. 잡은 고기를 남에게 주는 꿈이었다면 빌려주기·보증은 조심하세요.'},
    {e:'🐟',n:'물고기 꿈',g:2,kw:['물고기','잉어','붕어','생선'],t:'크고 싱싱한 물고기, 특히 잉어를 잡거나 품에 안는 꿈은 재물과 태몽을 뜻하는 길몽이에요. 물고기가 많을수록 복도 커요.',v:'죽은 물고기나 놓친 물고기는 기회를 놓치거나 기대가 어긋날 수 있다는 뜻이에요.',tip:'좋은 기회가 오면 망설이지 말고 잡아 보세요.'},
    {e:'👟',n:'신발 잃어버리는 꿈',g:0,kw:['신발','구두','운동화','잃어버'],t:'신발은 나의 자리, 직장, 배우자나 동반자를 뜻해요. 신발을 잃어버리면 지금 자리가 흔들리거나 가까운 사람과 멀어질까 걱정하는 마음이에요.',v:'새 신발을 얻거나 잘 맞는 신발을 신으면 새 직장, 새 인연을 만나는 좋은 꿈이에요.',tip:'가까운 사람과 오해가 없도록 먼저 연락해 보세요.'},
    // ── 집 꿈 ──
    {c:1,e:'🏠',n:'새 집으로 이사 가는 꿈',g:2,kw:['새 집','새집','이사','집을 사','집 구경','넓은 집','큰 집'],t:'새 집은 새로운 환경, 새 자리, 형편이 나아지는 것을 뜻해요. 넓고 밝은 집으로 이사 가면 승진, 이직, 재물 증가처럼 삶의 그릇이 커지는 길몽이에요. 집을 사는 꿈은 재산이 늘어나는 꿈으로 봐요.',v:'새 집이 어둡고 좁거나 낡아서 마음이 불편했다면 바뀌는 환경에 적응하느라 힘들 수 있다는 뜻이에요.',tip:'미뤄 두던 이사, 이직, 새 계획을 구체적으로 알아보기 좋은 때예요.'},
    {c:1,e:'🏚️',n:'집이 무너지는 꿈',g:0,kw:['무너지','무너진','무너져','무너졌','붕괴','집이 부서','지붕','금이 가'],t:'집은 나 자신과 가정을 뜻해요. 집이 무너지거나 벽에 금이 가는 꿈은 가정, 건강, 직장 같은 생활의 바탕이 흔들릴까 걱정하는 마음이에요. 몸이 많이 지쳤을 때도 자주 꿔요.',v:'무너진 집에서 무사히 빠져나오거나 그 자리에 새 집을 지으면 낡은 것을 정리하고 새로 시작하는 좋은 꿈이에요.',tip:'가족 건강과 집안 시설(가스, 전기, 누수)을 한 번 점검해 보세요.'},
    {c:1,e:'🧹',n:'집 청소하는 꿈',g:1,kw:['청소','쓸고','쓸었','닦','빗자루','걸레','대청소'],t:'집을 깨끗이 청소하는 꿈은 묵은 걱정과 나쁜 기운을 털어내고 새 운을 맞을 준비를 한다는 뜻이에요. 청소 뒤 집이 환해지면 막혔던 일이 풀리고 좋은 소식이 들어와요.',v:'아무리 치워도 더러워지거나 쓰레기가 계속 쌓이면 해결하지 못한 문제가 마음에 남아 있다는 뜻이에요.',tip:'실제로 방 한 칸, 서랍 하나만 정리해도 기분과 운이 함께 가벼워져요.'},
    {c:1,e:'🌊',n:'집에 물이 차는 꿈',g:1,kw:['물이 차','물이 새','물이 들어','홍수','침수','물바다','누수'],t:'집 안에 맑은 물이 가득 차오르는 꿈은 재물이 집으로 밀려드는 길몽이에요. 물이 많을수록 들어오는 복도 크다고 봐요.',v:'흙탕물이 들어오거나 천장에서 물이 새면 돈이 새어 나가거나 집안에 걱정거리가 생길 수 있으니 조심하세요.',tip:'물이 맑았다면 저축이나 재테크를 시작하기 좋고, 탁했다면 지출을 줄이세요.'},
    {c:1,e:'🗝️',n:'문이 열리는 꿈',g:1,kw:['문이 열','문을 열','대문','현관','문이 잠','열쇠','문을 잠'],t:'문은 기회와 새 길을 뜻해요. 대문이나 현관문이 활짝 열리면 막혔던 일이 풀리고 새 기회가 찾아와요. 열쇠를 얻는 꿈은 문제를 풀 방법을 찾게 된다는 뜻이에요.',v:'문이 잠겨 열리지 않거나 열쇠를 잃어버리면 지금은 때가 아니니 조금 기다리라는 뜻이에요.',tip:'새로 들어온 제안이나 연락이 있으면 한 번 문을 열어 보세요.'},
    {c:1,e:'🦹',n:'집에 도둑이 드는 꿈',g:0,kw:['도둑','강도','훔쳐','훔쳤','도난','털렸'],t:'도둑이 들어 물건을 가져가는 꿈은 내 시간, 돈, 마음을 빼앗기고 있다는 느낌을 뜻해요. 손해 볼 일이나 남에게 이용당할 일을 조심하라는 꿈이에요.',v:'도둑을 잡거나 쫓아내면 손해를 막고 오히려 이익을 보는 꿈이에요. 도둑이 아무것도 못 가져가도 좋은 뜻이에요.',tip:'보증, 돈 빌려주기, 급한 계약은 며칠 미루고 꼼꼼히 확인하세요.'},
    {c:1,e:'🏡',n:'예전에 살던 집 꿈',g:1,kw:['옛날 집','예전 집','예전에 살던','어릴 때 살던','살던 집','고향','시골집'],t:'어릴 때 살던 집이나 고향 집 꿈은 마음이 지쳐 편안했던 때로 돌아가고 싶다는 뜻이에요. 집이 따뜻하고 반가웠다면 가족이나 옛 인연에게서 도움과 위로를 받아요.',v:'옛집이 폐허가 되었거나 들어가지 못하면 지나간 일에 너무 얽매여 있다는 뜻이니 앞을 보세요.',tip:'오랜만에 가족이나 옛 친구에게 안부를 전해 보세요.'},
    {c:1,e:'🚪',n:'몰랐던 방을 찾는 꿈',g:2,kw:['숨은 방','숨겨진 방','새로운 방','몰랐던 방','방이 생기','방을 발견','비밀 방'],t:'우리 집에 몰랐던 방이 있는 꿈은 아직 쓰지 않은 내 재능, 새 기회, 숨은 재물을 발견한다는 길몽이에요. 방이 넓고 깨끗할수록 좋아요.',v:'그 방이 어둡고 무서웠다면 외면하던 걱정거리를 마주할 때가 왔다는 뜻이에요.',tip:'새 취미나 공부, 부업처럼 해 보고 싶던 일을 시작해 보세요.'},
    // ── 사람 꿈 ──
    {c:2,e:'💔',n:'헤어진 연인 꿈',g:1,kw:['전 애인','전애인','전남친','전여친','헤어진','옛 애인','첫사랑','전 남자친구','전 여자친구'],t:'헤어진 연인 꿈은 그 사람이 그리워서라기보다, 그때의 내 마음이나 풀지 못한 감정이 남아 있다는 뜻이 많아요. 새로운 연애가 시작될 때도 자주 꿔요.',v:'다시 만나 웃고 화해하면 마음속 앙금이 풀리고 새 인연을 맞을 준비가 되었다는 좋은 꿈이에요.',tip:'지난 일은 정리하고 지금 곁에 있는 사람에게 마음을 써 보세요.'},
    {c:2,e:'🌟',n:'연예인·유명인 만나는 꿈',g:2,kw:['연예인','유명인','대통령','아이돌','영화배우','배우를','배우가','가수','스타'],t:'연예인이나 대통령 같은 유명한 사람을 만나는 꿈은 귀인을 만나거나 인기, 명예가 높아지는 길몽이에요. 함께 웃고 이야기하거나 무언가를 받으면 좋은 기회가 와요.',v:'유명인이 나를 무시하거나 화를 내면 기대가 너무 커서 실망할 수 있다는 뜻이에요.',tip:'모임이나 발표 자리에 적극적으로 나가 보세요. 나를 알릴 기회예요.'},
    {c:2,e:'⚔️',n:'누군가와 싸우는 꿈',g:1,kw:['싸우','싸움','싸웠','다투','다퉜','때리','때렸','얻어맞','욕하'],t:'꿈에서 싸우는 것은 실제 다툼이 아니라 마음속 경쟁과 갈등을 뜻해요. 싸워서 이기면 경쟁에서 앞서고 원하는 것을 얻는 길몽이에요.',v:'싸워서 지거나 크게 맞으면 자신감이 떨어지거나 실제로 말다툼, 구설이 생길 수 있으니 말을 아끼세요.',tip:'오늘은 감정을 앞세우기보다 한 템포 쉬고 대답하세요.'},
    {c:2,e:'🧑‍🤝‍🧑',n:'친구 꿈',g:1,kw:['친구','동창','동료','옛 친구','학교 친구'],t:'친구 꿈은 인간관계와 도움을 뜻해요. 친구와 즐겁게 놀거나 밥을 먹으면 주변 사람의 도움을 받고 모임에서 좋은 일이 생겨요. 오래 못 본 친구가 나오면 반가운 연락이 올 수 있어요.',v:'친구와 다투거나 친구가 등을 돌리면 가까운 사이에 오해가 생길 수 있으니 말과 약속을 조심하세요.',tip:'꿈에 나온 친구에게 가볍게 안부 문자를 보내 보세요.'},
    {c:2,e:'🕯️',n:'가족이 아프거나 죽는 꿈',g:1,kw:['가족이 죽','엄마가 죽','아빠가 죽','부모님이 죽','남편이 죽','아내가 죽','가족이 아프','가족이 다치'],t:'놀랍지만 가족이 죽는 꿈은 전통 해몽에서 그 사람이 오래 살고 걱정이 끝난다는 길몽으로 봐요. 가족에 대한 사랑과 걱정이 크다는 뜻이기도 해요.',v:'꿈속 가족이 많이 아파하거나 다쳐서 괴로웠다면 실제로 그 사람의 건강을 한 번 챙겨 보라는 신호로 봐요.',tip:'꿈에 나온 가족에게 전화 한 통 드려 보세요. 서로 마음이 편해져요.'},
    {c:2,e:'💋',n:'모르는 사람과 연애하는 꿈',g:1,kw:['키스','뽀뽀','고백','연애','사귀','모르는 사람','애인이 생'],t:'모르는 사람과 사귀거나 키스하는 꿈은 새로운 인연, 새 일, 새 기회와 손을 잡게 된다는 뜻이에요. 기분이 좋았다면 연애운과 대인운이 올라가요.',v:'상대가 무섭거나 억지로 끌려갔다면 원치 않는 일에 휘말릴 수 있으니 거절할 땐 분명히 하세요.',tip:'새로운 사람을 만나는 자리에 나가 보면 좋은 인연이 생길 수 있어요.'},
    {c:2,e:'🧙',n:'하얀 옷 입은 노인 꿈',g:2,kw:['노인','백발','산신령','도사','스님','신선','하얀 옷'],t:'흰옷 입은 노인이나 산신령, 스님이 나타나 말을 걸거나 무언가를 주는 꿈은 귀인의 도움과 큰 복을 뜻하는 길몽이에요. 고민하던 일에 해답이 생겨요.',v:'노인이 꾸짖거나 아무 말 없이 돌아서면 지금 하는 일을 한 번 돌아보라는 경고로 봐요.',tip:'노인이 해 준 말이나 준 물건이 기억나면 꼭 적어 두세요.'},
    // ── 손님 꿈 ──
    {c:3,e:'🛎️',n:'손님이 찾아오는 꿈',g:2,kw:['손님','방문','찾아오','찾아왔','초대','놀러 왔','놀러 오'],t:'반가운 손님이 집에 찾아오는 꿈은 좋은 소식, 새 인연, 재물이 들어오는 길몽이에요. 손님이 귀하고 점잖을수록 들어오는 복도 커요.',v:'손님을 맞을 준비가 안 돼 당황했다면 갑자기 생기는 일이나 지출에 대비하라는 뜻이에요.',tip:'오늘 들어오는 연락이나 만남 제안은 반갑게 받아 보세요.'},
    {c:3,e:'🍚',n:'손님에게 음식 대접하는 꿈',g:1,kw:['대접','음식을 차','밥을 차','상을 차','음식 대접','밥을 해','요리해'],t:'손님에게 정성껏 음식을 대접하는 꿈은 덕을 베풀어 인복이 쌓이는 꿈이에요. 손님이 맛있게 먹으면 내가 한 일을 인정받고 도움이 되돌아와요.',v:'음식이 모자라거나 손님이 먹지 않고 가면 애쓴 만큼 알아주지 않아 서운할 수 있어요. 너무 퍼주지는 마세요.',tip:'고마운 사람에게 밥 한 끼 사면 좋은 인연이 더 단단해져요.'},
    {c:3,e:'🎁',n:'손님이 선물을 주는 꿈',g:2,kw:['선물','가져왔','들고 왔','들고 온','받았어','상자'],t:'손님이나 누군가가 선물을 들고 오는 꿈은 뜻밖의 행운, 좋은 소식, 도움이 찾아오는 길몽이에요. 선물이 크고 무거울수록 복도 커요.',v:'선물 상자가 비어 있거나 받기 싫은 물건이면 겉만 그럴듯한 제안을 조심하세요.',tip:'기다리던 소식이나 결과가 있다면 좋은 답이 올 수 있어요.'},
    {c:3,e:'🎉',n:'집에 손님이 많이 모이는 꿈',g:2,kw:['잔치','파티','손님이 많','사람이 많','북적','모여','생일상'],t:'집에 손님이 많이 모여 북적이고 웃음소리가 나는 꿈은 집안이 번창하고 경사가 생기는 길몽이에요. 사업하는 사람에게는 손님이 늘어나는 꿈이에요.',v:'사람은 많은데 시끄럽게 다투거나 내가 외로웠다면 구설이나 신경 쓸 일이 늘어날 수 있어요.',tip:'모임이나 행사를 열거나 가게를 홍보하기 좋은 때예요.'},
    {c:3,e:'👤',n:'낯선 사람이 집에 들어오는 꿈',g:0,kw:['낯선 사람','낯선 남자','낯선 여자','침입','쳐들어','불청객','모르는 사람이 집'],t:'반갑지 않은 낯선 사람이 집에 함부로 들어오는 꿈은 내 영역이 침범당하는 느낌, 원치 않는 간섭이나 일이 생길 수 있다는 뜻이에요.',v:'그 사람을 정중히 돌려보내거나 알고 보니 반가운 사람이었다면 걱정하던 일이 오히려 도움으로 바뀌어요.',tip:'모르는 번호, 급한 돈 요구, 낯선 제안은 한 번 더 확인하세요.'},
    {c:3,e:'👋',n:'손님을 배웅하는 꿈',g:1,kw:['배웅','손님이 떠나','손님이 가','손님을 보내','작별','떠나보내'],t:'손님을 웃으며 배웅하는 꿈은 걱정거리나 묵은 일이 깨끗이 정리되고 마무리된다는 뜻이에요. 문 앞까지 잘 보내 드리면 좋은 인연이 계속 이어져요.',v:'손님이 화를 내며 떠나거나 붙잡아도 가 버리면 아쉬운 이별이나 기회를 놓치는 일이 생길 수 있어요.',tip:'끝내야 할 일, 정리할 관계가 있다면 지금 깔끔하게 마무리하세요.'}
  ];
  const CAT=['⭐ 많이 꾸는 꿈','🏠 집 꿈','👥 사람 꿈','🛎️ 손님 꿈'];
  const G=[['🌧️ 조심하면 좋은 꿈','g0'],['🌤️ 상황에 따라 다른 꿈','g1'],['🌈 길몽','g3']];
  let cur=-1,q='',aiQ='';const aiDone={};
  // AI 꿈풀이: 어떤 꿈이든 그대로 써서 물으면 AI 도깨비가 풀어 줌(전통 해몽 목록에서 비슷한 꿈 + 그 사람 올해 운을 같이 줌)
  const DSYS=['너는 한국 전통 도깨비 "방망이 도깨비"다. 사주 앱의 꿈해몽 칸에서 사용자가 꾼 꿈을 풀어 준다.',
    '말투: 친근한 하게체("~일세", "~하게", "~네"). 사람 이름은 절대 부르지 마라(필요하면 "자네", 상대는 "그 사람"). 인사·맞장구로 시작하지 마라. 첫 줄은 짧고 힘 있게 딱 잘라 말한다. 꿈이 여러 개면 꿈마다 따로 짧게 푼다.',
    '반드시 지킬 것:',
    '1) 한국 전통 해몽을 바탕으로 푼다. [자료].전통해몽참고에 비슷한 꿈이 있으면 그 뜻과 같은 방향으로 풀고, 없으면 꿈에 나온 것(동물·물건·사람·행동·색·기분)을 전통 해몽으로 하나씩 짚는다.',
    '2) 꿈속 기분이 중요하다. 기분이 좋았으면 좋은 쪽, 무섭고 불쾌했으면 조심하는 쪽으로 본다. 기분을 안 썼으면 둘 다 짧게 말한다.',
    '3) [자료].사람이 있으면 그 사람의 올해 운과 한 문장만 맞물려 말한다(예: 올해 돈 운이 좋은 편이라 이 꿈이 더 반갑네). 날짜·달·점수는 지어내지 마라.',
    '4) 겁주지 마라. 죽음·사고·병 꿈도 전통 해몽의 좋은 뜻이 있으면 먼저 말하고, 조심할 점은 "이렇게 하면 된다"로 끝낸다. 건강이 걱정되는 꿈이면 몸을 살피라고만 짧게 말한다. 로또 번호나 큰돈 투자를 권하지 마라.',
    '5) 쉬운 생활 말로. 宮·世·용신·십성 같은 사주 용어를 쓰지 마라.',
    '6) 짧게 4~6줄. 형식(각 줄 맨 앞 표시): 첫 줄 결론(**굵게**, 길몽/좋은 꿈/조심하면 좋은 꿈 중 무엇인지와 한마디) / "🔮 " 꿈의 뜻 한두 문장 / "🔄 " 반대로 볼 때(꿈속 상황이 달랐다면) 한 문장 / "🍀 " 자네 올해 운과 맞물려 한 문장([자료].사람이 있을 때만) / "💡 " 오늘 해 볼 한 가지.',
    '7) 마크다운 제목·목록 기호·표는 쓰지 말고, 굵게(**)만 쓴다.'].join('\n');
  const AIq=()=>window.__ai&&window.__ai.on();
  function aiFactsD(text){const m=find(text).slice(0,2).map(i=>({이름:D[i].n,종류:['조심하면 좋은 꿈','상황에 따라 다른 꿈','길몽'][D[i].g],풀이:D[i].t,반대로:D[i].v,한가지:D[i].tip}));
    return {꿈:text,전통해몽참고:m,사람:window.__aiBase?window.__aiBase():null};}
  function find(text){const t=text.replace(/\s+/g,' ').trim();if(!t)return [];
    return D.map((d,i)=>[i,d.kw.reduce((s,k)=>s+(t.includes(k)?k.length:0),0)+(t.includes(d.n.replace(/ 꿈$/,''))?1:0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);}
  function view(d){return '<div class="dmRes"><div class="dmHead"><span>'+d.e+'</span><div><b>'+d.n+'</b><i class="jmG '+G[d.g][1]+'">'+G[d.g][0]+'</i></div></div>'+
    '<p>'+d.t+'</p><h4>🔄 이럴 땐 반대로 봐요</h4><p>'+d.v+'</p><h4>💡 오늘의 한 가지</h4><p>'+d.tip+'</p></div>';}
  window.renderDream=function(){
    ['typecard','fourcard','mapCard'].forEach(id=>{const el=$(id);if(el)el.style.display='none';});
    const R=$('reading');
    let h='<h2>🌙 꿈해몽</h2><p class="jmSub">많이 꾸는 꿈과 집·사람·손님 꿈 '+D.length+'가지예요. 누르면 바로 풀이가 나와요.</p>';
    const ai=AIq();
    h+='<div class="askFree"><input id="dmQ" placeholder="'+(ai?'꾼 꿈을 그대로 쓰기 · 예: 돌아가신 할머니가 금반지를 주셨어요':'꿈 내용 쓰기 · 예: 돼지가 집에 들어왔어요')+'" aria-label="꿈 내용" value="'+q.replace(/"/g,'&quot;')+'"><button type="button" id="dmGo">'+(ai?'풀기':'찾기')+'</button></div>';
    if(ai)h+='<p class="aiMsg dmAiMsg">🤖 AI 도깨비가 어떤 꿈이든 풀어 주네. 꿈속 기분도 같이 쓰면 더 잘 맞아. · '+window.__ai.usageTxt()+'</p>';
    h+=CAT.map((c,ci)=>'<p class="dmCat">'+c+'</p><div class="dmGrid">'+D.map((d,i)=>[d,i]).filter(([d])=>(d.c||0)===ci).map(([d,i])=>'<button type="button" class="dmChip'+(i===cur?' on':'')+'" data-i="'+i+'"><span>'+d.e+'</span>'+d.n.replace(/ 꿈$/,'')+'</button>').join('')+'</div>').join('');
    h+='<div id="dmOut">';
    const useAi=ai&&q&&aiQ===q;
    if(useAi){h+='<div class="bub me">'+q.replace(/</g,'&lt;')+'</div><div class="aiAns dmAi" id="dmAi">'+(aiDone[q]||'<p class="aiWait">🤖 도깨비가 꿈을 풀어 보는 중… 뚝딱</p>')+'</div>';
      if(cur>=0)h+='<details class="askMore aiOld"><summary>📋 예전 방식 풀이 보기(비교)</summary>'+view(D[cur])+'</details>';else h+='<details class="askMore aiOld"><summary>📋 예전 방식 풀이</summary><p class="note">정해 둔 꿈 목록에는 비슷한 꿈이 없었어요. 꿈에 나온 동물이나 물건을 한 단어로 써 보세요. (예: 뱀, 불, 떨어지는)</p></details>';}
    else{if(q&&cur<0)h+='<p class="note">"'+q.replace(/</g,'&lt;')+'"에 맞는 꿈을 찾지 못했어요. 꿈에 나온 동물이나 물건, 행동을 한 단어로 써 보세요. (예: 뱀, 불, 떨어지는)</p>';
      if(cur>=0)h+=view(D[cur]);}
    h+='</div><p class="note">꿈해몽은 전통 해몽을 바탕으로 한 참고용 풀이예요. 같은 꿈이라도 꿈속 기분이 좋았으면 좋은 쪽으로, 무섭고 불쾌했으면 조심하는 쪽으로 보면 돼요.</p>';
    R.innerHTML=h;
    R.querySelectorAll('.dmChip').forEach(b=>b.addEventListener('click',()=>{cur=+b.dataset.i;q='';renderDream();setTimeout(()=>$('dmOut').scrollIntoView({behavior:'smooth',block:'start'}),40);}));
    const go=()=>{q=$('dmQ').value.trim();const r=find(q);cur=r.length?r[0]:-1;aiQ=AIq()&&q?q:'';renderDream();setTimeout(()=>$('dmOut').scrollIntoView({behavior:'smooth',block:'start'}),40);
      if(aiQ&&!aiDone[q]){const myQ=q;window.__ai.ask(myQ,aiFactsD(myQ),'dmAi',html=>{aiDone[myQ]=html;},{sys:DSYS,noHist:true,tag:'자료',qtag:'꾼 꿈'});}};
    $('dmGo').addEventListener('click',go);$('dmQ').addEventListener('keydown',e=>{if(e.key==='Enter')go();});
  };
  const _showD=show;show=function(){const r=_showD.apply(this,arguments);if(mode==='dm'){['typecard','fourcard','mapCard'].forEach(id=>{const el=$(id);if(el)el.style.display='none';});}return r;};
})();
// ── 카톡·인스타 공유 (결과를 이미지 카드로 만들어 공유) ──
(function(){
  const APP_URL='https://shtelpjh2000-lgtm.github.io/saju/';
  const clean=t=>(t||'').replace(/\s+/g,' ').trim();
  function collect(root){
    const h2=[...root.querySelectorAll('h2, [data-sec] h4')].find(e=>e.getClientRects().length);let title=clean(h2&&h2.textContent);if(h2&&h2.tagName==='H4')title='🔨 '+title;
    const sub=[];const bd=root.querySelector('.badge');if(bd)sub.push(clean(bd.textContent));
    const dh=root.querySelector('.dmHead');if(dh){title='🌙 '+clean(dh.querySelector('b').textContent);const g=dh.querySelector('i');if(g)sub.push(clean(g.textContent));}
    const lines=[];
    const core=t=>t.replace(/^[^\s가-힣A-Za-z0-9]+\s*/,'').replace(/^한마디로,\s*/,'');
    root.querySelectorAll(root.querySelector('.dmRes')?'.dmRes > p':'.rdHL, .rdSec p, p, li, td').forEach(el=>{
      if(lines.length>=5||el.closest('.shareBar')||el.closest('table'))return;
      if(!el.getClientRects().length)return;
      if(el.classList.contains('note')||el.classList.contains('jmSub')||el.classList.contains('dmCat')||el.classList.contains('err'))return;
      const t=clean(el.textContent);if(t.length<8||lines.some(l=>core(l).includes(core(t))||core(t).includes(core(l))))return;lines.push(t);
    });
    if(!title){const t=root.querySelector('b,strong,h3,h4');title=clean(t&&t.textContent)||'도깨비 사주';}
    return {title,sub:sub.join(' · '),lines};
  }
  function wrap(ctx,text,maxW){const out=[];let line='';
    for(const ch of [...text]){const t=line+ch;if(ctx.measureText(t).width>maxW&&line){
      const sp=line.lastIndexOf(' ');if(sp>line.length*0.6){out.push(line.slice(0,sp));line=line.slice(sp+1)+ch;}else{out.push(line);line=ch;}}else line=t;}
    if(line)out.push(line);return out;}
  function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  const DKIMG=new Image();DKIMG.src='img/dokkaebi.jpg'; // 공유 그림에 넣을 기와 도깨비
  function draw(d){
    const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
    const F='"Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
    const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#ffe3ee');g.addColorStop(.55,'#efe8ff');g.addColorStop(1,'#dff4ff');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.55)';[[120,140,90],[960,260,60],[930,1180,110],[90,1150,50]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,7);c.fill();});
    c.textAlign='center';c.fillStyle='#3a2e4d';if(DKIMG.complete&&DKIMG.naturalWidth){c.drawImage(DKIMG,W/2-60,48,120,120);}else{c.font='96px '+F;c.fillText('🔨',W/2,150);}
    c.font='800 40px '+F;c.fillStyle='#ff6b9a';c.fillText('도깨비 사주',W/2,215);
    c.fillStyle='#ffffff';c.shadowColor='rgba(186,140,190,.35)';c.shadowBlur=30;rr(c,70,260,W-140,H-420,44);c.fill();c.shadowBlur=0;
    let y=350;c.fillStyle='#3a2e4d';c.font='800 58px '+F;
    for(const l of wrap(c,d.title,W-240).slice(0,2)){c.fillText(l,W/2,y);y+=70;}
    if(d.sub){c.font='600 34px '+F;c.fillStyle='#9b7bff';for(const l of wrap(c,d.sub,W-260).slice(0,2)){c.fillText(l,W/2,y);y+=46;}}
    y+=20;c.strokeStyle='#f0e3ee';c.lineWidth=4;c.beginPath();c.moveTo(160,y);c.lineTo(W-160,y);c.stroke();y+=70;
    c.textAlign='left';c.font='500 38px '+F;c.fillStyle='#3a2e4d';const maxY=H-230;
    outer:for(const t of d.lines){for(const l of wrap(c,t,W-260)){if(y>maxY){break outer;}c.fillText(l,130,y);y+=56;}y+=22;}
    c.textAlign='center';c.font='600 30px '+F;c.fillStyle='#9a8fae';c.fillText('나도 보러 가기 👉 도깨비 사주에서 검색',W/2,H-90);
    return cv;
  }
  function b64(cv){return cv.toDataURL('image/png').split(',')[1];}
  async function share(root,btn){
    const d=collect(root);const cv=draw(d);const text=d.title+'\n'+(d.lines[0]||'')+'\n\n🔨 도깨비 사주에서 내 운세 보기\n'+APP_URL;
    const name='도깨비사주_'+Date.now()+'.png';const msg=root.querySelector('.shareMsg');const say=t=>{if(msg)msg.textContent=t;};
    const C=window.Capacitor;
    if(C&&C.isNativePlatform&&C.isNativePlatform()){
      const FS=(C.Plugins&&C.Plugins.Filesystem)||C.registerPlugin('Filesystem');const SH=(C.Plugins&&C.Plugins.Share)||C.registerPlugin('Share');
      const w=await FS.writeFile({path:name,data:b64(cv),directory:'CACHE'});
      await SH.share({title:d.title,text,files:[w.uri],dialogTitle:'카카오톡·인스타그램으로 공유'});
      say('카카오톡이나 인스타그램을 골라 보내 주세요.');return;
    }
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const file=new File([blob],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:d.title,text});say('카카오톡이나 인스타그램을 골라 보내 주세요.');return;}
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    try{await navigator.clipboard.writeText(text);}catch(e){}
    say('이미지를 저장하고 소개 글을 복사했어요. 카카오톡이나 인스타그램에 이미지를 올리고 글을 붙여 넣으세요.');
  }
  function attach(root){
    if(!root||!clean(root.textContent))return;const old=root.querySelector(':scope > .shareBar');
    if(root.querySelector('.dmGrid')&&!root.querySelector('.dmRes')){if(old)old.remove();return;}
    if(old)return;
    const bar=document.createElement('div');bar.className='shareBar';
    bar.innerHTML='<button type="button" class="shK">💬 카카오톡 공유</button><button type="button" class="shI">📸 인스타그램 공유</button><p class="shareMsg"></p>';
    bar.querySelectorAll('button').forEach(b=>b.addEventListener('click',async()=>{b.disabled=true;
      try{await share(root,b);}catch(e){if(!/cancel|abort/i.test(e&&(e.name+e.message)||''))root.querySelector('.shareMsg').textContent='공유하지 못했어요: '+(e&&e.message||e);}
      finally{b.disabled=false;}}));
    root.appendChild(bar);
  }
  ['reading','todayOut'].forEach(id=>{const el=$(id);if(!el)return;new MutationObserver(()=>attach(el)).observe(el,{childList:true});attach(el);});
  window.__share={collect,draw};
})();
// ── 점신식 메뉴: 누른 것만 보여 주기 (명국) ──
(function(){
  const B=document.body;let sel='sum';
  const ext={type:'typecard',four:'fourcard',map:'mapCard'};
  function apply(){B.classList.toggle('mnWon',mode==='won');B.dataset.mn=sel;
    document.querySelectorAll('#mnGrid button').forEach(b=>b.classList.toggle('on',b.dataset.k===sel));}
  $('mnGrid').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.k==='sin'){const m=$('mode').querySelector('button[data-v="sin"]');if(m)m.click();return;}
    if(b.dataset.k==='ask'){$('askCard').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('askQ').focus({preventScroll:true}),400);return;}
    sel=b.dataset.k;apply();
    const el=$(ext[sel]||'reading');setTimeout(()=>{const t=ext[sel]?el:(el.querySelector('[data-sec="'+sel+'"]')||el);(t.closest('.card')||t).scrollIntoView({behavior:'smooth',block:'start'});},40);});
  const _sh=show;show=function(){const r=_sh.apply(this,arguments);apply();return r;};
  $('mode').addEventListener('click',()=>setTimeout(apply,0));
  window.__mn={set:k=>{sel=k;apply();}};
})();
// ── 궁금한 것 물어보기 (시험·승진·이직·이사 방위 등) ──
(function(){
  const LQK={父:'문서·도움(부모)',官:'직장·명예(관)',財:'재물(재)',孫:'자녀·재능(손)',兄:'친구·경쟁(형)',鬼:'압박·시련(귀)',世:'나 자신(세)'};
  const DK={休門:'휴문',生門:'생문',傷門:'상문',杜門:'두문',景門:'경문',死門:'사문',驚門:'경문(놀람)',開門:'개문'};
  const GK={生氣:'생기',天宜:'천의',絶體:'절체',遊魂:'유혼',禍害:'화해',福德:'복덕',絶命:'절명',歸魂:'귀혼'};
  const DOOR0={休門:0.5,生門:0.6,開門:0.6,景門:0,杜門:-0.5,傷門:-1,驚門:-1,死門:-1.2};
  const GUA0={生氣:1,天宜:0.7,福德:1,歸魂:0.3,遊魂:0,禍害:-0.8,絶體:-0.8,絶命:-1.3};
  const T={
    exam:{g:'work',n:'시험·학업',e:'📚',lq:['父','官'],bad:['財'],door:{景門:1.5,開門:1,休門:0.6},dir:true,
      kw:['시험','합격','수능','공무원','자격증','면접','입시','고시','토익','공부','성적','대학','학교','학업'],
      why:'시험과 공부는 문서·학업을 뜻하는 <b>부(父, 인성)</b>와 합격·명예를 뜻하는 <b>관(官)</b>으로 보고, 시험과 문서의 문인 <b>경문(景門)</b>이 어디 있는지 함께 봐요. 재물(財)이 강하면 공부보다 다른 일에 마음이 가기 쉬워요.',
      v:['시험운이 아주 강해요. 준비한 만큼, 아니 그 이상으로 결과가 나오는 때예요. 원하는 곳에 과감하게 도전해 보세요.','합격 가능성이 좋은 편이에요. 마지막까지 꾸준히 하면 좋은 소식을 들을 수 있어요.','실력만큼 나오는 때예요. 약한 과목이나 면접 준비를 한 번 더 다지면 충분히 해볼 만해요.','변수가 많은 때예요. 한 번에 모든 걸 걸기보다, 다음 기회까지 넉넉히 준비하는 전략이 좋아요.'],
      tips:['시험 날 아침엔 늘 먹던 밥을 먹고 마음을 편히 가지세요. 마음이 가라앉아야 아는 만큼 다 나와요.','공부 책상은 위의 <b>좋은 방위</b> 쪽을 향하게 두면 집중이 잘돼요.','시험 전날은 무리하지 말고 일찍 쉬세요. 휴문(쉼)의 기운이 실력을 지켜 줘요.']},
    jobget:{g:'work',n:'취업',e:'🎓',lq:['官','父'],bad:['孫'],door:{開門:1.5,景門:0.8,生門:0.8},dir:true,
      kw:['취업','구직','입사','면접','첫 직장','신입','채용','합격 통보','서류 합격','알바','아르바이트'],
      why:'취업은 들어갈 직장을 뜻하는 <b>관(官)</b>과 이력서·서류를 뜻하는 <b>부(父)</b>로 보고, 직장의 문인 <b>개문(開門)</b>과 서류의 문인 <b>경문(景門)</b>을 함께 봐요. 손(孫)이 강하면 조건을 너무 따지다 기회를 놓치기 쉬워요.',
      v:['취업운이 아주 좋아요. 원하던 곳에서 연락이 오거나, 생각보다 좋은 조건으로 붙을 수 있어요.','붙을 가능성이 좋아요. 지원을 넓게 하면 좋은 곳에 자리를 잡아요.','조금 시간이 걸리는 흐름이에요. 자격증이나 경력을 하나 더 쌓으면 길이 열려요.','눈높이와 현실이 엇갈리기 쉬운 때예요. 가까운 기회부터 잡고 경력을 쌓아 가세요.'],
      tips:['이력서는 지원하는 곳마다 그 회사에 맞게 고쳐 쓰세요. 문서운이 핵심이에요.','면접은 위의 <b>좋은 날</b>로 잡을 수 있으면 잡아 보세요.','집에서 <b>좋은 방위</b> 쪽에 있는 회사를 먼저 살펴보세요.']},
    jobmove:{g:'work',n:'이직·퇴사',e:'💼',lq:['官','財'],bad:['兄'],door:{開門:1.5,生門:1,休門:0.6},gua:{遊魂:0.6},dir:true,
      kw:['이직','퇴사','직장 옮','회사 옮','전직','그만둘','그만 둘','사표','옮길','옮겨'],
      why:'이직은 새 직장을 뜻하는 <b>관(官)</b>과 그곳에서 받을 대가를 뜻하는 <b>재(財)</b>로 보고, 새 출발의 문인 <b>개문(開門)</b>과 움직임의 자리인 <b>유혼</b>을 함께 봐요.',
      v:['새 자리로 옮기기 아주 좋은 때예요. 조건이 좋은 제안이 들어오거나, 원하는 곳에 붙을 가능성이 커요.','움직여 볼 만한 때예요. 여러 곳에 지원해 보면 좋은 기회를 잡을 수 있어요.','서두르지 않는 게 좋아요. 지금 자리에서 경력을 쌓으며 좋은 조건이 올 때 옮기세요.','지금 그만두는 건 조심하세요. 새 자리를 확실히 정한 뒤에 움직이는 게 안전해요.'],
      tips:['퇴사는 새 직장 합격 통보와 계약서를 받은 뒤에 하세요.','면접은 위의 <b>좋은 날</b>로 잡으면 마음이 편하고 말이 잘 나와요.','출퇴근 방향이 <b>좋은 방위</b>인 회사라면 더 좋아요.']},
    promo:{g:'work',n:'승진',e:'🏢',lq:['官','父'],bad:['孫'],door:{開門:1.5,生門:1,休門:0.6},
      kw:['승진','진급','발령','인사','평가','직급','부장','과장','팀장','임원'],
      why:'승진은 직장·지위를 뜻하는 <b>관(官)</b>과 인사 서류·윗사람의 도움을 뜻하는 <b>부(父)</b>로 보고, 직장과 출세의 문인 <b>개문(開門)</b>을 함께 봐요. 손(孫)이 강하면 윗사람과 부딪히기 쉬워요.',
      v:['승진운이 아주 좋아요. 그동안 해 온 일이 인정받고 자리가 올라가는 때예요.','윗사람 눈에 띄기 좋은 때예요. 성과를 숫자로 정리해 보여 주면 승진에 가까워져요.','무난한 흐름이에요. 이번엔 평가를 다지고, 다음 기회를 노리는 것도 좋은 전략이에요.','지금은 자리를 지키는 게 먼저예요. 윗사람과의 마찰을 피하고 실수를 줄이면 다음 기회가 와요.'],
      tips:['보고는 짧고 분명하게, 성과는 숫자로 남겨 두세요.','윗사람에게 대드는 말은 아끼세요. 손(孫)의 기운이 관(官)을 다치게 할 수 있어요.','인사 시즌 전, 위의 <b>좋은 달</b>에 면담이나 지원을 해 보세요.']},
    career:{g:'work',n:'적성·진로',e:'🧭',lq:['孫','官'],bad:[],door:{開門:1,生門:1,景門:0.6},special:'career',
      kw:['적성','진로','무슨 일','어떤 일','직업','전공','맞는 일','뭐 하면','무엇을 하면','천직'],
      why:'적성은 내 사주에서 <b>가장 힘이 센 기운</b>과 <b>일간의 오행</b>, 그리고 재능을 뜻하는 <b>손(孫)</b>과 조직을 뜻하는 <b>관(官)</b>이 어디서 힘을 받는지로 봐요. 여기에 나의 기질 유형을 더해 맞는 일을 골라요.',
      v:['지금 하는 방향과 타고난 재능이 잘 맞아요. 한 우물을 깊게 파면 크게 인정받아요.','재능을 살릴 길이 잘 보이는 때예요. 아래 맞는 분야 중 끌리는 것을 시작해 보세요.','재능은 있지만 아직 방향이 흩어져 있어요. 한두 가지로 좁혀 꾸준히 해 보세요.','지금은 이것저것 경험해 보며 나를 알아 가는 때예요. 서두르지 말고 작게 시도해 보세요.'],
      tips:['아래 맞는 분야 중 하나를 골라 3개월만 꾸준히 해 보세요. 몸이 먼저 답을 알려 줘요.','잘하는 일과 좋아하는 일이 겹치는 곳을 찾아보세요.','진로 상담이나 직업 체험처럼 실제로 겪어 보는 기회를 만들어 보세요.']},
    money:{g:'money',n:'재물운',e:'💰',lq:['財','孫'],bad:['兄'],door:{生門:1.5,開門:0.6,休門:0.5},
      kw:['돈','재물','부자','재테크','월급','수입','금전','돈복','재복'],
      why:'재물은 돈 그 자체인 <b>재(財)</b>와 돈을 만들어 내는 재능·활동인 <b>손(孫)</b>으로 보고, 재물이 자라는 문인 <b>생문(生門)</b>을 함께 봐요. 형(兄)이 강하면 돈이 나뉘거나 새기 쉬워요.',
      v:['재물운이 아주 좋아요. 들어오는 돈이 늘고, 그동안 해 둔 노력이 결실을 맺어요.','돈이 들어오는 흐름이 좋아요. 다만 크게 걸기보다 나눠서 하는 게 안전해요.','들어오는 만큼 나가는 흐름이에요. 새 투자보다 지출 관리가 먼저예요.','돈이 새기 쉬운 때예요. 보증, 빌려주기, 큰 지출은 피하고 지키는 데 집중하세요.'],
      tips:['보증이나 돈 빌려주기는 피하세요. 주변 사람들이 재물을 나눠 가져가요.','큰돈이 드는 결정은 위의 <b>좋은 달</b>에 하세요.','수입의 일부를 먼저 떼어 저축하는 습관이 재물운을 지켜 줘요.']},
    invest:{g:'money',n:'주식·코인·투자',e:'📈',lq:['財','孫'],bad:['兄','鬼'],door:{生門:1.5,開門:0.5},doorX:{驚門:-1.5,傷門:-1.5,杜門:-1},
      kw:['주식','코인','비트코인','투자','펀드','선물','가상화폐','etf','ETF','배당','로또','복권'],
      why:'투자는 돈인 <b>재(財)</b>와 돈을 불리는 활동인 <b>손(孫)</b>으로 보되, 손실과 경쟁을 뜻하는 <b>형(兄)</b>·<b>귀(鬼)</b>와 놀람·손해의 문인 <b>경문(驚門)·상문(傷門)</b>을 특히 조심해서 봐요.',
      v:['투자운이 좋은 편이에요. 공부한 종목이나 꾸준히 모아 온 투자에서 결실을 볼 수 있어요. 그래도 한 번에 다 걸지는 마세요.','수익을 낼 수 있는 흐름이에요. 나눠서 사고, 목표 수익에 닿으면 일부를 챙기세요.','오르내림이 커서 얻는 만큼 잃기도 쉬워요. 새로 큰돈을 넣기보다 지켜보는 게 좋아요.','손실을 조심해야 하는 때예요. 빚내서 하는 투자, 남의 말만 믿는 투자는 꼭 피하세요.'],
      tips:['이 풀이는 투자 권유가 아니에요. 투자는 꼭 스스로 판단하고, 잃어도 되는 돈으로만 하세요.','빚을 내서 하는 투자는 피하세요. 형(兄)·귀(鬼)의 기운이 손실을 키워요.','사고팔 때는 위의 <b>좋은 날</b>을 참고하고, 조심할 달에는 쉬어 가세요.']},
    estate:{g:'money',n:'부동산·집 매매',e:'🏘️',lq:['父','財'],bad:['兄'],door:{生門:1.5,休門:1,開門:0.8},dir:true,
      kw:['부동산','집 사','집을 사','매매','아파트','청약','분양','땅','건물','집 팔','상가','전세','월세','계약금','갭투자','재건축','재개발','오피스텔','빌라','토지','주택','집값','부지','임야','농지','원룸','다가구','경매','등기','매물','점포','공장','전원주택','시골집','집이','집을','집도','내 집','집 언제','집 내놓','집은','우리 집','집 매도','집 매수','팔릴'],
      why:'부동산은 집·계약서를 뜻하는 <b>부(父)</b>와 돈인 <b>재(財)</b>로 보고, 재산이 자라는 <b>생문</b>과 편안히 머무는 <b>휴문</b>이 있는 방향을 함께 봐요. 형(兄)이 강하면 경쟁자가 많거나 돈이 나뉘기 쉬워요.',
      v:['집이나 땅을 사고팔기 아주 좋은 때예요. 문서운과 재물운이 함께 들어와요.','좋은 매물을 만날 수 있는 흐름이에요. 아래 좋은 방위와 좋은 달을 참고하세요.','서두를 필요는 없어요. 여러 곳을 비교하고 조건이 맞을 때 결정하세요.','계약에서 손해를 보기 쉬운 때예요. 큰 매매는 미루거나, 서류를 아주 꼼꼼히 확인하세요.'],
      tips:['계약 전에 등기부등본, 대출, 특약을 꼭 확인하세요. 문서(父)가 핵심이에요.','계약일은 위의 <b>좋은 날</b>에서 고르세요.','위의 <b>좋은 방위</b> 쪽 지역을 먼저 살펴보세요.']},
    biz:{g:'money',n:'사업·개업',e:'🏪',lq:['財','孫'],bad:['兄','鬼'],door:{生門:1.5,開門:1.5},dir:true,
      kw:['사업','개업','창업','가게','장사','매장','쇼핑몰','오픈','자영업','스마트스토어'],
      why:'사업과 개업은 돈을 뜻하는 <b>재(財)</b>와 상품·아이디어를 뜻하는 <b>손(孫)</b>으로 보고, 재물의 문인 <b>생문</b>과 개업의 문인 <b>개문</b>이 어디 있는지 함께 봐요. 형(兄)과 귀(鬼)가 강하면 경쟁과 손실을 조심해요.',
      v:['사업운이 아주 좋아요. 시작하거나 넓히기에 좋은 때예요.','해볼 만한 때예요. 작게 시작해서 반응을 보며 키우세요.','준비가 더 필요해요. 시장 조사와 자금 계획을 한 번 더 점검하세요.','지금은 크게 벌이기보다 지키는 때예요. 큰 대출과 무리한 확장은 특히 조심하세요.'],
      tips:['자금은 6개월 버틸 만큼 준비한 뒤 시작하세요.','개업일과 계약일은 위의 <b>좋은 날</b>에서 고르세요.','가게 입구나 사무실 책상은 <b>좋은 방위</b> 쪽으로 두면 좋아요.']},
    partner:{g:'money',n:'동업·계약',e:'🤝',lq:['兄','父'],bad:['鬼'],door:{開門:1.2,生門:1.2,休門:0.8},doorX:{驚門:-1.5,杜門:-1},
      kw:['동업','계약','파트너','같이 사업','협업','투자자','계약서'],
      why:'동업은 함께하는 사람을 뜻하는 <b>형(兄)</b>이 좋은 자리에 있는지, 계약서인 <b>부(父)</b>가 힘이 있는지로 보고, 나를 누르는 <b>귀(鬼)</b>와 다툼의 문인 <b>경문(驚門)</b>, 숨김의 문인 <b>두문</b>을 조심해서 봐요.',
      v:['함께하면 두 배로 잘되는 때예요. 믿을 만한 사람과의 동업이나 계약이 좋은 결과를 내요.','동업해 볼 만해요. 다만 역할과 돈 나누는 법을 분명히 정해 두세요.','좋은 점과 걱정되는 점이 반반이에요. 작은 일부터 같이 해 보며 서로를 확인하세요.','지금은 혼자 가는 게 안전해요. 동업이나 큰 계약은 서두르지 마세요.'],
      tips:['역할, 돈 나누는 방법, 헤어질 때의 정리 방법을 꼭 글로 남기세요.','계약서는 집에 가져와 하루 더 읽어 보고 도장을 찍으세요.','중요한 계약은 위의 <b>좋은 날</b>에 하세요.']},
    loan:{g:'money',n:'돈 빌려주기·빚',e:'🧾',lq:['財','父'],bad:['兄','鬼'],door:{生門:1,休門:0.8,開門:0.6},doorX:{死門:-1.5,杜門:-1.2},
      kw:['빌려','빚','대출','보증','갚','못 받','떼인','돈 받','차용','이자'],
      why:'돈을 빌려주거나 빚을 정리하는 일은 내 돈인 <b>재(財)</b>와 차용증·약속인 <b>부(父)</b>가 힘이 있는지, 돈을 나눠 가는 <b>형(兄)</b>과 손실의 <b>귀(鬼)</b>가 강한지로 봐요. <b>사문·두문</b>에 재물이 있으면 돈이 묶이기 쉬워요.',
      v:['돈 문제를 풀기 좋은 때예요. 받을 돈은 받고, 빚도 정리할 수 있어요.','약속을 분명히 하면 무난해요. 차용증과 갚는 날짜를 꼭 정해 두세요.','돈이 묶이기 쉬운 흐름이에요. 빌려줄 때는 못 받아도 괜찮은 만큼만 하세요.','돈을 빌려주거나 보증을 서는 건 피하세요. 지금은 지키는 게 가장 좋아요.'],
      tips:['빌려줄 때는 꼭 차용증을 쓰고, 계좌로 보내 기록을 남기세요.','보증은 거절해도 괜찮아요. 주변 사람들이 강한 때는 특히 조심하세요.','받을 돈 이야기는 위의 <b>좋은 날</b>에 부드럽게 꺼내 보세요.']},
    love:{g:'love',n:'연애·새 인연',e:'💕',lqM:['財','孫'],lqF:['官','鬼'],badM:['兄'],badF:['孫'],door:{休門:1,景門:0.8,開門:0.5,生門:0.5},gua:{天宜:0.5,福德:0.5},
      kw:['연애','남자친구','여자친구','애인','만남','소개팅','썸','짝','인연','남친','여친','솔로','고백'],
      why:'연애는 남자는 <b>재(財)</b>, 여자는 <b>관(官)</b>을 이성의 자리로 보고, 만남과 설렘을 뜻하는 <b>손(孫)</b>, 마음이 편해지는 <b>휴문</b>과 드러나는 <b>경문</b>을 함께 봐요.',
      v:['인연운이 아주 좋아요. 좋은 사람을 만나거나, 지금 관계가 한 단계 깊어지는 때예요.','만남의 기회가 많아요. 소개나 모임에 적극적으로 나가 보세요.','잔잔한 흐름이에요. 서두르기보다 지금 사람을 더 알아 가는 시간이 좋아요.','서운한 일이나 오해가 생기기 쉬워요. 큰 결정보다 대화를 먼저 하세요.'],
      tips:['마음이 있다면 위의 <b>좋은 날</b>에 먼저 연락해 보세요.','상대의 말을 끝까지 들어 주는 것만으로도 인연운이 올라가요.','새로운 모임이나 취미 활동에서 인연을 만나기 쉬워요.']},
    marry:{g:'love',n:'결혼 시기',e:'💍',lqM:['財','父'],lqF:['官','父'],badM:['兄'],badF:['孫'],door:{休門:1,生門:1,開門:0.8,景門:0.5},gua:{福德:0.8,生氣:0.5,天宜:0.5},special:'years',
      kw:['결혼','언제 결혼','결혼 시기','결혼할','배우자','혼인','결혼운','시집','장가','상견례','웨딩'],
      why:'결혼은 배우자의 자리(남자는 <b>재(財)</b>, 여자는 <b>관(官)</b>)와 혼인 신고·가정이라는 문서인 <b>부(父)</b>가 힘을 받는 해를 찾아요. 그래서 올해만 보지 않고 <b>앞으로 10년의 신수</b>를 하나씩 비교해 좋은 해를 골라요.',
      v:['결혼운이 아주 강한 때예요. 마음에 둔 사람이 있다면 결혼 이야기를 꺼내기 좋아요.','결혼으로 이어질 가능성이 좋은 흐름이에요. 아래 좋은 해를 참고해 계획을 세워 보세요.','올해보다는 아래 좋은 해에 힘이 더 실려요. 지금은 관계를 단단히 다지는 시간으로 쓰세요.','올해는 결혼보다 나를 다지는 해예요. 서두르기보다 아래 좋은 해를 기다려 보세요.'],
      tips:['결혼 날짜는 위의 <b>좋은 해</b>와 <b>좋은 달</b> 안에서 고르면 좋아요.','상견례나 중요한 이야기는 위의 <b>좋은 날</b>에 해 보세요.','두 사람의 궁합도 궁합 탭에서 함께 확인해 보세요.']},
    reunion:{g:'love',n:'재회',e:'🔁',lqM:['財'],lqF:['官','鬼'],badM:['兄'],badF:['孫'],door:{休門:1.2,開門:0.8,景門:0.6},gua:{歸魂:1.8,遊魂:-0.8,絶命:-0.6},
      kw:['재회','다시 만날','다시 연락','헤어진','전 남친','전 여친','전남친','전여친','돌아올','붙잡','다시 사귈'],
      why:'재회는 그 사람의 자리(남자는 <b>재(財)</b>, 여자는 <b>관(官)</b>)가 <b>제자리로 돌아오는 기운인 귀혼(歸魂)</b>에 있는지, 멀어지는 기운인 <b>유혼(遊魂)</b>에 있는지를 가장 중요하게 봐요. 마음을 여는 <b>휴문</b>도 함께 봐요.',
      v:['돌아오는 기운이 강해요. 먼저 가볍게 안부를 건네면 다시 이어질 가능성이 있어요.','다시 연락이 닿을 수 있는 흐름이에요. 예전 문제를 어떻게 바꿀지 먼저 생각해 두세요.','마음은 남아 있지만 시간이 더 필요해요. 재촉하지 말고 나를 먼저 돌보세요.','멀어지는 기운이 더 강해요. 붙잡기보다 나를 위한 새 시작을 준비하는 게 좋아요.'],
      tips:['연락한다면 위의 <b>좋은 날</b>에, 짧고 가볍게 안부부터 건네세요.','헤어진 이유를 내가 어떻게 바꿀 수 있는지 먼저 정리해 보세요.','답이 없다면 더 재촉하지 마세요. 그것도 하나의 답이에요.']},
    couple:{g:'love',n:'부부 사이',e:'🏡',lqM:['財','世'],lqF:['官','世'],badM:['兄'],badF:['孫'],door:{休門:1.2,生門:1,開門:0.6},gua:{福德:1,天宜:0.8,禍害:-1,絶命:-1.2},
      kw:['부부','남편','아내','이혼','별거','부부싸움','배우자랑','시댁','처가','와이프'],
      why:'부부 관계는 배우자의 자리(남자는 <b>재(財)</b>, 여자는 <b>관(官)</b>)와 나의 자리인 <b>세(世)</b>가 좋은 문과 자리에 있는지로 봐요. <b>화해·절명</b> 자리는 다툼을, <b>복덕·천의</b> 자리는 화합을 뜻해요.',
      v:['부부 사이에 따뜻한 기운이 들어와요. 함께 계획을 세우거나 여행을 가기 좋은 때예요.','작은 다툼은 있어도 금방 풀리는 흐름이에요. 고마움을 자주 표현하세요.','서로 지치기 쉬운 때예요. 각자의 시간과 쉼을 존중해 주면 관계가 회복돼요.','갈등이 커지기 쉬운 때예요. 큰 결정은 서두르지 말고, 상담처럼 도움을 받을 길을 찾아보세요.'],
      tips:['중요한 이야기는 피곤한 밤보다 위의 <b>좋은 날</b> 낮에 하세요.','"당신은 왜"보다 "나는 이렇게 느꼈어"로 말해 보세요.','관계가 많이 힘들다면 부부 상담처럼 전문가의 도움을 받는 것도 좋은 방법이에요.']},
    child:{g:'love',n:'자녀·임신',e:'👶',lq:['孫'],bad:['父'],door:{生門:1.5,休門:1},gua:{天宜:1,生氣:1,福德:0.5},
      kw:['자녀','임신','아기','출산','아이','자식','태몽','난임','육아'],
      why:'자녀는 <b>손(孫)</b>으로 보고, 생명이 자라는 <b>생문</b>과 <b>생기·천의</b> 자리를 함께 봐요. 손(孫)을 누르는 <b>부(父)</b>가 너무 강하면 기다림이 길어질 수 있어요.',
      v:['자녀운이 아주 좋아요. 기다리던 좋은 소식이 들리거나, 아이와의 관계가 한층 가까워지는 때예요.','자녀와 관련해 좋은 흐름이에요. 몸과 마음을 편하게 하는 게 가장 좋아요.','조금 기다림이 필요한 흐름이에요. 조급해하지 말고 생활 리듬을 챙기세요.','마음 쓸 일이 생기기 쉬워요. 걱정은 혼자 안지 말고 가족과 나누세요.'],
      tips:['임신과 건강은 꼭 병원과 상의하세요. 이 풀이는 의학적 판단을 대신하지 않아요.','몸과 마음의 쉼이 자녀운을 지켜 줘요. 잠을 충분히 자세요.','아이와는 위의 <b>좋은 날</b>에 함께하는 시간을 만들어 보세요.']},
    health:{g:'life',n:'건강',e:'🏥',lq:['孫','父'],bad:['鬼'],door:{休門:1.5,生門:1},gua:{天宜:1.5,生氣:0.5},
      kw:['건강','병','수술','몸','아파','병원','다이어트','치료','허리','스트레스','잠'],
      why:'건강은 나를 누르는 힘인 <b>귀(鬼)</b>가 어디서 강해지는지, 그것을 막아 주는 <b>손(孫)</b>과 회복을 돕는 <b>부(父)</b>가 힘이 있는지로 보고, 치유의 자리인 <b>천의</b>와 쉼의 문인 <b>휴문</b>을 함께 봐요.',
      v:['건강 흐름이 좋아요. 몸이 가볍고 회복도 빨라요. 운동을 시작하기 좋은 때예요.','대체로 괜찮아요. 무리만 하지 않으면 건강하게 지낼 수 있어요.','피로가 쌓이기 쉬워요. 잠과 식사를 규칙적으로 챙기세요.','몸이 보내는 신호를 잘 들어야 하는 때예요. 미루던 검진을 받아 보세요.'],
      tips:['이 앱은 건강 상태를 진단하지 않아요. 아픈 곳이 있으면 꼭 병원에서 확인하세요.','잠은 충분히, 휴문(쉼)의 기운을 챙기는 게 가장 좋은 보약이에요.','검진이나 치료 시작은 위의 <b>좋은 날</b>로 잡아 보세요.']},
    move:{g:'life',n:'이사·방위',e:'🏠',lq:['父'],bad:['鬼'],door:{生門:1.5,休門:1,開門:1},gua:{遊魂:0.5,生氣:0.5},dir:true,
      kw:['이사','방위','방향','이전','입주','이삿날','이사 갈','이사갈'],
      why:'이사는 집·문서·계약을 뜻하는 <b>부(父)</b>로 보고, 그해 각 방향의 문과 괘를 비교해 <b>좋은 방위</b>를 골라요. 생문·휴문·개문에 생기·천의·복덕이 겹치는 방향이 가장 좋아요.',
      v:['이사하기 아주 좋은 때예요. 새집에서 일이 잘 풀리고 집안에 좋은 기운이 들어와요.','이사해도 좋은 때예요. 아래 좋은 방위와 좋은 날을 고르면 더 좋아요.','큰 문제는 없지만 서두를 필요는 없어요. 방위와 날짜를 잘 고르면 무난해요.','큰 이사보다 집 안 정리나 수리로 기운을 바꾸는 게 좋은 때예요. 꼭 옮겨야 하면 좋은 방위를 꼭 지키세요.'],
      tips:['계약서는 도장 찍기 전에 등기와 특약을 꼭 확인하세요. 문서(父)가 이사운의 중심이에요.','이삿날은 위의 <b>좋은 날</b> 중에서 고르세요.','새집에 들어가면 창문을 열어 환기부터 하고, 현관을 밝게 해 두세요.']},
    travel:{g:'life',n:'해외·유학·여행',e:'✈️',lq:['孫','父'],bad:['鬼'],door:{開門:1,休門:1,生門:0.6},gua:{遊魂:1},dir:true,
      kw:['여행','출장','해외','유학','이민','휴가','비행기','워홀','워킹홀리데이','어학연수'],
      why:'해외와 여행은 바깥 활동과 즐거움인 <b>손(孫)</b>, 비자·서류·공부인 <b>부(父)</b>로 보고, 움직임의 자리인 <b>유혼</b>과 길이 열리는 <b>개문</b>이 있는 방향을 좋은 방위로 봐요.',
      v:['떠나기 아주 좋은 때예요. 여행·유학·출장에서 좋은 인연과 기회를 만나요.','즐겁게 다녀올 수 있어요. 유학이나 해외 일도 준비한 만큼 잘 풀려요.','무난해요. 일정과 서류는 넉넉하게 준비하세요.','이동 중 변수가 생기기 쉬워요. 일정과 서류, 보험을 꼼꼼히 챙기세요.'],
      tips:['여권, 비자, 보험은 출발 전에 두 번 확인하세요.','위의 <b>좋은 방위</b> 쪽 나라나 지역이 더 잘 맞아요.','출발이나 서류 제출은 <b>좋은 날</b>로 잡아 보세요.']},
    people:{g:'life',n:'대인관계·귀인',e:'🫂',lq:['父','兄'],bad:['鬼'],door:{休門:1.5,開門:0.8,生門:0.6},gua:{天宜:0.8,福德:0.8},special:'people',dir:true,
      kw:['귀인','대인관계','인간관계','사람 관계','동료','상사','인복','도와줄','은인','사람 복','친구 관계','왕따','사람들이'],
      why:'대인관계는 나를 도와주는 윗사람·귀인을 뜻하는 <b>부(父)</b>와 친구·동료를 뜻하는 <b>형(兄)</b>이 좋은 자리에 있는지로 보고, 귀인의 도움을 뜻하는 <b>휴문</b>과 <b>천의·복덕</b> 자리를 함께 봐요. 여기에 태어난 날로 정해지는 <b>천을귀인</b>의 띠를 더해 나를 도울 사람을 찾아요.',
      v:['인복이 아주 좋은 때예요. 먼저 손 내미는 사람이 많고, 귀인의 도움으로 일이 쉽게 풀려요.','좋은 사람을 만나기 쉬운 때예요. 모임이나 소개 자리에 적극적으로 나가 보세요.','관계는 무난해요. 먼저 연락하고 챙기는 만큼 인복이 커져요.','오해나 서운함이 생기기 쉬운 때예요. 말을 아끼고, 믿을 만한 몇 사람에게 마음을 모으세요.'],
      tips:['위의 <b>귀인 띠</b>인 사람에게 고민을 털어놓아 보세요. 뜻밖의 도움을 받을 수 있어요.','조심할 띠인 사람과는 돈 거래나 큰 약속을 피하고, 거리를 적당히 두세요.','감사 인사는 그날 바로, 짧게라도 전하세요. 그게 가장 좋은 인복을 만드는 습관이에요.']},
    samjae:{g:'flow',n:'삼재',e:'🌀',lq:['世'],bad:['鬼'],special:'samjae',
      kw:['삼재','들삼재','눌삼재','날삼재','복삼재'],
      why:'<b>삼재</b>는 12년마다 돌아오는 <b>3년 동안의 조심할 때</b>예요. 태어난 해의 띠로 정해지고, 들어오는 해(들삼재), 머무는 해(눌삼재), 나가는 해(날삼재)로 나눠요. 같은 삼재라도 그해 신수가 좋으면 오히려 복이 되는 <b>복삼재</b>로 봐요.',
      v:['삼재가 아니고, 그해 흐름도 좋아요. 마음 놓고 계획한 일을 펼쳐도 되는 해예요.','삼재가 아니에요. 큰 걱정 없이 지내도 되는 해예요.','삼재가 드는 해예요. 겁먹을 필요는 없지만, 큰 결정과 안전에는 평소보다 신경 쓰세요.','삼재 중에서도 조심할 일이 많은 해예요. 큰 투자·계약·이동은 신중하게, 건강과 안전을 먼저 챙기세요.'],
      tips:['삼재는 "무조건 나쁜 해"가 아니라 "한 번 더 확인하는 해"예요. 서두르지만 않으면 괜찮아요.','큰 계약이나 투자는 서류를 두 번 확인하고, 운전과 안전에 신경 쓰세요.','건강 검진을 받고, 무리한 일정은 줄이세요.']},
    caution:{g:'flow',n:'올해 조심할 것',e:'⚠️',lq:['世'],bad:['鬼','兄'],special:'caution',
      kw:['조심','주의','올해 운','안 좋은','액운','피해야','나쁜 일','신수','올해 어때','내년 어때','한 해 운','올해 운세'],
      why:'그해 <b>신수국</b>에서 나를 누르는 <b>귀(鬼)</b>, 돈을 나눠 가는 <b>형(兄)</b>, 힘이 빠지는 <b>공망</b>, 한 해의 큰일이 일어나는 <b>행년궁</b>의 문과 자리를 살펴 위험 신호를 모아요. 그해의 띠와 내 사주가 부딪히는지(세운 충)와 <b>삼재</b>도 함께 봐요.',
      v:['큰 위험 신호가 거의 없는 해예요. 계획한 일을 자신 있게 밀고 나가세요.','조심할 것이 한두 가지 있어요. 아래 내용만 챙기면 무난하게 보낼 수 있어요.','조심할 것이 몇 가지 겹치는 해예요. 아래 항목을 미리 알고 대비하면 충분히 피할 수 있어요.','신경 쓸 일이 많은 해예요. 큰 결정은 천천히, 아래 항목을 하나씩 점검하며 지내세요.'],
      tips:['조심할 달에는 큰 계약·투자·이사를 피하고, 좋은 달로 미루세요.','피할 방위로의 이사나 장거리 이동은 가능하면 미루세요.','건강·안전·돈 문제는 미리 점검하면 대부분 피할 수 있어요. 겁먹기보다 준비하세요.']},
    law:{g:'life',n:'다툼·소송',e:'⚖️',lq:['官','父'],bad:['鬼','兄'],door:{開門:1,休門:1},doorX:{驚門:-1.5,傷門:-1},
      kw:['소송','재판','다툼','분쟁','고소','합의','법','변호사','싸움','관재','경찰'],
      why:'다툼과 소송은 판단하는 쪽인 <b>관(官)</b>과 서류·증거인 <b>부(父)</b>가 내 편인지, 나를 누르는 <b>귀(鬼)</b>와 경쟁자인 <b>형(兄)</b>이 강한지로 보고, 송사의 문인 <b>경문(驚門)</b>을 조심해서 봐요.',
      v:['유리한 흐름이에요. 증거와 서류를 잘 갖추면 원하는 결과를 얻기 쉬워요.','해볼 만해요. 다만 감정보다 서류와 사실로 대응하세요.','결과가 반반이에요. 끝까지 가기보다 합의를 함께 생각해 보세요.','불리할 수 있는 흐름이에요. 맞서기보다 합의나 조정으로 피해를 줄이는 게 좋아요.'],
      tips:['말보다 기록이 힘이에요. 문자, 계약서, 영수증을 모아 두세요.','중요한 판단은 꼭 변호사 같은 전문가와 상의하세요.','감정이 올라올 때는 바로 답하지 말고 하루 뒤에 답하세요.']},
    gen:{g:'none',n:'그 일',e:'🔮',lq:['世'],bad:['鬼'],door:{生門:1,開門:1,休門:0.8,景門:0.5},gua:{生氣:0.5,福德:0.5,天宜:0.5},kw:[],
      why:'딱 맞는 주제가 없는 질문은 <b>나 자신의 자리(세, 世)</b>가 그해 어떤 문과 자리에 있는지, 나를 누르는 <b>귀(鬼)</b>가 강한지로 큰 흐름을 봐요.',
      v:['지금 내 기운이 아주 좋아요. 마음먹은 일을 밀고 나가도 되는 때예요.','내 기운이 좋은 편이에요. 준비한 만큼 결과가 따라와요.','내 기운이 반반이에요. 서두르지 말고 한 번 더 따져 보세요.','지금은 내 기운이 눌려 있어요. 큰 결정은 미루고 힘을 모으세요.'],
      tips:['결정은 좋은 날 낮에, 마음이 편할 때 하세요.','믿을 만한 사람 한 명에게 먼저 의견을 물어보세요.','결정 전에 최악의 경우를 한 번 적어 보세요. 감당할 수 있으면 해도 돼요.']}
  };
  const GROUPS=[['work','📚 공부·일'],['money','💰 돈'],['love','💕 사랑·가족'],['life','🌿 생활'],['flow','🔮 한 해 운']];

  const BRS='子丑寅卯辰巳午未申酉戌亥',ANI=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
  const SAMJAE=[[[8,0,4],[2,3,4]],[[2,6,10],[8,9,10]],[[5,9,1],[11,0,1]],[[11,3,7],[5,6,7]]];
  const STG=['들삼재','눌삼재','날삼재'];
  const Y0now=()=>new Date().getFullYear();
  function samjaeOf(yb,Y){const g=SAMJAE.find(x=>x[0].includes(yb));const zb=BRS.indexOf(yearGZ(Y)[1]);const k=g[1].indexOf(zb);return k;}
  const TIANYI={甲:[1,7],戊:[1,7],庚:[1,7],乙:[0,8],己:[0,8],丙:[11,9],丁:[11,9],辛:[2,6],壬:[3,5],癸:[3,5]};
  const LIUHE2=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],WONJIN2=[[0,7],[1,6],[2,9],[3,8],[4,11],[5,10]];
  const pin=(L,a,c)=>L.some(([x,y])=>(x===a&&y===c)||(x===c&&y===a));
  const ORDER=Object.keys(T);
  // 직접 입력 낱말 찾기: 더 구체적인 주제부터
  const MATCH=['samjae','reunion','couple','marry','child','invest','estate','loan','partner','jobget','jobmove','promo','career','exam','biz','money','love','health','move','travel','law','people','caution'];
  // 질문 속 낱말을 모두 따져 가장 구체적인 주제(긴 낱말·많이 걸린 주제)를 고름 — '부동산 투자'는 투자보다 부동산
  const PRI={estate:2,invest:0};
  const topicOf=q=>{let best=null,bs=0;MATCH.forEach((k,i)=>{const hit=T[k].kw.filter(w=>q.includes(w));if(!hit.length)return;const s=hit.reduce((a,w)=>a+w.length,0)*10+(PRI[k]||0)*5-i*0.01;if(s>bs){bs=s;best=k;}});
    // 부동산 낱말이 하나라도 있으면 '투자·돈'보다 부동산(부동산 투자는 부동산 질문)
    if(['invest','money','loan'].includes(best)&&T.estate.kw.some(w=>q.includes(w))&&!/주식|코인|비트|펀드|ETF|etf|대출금|빌려/.test(q))best='estate';return best;};
  const jo=(w,a,c)=>{const ch=String(w).replace(/[^가-힣]/g,'').slice(-1);if(!ch)return c;return ((ch.charCodeAt(0)-0xAC00)%28)?a:c;};
  const dirOf=p=>{const m=/\((.+)\)/.exec(PK[p]);return m?m[1]+'쪽':'가운데';};
  const P2=v=>String(v).padStart(2,'0');
  function topicLq(t){const D=T[t];if(D.lqM){const m=base.input.sex==='M';return [m?D.lqM:D.lqF,(m?D.badM:D.badF)||[]];}return [D.lq,D.bad||[]];}
  function pScore(r,p,t){
    if(p===5)return 0;const D=T[t];let s=0;const d=r.door[p],g=r.gua[p];
    s+=(D.door&&D.door[d]!=null)?D.door[d]:(D.doorX&&D.doorX[d]!=null?D.doorX[d]:(DOOR0[d]||0));
    s+=(D.gua&&D.gua[g]!=null)?D.gua[g]+(GUA0[g]||0)*0.5:(GUA0[g]||0);
    if(r.kong.has(p))s-=1.2;
    return s;
  }
  function chartScore(r,t){
    const [lq,bad]=topicLq(t);let S=0,W=0;const hits=[];
    for(let p=1;p<=9;p++){
      lq.forEach((q,i)=>{const w=i===0?1:0.7;
        if(r.lqH[p]===q){S+=w*(1+pScore(r,p,t));W+=w;hits.push({p,q,layer:'겉',w,ps:pScore(r,p,t)});}
        if(r.lqE[p]===q){S+=0.6*w*(1+pScore(r,p,t));W+=0.6*w;hits.push({p,q,layer:'속',w:0.6*w,ps:pScore(r,p,t)});}
      });
      if(bad.includes(r.lqH[p])){const ps=pScore(r,p,t);if(ps>0)S-=0.35*ps;}
    }
    const se=[r.sePal,r.seHeavPal];hits.forEach(h=>{if(se.includes(h.p))S+=0.3;});
    return {s:W?S/W:0,hits:hits.sort((a,b)=>(b.w*(1+b.ps))-(a.w*(1+a.ps)))};
  }
  const grade=s=>s>=1.42?0:s>=0.95?1:s>=0.37?2:3;
  const GR=[['아주 좋아요','g3'],['좋아요','g2'],['보통이에요','g1'],['조심할 때예요','g0']];
  function palaceLine(r,h,t){
    const p=h.p,d=r.door[p],g=r.gua[p];
    let s='<b>'+LQK[h.q]+'</b>의 기운이 <b>'+dirOf(p)+' 칸</b>에 '+(h.layer==='겉'?'겉으로 드러나':'바탕에 깔려')+' 있어요.';
    if(p!==5){s+=' 이 칸의 문은 <b>'+DK[d]+'</b>('+DM[d].replace(/\.$/,'')+'), 자리는 <b>'+GK[g]+'</b>('+GU[g].replace(/\.$/,'')+')'+jo(GK[g],'이에요','예요')+'.';}
    if(r.kong.has(p))s+=' 다만 공망이라 힘이 덜 실려요. 기대를 조금 낮추고 차근차근 가세요.';
    return s;
  }
  let chipQ=false,profNote='',prevT=null,curT=null,yrOff=0,lastQ='',abQ=null,hist=[],curHtml='',histBase=null;
  // ── 대화형 답변: 도깨비 말투(하게체), 결론 먼저 ──
  const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const PLQ={父:'문서·도움',官:'직장·명예',財:'돈',孫:'재능·즐거움',兄:'경쟁·친구',鬼:'압박',世:'자네'};
  const PDOOR={休門:['쉬면서 도움을 받는 문',1],生門:['돈과 일이 자라는 문',1],開門:['새 길이 열리는 문',1],景門:['이름이 드러나는 문',0.5],杜門:['잠시 쉬어 가는 문',-1],傷門:['승부가 갈리는 문',-1],驚門:['놀랄 일이 생기는 문',-1],死門:['정리하고 마무리하는 문',-1]};
  const ACT={exam:'시험 도전',jobget:'지원',jobmove:'옮기는 것',promo:'승진 도전',invest:'투자',estate:'사고파는 것',biz:'시작하는 것',partner:'동업·계약',loan:'돈 빌려주는 것',love:'다가가는 것',marry:'결혼 이야기',reunion:'다시 연락하는 것',move:'이사',travel:'떠나는 것',law:'맞서는 것',gen:'그 일',child:'아이 계획',health:'치료·운동 시작'};
  const EMO=/힘들|힘드|지쳐|지친|지치|우울|속상|외로|외롭|불안|걱정|답답|짜증|슬퍼|슬프|무서|괴로|눈물|화나|화가|미치겠|막막|서러|서럽|후회/;
  function qkind(q){q=q||'';
    if((typeof whereQ!=='undefined'&&whereQ)||(/어느 ?쪽|방향|방위|어디로|(북동|북서|남동|남서|동|서|남|북)쪽/.test(q)&&!/vs|VS|아니면|또는/.test(q)))return 'where';
    const multi=q.split(/[?？]/).filter(x=>x.trim().length>2).length>=2;
    if(/vs|VS|아니면|또는|말까|중에 ?뭐|중 ?어느|뭐가 ?나을/.test(q)||(!multi&&(q.match(/까(?=[\s?？,.!~]|$)/g)||[]).length>=2))return 'ab';
    if(/언제|몇 ?월|며칠|시기|때가|날짜/.test(q))return 'when';
    if(/될까|할까|해도|괜찮|좋을까|맞을까|갈까|살까|팔까|붙을까|풀릴까|되나요|돼요\?|할 수 있|가능/.test(q))return 'yn';
    return 'gen';}
  function opener(q,kind){const o=opener0(q,kind);return myName()?'자네, '+o:o;}
  function opener0(q,kind){
    if(/안녕|반가|하이/.test(q))return '허허, 반갑네. 이 늙은이를 찾아 줬구먼.';
    if(EMO.test(q))return '에구, 그랬는가. 속이 많이 상했겠구먼. 이리 와 앉아 보게.';
    if(/싸웠|싸워|다퉜|다투|헤어졌|헤어지/.test(q))return '저런, 마음이 편치 않겠구먼. 어디 한번 보세.';
    if(kind==='ab')return '허허, 두 갈래 길이라… 어디 한번 견줘 보세.';
    if(kind==='when')return '때를 묻는구먼. 어디 보자…';
    return pv(['어디 보자… '+jane()+' 사주를 펴 놓고 보니,','허허, 그거 말인가. 내 한번 짚어 보지.','옳지, 마침 잘 물었네. 가만 보자…','그 얘기라면 내가 좀 알지. 들어 보게.']);}
  // 같은 질문엔 같은 말, 다른 질문엔 다른 말투가 나오게(무작위 아님)
  const hsh=s=>{let h=7;for(const c of s||'')h=(h*31+c.charCodeAt(0))>>>0;return h;};
  let seed=0;const pv=a=>a[(seed=(seed*1103515245+12345)>>>0)%a.length];
  const UN={couple:'부부운',people:'인복',career:'진로운',law:'송사운',travel:'여행·이동운',move:'이사운',child:'자녀운',health:'건강운',money:'재물운',invest:'투자운',estate:'부동산운',biz:'사업운',partner:'동업운',loan:'돈거래운',love:'연애운',marry:'결혼운',reunion:'재회운',exam:'시험운',jobget:'취업운',jobmove:'이직운',promo:'직장운'};
  const unOf=D=>{const k=Object.keys(T).find(x=>T[x]===D);return UN[k]||(/운$|시기$|것$|삼재$/.test(D.n)?D.n:D.n+'운');};
  // ── 세부 뜻: 같은 주제라도 질문의 뜻(팔기/사기/전세, 폐업, 받을 돈, 수술…)에 따라 보는 육친·문을 바꿔 날짜·달·방향과 결론이 달라지게 ──
  const INTENT=[
    {base:'estate',id:'estate_sell',re:/팔|매도|안 ?나가|내놓|처분|매각|정리하|급매/,n:'부동산 매도',act:'파는 것',un:'매도운',lq:['財','孫'],bad:['兄'],door:{開門:1.5,生門:1,景門:0.6},gua:{遊魂:0.6},
      v:['팔리네! 올해 임자가 나서네. 값을 크게 깎지 말게.','팔리네. 조건만 조금 맞추면 손이 닿네.','쉽게 안 나가네. 값보다 조건과 중개처를 바꾸게.','지금은 안 팔리네. 서두르면 헐값일세. 좋은 달까지 버티게.'],
      tips:['중개소를 한 곳 더 늘리고, 매물 사진과 설명을 새로 올리게.','값을 또 내리기 전에 잔금 일정·옵션·분할 매도 같은 조건부터 바꿔 보게.','계약서 도장은 좋은 날에 찍게.']},
    {base:'estate',id:'estate_buy',re:/사[려고도야서]|살까|사볼|매수|구입|청약|분양|장만|살 ?집/,n:'부동산 매수',act:'사는 것',un:'매수운',lq:['父','財'],bad:['兄'],door:{生門:1.5,休門:1.2,開門:0.6},gua:{天宜:0.5,福德:0.5},
      v:['사게! 문서운이 크게 들어온 해일세.','살 만하네. 발품을 팔면 좋은 물건이 걸리네.','급할 것 없네. 세 곳 이상 비교하고 사게.','지금은 사지 말게. 계약에서 탈이 나네.'],
      tips:['등기부등본·대출·특약을 계약 전에 꼭 확인하게. 문서가 핵심일세.','좋은 방위 쪽 지역부터 보게.','계약일은 좋은 날로 잡게.']},
    {base:'estate',id:'estate_rent',re:/전세|월세|임대|세입자|보증금|재계약/,n:'전·월세',act:'계약하는 것',un:'전월세운',lq:['父','兄'],bad:['鬼'],door:{休門:1.2,開門:1,生門:0.6},doorX:{驚門:-1.5,杜門:-1},
      v:['계약이 술술 풀리네. 좋은 세입자·집을 만나네.','무난하네. 특약만 꼼꼼히 쓰게.','시간이 걸리네. 조건을 한 번 더 조정하게.','보증금 문제를 조심하게. 지금은 서두르지 말게.'],
      tips:['보증금은 전세보증보험부터 확인하게.','특약(수리·원상복구·중도해지)은 글로 남기게.','계약은 좋은 날 낮에 하게.']},
    {base:'biz',id:'biz_close',re:/폐업|접[을어고]|그만둘|정리할|닫[을아]|양도|권리금/,n:'가게 정리·폐업',act:'정리하는 것',un:'정리운',lq:['財','父'],bad:['兄','鬼'],door:{開門:1.2,休門:1,生門:0.8},gua:{遊魂:0.8,歸魂:0.5},
      v:['정리하기 좋은 때일세. 권리금도 챙기네.','정리할 만하네. 인수자부터 찾게.','당장 접기보다 줄여서 버텨 보게.','지금 접으면 손해가 크네. 좋은 달까지 버티게.'],
      tips:['폐업 신고 전에 권리금·보증금·재고 정리 순서를 적어 두게.','인수자 면담은 좋은 날에 잡게.','남은 빚과 세금부터 확인하게.']},
    {base:'loan',id:'loan_get',re:/못 ?받|받을 ?돈|돌려받|떼[인였]|안 ?갚|받아낼/,n:'받을 돈',act:'받아내는 것',un:'받을 돈 운',lq:['財','官'],bad:['兄'],door:{開門:1.2,生門:1,景門:0.8},doorX:{死門:-1.5,杜門:-1.2},
      v:['받아 내네. 올해 돈이 돌아오네.','받긴 하네. 나눠서라도 받아내게.','시간이 걸리네. 문자·통장 기록부터 모으게.','쉽게 안 들어오네. 법적 절차를 같이 준비하게.'],
      tips:['빌려준 기록(계좌·문자)을 모두 모아 두게.','받을 날짜를 글로 받게.','말은 좋은 날에 꺼내게.']},
    {base:'health',id:'health_op',re:/수술|입원|시술|치료 ?시기|병원|검진|검사/,n:'수술·치료',act:'수술·치료',un:'치료운',lq:['孫','父'],bad:['鬼'],door:{生門:1.5,休門:1.2,開門:0.8},doorX:{死門:-2,傷門:-1.2},
      v:['치료가 잘 듣는 해일세. 미루지 말게.','치료 받을 만하네. 좋은 날로 잡게.','서두르지 말고 병원 의견을 한 번 더 듣게.','몸이 약한 해일세. 큰 수술은 의사와 날짜를 신중히 정하게.'],
      tips:['수술·시술 날짜는 의사 판단이 먼저일세. 고를 수 있으면 좋은 날로 하게.','검진은 미루지 말게.','치료 뒤엔 무조건 쉬게.']},
    {base:'move',id:'move_dir',re:/어느 ?쪽|방향|어디로|어디가|방위|지역/,n:'이사 방향',act:'이사',un:'이사 방위운',lq:['父','世'],bad:['鬼'],door:{生門:1.5,休門:1.5,開門:1},gua:{生氣:1,天宜:0.8,福德:0.8},
      v:['좋은 방향이 뚜렷하네. 그쪽으로 가게.','좋은 쪽이 있네. 그 방향을 먼저 보게.','방향보다 집 조건이 중요하네.','올해는 방향이 막혔네. 큰 이사는 미루게.'],
      tips:['지금 집을 가운데 두고 좋은 방위 쪽 동네부터 보게.','피할 방위로는 가지 말게.','이삿날은 좋은 날로 잡게.']},
    {base:'travel',id:'travel_study',re:/유학|어학연수|워홀|이민|해외 ?취업/,n:'유학·이민',act:'떠나는 것',un:'유학운',lq:['父','孫'],bad:['財'],door:{開門:1.5,景門:1,生門:0.6},gua:{遊魂:1},
      v:['떠나게! 밖에서 크게 되네.','갈 만하네. 서류만 꼼꼼히 챙기게.','한 해 더 준비하고 가게.','지금은 떠나지 말게. 서류·돈에서 막히네.'],
      tips:['비자·서류는 두 번 확인하게.','출국일은 좋은 날로 잡게.','좋은 방위 쪽 나라·도시를 먼저 보게.']},
    {base:'law',id:'law_settle',re:/합의|화해|조정|중재/,n:'합의·조정',act:'합의',un:'합의운',lq:['父','兄'],bad:['鬼'],door:{休門:1.5,開門:1,生門:0.8},doorX:{傷門:-1.5,驚門:-1.5},
      v:['합의가 되네. 먼저 손 내밀게.','합의할 만하네. 조건을 글로 정리하게.','상대가 버티네. 중재인을 세우게.','합의가 어렵네. 증거부터 챙기게.'],
      tips:['합의서는 꼭 문서로 남기게.','만남은 좋은 날 낮에 하게.','감정 대신 숫자로 말하게.']},
    {base:'jobmove',id:'job_quit',re:/퇴사|그만둘|사표|쉬고 ?싶/,n:'퇴사',act:'그만두는 것',un:'퇴사운',lq:['孫','財'],bad:['官'],door:{開門:1.2,休門:1.2,生門:0.8},gua:{遊魂:0.8},
      v:['그만둬도 되네. 다음 길이 열리네.','그만둘 만하네. 다음 자리부터 잡게.','지금 나가면 아쉽네. 몇 달 더 버티게.','지금은 나가지 말게. 버티는 게 이기네.'],
      tips:['사표는 다음 자리 계약서를 받은 뒤에 내게.','퇴직금·연차 정산을 미리 계산하게.','면담은 좋은 날에 하게.']}
  ];
  for(const I of INTENT){const B=T[I.base];T[I.id]=Object.assign({},B,{n:I.n,lq:I.lq,bad:I.bad,lqM:null,lqF:null,door:I.door,doorX:I.doorX||B.doorX,gua:I.gua||B.gua,v:I.v,tips:I.tips,dir:B.dir||I.base==='move',base:I.base});ACT[I.id]=I.act;UN[I.id]=I.un;}
  const intentOf=(t,q)=>{const I=INTENT.find(x=>x.base===t&&x.re.test(q||''));return I?I.id:t;};
  const nmOf=D=>D.special==='caution'?'조심할 것':D.n;
  // 한 수·도움말 속 어려운 말 걷어 내기(휴문·생문·문서운·(父) 같은 것)
  const easyTip=s=>String(s).replace(/\s*\((?:父|兄|孫|財|官|鬼|世)\)/g,'').replace(/[가-힣]{1,2}문\([^)]*\)의 기운이/g,'푹 쉬는 게').replace(/휴문|쉼 문/g,'쉼').replace(/생문/g,'돈 들어오는 날').replace(/개문/g,'새 출발').replace(/문서운이 결과를 좌우해요\.?/g,'서류를 잘 챙기는 게 결과를 정해요.').replace(/문서운이 핵심이에요\.?/g,'서류 챙기기가 제일 중요해요.').replace(/문서운/g,'서류 운').replace(/문서\(父\)/g,'문서').replace(/신수/g,'올해 운');
  const plainTip=s=>easyTip(s).replace(/위의 /g,'').replace(/아래 /g,'').replace(/<b>좋은 (날|달|방위|해)<\/b>/g,'좋은 $1');
  const md=([dt])=>(dt.getMonth()+1)+'월 '+dt.getDate()+'일('+'일월화수목금토'[dt.getDay()]+')';
  // 주제마다 다른 '왜냐면' 결론(좋음 / 보통 / 어려움) — 같은 묶음이라도 답이 겹치지 않게
  const TEFF={
    exam:['집중이 잘 되고 아는 문제가 나오기 쉽네','해 둔 실력만큼 결과가 그대로 나오는 해일세','긴장하기 쉬운 해라 마음을 편히 먹는 게 제일 큰 힘일세'],
    jobget:['서류가 눈에 잘 띄고 면접에서 좋은 사람을 만나기 쉽네','붙을 곳은 있으니 지원을 넓게 하면 걸리네','원하는 곳 문이 좁으니 눈높이를 반 칸 낮추면 길이 보이네'],
    jobmove:['지금보다 나은 자리가 먼저 연락 오기 쉽네','옮길 곳은 있지만 조건을 꼼꼼히 견줘야 하네','옮겨도 비슷한 고민이 따라오기 쉬우니 갈 곳부터 정하고 움직이게'],
    promo:['윗사람 눈에 들어서 이름이 오르기 쉽네','평가는 무난하니 눈에 띄는 성과 하나가 승패를 가르네','자리 다툼에서 밀리기 쉬우니 올해는 실적을 쌓아 두는 해일세'],
    career:['하는 일에 손이 붙어서 실력을 인정받기 쉽네','일은 꾸준히 굴러가니 하나만 더 배우면 쓸모가 커지네','일이 손에 덜 붙으니 방향을 다시 다듬기 좋은 때일세'],
    money:['들어오는 돈 길이 넓어져서 통장이 불어나기 쉽네','들어오는 만큼 나가니 새는 돈만 막으면 남네','나가는 돈이 많아지기 쉬우니 지갑을 닫는 게 버는 걸세'],
    invest:['좋은 물건이 눈에 들어오고 오를 자리에 타기 쉽네','벌 수도 있지만 크게 걸면 흔들리니 나눠서 넣어야 하네','사고 나면 떨어지는 일이 생기기 쉬워 현금이 힘일세'],
    biz:['손님이 붙고 입소문이 나기 쉽네','장사는 되지만 남는 게 적기 쉬우니 비용부터 줄여야 하네','시작 비용이 예상보다 커지기 쉬워 작게 시작해야 하네'],
    partner:['손발 맞는 사람을 만나 일이 커지기 쉽네','같이 할 만하지만 몫과 역할은 글로 정해 둬야 하네','말이 엇갈려 돈 문제로 번지기 쉬우니 계약서가 먼저일세'],
    loan:['빌려준 돈이 제때 돌아오기 쉽네','돌아오긴 하나 늦어지기 쉬우니 날짜를 글로 받아 둬야 하네','빌려준 돈이 늦게 오거나 못 받기 쉬우니 줄 만큼만 줘야 하네'],
    love:['사람 만날 자리가 늘고 마음 맞는 이가 다가오기 쉽네','인연은 있으니 먼저 한 번 연락하는 쪽이 이기네','마음이 엇갈리기 쉬워서 서두르면 틀어지네'],
    marry:['결혼 얘기가 자연스럽게 오가고 양가가 잘 맞기 쉽네','이야기는 오가니 집·돈 문제를 먼저 맞춰 두면 순조롭네','날짜·조건에서 부딪히기 쉬우니 한 해 미뤄도 손해가 아닐세'],
    reunion:['그 사람도 자네를 떠올리고 있어 연락이 닿기 쉽네','닿을 수는 있으나 예전 모습 그대로는 아닐세','다시 만나도 같은 일로 다투기 쉬우니 마음부터 정리해야 하네'],
    couple:['서로 고마운 걸 알게 되고 집안이 따뜻해지기 쉽네','작은 말다툼은 있어도 금방 풀리네','사소한 말이 서운함으로 쌓이기 쉬우니 말끝을 부드럽게 해야 하네'],
    child:['아이 일에 좋은 소식이 들고 기쁨이 커지기 쉽네','아이 일은 무난하니 곁에서 지켜봐 주면 되네','아이 일로 마음 쓸 게 생기기 쉬우니 대화를 늘려야 하네'],
    health:['몸이 가볍고 회복이 빨라지기 쉽네','큰 탈은 없으나 피로가 쌓이니 잠을 챙겨야 하네','몸이 보내는 신호가 잦아지니 검진을 미루면 안 되네'],
    move:['새집에서 일이 잘 풀리고 집안에 좋은 기운이 들기 쉽네','옮겨도 무난하니 날짜만 잘 고르면 되네','옮긴 뒤 손볼 일이 생기기 쉬워 꼼꼼히 보고 정해야 하네'],
    travel:['떠난 곳에서 좋은 사람과 기회를 만나기 쉽네','즐겁게 다녀오니 일정만 넉넉히 잡으면 되네','길에서 변수가 생기기 쉬우니 서류와 보험을 챙겨야 하네'],
    people:['도와주는 사람이 곁에 붙기 쉽네','사람 사이는 무난하니 먼저 인사하는 쪽이 얻네','말 한마디가 오해로 번지기 쉬우니 돈 얘기는 섞지 말아야 하네'],
    law:['서류와 증거가 자네 편이 되어 유리하게 풀리기 쉽네','결과는 반반이니 합의 쪽 길도 열어 둬야 하네','길게 끌면 손해가 커지기 쉬우니 전문가와 빨리 정리해야 하네']};
  const TRES={exam:['답안에 쓴 만큼 점수가 따라와서 좋은 소식이 오기 쉽네','합격선 근처라 마지막 한두 문제가 가르네','기대보다 점수가 덜 나오기 쉬우니 다음 기회도 함께 보게'],jobget:['면접 본 곳에서 좋은 연락이 오기 쉽네','붙을 곳은 있으니 한 군데 결과에 매이지 말게','이번 곳은 인연이 약하니 다른 곳 지원도 이어 가게'],promo:['윗선 평가가 자네 쪽으로 기울기 쉽네','평가는 무난해서 발표가 반반일세','이번엔 다른 사람에게 돌아가기 쉬우니 실적을 쌓아 두게'],law:['판단이 자네 쪽으로 기울기 쉽네','결과는 반반이니 합의 길도 열어 두게','결과가 기대에 못 미치기 쉬우니 다음 수를 준비하게']};
  const TN={exam:'시험',jobget:'취업',jobmove:'이직',promo:'승진',career:'일',money:'돈',invest:'투자',estate:'집 매매',biz:'개업',partner:'계약',loan:'돈 거래',love:'인연',marry:'결혼',reunion:'재회',couple:'부부 사이',child:'아이 일',health:'몸',move:'이사',travel:'떠나는 일',people:'사람 일',law:'다툼'};
  const TOPN={exam:['시험이라… 책상 운부터 펴 보세.','공부 걱정이구먼. 시험 운을 짚어 보지.'],jobget:['취업이라… 자네 이름 불리는 때를 보세.','일자리 얘기구먼. 어디 붙을 운인지 보세.'],jobmove:['옮길까 말까라… 지금 자리부터 짚어 보세.','이직 고민이구먼. 떠날 때인지 보세.'],promo:['승진이라… 윗자리 운을 보세.','자리 오르는 얘기구먼. 어디 보자.'],career:['하는 일 얘기라… 손에 붙는 일을 보세.','진로 고민이구먼. 자네 쓸모를 짚어 보지.'],
    money:['돈 얘기라… 지갑 운부터 열어 보세.','재물이라… 들어오는 길을 보세.'],invest:['투자라… 오를 자리 내릴 자리를 보세.','주식·코인 얘기구먼. 조심스레 보세.'],biz:['가게·사업이라… 손님 운을 보세.','개업 얘기구먼. 문 열 때를 보세.'],partner:['같이 하는 일이라… 손 잡을 운을 보세.','계약 얘기구먼. 도장 운을 짚어 보지.'],loan:['돈 빌려주는 일이라… 돌아올 운을 보세.','빚 얘기구먼. 어디 보자.'],
    love:['인연이라… 자네 짝 오는 길을 보세.','연애 얘기구먼. 마음 닿는 때를 보세.'],marry:['결혼이라… 혼인 자리를 짚어 보세.','결혼 얘기구먼. 날 받을 운을 보세.'],reunion:['다시 만날까라… 끊긴 끈을 보세.','그 사람 생각이구먼. 이어질 운을 보세.'],couple:['부부 사이라… 집안 온기를 보세.','배우자 얘기구먼. 둘 사이를 짚어 보지.'],child:['아이 얘기라… 자식 자리를 보세.','자녀 걱정이구먼. 어디 보자.'],
    health:['몸 얘기라… 기운 흐름부터 보세.','건강 걱정이구먼. 몸 운을 짚어 보지.'],move:['이사라… 집 옮길 운을 보세.','집 옮기는 얘기구먼. 어디 보자.'],travel:['멀리 떠나는 얘기라… 길 운을 보세.','여행·유학이라… 바깥 운을 보세.'],people:['사람 얘기라… 곁에 누가 붙는지 보세.','인간관계 고민이구먼. 귀인 자리를 보세.'],law:['다툼이라… 시비 운을 짚어 보세.','소송 얘기구먼. 누구 편인지 보세.'],
    estate:['집 사고파는 얘기라… 문서 운을 보세.','부동산이라… 도장 찍을 때를 보세.']};
  function reasonOf(K,gi,D){const lqn=q=>D&&D.g==='love'&&(q==='財'||q==='官')?'인연·배우자':PLQ[q];
    const n=K.nat.s,bn=(D&&D.n?D.n.replace(/운$/,''):'이 일');let s=n>=0.95?'자네는 타고나기를 <b>'+bn+'</b> 복이 있는 사람이고, ':n<0.37?'타고난 복보다는 제 손으로 만들어 가는 운이라, ':'';
    const hs=K.yr.hits.filter(x=>x.p!==5);const dv=x=>(PDOOR[K.rs.door[x.p]]||['',0])[1]-(K.rs.kong.has(x.p)?1:0);
    const h=gi<=1?hs.slice().sort((a,b)=>dv(b)-dv(a))[0]:hs.slice().sort((a,b)=>dv(a)-dv(b))[0];
    if(h){const d=PDOOR[K.rs.door[h.p]]||['',0];
      s+=K.Y+'년에는 <b>'+lqn(h.q)+' 기운</b>이 <b>‘'+d[0]+'’</b>에 들어앉아 있어서 '+(d[1]>0?'일이 술술 풀리는 쪽일세.':d[1]<0?'애쓴 만큼 안 나올 수 있네.':'드러나긴 하는데 힘은 보통일세.');
      if(K.rs.kong.has(h.p))s+=(d[1]<0?' 게다가':' 다만')+' 그 자리가 비어 있어서 기대보다 작게 올 수 있네.';
      if(gi>=2&&d[1]>0&&!K.rs.kong.has(h.p))s+=' 좋은 낌새는 있네만, 통틀어 보면 아직 힘이 모자라네.';
      if(gi<=1&&d[1]<0)s+=' 그래도 다른 자리에서 받쳐 주는 힘이 더 크다네.';
      {const est=D&&(D===T.estate||D.base==='estate'),sell=D&&D===T.estate_sell,rent=D&&D===T.estate_rent;const EFF=sell?['살 사람이 나타나고 값이 맞춰지기 쉽네','살 사람이 잘 안 나서서 값을 깎자는 말이 나오기 쉽네']:rent?['좋은 집·세입자를 만나고 계약이 순조롭기 쉽네','보증금·조건에서 실랑이가 생기기 쉽네']:est?['좋은 매물이 걸리고 계약이 순조롭기 쉽네','계약·값에서 막히기 쉬워서 서두르면 손해일세']:
        ({money:['돈 들어올 길이 열려서 거래·매매가 잘 풀리기 쉽네','돈길이 막혀서 애쓴 만큼 돈이 안 붙기 쉽네'],work:['자리와 기회가 열려서 지원·이동이 잘 풀리기 쉽네','윗선·조직에서 막혀 결과가 더디게 나오기 쉽네'],
          love:['사람 만날 길이 열려서 인연이 잘 닿기 쉽네','마음이 엇갈리기 쉬워서 서두르면 틀어지네'],life:['집안·몸 일이 순하게 풀리기 쉽네','집안·몸 일로 신경 쓸 게 생기기 쉽네'],flow:['막혔던 일이 하나씩 풀리기 쉽네','일이 한 번에 안 풀리고 돌아가기 쉽네']})[D&&D.g]||null;
        const tk=D&&Object.keys(T).find(k=>T[k]===D),TE=!est&&tk&&TEFF[(T[tk].base)||tk];
        if(TE)s+=' 그래서 '+(K.Y===new Date().getFullYear()?'올해는':K.Y+'년에는')+' <b>'+TE[gi<=1?0:gi===2?1:2]+'</b>.';
        else if(EFF)s+=' 그래서 '+(K.Y===new Date().getFullYear()?'올해는':K.Y+'년에는')+' <b>'+(gi<=1?EFF[0]:EFF[1])+'</b>.';}}
    else s+=K.Y+'년에는 이 일의 기운이 뚜렷하지 않네. 운보다 자네 준비가 결과를 정할 걸세.';
    return s;}
  function whenOf(K,again){ // 짧게: 제일 좋은 달(그 달 좋은 날) + 쉬어 갈 달
    const noR=x=>x.replace(/\(.*\)/,''),dd=K.bestDays&&K.bestDays.length?(L=>{const M=L.map(x=>md(x).match(/^\d+월/)[0]);return M.every(m=>m===M[0])?L.map((x,i)=>i?md(x).replace(/^\d+월 /,''):md(x)).join('·'):L.map(md).join('·');})(K.bestDays):'';let s='';
    if(K.bestC)s+=(again?'':'<b>'+K.bestC+'</b>이 제일 좋네.')+(dd?(again?'':' ')+'날은 <b>'+dd+'</b>을 잡게.':'');
    else s+='몇 달은 센 때가 없네.'+(K.days&&K.days.length?' 가까이는 <b>'+K.days.slice(0,2).map(md).join('·')+'</b>이 좋네.':'');
    if(K.badC&&K.badC.length)s+=' '+noR(K.badC[0])+'은 쉬어 가게.';
    if(K.best)s+=' 길게 보면 <b>'+K.best.slice(0,2).join('·')+'년</b>이 자네 해일세.';
    return s;}
  // 다음 할 일: 좋은 날을 휴대폰 달력(구글 캘린더)에 바로 넣기
  function calLink(dt,what){const P2=v=>String(v).padStart(2,'0'),f=d=>d.getFullYear()+P2(d.getMonth()+1)+P2(d.getDate()),e=new Date(dt.getTime()+864e5);
    const u='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('🍀 '+what+' 좋은 날 (도깨비 사주)')+'&dates='+f(dt)+'/'+f(e)+'&details='+encodeURIComponent('방망이 도깨비가 짚어 준 좋은 날일세. 뚝딱!');
    return '<p class="calP"><a class="calBtn" href="'+u+'" target="_blank" rel="noopener">📅 '+(dt.getMonth()+1)+'월 '+dt.getDate()+'일을 달력에 넣기</a></p>';}
  const SCEN=['지금 움직이면 1년 뒤에 “그때 하길 참 잘했다” 할 걸세.','준비한 만큼 1년 뒤 손에 쥐는 게 있을 걸세.','석 달만 더 다지고 하면 훨씬 크게 웃을 걸세.','지금 차곡차곡 준비해 두면, 다음 좋은 때에 크게 쓰일 걸세. 자네 복은 어디 안 가네.'];
const TART={exam:[['seodang','chaek'],['gamchal']],jobget:[['daejang','hojak'],['sanggun','gamchal']],jobmove:[['haengsang','yeonso'],['honga','gamchal']],promo:[['suryeong','moran'],['nongali','sanggun']],career:[['daejang','munja'],['gamchal']],
    invest:[['tajak','moran'],['gamchal','honga']],money:[['jangteo','moran','jeseok'],['honga','gamchal']],estate:[['giwa','bongung'],['gamchal']],biz:[['jumak','jusa','changbu'],['honga']],partner:[['cheonggeum','jumak'],['gamchal']],loan:[['jangteo'],['gamchal']],
    love:[['umulga','wolha','sangsa'],['wonmang']],reunion:[['nojung','sangsa'],['wonmang','bbalrae']],marry:[['sinhaeng','hwajo','jungjeon'],['wonmang']],couple:[['gilssam','hwajo','jungjeon'],['wonmang']],people:[['cheonggeum','nojung','jumak'],['wonmang','geom']],
    child:[['baekja','jeseok'],['honga','sansin']],health:[['jangsaeng','sasum','jeomsim'],['honga','sansin']],move:[['naruteo','yeonso','bongung'],['sansin']],travel:[['yeonso','haengsang'],['sansin']],law:[['geom','sanggun'],['gamchal','sanggun']],
    gen:[['hojak','cheonja','ilwol'],['ilwol','munyeo']],caution:[['munyeo','gamchal','honga','sansin'],['munyeo','gamchal','honga','sansin']],samjae:[['munyeo','sansin','honga'],['munyeo','sansin','honga']]};
  const artOf=(t,gi)=>{const L=TART[t];return L?pickArt(gi<=1?L[0]:L[1],(lastQ||'')+t):null;};
  // 삼재 질문: '언제 끝나'·'언제 들어'·'들었나'를 그대로 받아 해·단계로 바로 답함
  // 시험을 집안 둘이 같이 볼까: '남편은 2차, 나까지?' '그럼 나도 시험 보라고?' → 남편 운(궁합에 넣은 생일)과 내 운을 견줘 할지 말지 딱 말함
  // 장신구·색깔·숫자·방향처럼 '몸에 지니는 복' 질문 → 모자란 기운(따뜻함/시원함)으로 딱 답함
  const LUCKQ=/반지|목걸이|팔찌|귀걸이|발찌|악세사리|액세서리|악세서리|장신구|금붙이|금반지|금목걸이|보석|무슨 색|어떤 색|색깔|옷 색|지갑 색|행운의|럭키|행운 숫자|좋은 숫자|좋은 색/;
  function luckTalk(){const q=lastQ||'',m=MR.calc(base),hot=m.need[0]==='火';
    const gold=/금반지|금목걸이|금붙이|금팔찌|금\s*(반지|목걸이|팔찌)|순금|골드/.test(q),silver=/은반지|은목걸이|백금|실버|화이트골드/.test(q),many=/많이|여러|주렁|잔뜩|매일/.test(q),jew=/반지|목걸이|팔찌|귀걸이|발찌|악세|액세|장신구|금붙이|보석/.test(q);
    let v,L=[];
    if(jew){const fit=hot?(gold?2:silver?0:1):(silver?2:gold?0:1);
      v=fit===2?'👍 <b>좋네, 자네한테 잘 맞는 장신구일세.</b>':fit===1?'🙂 <b>해도 좋네.</b> 다만 고를 때 색을 맞추면 더 좋네.':'🤔 <b>나쁘진 않지만, 자네한테는 다른 쪽이 더 맞네.</b>';
      L.push('💍 자네는 '+(hot?'따뜻한 기운이 모자란 사람이라 <b>금빛(노란 금)</b>·붉은 보석처럼 따뜻한 빛이 복을 부르네.':'시원한 기운이 모자란 사람이라 <b>은·백금 같은 흰 쇠붙이</b>나 파란·검은 보석이 복을 부르네.'));
      if(many)L.push('📿 다만 <b>많이</b> 하는 것보다, 마음에 드는 것 <b>한두 개를 늘 몸에 지니는 게</b> 복이 오래 붙네.');}
    else{v='🍀 <b>자네 복을 부르는 색은 '+m.color+'일세.</b>';L.push('🧭 집이나 일터에서 <b>'+m.dir+'</b>을 밝게 해 두면 좋고, 지갑·옷·소품에 이 색을 한 가지만 넣어도 충분하네.');}
    return '<p class="dkOpen">'+(jew?'몸에 지니는 복 얘기구먼. 어디 보자.':'복 부르는 색 얘기구먼.')+'</p><p class="ansV">'+v+'</p>'+L.map(x=>'<p>'+x+'</p>').join('')+'<p class="hanSu">💡 <b>도깨비의 한 수</b> 좋은 날 아침에 처음 차고 나가면 그날부터 자네 복 주머니가 되네.</p>';}
  function duoTalk(K,gi){const q=lastQ||'',Y=K.Y,C=window.__duoCtx||{},sp=(q.match(/남편|아내|와이프|신랑/)||[])[0]||C.sp||(base.input.sex==='F'?'남편':'아내'),spJ=sp+jo(sp,'은','는');
    const step=/2차/.test(q)?'2차':/1차/.test(q)&&!/합격했|붙었/.test(q)?'1차':/(남편|아내|와이프|신랑)/.test(q)?'시험':(C.step||'시험');window.__duoCtx={sp,step,off:yrOff};const stepI=step+jo(step,'이','가'),yl=Y===new Date().getFullYear()?'올해':Y===new Date().getFullYear()+1?'내년':Y+'년';
    let ps=null,pnm='';try{const P=JSON.parse(localStorage.getItem('hongmyeongguk.partner')||'null');if(P&&P.y){const P2=v=>String(v).padStart(2,'0'),keep=base;
      try{base=baseFromProfile({name:P.name||'',d:P.y+'-'+P2(P.m)+'-'+P2(P.d),t:P.t||'12:00',sex:P.sex||'M',adj:true});ps=scoreOf('exam',Y);pnm=P.name||'';}finally{base=keep;}}}catch(e){}
    const pg=ps==null?null:grade(ps),meGood=gi<=1,meMid=gi===2;
    const asked=/나도|나까지|저도|저까지/.test(q),follow=/그럼|그러면/.test(q)&&asked&&!/남편|아내|와이프|신랑/.test(q);
    let v,L=[];
    if(meGood)v='📚 <b>자네도 '+yl+' 시험 운이 좋은 편이라, 같이 해 두면 손해는 없네.</b> 다만 순서는 '+sp+' '+stepI+' 먼저일세.';
    else if(meMid)v='🙂 <b>'+(follow?'꼭 보라는 말은 아닐세.':'굳이 자네까지 서두를 필요는 없네.')+'</b> 자네 시험 운은 '+yl+' 보통이라, 하고 싶으면 '+sp+' '+step+' 끝난 뒤에 시작해도 늦지 않네.';
    else v='🌱 <b>'+(follow?'아닐세, 지금 꼭 보라는 말이 아닐세.':'굳이 자네까지 딸 필요는 없네.')+'</b> 자네는 '+yl+' 시험 운이 약한 편이라, '+sp+' 뒷바라지와 집안 일정을 챙기는 쪽이 더 큰 복이 되네.';
    if(!follow||ps!=null){if(ps!=null)L.push('🎯 '+(pnm||sp)+jo(pnm||sp,'의','의')+' '+step+'('+yl+')는 '+(pg<=1?'<b>붙을 운이 받쳐 주네.</b> 지금처럼만 하면 되네.':pg===2?'<b>해 볼 만하네.</b> 막판 실전 연습이 승부를 가르네.':'<b>쉽지 않은 해라</b> 한 번 더 볼 각오로 길게 준비하게.'));
      else L.push('🎯 '+sp+' '+step+' 운은 '+sp+' 생일로 봐야 정확하네. <b>궁합</b>에 '+sp+' 생일을 넣어 두면 다음엔 '+sp+' 운으로 바로 짚어 주지.');}
    L.push('👫 '+(meGood?'둘이 같은 공부를 하면 서로 묻고 가르치며 둘 다 빨리 붙는 쪽일세.':'한 집에서 둘이 동시에 시험을 보면 둘 다 지치기 쉽네. 한 사람씩 차례로 가는 게 집안에 이롭네.'));
    const cal=meGood&&K.bestDays&&K.bestDays[0]&&K.bestDays[0][0]?calLink(K.bestDays[0][0],'시험 공부 시작'):'';
    return '<p class="dkOpen">'+(follow?'허허, 자네도 보라는 말이냐고? 딱 짚어 주지.':spJ+' '+step+', 자네까지 해야 하나 말이구먼. 어디 보자.')+'</p><p class="ansV">'+v+'</p>'+L.map(x=>'<p>'+x+'</p>').join('')+cal+
      '<p class="hanSu">💡 <b>도깨비의 한 수</b> '+(meGood?'같이 한다면 '+sp+' 시험 날짜에 맞춰 자네는 한 박자 뒤에 가게. 집안 기운이 한쪽으로 몰려야 붙네.':sp+' 시험 날엔 따뜻한 밥 한 끼와 "잘할 거야" 한마디가 제일 큰 부적일세.')+'</p>';}
  function samTalk(K,gi){const S=K.sam,q=lastQ||'',Y=K.Y,now=Y0now();const yy=y=>y===now?'올해':y===now+1?'내년':y+'년';
    const endQ=/끝|풀리|나가|벗어|빠져|지나|언제까지|몇 ?년까지/.test(q),startQ=/들어|드는|들까|시작|언제 ?와|다음/.test(q)&&!endQ;
    const stg=['들어오는 해(들삼재)','한가운데 머무는 해(눌삼재)','나가는 해(날삼재)'];let v,more=[];
    if(S.k>=0){
      if(endQ)v='🌀 <b>자네 삼재는 '+yy(S.end)+'에 끝나네.</b> '+(S.end===Y?'올해가 마지막 해(날삼재)라, ':S.end+'년이 마지막 해(날삼재)라, ')+'<b>'+(S.end+1)+'년 입춘(2월 초)</b>부터는 삼재를 완전히 벗어나네.';
      else v='🌀 <b>그렇네, '+yy(Y)+jo(yy(Y),'은','는')+' 삼재일세.</b> '+S.st+'~'+S.end+'년 세 해 중 <b>'+stg[S.k]+'</b>라네.';
      more.push('📆 '+S.ani+'띠 삼재: <b>'+S.st+'년</b> 들삼재 → <b>'+(S.st+1)+'년</b> 눌삼재 → <b>'+S.end+'년</b> 날삼재'+(S.end>Y?' · 남은 해 <b>'+(S.end-Y)+'년</b>':''));
      more.push(S.bok?'😊 그래도 '+yy(Y)+jo(yy(Y),'은','는')+' 자네 운 바탕이 좋아서 <b>복삼재</b>일세. 조심만 하면 오히려 기회가 되네.':['🛡️ 들어오는 해라 새로 벌이는 일에 변수가 끼기 쉽네. 큰일은 한 번 더 따져 보게.','🛡️ 가장 깊은 해라 건강·운전·큰돈은 평소보다 조심하게.','🛡️ 나가는 해라 벌여 둔 일을 잘 마무리하면 다음 해부터 확 풀리네.'][S.k]);
      if(S.next&&S.next<=now+5)more.push('다음 삼재는 <b>'+S.next+'~'+(S.next+2)+'년</b>일세.');
    }else{
      v=endQ?'🌀 <b>'+(Y===now?'지금은':yy(Y)+jo(yy(Y),'은','는')+'')+' 삼재가 아닐세.</b> '+(S.prevEnd?'지난 삼재는 <b>'+S.prevEnd+'년</b>에 이미 끝났네.':''):
        startQ&&S.next?(S.next<=now+5?'🌀 <b>다음 삼재는 '+yy(S.next)+'에 들어오네.</b> '+S.next+'~'+(S.next+2)+'년 세 해일세.':'🌀 <b>앞으로 5년 안에는 삼재가 없네.</b> 마음 놓고 지내게.'):'🌀 <b>'+yy(Y)+jo(yy(Y),'은','는')+' 삼재가 아닐세.</b> 마음 놓고 계획한 일을 펼쳐도 되네.';
      if(S.next&&S.next<=now+5)more.push('📆 '+S.ani+'띠는 <b>'+S.anis.join('·')+'띠 해</b>에 삼재가 드네. 다음은 <b>'+S.next+'년</b> 들삼재 → <b>'+(S.next+1)+'년</b> 눌삼재 → <b>'+(S.next+2)+'년</b> 날삼재'+(S.next>now?' · 앞으로 <b>'+(S.next-now)+'년</b> 뒤':'')+'.');
    }
    return '<p class="dkOpen">'+(endQ?'삼재 끝나는 때를 묻는구먼. 어디 보자…':startQ?'삼재 드는 때 말이구먼.':'삼재라… 띠부터 짚어 보세.')+'</p><p class="ansV">'+v+'</p>'+more.map(x=>'<p>'+x+'</p>').join('')+
      '<p class="hanSu">💡 <b>도깨비의 한 수</b> '+(S.k>=0?'삼재는 "무조건 나쁜 해"가 아니라 "한 번 더 확인하는 해"일세. 계약서는 두 번 읽고, 운전은 천천히 하게.':'삼재 걱정은 내려놓고, 하고 싶던 일을 이때 해 두게.')+'</p>';}
  function talk(t,D,gi,K){
    const kind=qkind(lastQ),act=ACT[t],sp=D.special==='caution'||D.special==='samjae',emo=EMO.test(lastQ||'');
    let flowP='';if(emo&&t!=='gen'&&base){try{const x=Haeseok.interpret(base,base.input.sex,ageNow(base)),age=ageNow(base),cr=x.curRun,nx=x.runs.find(u=>u.from>age&&u.from<=age+5&&u.g>=1),gm=monthsFor('gen').best;
      flowP='<p>먼저 지친 흐름 얘기부터 하세. '+(cr&&cr.g<=-1?'지금은 <b>'+PLQ[cr.k]+'</b> 쪽 짐이 무거운 때라 지치는 게 당연하네. ':'크게 나쁜 흐름은 아니니 너무 걱정 말게. ')+(gm?'올해 안에선 <b>'+gm.lab+'</b>부터 숨통이 트이고, ':'')+(nx?'큰 흐름은 <b>'+nx.from+'세</b>부터 확 바뀌네.':'조금씩 나아지는 흐름일세.')+' 그다음 물은 일을 보세.</p>';}catch(e){}}
    seed=hsh((lastQ||'')+t);
    if(D.special==='samjae'&&K.sam)return samTalk(K,gi);
    if(LUCKQ.test(lastQ||''))return luckTalk();
    {const q=lastQ||'';if(/^(exam|jobget)$/.test((T[t]&&T[t].base)||t)&&(/나도|나까지|저도|저까지|같이 (?:볼|봐|따|칠)/.test(q)||/(남편|아내|와이프|신랑)/.test(q)&&/(1차|2차|시험|자격증|합격)/.test(q)))return duoTalk(K,gi);}
    const link=prevT&&T[prevT]&&prevT!==t&&T[prevT].n!==D.n?pv(['아까 '+T[prevT].n+' 얘기에 이어서, 이번엔 '+D.n+' 말이구먼. ','그래, '+T[prevT].n+' 다음엔 '+D.n+jo(D.n,'이','가')+' 마음에 걸렸구먼. ']):'';
    let v;
    if(sp)v=D.e+' '+hage(D.v[gi]);
    else if(emo&&t==='gen')v=gi<=1?'💛 <b>그래도 올해 자네 기운은 나쁘지 않네.</b> 지금 힘든 건 지나가는 바람일세. 조금만 숨 고르면 다시 일어설 수 있네.':'💛 <b>올해가 자네한테 좀 무거운 해라 그렇다네.</b> 자네가 못나서가 아닐세. 이럴 땐 큰일 벌이지 말고, 잘 먹고 잘 자는 게 제일일세.';
    else if(kind==='yn'||(act&&kind!=='when')){const a=act||D.n;
      const vs=hage(D.v[gi]).replace(/아래 /g,'').split(/(?<=[.!])\s+/);
      v=gi<=1?['👍','🙆'][gi]+' <b>'+vs.slice(0,2).join(' ')+'</b>':gi===2?'🙂 <b>해 볼 만하네.</b> '+vs.slice(0,1).join(' '):'🌱 <b>지금은 한 박자 쉬어 가는 게 낫네.</b> 때를 고르면 길은 열리네. '+vs.slice(-1).join(' ');}
    else v=D.e+' <b>'+K.Y+'년 '+(t==='gen'?'자네 운':unOf(D))+jo(t==='gen'?'운':unOf(D),'은','는')+' '+['아주 좋네','좋네','무난하네','한 박자 쉬어 갈 때일세'][gi]+'.</b> '+hage(D.v[gi].replace(/아래 /g,'')).split(/(?<=[.!])\s+/).slice(0,1).join(' ');

    const tb0=(T[t]&&T[t].base)||t;
    const SUBJ=(lastQ||'').match(/(아들|딸|남편|아내|와이프|신랑|엄마|어머니|아버지|아빠|자식|애들|아이|손주|동생|언니|오빠|형|누나|부모님|시어머니|며느리|사위)/);
    const opn=multiI?['그리고 두 번째 물음 말일세.','세 번째 물음도 보세.'][multiI-1]||'다음 물음일세.':(TOPN[tb0]&&!EMO.test(lastQ||'')&&kind!=='ab'&&!/안녕|싸웠|싸워|다퉜|헤어/.test(lastQ||'')&&!SUBJ)?(myName()?'자네, ':'')+pv(TOPN[tb0]):SUBJ?pv([SUBJ[1]+' 일이라… 어디 보자.',SUBJ[1]+' 걱정이구먼. 내 짚어 주지.']):opener(lastQ||'',kind);
    const kidQ=SUBJ&&/아들|딸|자식|애들|아이|손주/.test(SUBJ[1]),tb=(T[t]&&T[t].base)||t;
    const negQ=/새요|샌다|새는|막혀|안 ?돼|안 ?되|힘들|손해|싸워|싸우|아파|떨어|못 ?해|걱정/.test(lastQ||''),okS=negQ?0:gi<=1?1:gi===2?0.5:0;
    const scn=(!sp&&!(emo&&t==='gen'))?(kidQ&&sceneGroup(tb)==='study'?sceneOf(tb,okS,lastQ,'y').replace(/^/,SUBJ[1]+jo(SUBJ[1],'은','는')+' '):kidQ?sceneOf('child',okS,lastQ):sceneOf(tb,okS,lastQ)):'';
    const jf=window.__jobFit&&!chipQ&&!/언제|몇 ?월|시기|때가/.test(lastQ||'')?window.__jobFit(lastQ||''):'',jl=!jf&&/^(career)$/.test(((T[t]&&T[t].base)||t))&&window.__jobLines?window.__jobLines().slice(0,1):[];
    // 이미 치른 시험·면접 '결과' 묻기: 결론·달·이유·한 수를 '결과'로 한 줄기로 맞춤(고를 달이 아니라 발표 달)
    const resQ=/^(exam|jobget|promo|law)$/.test(tb0)&&(/결과|발표|봤는데|쳤는데|치렀|치른|본 시험|봤어|붙었|떨어졌|기다리/.test(lastQ||'')||/합격|붙을|붙나|붙어|떨어질/.test(lastQ||'')&&/이번\s*달|이달|곧|며칠|이번\s*주|\d{1,2}\s*월/.test(lastQ||'')&&!/볼|칠|치를|응시|접수|다음\s*달/.test(lastQ||'')); // 이미 치고 기다리는 '이번 달 합격'도 결과 물음으로
    if(resQ){const qv=K.qm?K.qm.v:null,mL=K.qm?'<b>'+(K.qm.lun?'음력 ':'')+K.qm.m+'월</b>':'';const ok=gi<=1||(gi===2&&qv!=null&&qv>=0.8),low=gi===3&&!(qv!=null&&qv>=0.8);
      v=ok?'👍 <b>좋은 소식 기대해도 되네.</b> '+(mL?mL+' 발표 때 '+(qv>=0.8?'자네 기운도 받쳐 주는 달이라 반가운 연락이 오기 쉽네.':'조금 조마조마해도 결과는 자네 편일세.'):'해 둔 만큼 결과가 따라오네.'):
        low?'🌱 <b>이번엔 마음을 넉넉히 먹게.</b> '+(mL?mL+' 발표는 기대보다 아쉬울 수 있네. ':'')+'떨어져도 다음 기회가 금방 오니 너무 낙심 말게.':
        '🙂 <b>붙을 가능성은 충분하네.</b> '+(mL?mL+(qv!=null&&qv<=-0.4?'은 기운이 약한 달이라 발표까지 마음이 조마조마할 걸세. 그래도 결과는 이미 쓴 답안대로 나오네.':'은 그저 그런 달이라 결과는 자네가 해 둔 실력대로 나오네.'):'결과는 자네가 해 둔 실력대로 나오네.');}
    const fitQ=jf&&/맞아|맞을|맞나|맞는지|어울|적성|해도 될|괜찮|어때|어떨|할까|하면/.test(lastQ||'');
    let h='<p class="dkOpen">'+opn+'</p>'+flowP+(fitQ?'<p class="ansV">'+jf+'</p>':'<p class="ansV">'+v+'</p>')+jl.map(x=>'<p class="jobL">'+x+'</p>').join('')+(scn&&!fitQ?'<p class="scene">🎬 <b>이런 일 생기기 쉽네</b> '+(resQ?scn.replace(/^조금만 애쓰면 /,''):scn)+'</p>':'');
    const fig=artFig(artOf((T[t]&&T[t].base)||t,gi)||artOf(t,gi)).replace(/<figcaption[\s\S]*?<\/figcaption>/,''); // 그림은 풀이 다 읽은 뒤(당부 앞)에
    const W=whenOf(K);
    if(kind==='where'&&!sp&&K.dir){const PL=(lastQ||'').match(/(서울|경기|인천|부산|대구|대전|광주|울산|세종|강원|충청|전라|경상|제주|수도권|지방|시골|외국|해외|[가-힣]{2,4}(?:시|군|구|동))\s*(?:쪽|으로|로)/);
      const PLc=placeOf(lastQ||''),DIR=PLc.dir;let dd;
      if(DIR){const how=PLc.to&&PLc.from?PLc.from+'에서 '+PLc.to+(jo(PLc.to,'은','는'))+' <b>'+DIR+'</b>일세. ':'';
        dd=K.dir.includes(DIR)?'🧭 '+how+'<b>'+DIR+'이면 좋은 방향일세!</b> 그쪽으로 가면 일이 잘 붙네.':
          (K.badDir||[]).includes(DIR)?'🧭 '+how+'<b>'+DIR+'도 갈 만하네.</b> 조금 버거운 기운이 있으니 아래 좋은 날에 움직이면 충분히 괜찮네.':
          '🧭 '+how+'<b>'+DIR+'은 무난한 방향일세.</b> 좋은 날만 골라 움직이면 더 좋네.';}
      else dd=K.dir.length?'🧭 <b>'+K.dir.join(', ')+'이 좋네.</b>':'🧭 <b>올해는 어느 쪽이든 크게 막힌 데가 없네.</b>';
      const needHome=PLc.to&&!PLc.from;
      const pl=needHome?'<p>🏠 아래 <b>지금 사는 곳</b>을 골라 주면 거기서 '+PLc.to+(jo(PLc.to,'이','가'))+' 어느 쪽인지 딱 짚어 주지.</p>':DIR?'':PL?'<p>'+PL[1]+' 쪽으로 마음먹었다면 좋네. 방향보다 <b>날</b>이 더 힘이 세니, 좋은 날에 움직이면 그쪽 기운도 자네 편이 되네.</p>':(K.badDir&&K.badDir.length?'<p>'+K.badDir[0]+'만 되도록 피하면 되네.</p>':'');
      return '<p class="dkOpen">'+(multiI?['그리고 방향 말일세.','방향도 보세.'][multiI-1]||'방향 말일세.':'방향을 묻는구먼. 어디 보자…')+'</p><p class="ansV">'+dd+'</p>'+pl+(multiWhere?'':'<p>📅 '+W+'</p>')+'<p class="hanSu">💡 <b>도깨비의 한 수</b> '+hage(plainTip(D.tips[0]))+'</p>';}
    if(resQ&&kind==='when')h=h.replace('<p class="ansV">','<p>발표 날은 이미 정해져 있으니 내가 당길 순 없네. 대신 결과를 짚어 보지.</p><p class="ansV">');
    if(kind==='when'&&!sp&&!resQ){const nn=D.n.replace(/·방위/,'');h='<p class="dkOpen">'+opn+'</p>'+flowP+'<p class="ansV">'+D.e+' <b>'+(K.bestC?nn+jo(nn,'은','는')+' '+K.bestC+'일세.':nn+jo(nn,'은','는')+' 앞으로 몇 달은 센 때가 없네.')+'</b></p><p>📅 '+whenOf(K,1).replace(/^그 달을 놓치지 말게\. ?/,'')+'</p>'+(K.bestDays&&K.bestDays[0]?calLink(K.bestDays[0][0],D.n):'');}
    if(/이자|대출|빚|원리금/.test(lastQ||'')&&/estate|money|biz|invest|loan/.test(t))h+='<p>💸 이자 걱정 말인데, '+(K.bestC&&!/^내년/.test(K.bestC)&&gi<=1?K.bestC.replace(/\(.*\)/,'')+'까지만 버티게. 그때 풀리네. 새 대출은 늘리지 말게.':(K.bestC?'풀리는 때가 '+K.bestC.replace(/\(.*\)/,'')+jo(K.bestC.replace(/\(.*\)/,''),'이라','라')+' 이자 부담이 길어지네. ':'')+'지금 바로 대출 갈아타기나 일부 상환으로 이자부터 줄이게.')+'</p>';
    if(K.qm&&!resQ)h+='<p>📌 자네가 짚은 <b>'+(K.qm.lun?'음력 ':'')+K.qm.m+'월</b>은 '+(/^(exam|law)$/.test(tb0)?(K.qm.v>=0.8?'<b>기운이 받쳐 주는 달</b>일세. 마음 놓고 가게.':K.qm.v<=-0.4?'기운이 조금 약한 달이라, 잠과 몸 상태만 잘 챙기면 되네.':'무난한 달일세.'):(K.qm.v>=0.8?'<b>좋은 달</b>일세. 그때 움직이게.':K.qm.v<=-0.4?'<b>피할 달</b>일세. 다른 달로 미루게.':'그저 그런 달일세. 더 좋은 달이 있네.'))+'</p>';
    const calm=emo&&t==='gen';
    if(!sp&&!calm&&!fitQ){let rz=reasonOf(K,gi,D).replace(/^[^,.]*?(?:운이라|사람이고|사람이라), /,'');const ss=rz.split(/(?<=[.!])\s+/).filter(Boolean);const ef=ss.find(x=>/^그래서/.test(x));rz=resQ?(K.Y===new Date().getFullYear()?'올해는 ':K.Y+'년에는 ')+'<b>'+(TRES[tb0]||TRES.exam)[gi<=1?0:gi===2?1:2]+'</b>.':ef?ef.replace(/^그래서\s*/,''):(gi<=1?'올해는 이 일에 운이 받쳐 주는 해일세.':gi===2?'올해는 이 일이 크게 막히지도 크게 트이지도 않는 해일세.':'올해는 이 일이 더디게 가는 해일세.');if(rz)h+='<p>🔍 <b>왜냐면</b> '+rz+'</p>';}
    const needWhen=!resQ&&(kind==='when'||sp||(act&&!/(붙을|붙나|붙었|합격)/.test(lastQ||''))||/언제|시기|몇 ?월|때/.test(lastQ||''));
    const cal=K.bestDays&&K.bestDays[0]&&K.bestDays[0][0]?calLink(K.bestDays[0][0],D.n):'';
    if((kind!=='when'||sp)&&!calm&&needWhen)h+=cal;if((kind!=='when'||sp)&&!calm&&needWhen)h+='<p>📅 '+(TN[tb0]&&/^<b>/.test(W)?TN[tb0]+jo(TN[tb0],'은','는')+' ':'')+W.replace(/ 길게 보면 <b>[^<]*<\/b>이 자네 해일세\./,'')+'</p>';
    if(!multiWhere&&K.dir&&K.dir.length&&!sp&&/^(move|estate\w*|travel)$/.test(((T[t]&&T[t].base)||t)))h+='<p>🧭 방향은 <b>'+K.dir.join(', ')+'</b>이 좋네.'+(K.badDir&&K.badDir.length?' '+K.badDir[0]+'만 되도록 피하면 되네.':'')+'</p>';
    if(sp)h+='<p>🔎 조심할 것이랑 좋은 날은 아래 <b>자세한 풀이</b>에 적어 뒀네.</p>';
    h+=fig;
    const priceTip=t==='estate_sell'&&/값|가격|내려|낮춰|깎/.test(lastQ||'')?'값을 더 내리지 말게. 내놓는 곳·조건을 바꾸고, 좋은 달에 다시 걸게.':null;
    if(resQ)h+='<p class="hanSu">💡 <b>도깨비의 한 수</b> 결과 기다리는 동안 손 놓지 말고 <b>다음 걸음</b>(면접 준비·다음 시험 접수) 하나만 미리 해 두게. 그래야 어느 쪽이 나와도 흔들리지 않네.</p>';
    else if(fitQ)h+='<p class="hanSu">💡 <b>도깨비의 한 수</b> 처음부터 크게 벌이지 말고, 부업이나 작은 규모로 <b>석 달</b>만 해 보게. 몸이 먼저 맞는지 알려 주네.</p>';
    else h+='<p class="hanSu">💡 <b>도깨비의 한 수</b> '+(priceTip?priceTip:emo&&t==='gen'?'오늘은 따뜻한 밥 한 끼 먹고 일찍 자게. 그리고 믿는 사람 한 명한테 털어놓게. 그게 제일 큰 부적일세. 많이 힘들면 혼자 참지 말고 꼭 도움을 청하게.':hage(plainTip(D.tips[0])))+'</p>';
    if(emo)h+='<p class="dkEnd">혼자 끙끙 앓지 말고, 답답하면 또 오게. 내 여기 있네.</p>';
    return h;}
  function labelOf(p){p=p.replace(/[?？!.~]+$/,'').trim();if(/^(그냥 )?말까|^안 ?할까|^말기/.test(p)||!p)return '안 하기';return p;}
  function decide(q,K){
    let parts=q.split(/\s*(?:vs\.?|VS|아니면|또는|\/)\s*/).map(s=>s.trim()).filter(Boolean);
    if(parts.length<2){const m=q.match(/^(.*?(?:까요|까))\s*(.+)$/);if(m&&m[2])parts=[m[1],m[2]];}
    if(parts.length<2)parts=[q,'안 하기'];
    parts=parts.slice(0,2);
    const opts=parts.map(p=>{const tp=topicOf(p);return {lab:labelOf(p),t:tp?intentOf(tp,p):null};});
    if(!opts[0].t&&!opts[1].t)opts[0].t=curT;
    opts.forEach(o=>{o.s=o.t?scoreOf(o.t,K.Y):null;});
    const a=opts.find(o=>o.t),other=opts.find(o=>o!==a);
    if(!other.t||other.t===a.t){other.stay=true;other.t=null;other.s=0.95;}
    const win=opts[0].s>=opts[1].s?0:1;
    const actG=grade(a.s);
    const card=(o,i)=>{const g=o.stay?null:grade(o.s);
      const pct=Math.max(8,Math.min(100,Math.round((o.s+1.5)/4.2*100)));
      let gain,loss,yr;
      if(o.stay){if(actG<=1){gain='지금 가진 걸 안전하게 지키네.';loss='좋은 때를 놓쳐 아쉬움이 남을 수 있네.';yr='“그때 해 볼걸” 하는 마음이 남기 쉽네.';}
        else{gain='힘을 아끼고 실력을 쌓을 수 있네.';loss='당장은 좀 답답할 걸세.';yr='준비한 만큼 다음 좋은 때에 더 크게 움직일 수 있네.';}}
      else{gain=g<=1?'운이 받쳐 줘서 일이 빨리 풀리고, 새 기회와 사람이 따라오네.':'새로운 경험과 배움은 남네.';
        loss=g<=1?'처음 몇 달은 정신없이 바쁠 걸세.':'준비 없이 하면 돈과 시간이 새기 쉽네.';yr=SCEN[g];}
      return '<div class="abOpt'+(i===win?' win':'')+'"><b>'+(i===win?'✅ ':'')+'「'+escH(o.lab)+'」</b><div class="ghBar"><i style="width:'+pct+'%"></i></div>'+
        '<p>➕ <b>얻는 것</b> · '+gain+'</p><p>➖ <b>잃는 것</b> · '+loss+'</p><p>🔮 <b>1년 뒤</b> · '+yr+'</p></div>';};
    const w=opts[win];
    let h='<p class="dkOpen">'+opener(q,'ab')+'</p><p class="ansV">⚖️ <b>나 같으면 「'+escH(w.lab)+'」 쪽이네.</b> '+(Math.abs(opts[0].s-opts[1].s)<0.25?'두 길이 크게 다르지 않으니, 마음 편한 쪽을 골라도 괜찮네.':'두 길 중에 운이 더 받쳐 주는 쪽일세.')+'</p>';
    h+=opts.map(card).join('');
    if(!w.stay)h+='<p>'+whenOf(K)+'</p>';
    h+='<p>💡 그래도 망설여지면, 정하기 전에 “제일 나쁜 경우”를 한 줄 적어 보게. 감당할 만하면 해도 되고, 아니면 한 번 더 기다리게.</p>';
    return h;}
  function scoreOf(t,Y){const r=base;const rs=sinsu(yearGZ(Y));const yi=Haeseok.yearly(rs,r.input.sex,Y-r.input.y+1);
    const [lq]=topicLq(t);let ys=chartScore(rs,t).s;if(yi.out.hangPal&&lq.includes(rs.lqH[yi.out.hangPal]))ys+=0.6;return chartScore(r,t).s*0.35+ys*0.65;}
  function follow(t,D){const b=[];
    if(!abQ&&D.special!=='caution'&&D.special!=='samjae')b.push(['when','언제가 제일 좋아요?']);
    b.push(yrOff===0?['next','내년은요?']:['now','올해는요?']);
    if(t!=='caution')b.push(['caution','올해 조심할 건요?']);
    if(!abQ&&ACT[t]&&!(t==='gen'&&EMO.test(lastQ||'')))b.push(['ab','할까, 말까?']);
    b.push(['home','다른 얘기 할래요']);
    return '<div class="askFollow">'+b.map(([k,l])=>'<button type="button" data-f="'+k+'">'+l+'</button>').join('')+'</div>';}
  const QUICK=[['money','💰 돈 얘기','요즘 돈 문제가 궁금해요'],['love','💕 사람·인연 얘기','사람·인연 운은 어때요?'],['promo','💼 일 얘기','일은 잘 풀릴까요?'],['health','🏥 몸 얘기','건강은 괜찮을까요?'],['caution','올해 조심할 것','올해 조심할 건 뭐예요?'],['ab','고민 골라 주게',''],['talk','🙋 그냥 털어놓기','']];
  // ── 첫 화면 한 장면: "올해 자네는 OO일세" + 찌르는 첫마디 + 날짜 박은 예고(D-day) + 공유 그림 ──
  const PUNCH={목:['자네, 한번 마음먹으면 남 말은 귓등으로 듣지?','자네, 하고 싶은 건 많은데 첫발을 자꾸 미루지?'],
    화:['자네, 속에 있는 말은 꼭 해야 직성이 풀리지?','자네, 겉으론 웃어도 속으론 혼자 애태우는 날이 많지?'],
    토:['자네, 남 얘기는 다 들어주면서 제 고집은 절대 안 꺾지?','자네, 남 부탁은 거절 못 하고 혼자 끙끙 앓지?'],
    금:['자네, 아닌 건 칼같이 잘라야 속이 시원하지?','자네, 맺고 끊는 게 어려워서 손해 본 적 많지?'],
    수:['자네, 머리는 빨리 도는데 속마음은 좀처럼 안 보여 주지?','자네, 생각이 많아 밤에 잠 못 드는 날이 많지?']};
  const ARCH={財:['jangteo','장에서 큰 셈을 치르는 장꾼','큰 장을 앞두고 셈을 다지는 장꾼','돈·사업','money'],
    官:['daejang','달궈진 쇠를 내려치는 대장장이','쇠를 달구며 때를 기다리는 대장장이','일·자리','promo'],
    父:['seodang','새 책을 펴는 서당 선비','밤새 책장을 넘기는 서생','문서·계약·공부','estate'],
    孫:['mudong','장단 타고 춤추는 무동','장단을 고르는 무동','새 일·재능','biz'],
    兄:['ssireum','판 한가운데 선 씨름꾼','샅바를 고쳐 매는 씨름꾼','사람·경쟁','people'],
    鬼:['nongali','봄 논을 가는 우직한 농부','비탈 논을 묵묵히 가는 농부','건강·압박','health'],
    世:['haengsang','등짐 지고 새 길 떠나는 장수','갈림길에서 길을 고르는 등짐장수','나 자신','gen']};
  const EL5={甲:'목',乙:'목',丙:'화',丁:'화',戊:'토',己:'토',庚:'금',辛:'금',壬:'수',癸:'수'};
  const toD=s=>new Date(s.getYear(),s.getMonth()-1,s.getDay());
  function monthsFor(t){ // 앞으로 12달(음력) 중 이 일이 센 달·약한 달
    const lq=topicLq(t)[0],badq=topicLq(t)[1];const nl=Solar.fromDate(new Date()).getLunar();const ly=nl.getYear(),lm=Math.abs(nl.getMonth());
    const o=[];for(let k=0;k<12;k++){const y=lm+k>12?ly+1:ly,m=(lm+k-1)%12+1;let rsX;try{rsX=sinsu(yearGZ(y));}catch(e){continue;}
      const p=MPAL[m];const lh=lq.indexOf(rsX.lqH[p]),le=lq.indexOf(rsX.lqE[p]);let v=(lh===0?1.4:lh===1?0.8:le===0?0.6:le===1?0.3:0)+pScore(rsX,p,t)*0.6;if(badq.includes(rsX.lqH[p]))v-=0.8;
      let a=null,b=null;try{a=toD(Lunar.fromYmd(y,m,1).getSolar());b=toD((m===12?Lunar.fromYmd(y+1,1,1):Lunar.fromYmd(y,m+1,1)).getSolar());b.setDate(b.getDate()-1);}catch(e){}
      o.push({y,m,v,a,b,lab:(()=>{const t=smon(y,m),n=new Date(),Y0=n.getFullYear();if(t.y===Y0&&t.m===n.getMonth()+1)return '이번 달('+t.m+'월)';return (t.y>Y0?'내년 ':'')+t.m+'월';})()});}
    return {best:o.filter(c=>c.v>=0.8).sort((x,z)=>z.v-x.v)[0]||null,bad:o.filter(c=>c.v<=-0.4).sort((x,z)=>x.v-z.v)[0]||null};}
  function dday(c){if(!c||!c.a)return '';const t0=new Date();t0.setHours(0,0,0,0);if(c.a<=t0&&t0<=c.b)return '<span class="dd now">지금이 그 달</span>';return '<span class="dd">D-'+Math.round((c.a-t0)/864e5)+'</span>';}
  const YG=[['money','돈','돈이 들어오거나 큰 셈을 치를 달'],['promo','일','일·자리에서 기회가 오는 달'],['people','사람','귀한 사람·인연이 닿는 달']];
  let heroData=null;
  function heroHtml(){
    const r=base;if(!r)return '';const Y=new Date().getFullYear();
    const rs=sinsu(yearGZ(Y)),yi=Haeseok.yearly(rs,r.input.sex,Y-r.input.y+1);
    const q=(yi.out.hangPal&&rs.lqH[yi.out.hangPal])||'世',A=ARCH[q]||ARCH.世;
    const gi=grade(chartScore(r,'gen').s*0.35+chartScore(rs,'gen').s*0.65),good=gi<=1;
    let strong='strong';try{strong=Haeseok.interpret(r,r.input.sex,ageNow(r)).strong;}catch(e){}
    const SP=PAL8[sePal(r)],punch='자네, '+SP.p[strong==='weak'?1:0],nick=good?A[1]:A[2];
    const M=monthsFor(A[4]),chung=(yi.out.hang||[]).join('').includes('충');
    // 위 '지난 일 맞히기'가 올해 같은 일을 이미 짚었으면, 올해 큰일은 '이미 겪은 그 일'로 이어 말함(반대 말 안 하게)
    let p0=null;try{p0=pastList()[0];}catch(e){}const same=p0&&/^올해/.test(p0.when)&&p0.k===q;
    const L=[same?'올해 큰일은 위에서 짚은 <b>'+A[3]+'</b> 쪽 그 고비였네. 남은 달은 '+(good?'운이 받쳐 주니 마무리를 크게 지어도 되네.':'판을 줄이고 실속부터 챙기면 무탈하네.'):'올해 큰일은 <b>'+A[3]+'</b> 쪽에서 터지네.'+(chung?' 다만 자네와 부딪히는 자리라, 한바탕 힘겨루기는 각오하게.':good?' 운이 받쳐 주니 판을 크게 벌여도 되네.':' 운이 버거우니 판을 줄이고 실속부터 챙기게.'),
      M.best?'제일 센 때는 <b>'+M.best.lab+'</b>일세. '+dday(M.best):'올해는 한 방보다 꾸준함이 이기는 해일세.',
      M.bad?'<b>'+M.bad.lab+'</b>엔 큰돈·큰 결정은 쉬어 가게.':'크게 막히는 달은 없으니 겁먹지 말게.'];
    {const pl=profLine(r.input||{},ageNow(r),(()=>{try{return Haeseok.interpret(r,r.input.sex,ageNow(r)).yong;}catch(e){return '';}})(),true);if(pl)L.push('<b>'+pl.n+'</b>'+jo(pl.n,'은','는')+' 말일세, '+pl.t+'.');}
    const I=r.input||{},cxh=lifeCtx(I,ageNow(r));
    const jobG={biz:['biz','가게','매출이 오르는 달'],stu:['exam','공부','시험·공부가 잘 풀리는 달'],seek:['jobget','취업','붙을 운이 센 달'],ret:['health','몸','몸이 가볍고 나들이하기 좋은 달'],home:['health','몸','몸이 가볍고 나들이하기 좋은 달']}[I.job||(cxh.rest?'ret':'')]||YG[1];
    const pplG=cxh.married&&!cxh.single?['couple','부부','부부 사이가 따뜻한 달']:I.kid==='N'&&ageNow(r)<45&&cxh.married?['child','아이','아이 소식을 기다려 볼 달']:YG[2];
    const YGp=[YG[0],jobG,pplG];
    const pr=YGp.map(([t,n,w])=>{const m=monthsFor(t);return m.best?{n,w,c:m.best}:null;}).filter(Boolean).sort((x,z)=>(x.c.a||0)-(z.c.a||0));
    try{const P=v=>String(v).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate());const I=r.input;
      localStorage.setItem('hongmyeongguk.yeogo',JSON.stringify({d:I.y+'-'+P(I.m)+'-'+P(I.d),list:pr.filter(x=>x.c.a).map(x=>({s:iso(x.c.a),e:iso(x.c.b),txt:x.n+' — '+x.c.lab+', '+x.w}))}));}catch(e){}
    heroData={k:A[0],nick,punch,line:L[0].replace(/<[^>]+>/g,''),name:r.input.name||'',Y};
    try{pastL=pastList();}catch(e){pastL=[];}
    return (r.input&&r.input.noTime?'<p class="noTimeW">⏰ 태어난 시를 몰라 낮 12시로 봤네. 태어난 <b>시에 따라 풀이가 많이 달라지니</b>, 시를 알면 훨씬 정확해지네.</p>':'')+'<p class="hPunch">'+punch.replace(/^자네,/,jane()+',')+'</p>'+CORE3+pastHtml()+HMENU+'<div class="hMore"><button type="button" class="pgBack">← 처음 화면으로</button><p class="hTitle"><small>'+Y+'년, '+jane()+'는</small><b>'+nick+'</b><small>일세.</small></p>'+
      L.map(x=>'<p class="hLine">'+x+'</p>').join('')+(window.__mrLine&&window.__mrLine()?'<p class="hLine mrL">'+window.__mrLine()+'</p>':'')+artFig(A[0])+
      (pr.length?'<div class="yeogo"><p class="ygH">도깨비 방망이<small>뚝딱, 복이 나오는 달</small></p>'+pr.map(x=>'<p class="ygI"><b>'+x.n+'</b><span>'+x.c.lab+'<br><small>'+x.w+'</small></span>'+dday(x.c)+'</p>').join('')+'<p class="ygN">그 달이 오면 아침 알림으로 일러 주겠네. (알림을 켜 두게)</p></div>':'')+

      '<div class="moreBox">'+
      bokHtml()+'<div class="bjWrap"><button type="button" class="bjGo">🧧 나만의 도깨비 부적 받기</button><div class="bjOut"></div></div>'+
      '<div class="hBtns"><button type="button" class="heroShare">이 풀이 카톡으로 보내기</button><button type="button" class="withGo">💌 친구한테 궁합 링크 보내기</button></div></div></div>';}
  // 핵심 세 가지를 맨 앞에: 오늘 운세 · 올해 운세 · 도깨비에게 묻기(나머지는 '더 보기'와 아래 메뉴로)
  // 첫 화면은 단순하게: 나머지는 눌러서 들어가는 화면(body.pgQa = 궁금한 것 목록, body.pgMore = 올해 이름·방망이·부적)
  const HMENU='<div class="hMenu"><button type="button" data-p="pgQa">🙋 궁금한 것 골라 보기 <b>›</b></button><button type="button" data-p="pgMore">🎁 올해 이름 · 방망이 · 부적 <b>›</b></button></div><div class="hMini"><button type="button" data-v="jm">✍️ 작명</button><button type="button" data-v="gh">💞 궁합</button><button type="button" data-v="dm">🌙 꿈해몽</button></div>';
  window.__pg=function(p){const B=document.body;B.classList.remove('pgQa','pgMore');if(p)B.classList.add(p);window.scrollTo(0,0);};
  document.addEventListener('click',e=>{const v=e.target.closest('.hMini button');if(v){const t=$('mode').querySelector('button[data-v="'+v.dataset.v+'"]');if(t)t.click();window.scrollTo(0,0);return;}const m=e.target.closest('.hMenu button');if(m){window.__pg(m.dataset.p);return;}if(e.target.closest('.pgBack'))window.__pg(null);});
  const CORE3='<div class="core3"><button type="button" data-c="il"><i>☀️</i><b>오늘 운세</b><small>오늘 하루 한 줄</small></button><button type="button" data-c="sin"><i>🎊</i><b>올해 운세</b><small>좋은 달·조심할 달</small></button><button type="button" data-c="ask"><i>👹</i><b>도깨비에게 묻기</b><small>궁금한 걸 바로</small></button></div>';
  document.addEventListener('click',e=>{const b=e.target.closest('.core3 button');if(!b||!base)return;const c=b.dataset.c;
    if(c==='ask'){window.__pg('pgQa');const i=document.querySelector('.qaI[data-k=ask]');if(i&&!i.classList.contains('open'))i.querySelector('.qaQ').click();setTimeout(()=>{const q=$('askQ');if(q){q.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>q.focus({preventScroll:true}),350);}},150);return;}
    if(c==='il'){const n=new Date(),P=v=>String(v).padStart(2,'0');$('ild').value=n.getFullYear()+'-'+P(n.getMonth()+1)+'-'+P(n.getDate());}
    const m=$('mode').querySelector('button[data-v="'+c+'"]');if(m)m.click();
    setTimeout(()=>{const h=[...document.querySelectorAll('#out h2')].find(x=>x.offsetParent);(h||$('out')).scrollIntoView({behavior:'smooth',block:'start'});},250);});
  // 올해 운세 맨 위: 그해만의 성격 카드(띠·한 해 별명·별점·다른 해와 달라지는 점) — 올해와 내년이 확실히 달라 보이게
  const YKEY={財:['거두는 해','돈과 실속을 거둬들이는'],官:['올라서는 해','자리와 이름이 올라서는'],父:['다지는 해','문서·공부로 바탕을 다지는'],孫:['펼치는 해','새 일과 재능을 펼치는'],兄:['어울리는 해','사람과 어울려 판을 키우는'],鬼:['버티는 해','몸과 마음을 지키며 버티는'],世:['나를 세우는 해','내 중심을 바로 세우는']};
  const YCOL={甲:'푸른',乙:'푸른',丙:'붉은',丁:'붉은',戊:'누런',己:'누런',庚:'흰',辛:'흰',壬:'검은',癸:'검은'},YANI={子:'쥐',丑:'소',寅:'호랑이',卯:'토끼',辰:'용',巳:'뱀',午:'말',未:'양',申:'원숭이',酉:'닭',戌:'개',亥:'돼지'};
  function yearSum(Y){const r=base,rs=sinsu(yearGZ(Y)),yi=Haeseok.yearly(rs,r.input.sex,Y-r.input.y+1);const q=(yi.out.hangPal&&rs.lqH[yi.out.hangPal])||'世';
    const sc=chartScore(r,'gen').s*0.35+chartScore(rs,'gen').s*0.65,gi=grade(sc);const f={};for(const t of ['money','promo','people','health'])f[t]=scoreOf(t,Y);return {Y,gz:yearGZ(Y),q,gi,sc,f,A:ARCH[q]||ARCH.世};}
  window.__yearSum=yearSum;window.__yearCard=Y=>{try{const now=new Date().getFullYear(),o=Y===now?Y+1:Y-1,a=yearSum(Y),b=yearSum(o);
    const FN={money:'💰 돈',promo:'💼 일',people:'🤝 사람',health:'🌿 몸'};
    const rows=Object.keys(FN).map(t=>{const d=a.f[t]-b.f[t];const c=d>=0.25?['up','▲ '+(Y>o?'좋아지네':'더 좋네')]:d<=-0.25?['dn','▼ '+(Y>o?'한풀 꺾이네':'덜하네')]:['eq','― 비슷하네'];return '<p class="ycR '+c[0]+'"><span>'+FN[t]+'</span><b>'+c[1]+'</b></p>';}).join('');
    const K=YKEY[a.q]||YKEY.世,st=5-a.gi,FW={money:'돈',promo:'일',people:'사람',health:'몸'},ups=[],dns=[];
    for(const t of Object.keys(FW)){const d=a.f[t]-b.f[t];if(d>=0.25)ups.push(FW[t]);else if(d<=-0.25)dns.push(FW[t]);}
    const L=a=>a.join('·'),IG=a=>L(a)+jo(L(a),'이','가'),EN=a=>L(a)+jo(L(a),'은','는');let cmp;
    if(Y===now){cmp=ups.length&&dns.length?'<b>올해는 내년보다 '+IG(ups)+' 낫고, '+EN(dns)+' 내년이 더 낫네.</b> '+ups[0]+' 쪽 일은 올해 해치우게.':
      ups.length?'<b>올해는 내년보다 '+IG(ups)+' 낫네.</b> 올해 '+ups[0]+' 쪽 일은 미루지 말고 해치우게.':
      dns.length?'<b>올해는 '+K[1].replace(/는$/,'는')+' 해일세.</b> '+EN(dns)+' 내년이 더 나으니, 그쪽 큰일은 내년으로 미루게.':'<b>올해와 내년이 큰 차이 없이 이어지네.</b> 꾸준함이 이기는 때일세.';}
    else{cmp=ups.length&&dns.length?'<b>'+Y+'년은 '+IG(ups)+' 좋아지고, '+EN(dns)+' 한풀 꺾이는 해일세.</b> '+ups[0]+'에 힘을 싣되 '+dns[0]+jo(dns[0],'은','는')+' 무리하지 말게.':
      ups.length?'<b>'+Y+'년은 '+IG(ups)+' 좋아지는 해일세.</b> 그해엔 '+ups[0]+' 쪽을 밀어붙이게.':
      dns.length?'<b>'+Y+'년은 '+IG(dns)+' 한풀 꺾이는 해일세.</b> 크게 벌이기보다 '+dns[0]+'부터 지키게.':'<b>'+Y+'년은 '+o+'년과 큰 차이 없이 이어지는 해일세.</b>';}
    return '<div class="yCard"><p class="ycY">'+Y+'년 · '+(YCOL[a.gz[0]]||'')+' '+(YANI[a.gz[1]]||'')+'의 해 <small>('+a.gz+')</small></p>'+
      '<p class="ycK">'+K[0]+'</p><p class="ycN">'+K[1].replace(/는$/,'는 해')+'</p>'+
      '<p class="ycS">'+'★'.repeat(st)+'<i>'+'☆'.repeat(5-st)+'</i></p>'+
      '<p class="ycC">'+cmp+'</p><p class="ycH">'+(Y===now?'내년('+o+')':o+'년')+'과 견주면</p>'+rows+'</div>';}catch(e){console.error(e);return '';}};
  // ── 결혼 시기·상대 바람기: 도화(桃花)·홍염(紅艶)이 드는 해로 보기(앞으로 10년) ──
  const TAOH={寅:'卯',午:'卯',戌:'卯',申:'酉',子:'酉',辰:'酉',巳:'午',酉:'午',丑:'午',亥:'子',卯:'子',未:'子'};
  const HONGY={甲:'午',乙:'申',丙:'寅',丁:'未',戊:'辰',己:'辰',庚:'戌',辛:'酉',壬:'子',癸:'申'};
  function peach(r){const yb=r.pillars[0][1],db=r.pillars[2][1],dg=r.pillars[2][0];const T=[...new Set([TAOH[yb],TAOH[db]])],H=HONGY[dg];
    const natal=r.pillars.reduce((n,p)=>n+(T.includes(p[1])?1:0)+(p[1]===H?1:0),0);const N0=new Date(),Y0=N0.getFullYear()+(N0.getMonth()>=9?1:0),years=[];
    for(let Y=Y0;Y<Y0+5;Y++){const b=yearGZ(Y)[1],tags=[];if(T.includes(b))tags.push('도화');if(b===H)tags.push('홍염');years.push({Y,age:Y-r.input.y+1,b,tags});}
    return {T,H,natal,years};}
  const TAGW={도화:'🌸 인기 오르는 해',홍염:'💋 끌림 강한 해'};
  const wrapQA=(q,body)=>'<div class="bub me">'+q+'</div><div class="bub dk pk"><span class="av"></span><div>'+body+'</div></div>';
  const yrChips=(L,hi)=>'<div class="pyRow">'+L.map(y=>'<span class="py'+(y.tags.length?' on':'')+(hi&&hi.includes(y.Y)?' hi':'')+'"><b>'+y.Y+'</b><small>'+y.age+'세</small><i>'+(y.tags.map(t=>t==='도화'?'🌸':'💋').join('')||'·')+'</i></span>').join('')+'</div>';
  window.__marryHtml=()=>{try{const r=base,P=peach(r),age=ageNow(r),cx=lifeCtx(r.input,age),wed=cx.married&&!cx.single;
    const HC=MR.calc(r).hc;const L=P.years.map(y=>{let v=0;try{v=scoreOf('marry',y.Y);}catch(e){}const hp=HC.some(z=>z.Y===y.Y&&z.k==='합');return {...y,hap:hp,v:v+y.tags.length*0.6+(hp?0.4:0)};});
    const best=L.slice().sort((a,b)=>b.v-a.v).slice(0,2).sort((a,b)=>a.Y-b.Y),b0=best[0];
    const why=y=>(y.hap?'짝을 맺는 기운이 들어오고, ':'')+(y.tags.length?y.tags.map(t=>t==='도화'?'이성 인기가 확 오르고':'서로 끌림이 강해지고').join(', ')+' 결혼운이 받쳐 주네.':'결혼운(인연·문서 기운)이 받쳐 주네.');
    let h='<p class="dkOpen">'+(wed?'짝이 있으니 부부 정이 새로 붙는 해를 짚어 보지.':'결혼 시기라… 인연이 들어오는 해를 짚어 보지.')+'</p>';
    h+='<p class="ansV">💍 <b>'+b0.Y+'년('+b0.age+'세)</b>'+(wed?'에 부부 사이가 제일 뜨거워지네.':'이 제일 유력하네.')+(best[1]?' 다음은 <b>'+best[1].Y+'년('+best[1].age+'세)</b>일세.':'')+'</p>';
    h+='<p>🔍 <b>왜냐면</b> '+b0.Y+'년엔 '+why(b0)+'</p>';
    if(b0.Y<=new Date().getFullYear()+1){try{const m=monthsFor('marry').best;if(m)h+='<p>📅 날로 치면 <b>'+m.lab+'</b>이 좋네.</p>';}catch(e){}}
    h+='<p>'+(wed?(P.natal>=2?'🌸 타고나길 밖에서 인기가 많으니, 배우자에게 먼저 마음을 표현하면 집안이 더 화목하네.':'🌸 바깥 유혹은 적은 사주라, 집안에 정을 쏟을수록 복이 붙네.'):P.natal>=2?'🌸 타고나기를 <b>이성 인기가 많은 사람</b>일세. 사람이 많이 오니 고르는 눈이 중요하네.':P.natal===1?'🌸 때가 오면 인연이 자연스럽게 닿네.':'🌸 저절로 오기보다 <b>소개·모임 같은 다리</b>로 인연이 오네. 그해엔 사람 모이는 자리에 꼭 나가게.')+'</p>';
    h+='<p class="pyH">앞으로 5년 · 🌸 인기 오르는 해 💋 끌림 강한 해</p>'+yrChips(P.years,best.map(x=>x.Y));
    h+='<p class="hanSu">💡 <b>도깨비의 한 수</b> '+(wed?'그해엔 둘만의 여행이나 기념일을 꼭 챙기게.':b0.Y+'년엔 소개 자리를 거절하지 말게. 그해 만난 사람을 눈여겨보게.')+'</p>';
    return softTone(wrapQA('나는 언제 결혼해?',h));}catch(e){console.error(e);return '<p class="note">지금은 풀 수 없네.</p>';}};
  // 상대 사주: 궁합에 넣은 상대를 같이 씀(localStorage hongmyeongguk.partner)
  const PKEY='hongmyeongguk.partner',pGet=()=>{try{return JSON.parse(localStorage.getItem(PKEY)||'null');}catch(e){return null;}};
  function partnerBase(p){let y=p.y,m=p.m,d=p.d;if(p.cal&&p.cal!=='S'){const s=Lunar.fromYmd(y,p.cal==='LL'?-m:m,d).getSolar();y=s.getYear();m=s.getMonth();d=s.getDay();}
    const [hh,mi]=(p.t||'12:00').split(':').map(Number),ad=autoAdjust(y,m,d),r=Gimun.calc(Solar,y,m,d,hh,mi,{adjust:ad.a});r.input={y,m,d,h:hh,mi,name:p.name||'',sex:p.sex||'F',adj:ad};return r;}
  function pForm(p){const Y0=new Date().getFullYear();p=p||{};const o=(a,b,s)=>{let h='';for(let i=a;s>0?i<=b:i>=b;i+=s)h+='<option value="'+i+'">'+i+'</option>';return h;};
    return '<div class="pForm"><p class="pfH">상대 생일을 넣어 주게 (양력)</p><input class="pfN" placeholder="이름·호칭 (예: 남편, 그 사람)" maxlength="10" value="'+escH(p.name||'')+'">'+
      '<div class="seg pfS"><button type="button" data-v="M"'+(p.sex==='M'?' class="on"':'')+'>🙋‍♂️ 남</button><button type="button" data-v="F"'+(p.sex!=='M'?' class="on"':'')+'>🙋‍♀️ 여</button></div>'+
      '<div class="ymd"><select class="pfY"><option value="">년</option>'+o(Y0,1920,-1)+'</select><select class="pfM"><option value="">월</option>'+o(1,12,1)+'</select><select class="pfD"><option value="">일</option>'+o(1,31,1)+'</select></div>'+
      '<div class="ymd"><select class="pfT"><option value="">❓ 시 모름</option>'+['🐭 자시','🐮 축시','🐯 인시','🐰 묘시','🐲 진시','🐍 사시','🐴 오시','🐑 미시','🐵 신시','🐔 유시','🐶 술시','🐷 해시'].map((z,i)=>'<option value="'+i+'">'+z+'</option>').join('')+'</select></div>'+
      '<p class="pfErr"></p><button type="button" class="pfSave">이 사람으로 보기</button></div>';}
  window.__cheatHtml=(edit)=>{try{const p=pGet();const q='상대 바람기, 언제 조심할까?';
    if(!p||edit)return wrapQA(q,'<p class="dkOpen">상대 사주를 펴 봐야 알지. 생일을 넣어 주게.</p>'+pForm(p));
    const pr=partnerBase(p),P=peach(pr),nm=p.name||'상대',keep=base;let lv={};try{base=pr;for(const y of P.years){try{lv[y.Y]=scoreOf('love',y.Y);}catch(e){}}}finally{base=keep;}
    const R=P.years.map(y=>({...y,risk:y.tags.length+((lv[y.Y]||0)>=1.42?0.5:0)})).filter(y=>y.risk>=1).sort((a,b)=>b.risk-a.risk||a.Y-b.Y);
    let h='<p class="dkOpen">'+escH(nm)+jo(nm,'이','가')+' 한눈팔기 쉬운 때라… 어디 보자.</p>';
    if(R.length){const r0=R[0];h+='<p class="ansV">💔 <b>'+r0.Y+'년('+r0.age+'세)</b>에 유혹이 제일 많아지네.'+(R[1]?' 그다음은 <b>'+R[1].Y+'년</b>일세.':'')+'</p>';
      h+='<p>🔍 <b>왜냐면</b> 그해엔 '+r0.tags.map(t=>t==='도화'?'이성이 먼저 다가오고':'남모르는 끌림이 생기기 쉽고').join(', ')+' 바깥 모임이 늘기 쉽네.</p>';}
    else h+='<p class="ansV">💚 <b>앞으로 5년은 도화·홍염이 크게 들지 않네.</b> 한눈팔 기운은 약한 편일세.</p>';
    h+='<p>'+(P.natal>=2?'🌸 '+escH(nm)+jo(nm,'은','는')+' 타고나길 <b>이성 인기가 많은 사람</b>일세. 평소 다정한 말 한마디가 제일 큰 단속일세.':'🌸 '+escH(nm)+jo(nm,'은','는')+' 본디 <b>한 사람만 보는 쪽</b>에 가깝네.')+'</p>';
    h+='<p class="pyH">'+escH(nm)+' · 앞으로 5년 🌸 인기 오르는 해 💋 끌림 강한 해</p>'+yrChips(P.years,R.slice(0,2).map(x=>x.Y));
    h+='<p class="note">※ 바람을 핀다는 뜻이 아니라, 이성 유혹과 바깥 모임이 많아지는 때라는 뜻일세. 의심보다 둘만의 시간을 늘리는 게 제일 좋은 처방일세.</p>';
    h+='<p class="hanSu">💡 <b>도깨비의 한 수</b> '+(R.length?R[0].Y+'년엔 함께하는 취미나 여행을 하나 만들게. 늦은 술자리가 잦아지면 그때가 신호일세.':'지금처럼 서로 챙기면 되네. 기념일만 잊지 말게.')+'</p><button type="button" class="pfEdit">상대 바꾸기</button>';
    return softTone(wrapQA(q,h));}catch(e){console.error(e);return '<p class="note">지금은 풀 수 없네.</p>';}};
  document.addEventListener('click',e=>{const t=e.target,A=t.closest('.qaA');if(!A)return;
    const sb=t.closest('.pfS button');if(sb){sb.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===sb));return;}
    if(t.closest('.pfEdit')){A.innerHTML=window.__cheatHtml(true);return;}
    if(t.closest('.pfSave')){const q=c=>A.querySelector(c),er=q('.pfErr');const y=+q('.pfY').value,m=+q('.pfM').value,d=+q('.pfD').value,tz=q('.pfT').value;
      if(!(y&&m&&d)){er.textContent='생년월일을 골라 주게.';return;}if(new Date(y,m-1,d).getMonth()!==m-1){er.textContent='그런 날짜는 없네.';return;}
      const P2=v=>String(v).padStart(2,'0'),mid=tz===''?'':(+tz===0?30:+tz*120),a=autoAdjust(y,m,d).a,mm=mid===''?'':(((mid-a)%1440)+1440)%1440;
      const p={name:q('.pfN').value.trim(),y,m,d,cal:'S',t:mm===''?'':P2(Math.floor(mm/60))+':'+P2(mm%60),sex:q('.pfS button.on').dataset.v};
      try{localStorage.setItem(PKEY,JSON.stringify(p));}catch(_){}A.innerHTML=window.__cheatHtml();}});
  // ── 사주 명리로 한 번 더(두 술법 비교)·집과 터·가족 관계 ──
  const LQG={財:'재성',官:'관성',鬼:'관성',父:'인성',孫:'식상',兄:'비겁',世:'비겁'};
  const GMEAN={비겁:'내 힘·사람',식상:'재능·새 일',재성:'돈·실속',관성:'일·자리',인성:'문서·배움'};
  const MANYW={비겁:'자존심과 추진력이 세서 남 밑보다 내 판이 맞네.',식상:'말과 손재주가 넘쳐 표현하는 일로 먹고사네.',재성:'돈 냄새를 잘 맡아 장사·셈에 밝네.',관성:'책임감이 커서 조직에서 믿음을 얻지만 짐도 많이 지네.',인성:'생각과 배움이 깊어 자격·문서로 자리를 잡네.'};
  const NONEW={비겁:'혼자 버티는 힘이 약하니 든든한 동료를 곁에 두게.',식상:'속마음을 잘 안 드러내니 말로 표현하는 연습이 복이 되네.',재성:'셈보다 마음이 먼저인 사람이라, 손해를 봐도 사람을 남기네.',관성:'얽매이는 걸 싫어하니 내 방식대로 하는 일이 맞네.',인성:'책보다 몸으로 부딪혀 배우는 쪽이 빠르네.'};
  function mrCmp(){const r=base,m=MR.calc(r);let x=null;try{x=Haeseok.interpret(r,r.input.sex,ageNow(r));}catch(e){}
    const gy=x&&LQG[x.yong],agreeUse=gy&&m.useful.includes(gy),agreeStr=x&&((x.strong!=='weak')===m.strong);
    const Y=new Date().getFullYear();let yq=null;try{yq=LQG[yearSum(Y).q];}catch(e){}const ym=MR.grp(m.dg,yearGZ(Y)[0]);
    return {m,x,gy,agreeUse,agreeStr,yq,ym,Y,sameYear:yq&&yq===ym};}
  window.__mrLine=()=>{try{const c=mrCmp();return c.sameYear?'🤝 어느 쪽으로 봐도 올해는 <b>'+GMEAN[c.ym]+'</b> 쪽 해일세.':'';}catch(e){return '';}};
  window.__mrHtml=()=>{try{const c=mrCmp(),m=c.m,KO=MR.KO;let h='<p class="dkOpen">기문둔갑에 더해, 사주 명리로도 한 번 더 짚어 보세.</p>';
    h+='<p class="ansV">'+({봄:'🌱',여름:'☀️',가을:'🍂',겨울:'❄️'})[m.season]+' 자네는 <b>'+m.season+'에 태어난 '+m.dg+m.de+'('+m.pers+')</b>일세.</p>';
    h+='<p>🌡️ <b>조후(寒暖燥濕)</b> '+m.need[1]+'. 그래서 <b>'+m.color+'</b> 빛과 <b>'+m.dir+'</b>이 자네를 돕네.</p>';
    h+='<p>⚖️ '+(m.strong?'<b>신강(身强)</b> 사주일세. 기운이 넘쳐 스스로 길을 내니, 일을 벌이고 나눠 쓸수록 커지네.':'<b>신약(身弱)</b> 사주일세. 혼자보다 사람·문서·배움의 도움을 받을 때 크게 되네.')+'</p>';
    if(m.many.length)h+='<p>📈 <b>많은 십성 · '+m.many.join('·')+'</b> '+m.many.map(k=>MANYW[k]).join(' ')+'</p>';
    if(m.none.length)h+='<p>📉 <b>없는 십성 · '+m.none.join('·')+'</b> '+m.none.map(k=>NONEW[k]).join(' ')+'</p>';
    if(m.allY)h+='<p>☯️ 여덟 글자가 모두 양(陽)인 <b>양팔통(陽八通)</b>일세! 밀어붙이는 힘이 커서 크게 이루는 사주라, 브레이크 하나만 챙기게.</p>';
    if(m.allN)h+='<p>☯️ 여덟 글자가 모두 음(陰)인 <b>음팔통(陰八通)</b>일세! 겉은 조용해도 마음먹은 건 끝까지 해내는 뚝심이 있네.</p>';
    const ch=m.hc.find(z=>z.k==='충'),hp=m.hc.find(z=>z.k==='합');
    if(ch||hp)h+='<p>🔄 나의 자리(일지)에 '+[hp&&'<b>합(合)</b>이 드는 <b>'+hp.Y+'년</b>은 인연·계약이 맺어지기 쉽고',ch&&'<b>충(沖)</b>이 드는 <b>'+ch.Y+'년</b>은 이사·이동·자리 변화가 생기기 쉽네'].filter(Boolean).join(', ')+(ch?'.':'네.')+'</p>';
    h+='<div class="mrCmp"><b>🤝 두 술법 견주기</b>'+
      (c.gy?'<p>'+(c.agreeUse?'<b>같은 말을 하네!</b> 기문의 용신('+c.x.yong+')도, 사주의 '+(m.strong?'신강':'신약')+' 풀이도 <b>'+GMEAN[c.gy]+'</b> 기운이 자네를 살린다고 하네.':'기문은 <b>'+GMEAN[c.gy]+'</b>, 사주는 <b>'+m.useful.map(k=>GMEAN[k]).join('·')+'</b> 기운을 짚네. 둘 다 챙기면 빈틈이 없네.')+'</p>':'')+
      (c.yq?'<p>올해는 '+(c.sameYear?'<b>두 술법 모두 '+GMEAN[c.ym]+'</b> 쪽을 가리키네. 믿고 밀어도 되네.':'기문은 <b>'+GMEAN[c.yq]+'</b>, 사주는 <b>'+GMEAN[c.ym]+'</b> 쪽일세.')+'</p>':'')+'</div>';
    h+='<p class="hanSu">💡 <b>도깨비의 한 수</b> 지갑이나 휴대폰 덮개를 <b>'+m.color.split('·')[0]+'</b>으로 바꿔 보게. 모자란 기운을 늘 몸에 지니는 셈일세.</p>';
    return softTone(wrapQA('사주 명리로도 한 번 더 봐 줘',h));}catch(e){console.error(e);return '<p class="note">지금은 풀 수 없네.</p>';}};
  window.__homeHtml=()=>{try{const r=base,m=MR.calc(r),Y=new Date().getFullYear(),[lq]=topicLq('move');
    const yrs=[Y,Y+1].map(y=>{let v=0;try{v=scoreOf('move',y);}catch(e){}return {y,v};});const rs=sinsu(yearGZ(Y));
    const ps=[1,2,3,4,6,7,8,9].map(p=>[p,pScore(rs,p,'move')+(lq.includes(rs.lqH[p])?0.5:0)]).sort((a,b)=>b[1]-a[1]);const gd=ps.filter(x=>x[1]>0.5).slice(0,2).map(([p])=>dirOf(p));
    const home=(()=>{try{return localStorage.getItem('hongmyeongguk.home')||'';}catch(e){return '';}})();
    const W=v=>v>=1.42?'아주 좋네':v>=0.95?'좋네':v>=0.37?'무난하네':'조금 쉬어 가는 해일세';
    let h='<p class="dkOpen">집과 터 얘기라… 어디 보자.</p>';
    h+='<p class="ansV">🏡 '+Y+'년 집·이사운은 <b>'+W(yrs[0].v)+'</b>. '+(Y+1)+'년은 <b>'+W(yrs[1].v)+'</b>.</p>';
    h+='<p>🧭 올해 좋은 방향은 <b>'+(gd.length?gd.join('·'):'두루 무난')+'</b>일세.';
    if(home&&gd.length&&window.__placeOf){const near=Object.keys({서울:1,인천:1,수원:1,대전:1,세종:1,청주:1,천안:1,전주:1,광주:1,대구:1,부산:1,울산:1,창원:1,포항:1,강릉:1,춘천:1,원주:1,제주:1}).filter(c=>c!==home&&gd.includes((window.__placeOf(home+'에서 '+c+' 이사')||{}).dir)).slice(0,3);
      h+=' '+home+' 기준으로는 '+(near.length?'<b>'+near.join('·')+'</b> 쪽일세.':'가까운 동네 안에서 그 방향을 고르게.');}
    else if(!home)h+=' (도깨비 대화 아래 <b>지금 사는 곳</b>을 골라 두면 도시까지 짚어 주지.)';
    h+='</p><p>🏠 <b>자네와 맞는 터</b>는 '+PAL8[sePal(r)].h+'일세.';
    h+='</p><p>🎨 '+m.dir+'과 '+m.color+' 빛이 자네 기운을 돕네. 집 안 '+m.dir.replace(/\(.*\)/,'')+' 자리에 '+m.color.split('·')[0]+' 소품을 두게.</p>';
    const ch=m.hc.find(z=>z.k==='충');if(ch)h+='<p>🔄 <b>'+ch.Y+'년</b>엔 이사할 일이 생기기 쉽네.</p>';
    h+='<p class="hanSu">💡 <b>도깨비의 한 수</b> 이사 날은 손 없는 날보다 <b>자네에게 좋은 날</b>이 먼저일세. 도깨비한테 "이사 언제 가면 좋아?" 하고 물어보게.</p>';
    return softTone(wrapQA('우리 집·터 운은?',h));}catch(e){console.error(e);return '<p class="note">지금은 풀 수 없네.</p>';}};
  window.__familyHtml=()=>{try{const r=base,m=MR.calc(r),F=r.input.sex==='F',c=m.cnt,Y=new Date().getFullYear();
    const R=[['인성','👵 어머니·윗사람'],['재성',F?'👴 아버지':'👴 아버지·💑 아내'],['관성',F?'💑 남편':'👶 자식'],['식상',F?'👶 자식':'🧑‍💼 아랫사람'],['비겁','👫 형제·친구']];
    const lv=n=>n>=3?'인연이 아주 깊네. 서로 힘이 되지만 그만큼 마음도 많이 쓰네.':n===2?'정이 두텁고 서로 기대는 사이일세.':n===1?'적당한 거리에서 오래 가는 사이일세.':'각자의 길을 존중하는 사이일세. 먼저 연락하면 정이 붙네.';
    let h='<p class="dkOpen">가족 얘기라… 타고난 가족 인연을 짚어 보지.</p>';
    const top=R.slice().sort((a,b)=>c[b[0]]-c[a[0]])[0];h+='<p class="ansV">👨‍👩‍👧 자네 집안에서 제일 끈끈한 인연은 <b>'+top[1].replace(/^\S+ /,'')+'</b>일세.</p>';
    h+='<div class="famL">'+R.map(([g,lab])=>'<p><b>'+lab+'</b><br>'+lv(c[g])+'</p>').join('')+'</div>';
    let cp=null,ck=null;try{cp=scoreOf('couple',Y);ck=scoreOf('child',Y);}catch(e){}
    if(cp!=null)h+='<p>🔍 올해는 '+(cp>=0.95?'부부 사이가 따뜻하고':'부부 사이는 말 한마디를 아끼면 편하고')+', '+(ck>=0.95?'자식 일엔 반가운 소식이 있네.':'자식 일은 지켜봐 주는 게 약일세.')+'</p>';
    h+='<p class="hanSu">💡 <b>도깨비의 한 수</b> 가족 생일을 <b>궁합</b>에 넣어 보게. 서로 어떻게 맞춰 가면 좋은지 짚어 주지.</p>';
    return softTone(wrapQA('가족 관계는 어때?',h));}catch(e){console.error(e);return '<p class="note">지금은 풀 수 없네.</p>';}};
  // 전체 풀이에 사주 명리를 녹이기: 질문마다 '📜 사주로 보면' 한두 줄
  window.__mrWeave=k=>{try{const r=base,m=MR.calc(r),F=r.input.sex==='F';const L=[];
    // 풀이끼리 말이 엇갈리지 않게: 힘(센/여린)·성격 바탕(世 오행)·돈 체질은 기문 풀이(Haeseok) 하나를 기준으로
    let X=null;try{X=Haeseok.interpret(r,r.input.sex,ageNow(r));}catch(e){}const stg=X?X.strong!=='weak':m.strong,cE=X&&X.seE,age=ageNow(r),Y0=new Date().getFullYear();
    const PERS={甲:'곧게 뻗는 큰 나무',乙:'어디서든 살아남는 풀꽃',丙:'환하게 비추는 한낮의 해',丁:'어둠을 밝히는 촛불',戊:'든든한 큰 산',己:'곡식을 키우는 논밭',庚:'단단한 바위',辛:'빛나는 보석',壬:'넓은 바다',癸:'촉촉한 단비'};
    const SEAH={봄:'봄 기운을 타고나 눈이 쉽게 피로해지니 일찍 자는 게 보약일세',여름:'더운 기운을 타고나 열이 위로 몰리기 쉬우니 혈압과 물 마시기를 챙기게',가을:'건조한 기운을 타고나 목·피부가 마르기 쉬우니 물을 자주 마시게',겨울:'찬 기운을 타고나 손발이 차고 몸이 굳기 쉬우니 늘 따뜻하게 하게'};
    const NEEDP={火:'따뜻하게 데워 주는 것',水:'열을 식혀 주는 것'};
    if(k==='sum'){L.push('🌱 자네는 '+m.season+'에 태어났고, '+(stg?'혼자서도 길을 내는 힘이 있는 사람이라 일을 벌일수록 커지네.':'좋은 사람의 도움을 받을 때 크게 되는 사람이라, 곁에 둘 사람을 잘 고르게.'));
      if(m.allY&&stg)L.push('🔥 타고난 기운이 밀어붙이는 쪽으로 쏠려 있어 크게 이루는 사람일세. 브레이크 하나만 챙기게.');
      if(m.allN&&cE!=='火')L.push('🌙 겉은 조용해도 마음먹은 건 끝까지 해내는 뚝심이 있는 사람일세.');
      const near=z=>z.Y>=Y0&&z.Y<=Y0+3,ch=m.hc.find(z=>z.k==='충'&&near(z)),hp=m.hc.find(z=>z.k==='합'&&near(z));if(ch||hp)L.push('📅 '+[hp&&'<b>'+hp.Y+'년</b>엔 좋은 인연·계약이 맺어지기 쉽고',ch&&'<b>'+ch.Y+'년</b>엔 이사나 자리 변화가 찾아오기 쉽네'].filter(Boolean).join(', ')+(ch?'.':'네.'));}
    if(k==='char'){ // 성격 바탕과 부딪히는 말은 뺌(속을 안 보이는 물 기운에 '표현이 넘친다', 드러나는 불 기운에 '속을 안 드러낸다' 같은 것)
      const mt=(X&&X.mType)||'',clash={식상:cE==='水'?'many':cE==='火'?'none':'',비겁:stg?'none':'many',재성:/굴리는|지키는/.test(mt)?'none':/기술/.test(mt)?'many':''};
      const mn=m.many.filter(x=>clash[x]!=='many'),nn=m.none.filter(x=>clash[x]!=='none');
      if(mn.length)L.push('📈 타고나기를 '+mn.map(x=>MANYW[x]).join(' '));if(nn.length)L.push('📉 '+nn.map(x=>NONEW[x]).join(' '));}
    // 돈 체질은 기문 풀이 한 가지로만 말함(사주 명리 줄은 겹치거나 엇갈려서 뺌)
    if(k==='love'){const sp=F?'관성':'재성',n=m.cnt[sp];L.push('💕 '+(n>=3?'이성 인연이 많은 편이라, 한 사람에게 마음을 모으는 게 복일세.':n===0?'늦게 만나도 오래 가는 인연일세. 서두르지 않는 게 좋네.':'한 사람과 깊이 가는 인연일세.')+' 자식과는 '+(m.cnt[F?'식상':'관성']>=2?'정이 두터워 자식 덕을 보네.':'친구처럼 편하게 지내는 사이일세.'));}
    if(k==='health'){const kp=palOfLQ(r,'鬼'),KP=PAL8[kp];if(KP)L.push('🩺 몸에서 약한 곳은 <b>'+KP.b+'</b>이니 먼저 챙기게.');L.push('🌡️ '+SEAH[m.season]+'.');}
    if(k==='lucky')L.push('🍀 자네한테는 '+NEEDP[m.need[0]]+'이 복이 되네. <b>'+m.color+'</b> 색과 <b>'+m.dir+'</b>이 자네를 돕네.');
    return L;}catch(e){return [];}};
  // 직업: 가장 맞는 묶음에서 딱 3개만(타고난 자리·오행 분야와 겹치는 것 먼저) + 이유 한 줄
  const JWHY={관성:'규칙 있는 조직에서 인정받을 때 힘이 나는 사람이라 그렇네.',인성:'배우고 익힌 걸 나누며 인정받는 사람이라 그렇네.',식상:'손재주와 말솜씨로 먹고사는 사람이라 그렇네.',재성:'돈 흐름을 읽고 굴리는 감각이 있는 사람이라 그렇네.',비겁:'남 밑보다 내 판에서 실력으로 승부하는 사람이라 그렇네.'};
  function jobTop3(r){const J=JOBS.pick(r),g=J.top[0],SPj=PAL8[sePal(r)],hint=SPj.j+' '+J.fields.join(' ');
    const list=J.G[g].j.slice(),hit=list.filter(x=>x.split(/[·\s]/).some(w=>w.length>=2&&hint.includes(w.replace(/(원|사|가|자|직원)$/,'').slice(0,2))));
    const out=[...new Set([...hit,...list])].slice(0,3);return {g,out,J};}
  window.__jobLines=()=>{try{const r=base,age=ageNow(r),T=jobTop3(r);
    const L=['💼 <b>딱 맞는 일</b>은 <b>'+T.out.join(' · ')+'</b>일세.','🔍 '+JWHY[T.g]];
    if(age>=55)L.push('🌿 지금 나이엔 이 경험을 살린 <b>자문·강의·소일거리</b>가 제일 복되네.');else if(age<=25)L.push('🎓 전공도 이쪽으로 고르면 길이 빨리 트이네.');
    return L;}catch(e){return [];}};
  // 직업 적합도: 흔한 직업 낱말 → 묶음(십성)·기운(오행)으로 맞는 정도 4단계
  const JOBKW=[[/의류|옷가게|옷 ?장사|패션|옷/,'재성','木','옷 장사'],[/소매|판매|가게|장사|편의점|마트|쇼핑몰|스마트스토어|온라인 ?판매|매장/,'재성','土','가게·판매'],
    [/식당|음식점|요식|카페|빵집|베이커리|술집|치킨/,'식상','火','식당·카페'],[/미용|헤어|네일|피부|메이크업|속눈썹/,'식상','火','미용'],[/디자인|디자이너|그림|웹툰|사진|영상|유튜브|방송|크리에이터/,'식상','火','디자인·영상'],
    [/개발자|프로그래머|코딩|IT|아이티/,'식상','火','개발'],[/학원|과외|강사|선생|교사|교수/,'인성','木','가르치는 일'],[/간호|요양|복지|돌봄|어린이집|보육|사회복지/,'인성','木','돌봄'],
    [/의사|약사|한의사|치과|물리치료/,'인성','金','의료'],[/상담|코칭|심리/,'인성','水','상담'],[/공무원|경찰|군인|소방|공기업|교도/,'관성','金','공무원·공기관'],
    [/회사원|직장인|사무직|대기업|중소기업|회사/,'관성','土','회사 일'],[/공인중개|중개사|부동산 ?중개|부동산 ?일|부동산업/,'재성','土','부동산 중개'],[/보험|영업|세일즈/,'재성','金','영업'],
    [/은행원|은행|금융권|증권사|회계|세무|경리/,'재성','金','돈 다루는 일'],[/무역|수출|수입|여행|관광|해외/,'재성','水','무역·여행'],[/운전|택시|화물|배달|물류|운송|택배/,'비겁','水','운전·물류'],
    [/건설|인테리어|목수|정비|공장|용접|전기|기술|설비/,'비겁','金','기술·현장'],[/농사|농업|귀농|원예|꽃집|화원/,'비겁','木','농사·꽃'],[/프리랜서|창업|사업|자영업/,'재성','火','내 사업']];
  const ELW={木:'자라고 꾸미는 일',火:'드러내고 보여 주는 일',土:'쌓고 이어 주는 일',金:'셈하고 다듬는 일',水:'흐르고 오가는 일'};
  window.__jobFit=q=>{try{q=q||'';if(/투자|매물|매매|팔릴|팔까|살까|사도|사야|집값|땅|코인|주식|이사|전세|월세/.test(q))return '';let hit=JOBKW.find(x=>x[0].test(q));let n,g,el;
    if(hit){n=hit[3];g=hit[1];el=hit[2];const all=JOBKW.filter(x=>x[0].test(q));if(all.some(x=>x[1]==='재성'&&x[3]==='가게·판매')&&all.some(x=>x[2]==='木'&&x[3]==='옷 장사')){g='재성';el='木';}
      const src=hit[0].source,mw=q.match(new RegExp('[가-힣A-Za-z]*(?:'+src+')[가-힣A-Za-z]*'));if(mw){let w=mw[0].replace(/(이라면|이면|이랑|에서|으로|이나|라면|하는|할|은|는|이|가|을|를|도|면|로|랑)$/,'');if(w.length>=2&&w.length<=10)n=w;}}
    else{const h2=JOBS.find(q);if(!h2)return '';n=h2[0];g=h2[1];el='';}
    const r=base,J=JOBS.pick(r),m=MR.calc(r),rank=J.top.indexOf(g);
    let sc=(rank===0?2:rank===1?1:m.cnt[g]>=1?0.5:0)+(el&&(el===m.de||el===m.need[0])?1:0);
    const JSTR={관성:'성실함과 책임감',인성:'배움과 꼼꼼함',식상:'손재주와 말솜씨',재성:'돈 감각',비겁:'추진력과 뚝심'},T3=jobTop3(r),top3=T3.out.join(', '),ew=el?' '+n+jo(n,'은','는')+' '+ELW[el]+'인데, '+(el===m.de||el===m.need[0]?'자네 타고난 기운과 맞아 오래 해도 지치지 않네.':'자네 타고난 기운과는 결이 조금 다르네.'):'';
    return sc>=3?'💼 <b>'+n+jo(n,'이면','면')+' 딱 맞는 일일세!</b>'+ew+' '+JWHY[g]:
      sc>=2?'💼 <b>'+n+jo(n,'은','는')+' 잘 맞는 편일세.</b>'+ew+' '+JWHY[g]:
      sc>=1?'💼 <b>'+n+jo(n,'도','도')+' 해 볼 만하네.</b>'+ew+' 다만 자네한테 제일 맞는 건 <b>'+top3+'</b> 쪽이니, 그 장점을 섞으면 더 잘되네.':
      '💼 <b>'+n+jo(n,'은','는')+' 자네한테 딱 맞는 쪽은 아니네.</b>'+ew+' 자네한테 딱 맞는 건 <b>'+top3+'</b> 쪽일세. 그래도 하고 싶다면 자네 장점인 <b>'+JSTR[T3.g]+'</b>를 살린 방식으로 하면 해낼 수 있네.';}catch(e){return '';}};
  window.__scoreOf=(t,Y)=>{try{return scoreOf(t,Y);}catch(e){return null;}};
  window.__heroHtml=()=>{try{return softTone(heroHtml());}catch(e){console.error(e);return '';}};
  // 공유용 그림(1080×1350)
  async function heroImage(){
    const d=heroData;if(!d)return null;const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    g.fillStyle='#0b0b0f';g.fillRect(0,0,W,H);g.strokeStyle='#ffc93c';g.lineWidth=4;g.strokeRect(30,30,W-60,H-60);
    const img=await new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src='img/art/'+d.k+'.jpg';});
    const F='"Pretendard Variable","Noto Sans KR",sans-serif';g.textAlign='center';
    g.fillStyle='#ff4b3a';g.font='700 40px '+F;g.fillText('도깨비 사주 · '+d.Y+'년 운세',W/2,110);
    if(img){const k=Math.min((W-160)/img.width,580/img.height),iw=img.width*k,ih=img.height*k;g.drawImage(img,(W-iw)/2,150+(580-ih)/2,iw,ih);}
    g.fillStyle='#ffffff';g.font='400 40px '+F;g.fillText((d.name?d.name+', ':'')+d.Y+'년의 자네는',W/2,800);
    g.fillStyle='#ffc93c';g.font='700 66px '+F;wrap(g,d.nick,W/2,890,W-140,80);
    g.fillStyle='#e8e2d6';g.font='400 38px '+F;wrap(g,'“'+d.punch+'”',W/2,1060,W-160,54);
    g.fillStyle='#ff4b3a';g.font='700 34px '+F;g.fillText('나도 보기 → shtelpjh2000-lgtm.github.io/saju',W/2,1250);
    return c;}
  function wrap(g,t,x,y,mw,lh){const w=[...t];let line='',yy=y;for(const ch of w){if(g.measureText(line+ch).width>mw&&line){g.fillText(line,x,yy);line=ch;yy+=lh;}else line+=ch;}g.fillText(line,x,yy);}
  async function heroShare(){
    const c=await heroImage();if(!c)return;await shareCanvas(c,'방망이 도깨비가 그러는데 올해 나는 「'+heroData.nick+'」래. 너는? https://shtelpjh2000-lgtm.github.io/saju/');}
  async function shareCanvas(c,txt,fname){fname=fname||'dokkaebi-saju.jpg';
    const C=window.Capacitor;
    try{
      if(C&&C.isNativePlatform&&C.isNativePlatform()){const FS=(C.Plugins&&C.Plugins.Filesystem)||C.registerPlugin('Filesystem');const SH=(C.Plugins&&C.Plugins.Share)||C.registerPlugin('Share');
        const w=await FS.writeFile({path:fname,data:c.toDataURL('image/jpeg',.88).split(',')[1],directory:'CACHE'});
        await SH.share({title:'도깨비 사주',text:txt,files:[w.uri],dialogTitle:'카톡으로 보내기'});return;}
      const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));const f=new File([blob],fname,{type:'image/jpeg'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:txt});return;}
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();a.remove();
    }catch(e){if(e&&e.name!=='AbortError')console.warn(e);}
  }
  document.addEventListener('click',e=>{if(e.target.closest('.heroShare'))heroShare();});
  // ── ① 도깨비가 지난 일을 맞히는 첫마디(지난 12달 중 각 일이 가장 약했던 달) ──
  let pastL=[];
  const SEASON=m=>m>=3&&m<=5?'봄':m>=6&&m<=8?'여름':m>=9&&m<=11?'가을':'겨울';
  const PAST={money:['돈 문제로 속 끓인 일','목돈이 빠져나가 속상했던 일'],promo:['일이나 자리 문제로 마음고생한 일','하던 일이 막혀 답답했던 일'],
    people:['가까운 사람 때문에 서운했던 일','믿었던 사람한테 마음 상한 일'],health:['몸이 무겁고 유난히 지쳤던 일','잔병치레로 고생한 일']};
  // 지난 일: 작년·재작년 신수국의 行年(그해 큰일 자리)에 앉은 육친으로 짚기(기문 규칙)
  const PASTQ={財:['돈이 크게 들고 나는 일로 바빴던','목돈 쓸 일이 생겨 마음 졸인'],官:['일·자리 문제로 마음고생한','윗사람·조직 일로 속 끓인'],鬼:['몸이 무겁고 압박받던','몸이나 마음이 많이 지쳤던'],
    兄:['돈이 새거나 가까운 사람과 부딪힌','경쟁하느라 신경이 곤두섰던'],父:['문서·집·계약 일로 분주했던','집이나 서류 문제로 발품 판'],孫:['자식이나 새 일로 신경 쓴','새로 벌인 일로 정신없던'],世:['내 문제로 혼자 끙끙 앓던','스스로를 돌아보며 갈팡질팡하던']};
  // 하반기(7월~)에는 올해도 이미 많이 지나갔으니 올해·작년을, 상반기에는 작년·재작년을 짚는다
  function pastList(){const now=new Date(),Y=now.getFullYear(),r=base,o=[];
    const YRS=now.getMonth()>=6?[[0,'올해'],[1,'작년']]:[[1,'작년'],[2,'재작년']];
    for(const [dy,lab] of YRS){const y=Y-dy;if(y-r.input.y<15)continue;let rs,yi;try{rs=sinsu(yearGZ(y));yi=Haeseok.yearly(rs,r.input.sex,y-r.input.y+1);}catch(e){continue;}
      const hp=yi.out.hangPal,k=hp&&rs.lqH[hp];if(!k||!PASTQ[k])continue;o.push({when:lab+'('+y+')',txt:PASTQ[k][y%2]+' 일',k,g:PAL8[hp]?PAL8[hp].g:''});}
    return o;}
  // 맞아/아닌데 버튼 없이 한 번만 짚고 앞으로 올 복으로 넘어감(아닌데 → 다른 해 다시 짚기는 오히려 믿음이 떨어져서 뺌)
  function pastHtml(){const x=pastL[0];if(!x)return '';
    return '<div class="hPast"><p>🔮 <b>'+x.when+'</b>에는 '+x.txt+'이 한두 번쯤 있었을 걸세. 그 고비는 이미 잘 넘겼으니, 이제 <b>앞으로 올 복</b> 얘기를 들어 보게.</p></div>';}

  // ── ② 매일 방망이 한 번: 오늘 복(금·은·엽전) + 이어 온 날·모은 엽전 ──
  const BOK='hongmyeongguk.bok';
  const bokLoad=()=>{try{return JSON.parse(localStorage.getItem(BOK)||'{}')||{};}catch(e){return {};}};
  const ymdS=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  const BOKG=[[1.5,'🥇','금덩이','오늘은 복이 넘치는 날일세!',10],[0.5,'🥈','은덩이','오늘은 일이 술술 풀리는 날일세.',5],[-0.5,'💰','엽전 꾸러미','오늘은 잔잔하게 복이 쌓이는 날일세.',3],[-9,'🪙','엽전 한 닢','오늘은 작은 복을 아껴 모으는 날일세.',1]];
  const BOKT={財:'돈 들어올 구석을 챙겨 보게.',官:'윗사람한테 부탁하거나 일 얘기 꺼내기 좋네.',孫:'새로 시작하거나 바람 쐬러 나가기 좋네.',父:'서류·계약·공부에 손대기 좋네.',兄:'친구·동료와 함께하면 일이 커지네.',鬼:'무리하지 말고 일찍 쉬면 복이 지켜지네.'};
  function bokToday(){const n=new Date();const x=dayInfo(n.getFullYear(),n.getMonth()+1,n.getDate(),{});const g=x.d.g;const G=BOKG.find(z=>g>=z[0]);return {G,tip:BOKT[x.d.k]||''};}
  // 엽전 쓰임: 모으면 부적에 금빛 상이 붙음(30닢 금색 福 도장, 100닢 금박 테두리) + 7일 이어 두드리면 7닢 덤
  // 엽전 = 이 앱의 돈: 모아서 부적 꾸미기를 돈 대신 엽전으로 삼(한 번 사면 늘 붙음, st.owned)
  const BOKLV=[[30,'금색 福 도장','fu'],[100,'금박 테두리','gold']];
  const bokSave=st=>{try{localStorage.setItem(BOK,JSON.stringify(st));}catch(_){}};
  function bokHow(st){const c=st.coins||0,ow=st.owned||{},nx=BOKLV.find(l=>!ow[l[2]]);
    return '<div class="bokHow"><p class="bhNow">🪙 내 엽전 <b>'+c+'닢</b>'+(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()?' <button type="button" class="bhBuy">엽전 사기</button>':'')+'</p>'+
      '<p class="bhUse">엽전은 이 앱의 <b>돈</b>일세 — 부적 꾸미기는 물론, 앞으로 생길 <b>유료 풀이(작명 등)도 돈 대신 엽전으로</b> 낼 수 있네</p>'+
      (nx?'<div class="bhBar"><i style="width:'+Math.min(100,Math.round(c/nx[0]*100))+'%"></i></div><p class="bhT">'+(c>=nx[0]?'🎉 <b>'+nx[1]+'</b>을 살 수 있네! 부적 받기에서 쓰게':'<b>'+nx[1]+'</b>('+nx[0]+'닢)까지 '+(nx[0]-c)+'닢')+'<br>매일 두드리면 쌓이고, 7일 이어 두드리면 +7닢</p>':'<p class="bhT">부적 꾸미기를 다 샀네! 🎉 엽전은 계속 모아 두게</p>')+'</div>';}
  function bokHtml(){const st=bokLoad(),today=ymdS(new Date());const done=st.last===today&&st.res;
    return '<div class="bokWrap"><p class="ygH">오늘의 방망이<small>하루 한 번, 두드리면 오늘 복이 나오네</small></p>'+
      (done?bokRes(st):'<button type="button" class="bokGo"><span class="bang"></span> 방망이 두드리기 <b>뚝딱!</b></button>'+bokHow(st))+'</div>';}
  function bokRes(st){const r=st.res;return '<div class="bokRes"><span class="bokE">'+r.e+'</span><div><b>'+r.n+'</b> 나왔네!<br>'+r.say+' '+r.tip+'</div></div><p class="bokSt">🔥 '+(st.streak||1)+'일째 두드리는 중'+(st.bonus?' · 7일 덤 <b>+7닢</b>!':'')+(st.lvUp?'<br>🎉 이제 엽전으로 <b>'+st.lvUp+'</b>을 살 수 있네!':'')+'</p>'+bokHow(st);}
  document.addEventListener('click',e=>{const b=e.target.closest('.bokGo');if(!b||!base)return;
    ttak.hit();b.classList.add('swing');setTimeout(()=>{let r;try{r=bokToday();}catch(_){return;}
      const st=bokLoad(),n=new Date(),today=ymdS(n),y=new Date(n);y.setDate(y.getDate()-1);
      if(st.last!==today){const c0=st.coins||0;st.streak=st.last===ymdS(y)?(st.streak||0)+1:1;st.bonus=st.streak%7===0;st.coins=c0+r.G[4]+(st.bonus?7:0);st.last=today;const lv=BOKLV.filter(l=>!(st.owned||{})[l[2]]&&c0<l[0]&&st.coins>=l[0]).pop();st.lvUp=lv?lv[1]:'';}
      st.res={e:r.G[1],n:r.G[2],say:r.G[3],tip:r.tip};try{localStorage.setItem(BOK,JSON.stringify(st));}catch(_){}
      ttak.chime();const w=b.closest('.bokWrap');w.querySelectorAll('.bokHow').forEach(x=>x.remove());b.outerHTML=softTone(bokRes(st));w.classList.add('pop');},450);});

  // ── ③ 나만의 도깨비 부적(올해 제일 약한 일을 메워 주는 부적, 배경화면·공유용) ──
  const BJ={money:['招財進寶','막힌 재물 길 뚫는 부적','재물'],promo:['官運亨通','일·자리 문 여는 부적','일'],people:['人緣和合','귀인 불러오는 부적','사람'],health:['百病消滅','몸 지켜 주는 부적','건강'],exam:['學業成就','시험·공부 붙여 주는 부적','합격'],love:['姻緣成就','좋은 인연 이어 주는 부적','인연'],biz:['生意興隆','장사·사업 번창 부적','사업'],home:['家和萬事','집안 화목하게 하는 부적','화목'],safe:['出入平安','오가는 길 지켜 주는 부적','안전'],wish:['萬事亨通','모든 일 술술 풀리는 부적','소원']};
  const BJE={money:'💰',promo:'🏅',people:'🤝',health:'💪',exam:'📚',love:'💕',biz:'🏪',home:'🏡',safe:'🚗',wish:'🌟'};
  function bjKind(){const Y=new Date().getFullYear();let w='money',lo=1e9;for(const t of ['money','promo','people','health']){let v;try{v=scoreOf(t,Y);}catch(e){continue;}if(v<lo){lo=v;w=t;}}return w;}
  const loadImg=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src;});
  async function bjCanvas(withImg,k0){const k=k0||bjKind(),B=BJ[k],nm=myName()||'',Y=new Date().getFullYear();
    // 휴대폰 배경화면 크기(1080×2340): 괴황지 종이 + 경면주사(붉은 먹) 붓글씨 + 도장
    const W=1080,H=2340,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    const S='"Noto Serif KR","Nanum Myeongjo","Batang",serif';let gz='';try{gz=yearGZ(Y);}catch(e){}
    try{if(document.fonts){await document.fonts.load('700 200px "Noto Serif KR"',B[0]+'勅令急如律日月獨脚鬼符本命守護年'+gz);await document.fonts.ready;}}catch(e){}
    let sd=7;for(const ch of nm+k+Y)sd=(sd*31+ch.charCodeAt(0))>>>0;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
    // ① 종이: 누런 괴황지, 결·얼룩·티
    const bg=g.createRadialGradient(W/2,H*0.45,150,W/2,H/2,H*0.72);bg.addColorStop(0,'#eccf7e');bg.addColorStop(.55,'#dcb25a');bg.addColorStop(1,'#a87a2c');g.fillStyle=bg;g.fillRect(0,0,W,H);
    for(let i=0;i<7;i++){const x=rnd()*W,y=rnd()*H,rr=140+rnd()*300,sg=g.createRadialGradient(x,y,0,x,y,rr);sg.addColorStop(0,'rgba(150,95,20,.11)');sg.addColorStop(1,'rgba(150,95,20,0)');g.fillStyle=sg;g.fillRect(0,0,W,H);}
    for(let i=0;i<1800;i++){const x=rnd()*W,y=rnd()*H,l=6+rnd()*46,a=rnd()*Math.PI;g.strokeStyle=(rnd()<.55?'rgba(120,78,18,':'rgba(255,244,200,')+(.05+rnd()*.13)+')';g.lineWidth=.5+rnd()*1.3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l/2+rnd()*6,y+Math.sin(a)*l/2+rnd()*6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
    for(let i=0;i<14000;i++){g.fillStyle='rgba(90,55,10,'+(rnd()*.09)+')';g.fillRect(rnd()*W,rnd()*H,1.6,1.6);}
    // 띠(태어난 해 지지)마다 다른 부적: 동물 그림·위 무늬·옆 글귀·귀 장식·좌우 배치
    const zb=Math.max(0,'子丑寅卯辰巳午未申酉戌亥'.indexOf((base&&base.pillars&&base.pillars[0]&&base.pillars[0][1])||'子'));
    const ZH=['鼠','牛','虎','兎','龍','蛇','馬','羊','猴','鷄','狗','豬'],ZP=['子鼠護身','丑牛積福','猛虎鎭宅','月兎長生','靑龍昇天','金蛇守財','天馬行空','吉羊開泰','靈猴獻壽','金鷄報曉','神犬守門','金豚招福'];
    let ani=null;if(withImg){const im=await loadImg('img/zodiac/'+zb+'.svg');if(im){ani=document.createElement('canvas');ani.width=ani.height=720;const a=ani.getContext('2d');a.drawImage(im,0,0,720,720);a.globalCompositeOperation='source-in';a.fillStyle='#b3121c';a.fillRect(0,0,720,720);}}
    if(ani){g.save();g.globalAlpha=.26;g.globalCompositeOperation='multiply';g.drawImage(ani,W/2-400,1230-400,800,800);g.restore();}
    // ② 붉은 먹 층(따로 그려서 마른 붓 자국을 낸 뒤 종이에 스미게)
    const R=document.createElement('canvas');R.width=W;R.height=H;const q=R.getContext('2d');const RED='#b3121c';q.fillStyle=RED;q.strokeStyle=RED;
    const bez=(a,b,cc,d,t)=>{const u=1-t;return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*cc[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*cc[1]+t*t*t*d[1]];};
    // 붓: 눌러 시작해서 끝은 가늘게 빠지는 획
    const brush=(P,w)=>{const m=(P.length-1)/3;for(let s=0;s<m;s++){const a=P[s*3],b=P[s*3+1],cc=P[s*3+2],d=P[s*3+3];const n=Math.max(24,(Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(cc[0]-b[0],cc[1]-b[1])+Math.hypot(d[0]-cc[0],d[1]-cc[1]))/1.2|0);
      for(let i=0;i<=n;i++){const t=i/n,gt=(s+t)/m,[x,y]=bez(a,b,cc,d,t);const pr=gt<.06?.75+gt*4:1-.72*Math.pow((gt-.06)/.94,1.6);q.beginPath();q.arc(x,y,Math.max(.8,w*pr*(.92+rnd()*.16)),0,7);q.fill();}}};
    const line=(x0,y0,x1,y1,w)=>{const dx=x1-x0,dy=y1-y0,j=()=>(rnd()-.5)*6;brush([[x0,y0],[x0+dx/3+j(),y0+dy/3+j()],[x0+dx*2/3+j(),y0+dy*2/3+j()],[x1,y1]],w);};
    const ch=(t,x,y,sz)=>{q.save();q.translate(x,y);q.rotate((rnd()-.5)*.07);q.scale(.94,1.04);q.font='700 '+sz+'px '+S;q.textAlign='center';q.textBaseline='middle';[[0,0],[1.6,.8],[-1.2,1.4],[.6,-1.5]].forEach(([dx,dy],i)=>{q.globalAlpha=i?.35:1;q.fillText(t,dx,dy);});q.globalAlpha=1;
      q.globalCompositeOperation='destination-out';for(let i=0;i<sz/9;i++){q.globalAlpha=.2+rnd()*.45;q.lineWidth=.6+rnd()*1.6;const yy=(rnd()-.5)*sz*.9,xx=(rnd()-.5)*sz*.8;q.beginPath();q.moveTo(xx,yy);q.lineTo(xx+sz*(.15+rnd()*.3),yy+(rnd()-.5)*6);q.stroke();}q.restore();};
    // 테두리: 굵은 붓 틀 + 가는 안쪽 줄 + 네 귀 구름 갈고리
    const o=62;line(o,o,W-o,o,9);line(W-o,o,W-o,H-o,9);line(W-o,H-o,o,H-o,9);line(o,H-o,o,o,9);
    q.lineWidth=3;q.strokeRect(o+30,o+30,W-2*(o+30),H-2*(o+30));
    const cv=zb%4;[[o+30,o+30,1,1],[W-o-30,o+30,-1,1],[W-o-30,H-o-30,-1,-1],[o+30,H-o-30,1,-1]].forEach(([x,y,sx,sy])=>cv===1?(()=>{q.beginPath();q.moveTo(x+sx*45,y);q.lineTo(x+sx*90,y+sy*45);q.lineTo(x+sx*45,y+sy*90);q.lineTo(x,y+sy*45);q.closePath();q.lineWidth=5;q.stroke();q.beginPath();q.arc(x+sx*45,y+sy*45,9,0,7);q.fill();})():cv===2?(()=>{q.lineWidth=5;q.beginPath();q.arc(x+sx*48,y+sy*48,34,0,7);q.stroke();q.beginPath();q.arc(x+sx*48,y+sy*48,14,0,7);q.fill();})():cv===3?(()=>{line(x,y+sy*60,x+sx*60,y,6);line(x+sx*20,y+sy*80,x+sx*80,y+sy*20,4);})():brush([[x,y],[x+sx*70,y],[x+sx*70,y+sy*60],[x+sx*40,y+sy*50],[x+sx*20,y+sy*42],[x+sx*28,y+sy*22],[x+sx*44,y+sy*28]],5));
    // 위: 해·달과 삼태성(세 별)
    const cy=330,tv=zb%3;
    if(tv===0){[[W/2-150],[W/2],[W/2+150]].forEach(([x])=>{q.lineWidth=7;q.beginPath();q.arc(x,cy,26,0,7);q.stroke();q.beginPath();q.arc(x,cy,7,0,7);q.fill();});line(W/2-124,cy,W/2-26,cy,4);line(W/2+26,cy,W/2+124,cy,4);}
    else if(tv===1){q.lineWidth=7;q.beginPath();q.arc(W/2,cy,70,0,7);q.stroke();q.beginPath();q.arc(W/2,cy-35,35,-Math.PI/2,Math.PI/2);q.arc(W/2,cy+35,35,-Math.PI/2,Math.PI/2,true);q.arc(W/2,cy,70,Math.PI/2,-Math.PI/2);q.fill();
      q.save();q.globalCompositeOperation='destination-out';q.beginPath();q.arc(W/2,cy-35,10,0,7);q.fill();q.restore();q.beginPath();q.arc(W/2,cy+35,10,0,7);q.fill();
      line(W/2-200,cy,W/2-90,cy,4);line(W/2+90,cy,W/2+200,cy,4);}
    else{[[0,1],[1,0],[0,0]].forEach(([b1,b2],r)=>{const y=cy-50+r*50;[[W/2-245,W/2-105],[W/2+105,W/2+245]].forEach(([x0,x1],side)=>{const bk=side?b2:b1;if(bk){line(x0,y,x0+52,y,7);line(x1-52,y,x1,y,7);}else line(x0,y,x1,y,7);});});
      q.lineWidth=6;q.beginPath();q.arc(W/2,cy,58,0,7);q.stroke();ch(ZH[zb],W/2,cy+4,74);}
    [['日',215],['月',W-215]].forEach(([t,x])=>{q.lineWidth=5;q.beginPath();q.arc(x,cy,52,0,7);q.stroke();ch(t,x,cy+3,62);});
    // 칙령(勅令)과 그 위 비 우(雨) 갓머리 획
    brush([[250,520],[420,470],[660,470],[830,520],[850,528],[858,556],[846,590]],10);line(250,520,236,585,8);
    ch('勅',W/2-88,650,150);ch('令',W/2+88,650,150);
    // 가운데: 본 글자 넷을 한 줄로 잇고, 아래는 꼬리 고리
    const top=885,gap=236;line(W/2,560,W/2,575,6);line(W/2,735,W/2,top-125,7);
    [...B[0]].forEach((t,i)=>{const y=top+i*gap;ch(t,W/2,y,225);if(i<3)line(W/2,y+112,W/2,y+gap-112,6);});
    const ty=top+3*gap+112;brush([[W/2,ty],[W/2,ty+50],[W/2-80,ty+70],[W/2-80,ty+120],[W/2-80,ty+175],[W/2+80,ty+175],[W/2+80,ty+120],[W/2+80,ty+80],[W/2-25,ty+85],[W/2-18,ty+140],[W/2-10,ty+175],[W/2+90,ty+215],[W/2+170,ty+180]],11);
    // 왼쪽: 북두칠성, 오른쪽: 급급여율령(急急如律令)
    const sw=zb%2?-1:1,mx=x=>sw>0?x:W-x;const BD=[[210,960],[255,1080],[215,1200],[250,1320],[300,1430],[240,1530],[205,1640]].map(([x,y])=>[mx(x),y]);
    for(let i=0;i<6;i++)line(BD[i][0],BD[i][1],BD[i+1][0],BD[i+1][1],3.5);BD.forEach(([x,y])=>{q.beginPath();q.arc(x,y,15,0,7);q.fill();});
    [...ZP[zb]].forEach((t,i)=>ch(t,mx(W-205),1000+i*150,100));
    if(ani){[[235,'a'],[W-235,'z']].forEach(([x,kd])=>{const y=1845;q.lineWidth=6;q.beginPath();q.arc(x,y,112,0,7);q.stroke();q.lineWidth=2.5;q.beginPath();q.arc(x,y,98,0,7);q.stroke();
      if(kd==='a'){q.drawImage(ani,x-96,y-96,192,192);q.drawImage(ani,x-95,y-96,192,192);}else{ch('子丑寅卯辰巳午未申酉戌亥'[zb],x,y-20,92);q.save();q.font='700 34px '+S;q.textAlign='center';q.textBaseline='middle';q.fillText(ZH[zb]+'年生',x,y+50,140);q.restore();}});}
    // 도장: 獨脚鬼符(독각귀=도깨비) — 붉은 바탕에 글자는 종이색으로 파냄
    const sx=W/2,sy=2010,ss=156;q.save();q.translate(sx,sy);q.rotate(-.05);q.fillRect(-ss/2,-ss/2,ss,ss);q.globalCompositeOperation='destination-out';q.lineWidth=6;q.strokeRect(-ss/2+12,-ss/2+12,ss-24,ss-24);
      q.font='700 60px '+S;q.textAlign='center';q.textBaseline='middle';[['獨',33,-33],['脚',33,35],['鬼',-33,-33],['符',-33,35]].forEach(([t,x,y])=>q.fillText(t,x,y));q.restore();
    // 마른 붓·도장 자국: 군데군데 먹이 덜 묻은 곳
    q.globalCompositeOperation='destination-out';for(let i=0;i<5200;i++){q.globalAlpha=.25+rnd()*.75;q.beginPath();q.arc(rnd()*W,rnd()*H,.4+rnd()*2.2,0,7);q.fill();}
    for(let i=0;i<70;i++){q.globalAlpha=.12+rnd()*.25;q.lineWidth=.8+rnd()*2;const x=rnd()*W,y=rnd()*H,a=-.3+rnd()*.6+Math.PI/2*(rnd()<.5?1:0);q.beginPath();q.moveTo(x,y);q.lineTo(x+Math.cos(a)*120,y+Math.sin(a)*120);q.stroke();}
    for(let i=0;i<14;i++){const x=rnd()*W,y=rnd()*H,rr=80+rnd()*220,fg=q.createRadialGradient(x,y,0,x,y,rr);fg.addColorStop(0,'rgba(0,0,0,'+(.25+rnd()*.3)+')');fg.addColorStop(1,'rgba(0,0,0,0)');q.globalAlpha=1;q.fillStyle=fg;q.fillRect(x-rr,y-rr,rr*2,rr*2);}
    q.globalAlpha=1;q.globalCompositeOperation='source-over';
    g.save();try{g.filter='blur(.7px)';}catch(e){}g.globalAlpha=.55;g.drawImage(R,1.5,1.5);g.restore();
    g.save();g.globalCompositeOperation='multiply';g.drawImage(R,0,0);g.restore();
    // 아래 글: 부적 이름, 주인·해
    g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#7d1610';g.font='700 50px '+S;g.fillText(B[1],W/2,2142);
    g.fillStyle='#6b3a12';g.font='700 32px '+S;g.fillText((nm?nm+' 本命 · ':'')+Y+(gz?' '+gz+'年':'년')+' 守護',W/2,2196);
    // 엽전 상: 30닢 금색 福 도장, 100닢 금박 안쪽 테두리
    {let ow={};try{ow=bokLoad().owned||{};}catch(e){}
      const gold=(x0,y0,x1,y1)=>{const gg=g.createLinearGradient(x0,y0,x1,y1);gg.addColorStop(0,'#fff1b0');gg.addColorStop(.35,'#e2b33c');gg.addColorStop(.6,'#fbe7a1');gg.addColorStop(1,'#b8861e');return gg;};
      if(ow.gold){g.save();g.strokeStyle='#7a5208';g.lineWidth=20;g.strokeRect(116,116,W-232,H-232);g.strokeStyle=gold(0,0,W,H);g.lineWidth=14;g.strokeRect(116,116,W-232,H-232);g.strokeStyle='#9a6a10';g.lineWidth=2;g.strokeRect(134,134,W-268,H-268);g.restore();}
      if(ow.fu){const fx=W/2+150,fy=2010;g.save();g.beginPath();g.arc(fx,fy,54,0,7);g.fillStyle=gold(fx-54,fy-54,fx+54,fy+54);g.fill();g.lineWidth=4;g.strokeStyle='#9a6a10';g.stroke();
        g.fillStyle='#8a1a10';g.font='700 62px '+S;g.textAlign='center';g.textBaseline='middle';g.fillText('福',fx,fy+3);g.restore();}}
    // 접은 자국(세로 한 번, 가로 두 번)과 가장자리 그늘
    const fold=(x0,y0,x1,y1)=>{g.lineWidth=2;g.strokeStyle='rgba(90,55,10,.16)';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle='rgba(255,246,210,.28)';g.beginPath();g.moveTo(x0+2,y0+2);g.lineTo(x1+2,y1+2);g.stroke();};
    fold(W/2+3,0,W/2-2,H);fold(0,H/3,W,H/3+4);fold(0,H*2/3,W,H*2/3-3);
    // 오래된 종이: 구김, 곰팡이 점, 물 얼룩 테
    for(let i=0;i<90;i++){const x=rnd()*W,y=rnd()*H,a=rnd()*Math.PI,l=80+rnd()*360,x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l,mx=(x+x2)/2+(rnd()-.5)*60,my=(y+y2)/2+(rnd()-.5)*60;
      g.lineWidth=1+rnd()*1.5;g.strokeStyle='rgba(80,48,8,'+(.05+rnd()*.08)+')';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,x2,y2);g.stroke();g.strokeStyle='rgba(255,240,200,'+(.05+rnd()*.1)+')';g.beginPath();g.moveTo(x+2,y+1.5);g.quadraticCurveTo(mx+2,my+1.5,x2+2,y2+1.5);g.stroke();}
    for(let i=0;i<260;i++){const x=rnd()*W,y=rnd()*H,rr=1+rnd()*(rnd()<.85?5:14),fx=g.createRadialGradient(x,y,0,x,y,rr);fx.addColorStop(0,'rgba(110,60,10,'+(.18+rnd()*.3)+')');fx.addColorStop(1,'rgba(110,60,10,0)');g.fillStyle=fx;g.beginPath();g.arc(x,y,rr,0,7);g.fill();}
    for(let i=0;i<3;i++){const x=150+rnd()*(W-300),y=200+rnd()*(H-400),rx=90+rnd()*170,ry=rx*(.6+rnd()*.5);const ro=rnd()*3;g.lineWidth=2+rnd()*3;g.strokeStyle='rgba(120,72,12,.09)';g.beginPath();for(let a=0;a<=6.3;a+=.15){const w=1+(rnd()-.5)*.12,px=x+Math.cos(a+ro)*rx*w,py=y+Math.sin(a+ro)*ry*w;a?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();g.stroke();g.fillStyle='rgba(120,72,12,.035)';g.fill();}
    // 가장자리: 그을리고 해진 테두리(바깥은 어두운 바탕)
    {const P=[],step=10;let jw=16;const jag=()=>{jw=Math.max(6,Math.min(34,jw+(rnd()-.5)*9+(rnd()<.04?(rnd()-.3)*30:0)));return jw;};
      for(let x=0;x<=W;x+=step)P.push([x,jag()]);for(let y=0;y<=H;y+=step)P.push([W-jag(),y]);for(let x=W;x>=0;x-=step)P.push([x,H-jag()]);for(let y=H;y>=0;y-=step)P.push([jag(),y]);
      const M=document.createElement('canvas');M.width=W;M.height=H;const m=M.getContext('2d');m.fillStyle='#000';m.beginPath();P.forEach(([x,y],i)=>i?m.lineTo(x,y):m.moveTo(x,y));m.closePath();m.fill();
      const bn=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.62);bn.addColorStop(0,'rgba(70,35,0,0)');bn.addColorStop(.8,'rgba(70,35,0,.25)');bn.addColorStop(1,'rgba(50,22,0,.6)');g.fillStyle=bn;g.fillRect(0,0,W,H);
      g.save();g.lineJoin='round';g.lineWidth=46;g.strokeStyle='rgba(60,28,0,.35)';try{g.filter='blur(14px)';}catch(e){}g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.stroke();g.restore();
      g.save();g.globalCompositeOperation='destination-in';g.drawImage(M,0,0);g.restore();
      g.save();g.globalCompositeOperation='destination-over';g.fillStyle='#1c120b';g.fillRect(0,0,W,H);g.restore();}
    return {c,B,k};}
  async function bjMake(k){let r=await bjCanvas(true,k);try{r.c.toDataURL();}catch(e){r=await bjCanvas(false,k);}return r;}
  let bjLast=null;
  // ── 구글 플레이 결제(@capgo/native-purchases): 플레이 스토어에서 받은 앱에서만 열림 ──
  // 상품 ID(Play Console › 수익 창출 › 인앱 상품에 같은 ID로 만들기): coins_50·coins_300(여러 번 사는 엽전), jm_name(작명, 한 번 사면 계속)
  // 엽전은 받은 뒤 consume(다시 살 수 있게), 이미 받은 결제 토큰은 hongmyeongguk.iapdone에 남겨 두 번 주지 않음. 앱을 열 때 남은 결제를 되살림.
  const COINPACK=[['coins_50',50,1100],['coins_300',300,5500]];
  const IAP=(()=>{const C=window.Capacitor,DK='hongmyeongguk.iapdone';let NP=null,prods={},ready=false,busy=false;
    try{if(C&&C.isNativePlatform&&C.isNativePlatform())NP=(C.Plugins&&C.Plugins.NativePurchases)||(C.registerPlugin&&C.registerPlugin('NativePurchases'));}catch(e){}
    const doneGet=()=>{try{return JSON.parse(localStorage.getItem(DK)||'[]');}catch(e){return [];}};
    const doneAdd=t=>{const d=doneGet();if(!d.includes(t)){d.push(t);try{localStorage.setItem(DK,JSON.stringify(d.slice(-200)));}catch(e){}}};
    const addCoins=n=>{const st=bokLoad();st.coins=(st.coins||0)+n;bokSave(st);document.querySelectorAll('.bokWrap .bokHow').forEach(x=>{x.outerHTML=bokHow(st);});};
    const toast=m=>{const t=document.createElement('div');t.className='iapToast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3200);};
    // 결제 하나를 받아 주기: 엽전이면 엽전 더하고 consume, 작명이면 '산 것'으로 남김
    async function grant(tx,quiet){if(!tx||!tx.purchaseToken||String(tx.purchaseState)!=='1')return false;const id=tx.productIdentifier,tok=tx.purchaseToken,pk=COINPACK.find(x=>x[0]===id);
      if(pk){if(!doneGet().includes(tok)){addCoins(pk[1]);doneAdd(tok);if(!quiet)toast('🪙 엽전 '+pk[1]+'닢이 들어왔네!');}
        try{await NP.consumePurchase({purchaseToken:tok});}catch(e){}return true;}
      const k=Object.keys(PAY_ITEMS).find(x=>PAY_ITEMS[x].sku===id);
      if(k){const p=paidGet();p[k]=true;try{localStorage.setItem(PAYK,JSON.stringify(p));}catch(e){}if(!tx.isAcknowledged)try{await NP.acknowledgePurchase({purchaseToken:tok});}catch(e){}return true;}return false;}
    async function init(){if(!NP)return;try{const ids=COINPACK.map(x=>x[0]).concat(Object.values(PAY_ITEMS).map(x=>x.sku));
        const r=await NP.getProducts({productIdentifiers:ids,productType:'inapp'});(r.products||[]).forEach(p=>{prods[p.identifier]=p;});ready=true;
        // 플레이에 상품이 있으면 그때 유료로 켬(상품 등록 전·웹에서는 지금처럼 무료)
        Object.values(PAY_ITEMS).forEach(it=>{if(prods[it.sku])it.on=true;});}catch(e){}
      try{const r=await NP.getPurchases({productType:'inapp'});for(const tx of (r.purchases||[]))await grant(tx,true);}catch(e){}}
    async function buy(sku,ok){if(!NP||!prods[sku]||busy)return;busy=true;
      try{const tx=await NP.purchaseProduct({productIdentifier:sku,productType:'inapp',isConsumable:false,autoAcknowledgePurchases:false});
        if(String(tx.purchaseState)==='0')toast('결제가 처리 중이네. 끝나면 앱을 다시 열 때 들어오네.');else if(await grant(tx))ok&&ok();}
      catch(e){const m=String((e&&e.message)||e);if(!/cancel|취소/i.test(m))toast('결제가 안 됐네: '+m.slice(0,80));}finally{busy=false;}}
    setTimeout(init,1500);
    return {has:sku=>!!(NP&&prods[sku]),price:(sku,won)=>prods[sku]&&prods[sku].priceString||won.toLocaleString()+'원',coinsOn:()=>!!NP&&COINPACK.some(x=>prods[x[0]]),
      why:()=>NP?(ready?'곧 열려요':'불러오는 중'):'앱에서만 돼요',buy,addCoins};})();
  // 엽전 사기 창: window.__buyCoins()
  window.__buyCoins=function(){const c=bokLoad().coins||0,o=document.createElement('div');o.className='payOv';
    o.innerHTML='<div class="payBox"><p class="payT">🪙 <b>엽전 사기</b></p><p class="payN">내 엽전 '+c+'닢 · AI 도깨비 1번에 5닢, 작명 100닢, 부적 꾸미기에 써요</p>'+
      COINPACK.map(([id,n,won])=>'<button type="button" class="payCoin" data-sku="'+id+'"'+(IAP.has(id)?'':' disabled')+'>🪙 엽전 '+n+'닢 · '+IAP.price(id,won)+(IAP.has(id)?'':' <small>('+IAP.why()+')</small>')+'</button>').join('')+
      '<p class="payN">산 엽전은 쓸 때까지 남아 있어요.</p><button type="button" class="payX">닫기</button></div>';
    document.body.appendChild(o);o.querySelector('.payX').onclick=()=>o.remove();
    o.querySelectorAll('[data-sku]').forEach(b=>b.onclick=()=>IAP.buy(b.dataset.sku,()=>o.remove()));};
  document.addEventListener('click',e=>{const b=e.target.closest('.bhBuy,.aiBuy');if(b){e.preventDefault();window.__buyCoins();}});
  // ── 결제 준비: 유료 항목은 '💳 돈으로' 또는 '🪙 엽전으로' 낼 수 있게(돈 결제는 스토어 결제를 붙이면 열림) ──
  // 쓰는 법: window.__pay('jm', ()=>{ 결제 뒤 할 일 }) — PAY_ITEMS에 값 넣고 on:true로 바꾸면 그 기능 앞에 결제 창이 뜸
  const PAY_ITEMS={jm:{name:'좋은 이름 받기(작명)',won:9900,coins:100,on:false,sku:'jm_name'}};const PAYK='hongmyeongguk.paid';
  const paidGet=()=>{try{return JSON.parse(localStorage.getItem(PAYK)||'{}')||{};}catch(e){return {};}};
  window.__pay=function(id,ok){const it=PAY_ITEMS[id];if(!it||!it.on||paidGet()[id]){ok&&ok();return;}
    const st=bokLoad(),c=st.coins||0,o=document.createElement('div');o.className='payOv';
    o.innerHTML='<div class="payBox"><p class="payT">🔓 <b>'+it.name+'</b></p><button type="button" class="payCard"'+(IAP.has(it.sku)?'':' disabled')+'>💳 '+IAP.price(it.sku,it.won)+'으로 결제 <small>('+(IAP.has(it.sku)?'구글 플레이 결제':IAP.why())+')</small></button>'+
      '<button type="button" class="payCoin"'+(c<it.coins?' disabled':'')+'>🪙 엽전 '+it.coins+'닢으로 내기 <small>(내 엽전 '+c+'닢'+(c<it.coins?' · '+(it.coins-c)+'닢 모자람':'')+')</small></button><p class="payN">엽전은 오늘의 방망이를 매일 두드리면 모여요.'+(IAP.coinsOn()?' <a href="#" class="payBuyC">🪙 엽전 사기</a>':'')+'</p><button type="button" class="payX">닫기</button></div>';
    document.body.appendChild(o);o.querySelector('.payX').onclick=()=>o.remove();
    {const bc=o.querySelector('.payBuyC');if(bc)bc.onclick=e=>{e.preventDefault();o.remove();window.__buyCoins();};}
    o.querySelector('.payCard').onclick=()=>{IAP.buy(it.sku,()=>{const p=paidGet();p[id]=true;try{localStorage.setItem(PAYK,JSON.stringify(p));}catch(e){}o.remove();ok&&ok();});};
    o.querySelector('.payCoin').onclick=()=>{const s2=bokLoad();if((s2.coins||0)<it.coins)return;s2.coins-=it.coins;bokSave(s2);const p=paidGet();p[id]=true;try{localStorage.setItem(PAYK,JSON.stringify(p));}catch(e){}o.remove();
      document.querySelectorAll('.bokWrap .bokHow').forEach(x=>{x.outerHTML=bokHow(s2);});ok&&ok();};};
  // 작명은 유료로 켤 때(PAY_ITEMS.jm.on=true) '좋은 이름 받기' 앞에 결제 창(돈 또는 엽전)
  {const jg=$('jmGo');if(jg)jg.addEventListener('click',e=>{if(jg.__ok){jg.__ok=false;return;}const it=PAY_ITEMS.jm;if(!it.on||paidGet().jm)return;e.preventDefault();e.stopImmediatePropagation();window.__pay('jm',()=>{jg.__ok=true;jg.click();});},true);}
  // 엽전 가게: 돈 대신 엽전으로 부적 꾸미기
  function bjShopHtml(){const st=bokLoad(),c=st.coins||0,ow=st.owned||{},L=BOKLV.filter(l=>!ow[l[2]]);if(!L.length)return '';
    return '<div class="bjShop"><p>🪙 내 엽전 <b>'+c+'닢</b> · 엽전으로 부적 꾸미기</p>'+L.map(([n,lab,id])=>'<button type="button" class="bjBuy" data-i="'+id+'" data-n="'+n+'"'+(c<n?' disabled':'')+'>'+(id==='fu'?'🔴':'🟨')+' '+lab+' <b>'+n+'닢</b>'+(c<n?' <small>('+(n-c)+'닢 모자람)</small>':'')+'</button>').join('')+'</div>';}
  document.addEventListener('click',async e=>{const b=e.target.closest('.bjBuy');if(!b||!bjLast)return;const n=+b.dataset.n,id=b.dataset.i,st=bokLoad();if((st.coins||0)<n)return;
    st.coins-=n;st.owned=Object.assign({},st.owned,{[id]:true});bokSave(st);b.disabled=true;b.textContent='뚝딱! 꾸미는 중…';
    try{bjLast=await bjMake(bjLast.k);const out=b.closest('.bjOut');out.querySelector('.bjImg').src=bjLast.c.toDataURL('image/jpeg',.9);out.querySelector('.bjShop').outerHTML=bjShopHtml()||'<p class="bjSay">🎉 금빛 부적이 됐네! 앞으로 받는 부적엔 늘 붙어 있네.</p>';
      document.querySelectorAll('.bokWrap .bokHow').forEach(x=>{x.outerHTML=bokHow(st);});}catch(err){console.warn(err);}});
  // 부적 고르기: 바라는 걸 고르면 그 부적을 써 줌(도깨비 추천 = 올해 제일 약한 일)
  const bjPickHtml=()=>{const rec=bjKind();const ks=[rec,...Object.keys(BJ).filter(k=>k!==rec)];
    return '<p class="bjQ">무엇을 불러올 부적을 써 줄까?</p><div class="bjPicks">'+ks.map(k=>'<button type="button" class="bjPick'+(k===rec?' rec':'')+'" data-k="'+k+'">'+(k===rec?'<small>⭐ 도깨비 추천</small>':'')+BJE[k]+' '+BJ[k][2]+'<em>'+BJ[k][0]+'</em></button>').join('')+'</div>';};
  document.addEventListener('click',e=>{const b=e.target.closest('.bjGo,.bjAgain');if(!b||!base)return;const w=b.closest('.bjWrap'),out=w.querySelector('.bjOut');out.innerHTML=bjPickHtml();w.querySelector('.bjGo').style.display='none';out.scrollIntoView({behavior:'smooth',block:'nearest'});});
  document.addEventListener('click',async e=>{const b=e.target.closest('.bjPick');if(!b||!base)return;const k=b.dataset.k,rec=bjKind(),out=b.closest('.bjOut');out.querySelectorAll('.bjPick').forEach(x=>x.disabled=true);b.innerHTML='부적 쓰는 중… 뚝딱!';
    try{bjLast=await bjMake(k);
      out.innerHTML='<img class="bjImg" alt="도깨비 부적" src="'+bjLast.c.toDataURL('image/jpeg',.9)+'"><p class="bjSay">'+softTone((k===rec?'올해 자네한테 제일 필요한 건 <b>'+bjLast.B[2]+'</b> 기운이라, ':'자네가 바라는 <b>'+bjLast.B[2]+'</b> 기운을 불러오도록 ')+'<b>'+bjLast.B[1]+'</b>을 붉은 먹으로 써 주었네. 저장해서 휴대폰 배경화면으로 두고 복을 불러 보게.')+'</p><button type="button" class="bjWall">🖼️ 바로 배경화면으로 쓰기</button><div class="bjWallPick" hidden><button type="button" data-w="both">홈·잠금 둘 다</button><button type="button" data-w="home">홈 화면만</button><button type="button" data-w="lock">잠금 화면만</button><button type="button" data-w="sys" class="bjSys">📲 휴대폰 설정 화면으로</button></div><p class="bjWallMsg"></p><button type="button" class="bjShare">💾 부적 저장·보내기</button>';
      out.insertAdjacentHTML('beforeend',bjShopHtml()+'<button type="button" class="bjAgain">🔁 다른 부적 고르기</button>');}catch(err){console.warn(err);out.innerHTML=bjPickHtml();}});
  // 바로 배경화면: 앱은 배경화면 플러그인으로 바로 설정, 웹은 그림을 저장하고 설정하는 법을 알려 줌
  document.addEventListener('click',async e=>{const C=window.Capacitor,nat=C&&C.isNativePlatform&&C.isNativePlatform();
    const wb=e.target.closest('.bjWall');if(wb&&bjLast){const box=wb.parentNode,msg=box.querySelector('.bjWallMsg');
      if(nat){box.querySelector('.bjWallPick').hidden=false;msg.textContent='어느 화면에 둘지 골라 주게.';}
      else{const a=document.createElement('a');a.href=bjLast.c.toDataURL('image/jpeg',.92);a.download='dokkaebi-bujeok.jpg';document.body.appendChild(a);a.click();a.remove();
        msg.innerHTML='부적 그림을 저장했네. <b>갤러리(사진)</b>에서 부적을 열고 <b>⋮ → 배경화면으로 설정</b>을 누르면 되네. (앱에서는 버튼 한 번에 바로 바뀌네)';}
      return;}
    const pb=e.target.closest('.bjWallPick button');if(pb&&bjLast){const box=pb.parentNode.parentNode,msg=box.querySelector('.bjWallMsg');msg.textContent='잠깐만, 뚝딱 하는 중…';let WP=null,data='';
      try{WP=(C.Plugins&&C.Plugins.Wallpaper)||(C.registerPlugin&&C.registerPlugin('Wallpaper'));data=bjLast.c.toDataURL('image/jpeg',.92).split(',')[1];}catch(err){msg.textContent='배경화면 기능을 못 불렀네. 아래 저장 버튼으로 저장한 뒤 갤러리에서 배경화면으로 설정해 주게. ('+((err&&err.message)||err)+')';return;}
      if(!WP){msg.textContent='배경화면 기능을 못 찾았네. 아래 저장 버튼으로 저장한 뒤 갤러리에서 배경화면으로 설정해 주게.';return;}
      if(pb.dataset.w==='sys'){try{await WP.open({data});msg.innerHTML='휴대폰 배경화면 설정 화면을 열었네. 거기서 <b>적용</b>(또는 홈·잠금 고르기)을 누르면 되네.';}catch(err){msg.textContent='설정 화면을 못 열었네. 아래 저장 버튼으로 저장한 뒤 갤러리에서 배경화면으로 설정해 주게. ('+((err&&err.message)||err)+')';}return;}
      msg.textContent='배경화면 바꾸는 중… 뚝딱!';
      try{await WP.set({data,where:pb.dataset.w});msg.innerHTML='✅ <b>'+pb.textContent+'</b> 배경화면을 부적으로 바꿨네! 휴대폰 화면을 한번 보게. 그대로라면 아래 <b>📲 휴대폰 설정 화면으로</b>를 눌러 주게.';}
      catch(err){msg.textContent='바로 바꾸기가 막혀 있어서 휴대폰 배경화면 설정 화면을 열겠네… ('+((err&&err.message)||err)+')';try{await WP.open({data});}catch(e2){msg.textContent='배경화면을 못 바꿨네. 아래 저장 버튼으로 저장한 뒤 갤러리에서 배경화면으로 설정해 주게.';}}}});
  document.addEventListener('click',e=>{if(!e.target.closest('.bjShare')||!bjLast)return;shareCanvas(bjLast.c,'방망이 도깨비가 써 준 내 부적이야 🧧 「'+bjLast.B[1]+'」 너도 받아 봐 → https://shtelpjh2000-lgtm.github.io/saju/','dokkaebi-bujeok.jpg');});

  // ── ④ 우리 집 도깨비 서열(저장된 가족으로 올해 순위) ──
  function famPeople(){const me=profileOf(base.input);me.name=me.name||'나';const L=[me];
    loadSaved().forEach(s=>{if(s.name&&!L.some(x=>x.d===s.d&&x.t===s.t&&x.name===s.name))L.push(s);});return L.filter(x=>x.name).slice(0,8);}
  function famHtml(){let L=[];try{L=famPeople();}catch(e){}const n=L.length;
    return '<div class="famWrap"><p class="ygH">우리 집 도깨비 서열<small>올해 집안 돈줄은 누구, 복덩이는 누구?</small></p>'+
      '<p class="famWho">'+L.map((x,i)=>'<span>'+escH(x.name)+(i?'<button type="button" class="famDel" data-d="'+x.d+'" data-t="'+x.t+'" data-n="'+escH(x.name)+'" aria-label="빼기">✕</button>':'')+'</span>').join('')+'</p>'+
      (n>=2?'<button type="button" class="famGo">👨‍👩‍👧 서열 뽑아 보기 ('+n+'명)</button><div class="famOut"></div>':'<p class="ygN">가족을 한 명 이상 넣으면 서열을 뽑아 주지.</p>')+
      '<button type="button" class="famAdd">➕ 가족 넣기</button><div class="famForm" hidden>'+
        '<input class="ffN" placeholder="이름 (예: 남편, 큰딸)" maxlength="10">'+
        '<div class="seg ffS"><button type="button" data-v="M" class="on">🙋‍♂️ 남</button><button type="button" data-v="F">🙋‍♀️ 여</button></div>'+
        '<div class="ymd"><select class="ffY" aria-label="태어난 해"><option value="">년</option>'+(()=>{let h='';for(let y=new Date().getFullYear();y>=1920;y--)h+='<option value="'+y+'">'+y+'년</option>';return h;})()+'</select>'+
        '<select class="ffM" aria-label="태어난 달"><option value="">월</option>'+[...Array(12)].map((_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'월</option>').join('')+'</select>'+
        '<select class="ffD" aria-label="태어난 날"><option value="">일</option>'+[...Array(31)].map((_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'일</option>').join('')+'</select></div>'+
        '<div class="ymd"><select class="ffT" aria-label="태어난 시"><option value="u">❓ 시 모름</option>'+['🐭 자시','🐮 축시','🐯 인시','🐰 묘시','🐲 진시','🐍 사시','🐴 오시','🐑 미시','🐵 신시','🐔 유시','🐶 술시','🐷 해시'].map((z,i)=>'<option value="'+i+'">'+z+'</option>').join('')+'</select></div>'+
        '<p class="ffNote">양력 생일로 넣어 주게.</p><p class="ffErr"></p><button type="button" class="famSave">이 가족 넣기</button></div></div>';}
  const famRedraw=w=>{w.outerHTML=softTone(famHtml());};
  document.addEventListener('click',e=>{const t=e.target;const w=t.closest('.famWrap');if(!w||!base)return;
    if(t.closest('.famAdd')){const f=w.querySelector('.famForm');f.hidden=!f.hidden;if(!f.hidden)w.querySelector('.ffN').focus();return;}
    const sb=t.closest('.ffS button');if(sb){sb.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===sb));return;}
    const del=t.closest('.famDel');if(del){try{const L=loadSaved().filter(s=>!(s.d===del.dataset.d&&s.t===del.dataset.t&&s.name===del.dataset.n));localStorage.setItem(KEY,JSON.stringify(L));drawSaved();}catch(_){}famRedraw(w);return;}
    if(t.closest('.famSave')){const q=c=>w.querySelector(c),er=q('.ffErr');const nm=q('.ffN').value.trim(),y=+q('.ffY').value,m=+q('.ffM').value,d=+q('.ffD').value,tz=q('.ffT').value;
      if(!nm){er.textContent='이름을 넣어 주게.';return;}if(!(y&&m&&d)){er.textContent='생년월일을 골라 주게.';return;}
      const dt=new Date(y,m-1,d);if(dt.getMonth()!==m-1){er.textContent='그런 날짜는 없네. 날짜를 다시 골라 주게.';return;}
      const a=autoAdjust(y,m,d).a,mid=tz==='u'?720:(+tz===0?30:+tz*120),mm=(((mid-a)%1440)+1440)%1440,P2=v=>String(v).padStart(2,'0');
      const it={name:nm,d:y+'-'+P2(m)+'-'+P2(d),t:P2(Math.floor(mm/60))+':'+P2(mm%60),sex:q('.ffS button.on').dataset.v,adj:true,mar:'',kid:'',job:''};
      try{const L=loadSaved().filter(s=>!(s.d===it.d&&s.t===it.t&&s.name===it.name));L.unshift(it);localStorage.setItem(KEY,JSON.stringify(L.slice(0,30)));drawSaved();}catch(_){er.textContent='저장할 수 없네.';return;}
      famRedraw(w);}});
  function famScores(){const Y=new Date().getFullYear(),keep=base,o=[];
    try{for(const p of famPeople()){try{base=baseFromProfile(p);const v={p};for(const t of ['gen','money','promo','people','health'])v[t]=scoreOf(t,Y);o.push(v);}catch(e){}}}finally{base=keep;}return o;}
  document.addEventListener('click',e=>{const b=e.target.closest('.famGo');if(!b||!base)return;const o=famScores();if(o.length<2)return;
    // 한 사람이 상을 다 가져가지 않게: 아직 상 없는 사람 중에서 먼저 고르기
    const used=new Set();const pick=(t,lo)=>{const L=o.slice().sort((a,z)=>lo?a[t]-z[t]:z[t]-a[t]);const x=L.find(v=>!used.has(v))||L[0];used.add(x);if(used.size>=o.length)used.clear();return x.p.name;};
    const R=[['💰','집안 돈줄',pick('money')],['🍀','올해 복덩이',pick('gen')],['🤝','귀인 복 받을 사람',pick('people')],['💼','일복 터질 사람',pick('promo')],['🛌','쉬엄쉬엄 챙길 사람',pick('health',1)]];
    const M=['🥇','🥈','🥉'];const rank=o.slice().sort((a,z)=>z.gen-a.gen);
    const out=b.parentNode.querySelector('.famOut');b.style.display='none';
    out.innerHTML='<div class="famT">'+R.map(x=>'<p><span>'+x[0]+' '+x[1]+'</span><b>'+escH(x[2])+'</b></p>').join('')+'</div>'+
      '<p class="famH">올해 운 순위</p><ol class="famR">'+rank.map((x,i)=>'<li>'+(M[i]||'🎖️')+' '+escH(x.p.name)+'</li>').join('')+'</ol>'+
      '<button type="button" class="famShare">가족 단톡방에 보내기</button>';
    out.dataset.txt='🏠 방망이 도깨비가 뽑은 우리 집 '+new Date().getFullYear()+'년 서열\n'+R.map(x=>x[0]+' '+x[1]+': '+x[2]).join('\n')+'\n\n너도 뽑아 봐 → https://shtelpjh2000-lgtm.github.io/saju/';});
  async function shareText(txt){const C=window.Capacitor;
    try{if(C&&C.isNativePlatform&&C.isNativePlatform()){const SH=(C.Plugins&&C.Plugins.Share)||C.registerPlugin('Share');await SH.share({title:'도깨비 사주',text:txt,dialogTitle:'보내기'});return;}
      if(navigator.share){await navigator.share({text:txt});return;}
      await navigator.clipboard.writeText(txt);alert('복사했어요. 카톡에 붙여 넣어 보내 주세요.');}catch(e){if(e&&e.name!=='AbortError')console.warn(e);}}
  document.addEventListener('click',e=>{const b=e.target.closest('.famShare');if(b)shareText(b.parentNode.dataset.txt);});

  // ── ⑤ 친구한테 궁합 링크: 받은 사람이 생일만 넣으면 둘의 궁합이 바로 나옴 ──
  document.addEventListener('click',e=>{if(!e.target.closest('.withGo')||!base)return;const I=base.input,P2=v=>String(v).padStart(2,'0');
    const o={n:I.name||'',y:I.y,m:I.m,d:I.d,t:I.noTime?'':P2(I.h)+':'+P2(I.mi),s:I.sex};
    const code=btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const who=I.name?I.name:'친구';
    shareText('💌 '+who+'(이)가 우리 궁합 보재! 생일만 넣으면 방망이 도깨비가 둘 궁합을 바로 봐 줘 👉 https://shtelpjh2000-lgtm.github.io/saju/?with='+code);});
  function greetHtml(){
    const age=ageNow(base);let L=['금 나와라 뚝딱! 어이, '+(myName()?'자네, ':'')+'왔는가. 이 방망이 도깨비가 자네 복 나오는 때를 짚어 주지.'];
    try{const x=Haeseok.interpret(base,base.input.sex,age),cr=x.curRun;
      if(cr){if(cr.g>=1.5)L.push('요즘 <b>'+cr.theme+'</b> 쪽으로 기운이 차오르는 때라, 해 보고 싶은 게 많을 걸세. 이럴 땐 망설이지 말고 한 발 내디뎌 보게.');
        else if(cr.g>=0.5)L.push('요즘은 <b>'+cr.theme+'</b> 쪽으로 슬슬 바람이 부는 때일세. 차근차근 가면 손에 쥐는 게 있을 걸세.');
        else if(cr.g>-1)L.push('요즘은 <b>'+cr.theme+'</b> 쪽 일이 마음을 차지하는 때일세. 크게 좋지도 나쁘지도 않으니, 너무 애태우지 말고 차근차근 가게.');
        else{const nx=x.runs.find(u=>u.from>age&&u.from<=age+5&&u.g>=1);L.push('요즘 많이 지쳤지? 지금은 <b>'+cr.theme+'</b> 쪽 일로 짐이 무거운 때라네. 몸을 낮추고 조금만 버티게.'+(nx?' 이 고비만 넘기면 <b>'+nx.from+'세</b>부터 숨통이 트일 걸세.':''));}}}catch(e){}
    L.push('무엇이 궁금한가? 돈 얘기든 사람 얘기든, 편하게 털어놓게.');
    return nameize('<div class="bub dk"><span class="av"></span><div>'+L.map((t,i)=>'<p'+(i===0?' class="dkOpen"':'')+'>'+t+'</p>').join('')+'<div class="dkQuick">'+QUICK.map(([k,l])=>'<button type="button" data-qk="'+k+'">'+l+'</button>').join('')+'</div></div></div>');}

  // ── AI 도깨비(시험판): 계산은 앱이, 말은 Claude가. 계산 결과(facts)와 규칙만 주고 그 안에서만 답하게 ──
  // 한 번에 여러 가지 물은 것 나누기(물음표·그리고·또·~랑/하고 묻는 말) — AI에 물음목록으로 넘김
  function qParts(q){q=String(q||'');const a=q.split(/[?？!.\n]+|\s*(?:그리고|그리고요|그 ?다음|또한|또)\s+|,\s*/).map(x=>x.trim()).filter(x=>x.length>=3);
    const b=[];a.forEach(x=>{const y=x.split(/(?<=[가-힣])(?:이랑|랑|하고|과|와)\s+(?=[가-힣]{1,8}(?:운|은|는|도|이|가)?\s*(?:어때|어떤|언제|좋|될|돼|괜찮|있))/);y.forEach(z=>{z=z.trim();if(z.length>=2)b.push(z);});});return b.slice(0,5);}
  function aiFacts(t,D,gi,K){const r=base,I=r.input,age=ageNow(r),Y0=new Date().getFullYear(),G=['아주 좋음','좋음','보통','약함'],strip=x=>String(x||'').replace(/<[^>]+>/g,'').trim();
    let X=null;try{X=Haeseok.interpret(r,I.sex,age);}catch(e){}let m=null;try{m=MR.calc(r);}catch(e){}const cx=lifeCtx(I,age);
    const TK=['money','promo','jobget','jobmove','biz','invest','estate','love','couple','marry','child','exam','health','people','move','travel'];
    const yr=Y=>{const o={};TK.forEach(k=>{if(T[k])try{o[T[k].n]=G[grade(scoreOf(k,Y))];}catch(e){}});return o;};
    const PL={父:'문서·집·계약·도움',兄:'사람·경쟁·동업',孫:'재능·새 일·자녀',財:'돈·실속',官:'일·자리·명예',鬼:'압박·건강'};
    const runs=X?X.runs.filter(u=>u.to>=age&&u.from<=age+5).map(u=>({나이:Math.max(u.from,age)+'~'+Math.min(u.to,age+5)+'세',분야:PL[u.k]||'',흐름:u.g>=1.5?'좋음':u.g>=0.5?'괜찮음':u.g<=-1?'조심':'보통'})):[];
    let jobs='';try{jobs=strip((window.__jobLines?window.__jobLines():[])[0]);}catch(e){}
    const lab=x=>x&&x[0]?md(x):'';
    return {나이:age,성별:I.sex==='F'?'여자':'남자',오늘:new Date().toLocaleDateString('ko-KR'),처지:{기혼:!!(cx.married&&!cx.single),일:cx.rest?'쉬는 중/은퇴':'일하는 중'},
      타고난:X?{힘:X.strong==='weak'?'좋은 사람의 도움을 받아 크는 편':'혼자서도 길을 내는 편',성격:strip(X.HL&&X.HL.char),돈체질:X.mType||'',맞는일:jobs,지금흐름:X.curRun?(PL[X.curRun.k]||'')+' 쪽, '+(X.curRun.g>=1?'좋음':X.curRun.g<=-1?'조심':'보통'):''}:{},
      앞으로5년:runs,['올해('+Y0+')']:yr(Y0),['내년('+(Y0+1)+')']:yr(Y0+1),
      이번질문:{주제:D.n,연도:K.Y,판정:G[gi],좋은달:K.bestC||'',쉬어갈달:K.qm?'':(K.badC||[])[0]||'',좋은날:(K.bestDays||[]).slice(0,2).map(lab),좋은방향:K.dir||[],피할방향:K.badDir||[],짚은달:K.qm?{달:K.qm.m+'월',기운:K.qm.v>=0.8?'좋음':K.qm.v<=-0.4?'약함':'보통'}:null,삼재:K.sam?{지금삼재:K.sam.k>=0,끝나는해:K.sam.end,다음삼재:K.sam.next&&K.sam.next<=Y0+5?K.sam.next:null}:null},
      물음목록:qParts(lastQ).map(x=>{const k=topicOf(x);return k&&T[k]?{물음:x,주제:T[k].n,올해:G[grade(scoreOf(k,Y0))],내년:G[grade(scoreOf(k,Y0+1))]}:{물음:x};}),
      행운:m?{색:m.color,방향:m.dir,모자란기운:m.need&&m.need[0]==='火'?'따뜻함':'시원함'}:{}};}
  // 다른 화면(꿈해몽)에서 AI에 넘길 그 사람 바탕: 나이·성별·올해 분야별 운
  window.__aiBase=function(){if(!base)return null;const I=base.input,age=ageNow(base),Y0=new Date().getFullYear(),G=['아주 좋음','좋음','보통','약함'],o={};
    ['money','promo','love','couple','health','people','exam','move'].forEach(k=>{if(T[k])try{o[T[k].n]=G[grade(scoreOf(k,Y0))];}catch(e){}});
    return {나이:age,성별:I.sex==='F'?'여자':'남자',['올해('+Y0+') 분야별 운']:o};};
  const AI=(()=>{const KEYK='hongmyeongguk.aikey',ONK='hongmyeongguk.aion',PROXY='';
    // 하루 무료 2번, 그다음은 질문 1번에 엽전 5닢(오늘의 방망이로 모은 엽전)
    const FREE=2,COST=5,USEK='hongmyeongguk.aiuse',BOKK='hongmyeongguk.bok',today=()=>new Date().toDateString();
    const useGet=()=>{try{const u=JSON.parse(localStorage.getItem(USEK)||'{}');return u.d===today()?u.n||0:0;}catch(e){return 0;}};
    const bokGet=()=>{try{return JSON.parse(localStorage.getItem(BOKK)||'{}')||{};}catch(e){return {};}};
    const freeLeft=()=>Math.max(0,FREE-useGet()),coins=()=>bokGet().coins||0;
    const canAsk=()=>freeLeft()>0||coins()>=COST;
    const charge=()=>{if(freeLeft()>0){try{localStorage.setItem(USEK,JSON.stringify({d:today(),n:useGet()+1}));}catch(e){}return 'free';}
      const st=bokGet();st.coins=Math.max(0,(st.coins||0)-COST);try{localStorage.setItem(BOKK,JSON.stringify(st));}catch(e){}
      document.querySelectorAll('.bokHow .bhNow b').forEach((b,i)=>{if(i===0)b.textContent=st.coins+'닢';});return 'coin';};
    const usageTxt=()=>freeLeft()>0?'오늘 무료 '+freeLeft()+'번 남았어요 · 그다음은 질문 1번에 엽전 '+COST+'닢':'오늘 무료는 다 썼어요 · 질문 1번에 엽전 '+COST+'닢 (내 엽전 '+coins()+'닢)'; // PROXY: 나중에 서버(server/worker.js)를 올리면 그 주소를 넣고, 열쇠 없이 씀
    const get=k=>{try{return localStorage.getItem(k)||'';}catch(e){return '';}};let hist=[],libP=null;
    const SYS=['너는 한국 전통 도깨비 "방망이 도깨비"다. 홍연기문(기문둔갑) 사주 앱에서 사용자의 질문에 답한다.',
      '말투: 친근한 하게체("~일세", "~하게", "~네"). 사용자 이름은 절대 부르지 마라(필요하면 "자네"). 인사·맞장구("좋은 질문일세" 같은 말)로 시작하지 마라.',
      '반드시 지킬 것:',
      '1) 사주 계산 결과는 아래 [계산 결과] JSON에 있는 것만 쓴다. 날짜·달·나이·점수·방향을 지어내지 마라. 없는 정보는 "그건 생일만으로는 짚기 어렵네"처럼 솔직히 말한다.',
      '2) 질문이 묻는 것에 바로 답한다. 첫 줄은 짧고 힘 있는 결론 한 문장(**굵게**): 때·판정을 맨 앞에 딱 잘라 말한다(예: "**내년 7월, 그때 팔리네.**"). "~도 좋지만", "~할 수도 있네" 같은 흐린 말로 시작하지 마라.',
      '2-1) 질문 뒤의 처지를 읽어라. "언제 ~될까/팔릴까/붙을까"는 아직 안 됐다는 뜻이다. 그 사람이 기다리는 일에 대해 "지금도(올해도) 좋지만"처럼 지나간·지금 때를 좋았다고 말하지 마라(안 됐는데 좋았다고 하면 거짓말로 들린다). 이미 친 시험·면접은 결과로, 앞으로 할 일은 준비로 답하고, 누구 일인지(나·남편·자식)도 맞춘다.',
      '2-2) [계산 결과].오늘을 보고, 올해가 거의 끝났으면(11~12월) 올해 남은 때는 한마디로만 넘기고 다음 좋은 때에 힘을 준다.',
      '2-3) 앞 대화와 같은 문장·장면·한 수를 되풀이하지 마라. 주제가 비슷해도 이번 질문만의 각도로 새로 말한다.',
      '2-4) 한 번에 물음이 여러 개면(물음표가 없어도 "그리고·또·~랑·~하고"로 이어진 것 포함, [계산 결과].물음목록 참고) 하나도 빼지 말고 물음마다 따로 답한다. 이때는 물음마다 "▶ (물음 짧게)" 줄로 시작해 결론 한 줄 + 짧은 이유/때 한 줄씩. 맨 끝에 💡 한 수 하나. 이 경우 6줄 제한은 물음 수에 맞게 늘려도 된다.',
      '3) 쉬운 생활 말로만. 宮·世·鬼·용신·십성·신강·조후·도화·홍염·공망·휴문 같은 전문 용어를 쓰지 마라.',
      '4) 앞날 얘기는 지금 나이부터 5년 안만. 그 뒤는 말하지 마라.',
      '5) 앞뒤가 엇갈리지 않게. 결론과 이유·조언이 같은 방향이어야 한다.',
      '6) 짧게(물음이 하나일 때): 4~6줄. 형식(각 줄 맨 앞 표시): 결론 줄(표시 없음) / "🎬 " 이런 일이 생기기 쉽다(생활 장면 한 문장) / "🔍 " 왜 그런지 한 문장(계산 결과를 쉬운 말로) / "📅 " 때(좋은 달·날이 [계산 결과]에 있고 질문에 필요할 때만) / "💡 " 도깨비의 한 수(바로 할 수 있는 일 하나).',
      '7) 겁주지 말고 따뜻하게. 나쁜 운도 "이렇게 하면 넘긴다"로 끝낸다. 건강·법·큰돈은 단정하지 말고 전문가와 함께 보라고 짧게 덧붙인다.',
      '8) 마크다운 제목·목록 기호·표는 쓰지 말고, 굵게(**)만 쓴다.',
      '9) [계산 결과].이번질문.앱의결론은 같은 앱이 규칙으로 낸 결론이다. 네 결론은 반드시 이것과 같은 방향이어야 한다(된다·충분하다를 어렵다로, 어렵다를 된다로 뒤집지 마라). 판정이 "보통" 이상이면 "가능성 충분·해 볼 만하다" 쪽으로 말하고, 약한 달이 끼어 있어도 결론을 낮추지 말고 "그 달엔 마음만 다잡으면" 정도로만 덧붙인다. 판정이 "약함"일 때만 조심스럽게 말한다.'].join('\n');
    function loadLib(){if(window.Anthropic)return Promise.resolve();if(libP)return libP;libP=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='js/vendor/anthropic.browser.js';sc.onload=ok;sc.onerror=()=>{libP=null;no(new Error('lib'));};document.head.appendChild(sc);});return libP;}
    const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const toHtml=txt=>esc(txt).split(/\n+/).map(l=>l.trim()).filter(Boolean).map((l,i)=>{l=l.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');return /^💡/.test(l)?'<p class="hanSu">'+l.replace(/^💡\s*/,'💡 <b>도깨비의 한 수</b> ')+'</p>':/^🎬/.test(l)?'<p class="scene">'+l+'</p>':'<p'+(i===0?' class="ansV"':'')+'>'+l+'</p>';}).join('');
    async function ask(q,facts,elId,done,opt){opt=opt||{};const sys=opt.sys||SYS;const box=()=>document.getElementById(elId);let txt='';
      if(!canAsk()){const b=box();if(b){b.innerHTML='<p class="aiErr">🪙 오늘 무료 질문 '+FREE+'번을 다 썼고, 엽전이 '+(COST-coins())+'닢 모자라네. 오늘의 방망이로 엽전을 모으거나 <button type="button" class="aiBuy">🪙 엽전 사기</button>, 아니면 내일 다시 오게(무료 '+FREE+'번이 다시 생기네). 아래 <b>예전 방식 답</b>을 펼쳐 보게.</p>';const old=b.parentNode.querySelector('.aiOld');if(old)old.open=true;}return;}
      const msgs=(opt.noHist?[]:hist.slice(-6)).concat([{role:'user',content:'['+(opt.tag||'계산 결과')+']\n'+JSON.stringify(facts)+'\n\n['+(opt.qtag||'질문')+']\n'+q}]);
      try{let finalTxt='';
        if(PROXY){const res=await fetch(PROXY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({system:sys,messages:msgs})});if(!res.ok)throw new Error('proxy '+res.status);finalTxt=(await res.json()).text||'';}
        else{await loadLib();const client=new window.Anthropic({apiKey:get(KEYK),dangerouslyAllowBrowser:true});
          const stream=client.beta.messages.stream({model:'claude-opus-5-5',max_tokens:2000,betas:['server-side-fallback-2026-07-01'],fallbacks:'default',
            output_config:{effort:'low'},system:[{type:'text',text:sys,cache_control:{type:'ephemeral'}}],messages:msgs});
          stream.on('text',d=>{txt+=d;const b=box();if(b)b.innerHTML=toHtml(txt);});
          const fin=await stream.finalMessage();if(fin.stop_reason==='refusal')throw new Error('refusal');
          finalTxt=fin.content.filter(c=>c.type==='text').map(c=>c.text).join('');}
        const paid=charge(),html=toHtml(finalTxt)+'<p class="aiUse">'+(paid==='free'?'🎁 무료 질문 · ':'🪙 엽전 '+COST+'닢 씀 · ')+usageTxt()+'</p>';const b=box();if(b)b.innerHTML=html;const um=document.getElementById('aiMsg');if(um&&AI_ON())um.textContent=usageTxt();if(!opt.noHist)hist.push({role:'user',content:q},{role:'assistant',content:finalTxt});done&&done(html);}
      catch(err){const A=window.Anthropic;let why='AI 도깨비가 지금 대답을 못 하네.';
        if(A&&err instanceof A.AuthenticationError)why='🔑 AI 열쇠가 맞지 않네. 아래 "AI 열쇠"를 다시 넣어 주게.';
        else if(A&&err instanceof A.RateLimitError)why='잠시 질문이 몰렸네. 조금 뒤에 다시 물어 주게.';
        else if(A&&err instanceof A.APIError)why='AI 쪽에 문제가 생겼네('+err.status+'). 조금 뒤에 다시 해 보게.';
        else if(err&&err.message==='lib')why='AI 도구를 불러오지 못했네. 인터넷 연결을 확인해 주게.';
        else if(err&&err.message==='refusal')why='그 질문은 AI 도깨비가 답하기 어렵네.';
        const b=box();if(b){b.innerHTML='<p class="aiErr">'+why+' 아래 <b>예전 방식 답</b>을 펼쳐 보게.</p>';const old=b.parentNode.querySelector('.aiOld');if(old)old.open=true;}}}
    const AI_ON=()=>get(ONK)==='1'&&(!!get(KEYK)||!!PROXY);
    return {on:AI_ON,ask,KEYK,ONK,proxy:!!PROXY,usageTxt};})();
  window.__ai=AI;
  // 설정 줄: 질문 상자 밑 'AI 도깨비(시험판)' 켜기 + 열쇠 넣기(열쇠는 이 휴대폰에만 저장)
  {const af=document.querySelector('.askFree');if(af&&!$('aiRow')){const d=document.createElement('div');d.id='aiRow';d.className='aiRow';
    const g=k=>{try{return localStorage.getItem(k)||'';}catch(e){return '';}},sv=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k);}catch(e){}};
    d.innerHTML='<label class="aiTog"><input type="checkbox" id="aiOn"> 🤖 <b>AI 도깨비</b> <small>(시험판)</small></label><button type="button" id="aiKeyBtn">🔑 AI 열쇠</button>'+
      '<div id="aiKeyBox" hidden><input id="aiKey" type="password" placeholder="sk-ant-로 시작하는 열쇠" autocomplete="off"><button type="button" id="aiKeySave">저장</button><p class="note">열쇠는 이 휴대폰에만 저장되고 다른 곳으로 보내지 않아요. 질문 한 번에 몇십 원 정도 들어요.</p></div><p class="aiMsg" id="aiMsg"></p>';
    af.after(d);const on=$('aiOn'),msg=$('aiMsg');on.checked=g(AI.ONK)==='1';
    const paint=()=>{msg.textContent=on.checked?(g(AI.KEYK)||AI.proxy?'켜졌어요. '+AI.usageTxt():'AI 열쇠를 먼저 넣어 주세요.'):'하루 2번은 무료, 그다음은 질문 1번에 엽전 5닢이에요.';};paint();
    on.addEventListener('change',()=>{sv(AI.ONK,on.checked?'1':'');if(on.checked&&!g(AI.KEYK)&&!AI.proxy)$('aiKeyBox').hidden=false;paint();});
    $('aiKeyBtn').addEventListener('click',()=>{const b=$('aiKeyBox');b.hidden=!b.hidden;});
    $('aiKeySave').addEventListener('click',()=>{const v=$('aiKey').value.trim();sv(AI.KEYK,v);$('aiKey').value='';$('aiKeyBox').hidden=true;msg.textContent=v?'열쇠를 저장했어요.':'열쇠를 지웠어요.';setTimeout(paint,1200);});}}
  function render(){
    const out=$('askOut');if(!base){out.innerHTML='';return;}
    if(histBase!==base){hist=[];histBase=base;curT=null;abQ=null;}
    const showAll=()=>{out.innerHTML=hist.map(x=>'<div class="old">'+x+'</div>').join('')+'<div class="cur">'+curHtml+'</div>';out.querySelectorAll('.old .askFollow,.old .dkQuick').forEach(x=>x.remove());if(window.__hangulize)window.__hangulize(out);};
    if(!curT){curHtml=greetHtml();showAll();return;}
    const t=curT,D=T[t],r=base;const Y=new Date().getFullYear()+yrOff;
    const rs=sinsu(yearGZ(Y));const yi=Haeseok.yearly(rs,r.input.sex,Y-r.input.y+1);
    const nat=chartScore(r,t),yr=chartScore(rs,t);const K={nat,yr,rs,Y};
    const [lq]=topicLq(t);
    let ys=yr.s;if(yi.out.hangPal&&(lq.includes(rs.lqH[yi.out.hangPal])))ys+=0.6;
    let total=nat.s*0.35+ys*0.65;let gi=grade(total);let special='';
    if(D.special==='samjae'){
      const yb=BRS.indexOf(r.pillars[0][1]);const k=samjaeOf(yb,Y);const sg=pScore(rs,rs.sePal,t)+pScore(rs,rs.seHeavPal,t)*0.5;
      if(k<0){gi=sg>0.6?0:1;}else{gi=sg>0.6?2:(k===1?3:2);}
      if(k>=0&&sg>0.6)total=Math.max(total,0.7);
      {let pe=null;for(let yy=Y-1;yy>Y-13;yy--){if(samjaeOf(yb,yy)===2){pe=yy;break;}}let nx=null;for(let yy=Y+1;yy<Y+13;yy++){if(samjaeOf(yb,yy)===0){nx=yy;break;}}
        K.sam={k,ani:ANI[yb],st:k>=0?Y-k:null,end:k>=0?Y-k+2:null,prevEnd:pe,next:nx,bok:k>=0&&sg>0.6,anis:SAMJAE.find(x=>x[0].includes(yb))[1].map(z=>ANI[z])};}
      const ani=ANI[yb];
      special+='<h4>🐾 나의 삼재</h4><p><b>'+ani+'띠</b>는 <b>'+SAMJAE.find(x=>x[0].includes(yb))[1].map(z=>ANI[z]).join('·')+'띠 해</b>에 삼재가 들어요.</p>';
      if(k>=0)special+='<p><b>'+Y+'년은 '+STG[k]+'</b>예요. '+['삼재가 들어오는 해라 새로 벌이는 일에 변수가 생기기 쉬워요.','삼재가 가장 깊이 머무는 해라 건강과 안전, 큰돈 문제를 특히 조심해요.','삼재가 나가는 해라 마무리를 잘하면 다음 해부터 운이 풀려요.'][k]+(sg>0.6?' 다만 그해 나의 자리(세궁)의 문과 자리가 좋아서 <b>복삼재</b>로 볼 수 있어요. 조심하되 기회도 잡을 수 있는 해예요.':'')+'</p>';
      else special+='<p><b>'+Y+'년은 삼재가 아니에요.</b></p>';
      let ns=null;for(let yy=Y0now();yy<Y0now()+13;yy++){const kk=samjaeOf(yb,yy);if(kk===0){ns=yy;break;}}
      if(k>=0)special+='<p>이번 삼재: <b>'+(Y-k)+'~'+(Y-k+2)+'년</b> ('+(Y-k)+' 들삼재 · '+(Y-k+1)+' 눌삼재 · '+(Y-k+2)+' 날삼재)</p>';
      if(ns&&ns<=Y0now()+5)special+='<p>다음 삼재: <b>'+ns+'~'+(ns+2)+'년</b> ('+ns+' 들삼재 · '+(ns+1)+' 눌삼재 · '+(ns+2)+' 날삼재)</p>';
    }
    if(D.special==='caution'){
      const risks=[];const dk=p=>DK[rs.door[p]]||'';const bad=d=>['傷門','驚門','死門','杜門'].includes(d);const badg=g=>['絶命','禍害','絶體'].includes(g);
      for(let p=1;p<=9;p++){
        if(rs.lqH[p]==='鬼'&&p!==5)risks.push(['🏥','건강·압박',dirOf(p)+' 칸에 나를 누르는 귀(鬼)가 '+(bad(rs.door[p])||badg(rs.gua[p])?'<b>'+dk(p)+'·'+GK[rs.gua[p]]+'</b>'+jo(GK[rs.gua[p]],'과','와')+' 함께 있어요. 과로, 사고, 윗사람·관공서와의 마찰을 조심하세요.':'있어요. 무리하면 몸과 마음이 지치기 쉬우니 쉼을 챙기세요.'),bad(rs.door[p])||badg(rs.gua[p])?2:1]);
        if(rs.lqH[p]==='兄'&&p!==5&&(pScore(rs,p,t)>0.3||rs.lqE[p]==='兄'))risks.push(['💸','돈 나감',dirOf(p)+' 칸에 형(兄)의 힘이 커요. 지출, 보증, 돈 빌려주기, 경쟁자에게 돈이 새기 쉬워요.',1]);
        if(rs.kong.has(p)&&['財','官'].includes(rs.lqH[p]))risks.push(['🫥','헛된 기대',dirOf(p)+' 칸의 '+LQK[rs.lqH[p]]+' 기운이 공망이에요. 크게 기대한 '+(rs.lqH[p]==='財'?'돈':'자리')+'이 생각보다 작을 수 있으니 계획을 넉넉히 잡으세요.',1]);
      }
      const hp=yi.out.hangPal;if(hp&&hp!==5&&(bad(rs.door[hp])||badg(rs.gua[hp])))risks.push(['🌀','한 해의 큰일',Y+'년의 큰일이 드러나는 '+dirOf(hp)+' 칸이 <b>'+dk(hp)+'·'+GK[rs.gua[hp]]+'</b> 자리예요. 큰 변화가 생기면 서두르지 말고 한 번 더 확인하세요.',2]);
      const yzb=BRS.indexOf(yearGZ(Y)[1]),db=BRS.indexOf(r.pillars[2][1]),ybb=BRS.indexOf(r.pillars[0][1]);
      if((yzb+6)%12===db)risks.push(['🔄','생활 변동',Y+'년의 띠가 내 생활의 자리(일지)와 부딪혀요(세운 충). 이사, 이직, 이별처럼 생활이 흔들리는 일이 생기기 쉬워요.',2]);
      if((yzb+6)%12===ybb)risks.push(['👪','가족·윗사람',Y+'년의 띠가 내 띠와 부딪혀요. 부모님이나 윗사람의 일로 마음 쓸 일이 생기기 쉬워요.',1]);
      const k=samjaeOf(ybb,Y);if(k>=0)risks.push(['🐾','삼재',Y+'년은 '+STG[k]+'예요. 큰 결정과 안전에 평소보다 신경 쓰세요.',k===1?2:1]);
      const w=risks.reduce((a,x)=>a+x[3],0);gi=w===0?0:w<=2?1:w<=5?2:3;
      total=[1.6,1.1,0.6,0][gi];
      special+='<h4>⚠️ '+Y+'년 조심할 것</h4>'+(risks.length?risks.map((x,i2)=>'<p>'+(i2+1)+'. '+x[0]+' <b>'+x[1]+'</b> · '+x[2]+'</p>').join(''):'<p>뚜렷한 위험 신호가 없어요. 평소처럼 성실하게 지내면 충분해요.</p>');
    }
    if(D.special==='people'){
      const dg=r.pillars[2][0];const ty=TIANYI[dg].map(z=>ANI[z]+'띠');const db=BRS.indexOf(r.pillars[2][1]);
      const hap=[];for(let z=0;z<12;z++)if(pin(LIUHE2,db,z))hap.push(ANI[z]+'띠');
      let ch=[ANI[(db+6)%12]+'띠'];for(let z=0;z<12;z++)if(pin(WONJIN2,db,z))ch.push(ANI[z]+'띠');ch=ch.filter(x=>!ty.includes(x));
      special+='<h4>🌟 나의 귀인</h4><p><b>귀인 띠: '+ty.join(', ')+'</b> · 태어난 날의 천간으로 정해지는 <b>천을귀인</b>이에요. 어려울 때 결정적으로 도와주는 사람이 이 띠에서 나오기 쉬워요.</p>';
      special+='<p><b>마음이 잘 맞는 띠: '+hap.join(', ')+'</b> · 내 생활의 자리(일지)와 합을 이뤄 함께 있으면 편한 사람이에요.</p>';
      if(ch.length)special+='<p>조심할 띠: <b>'+ch.join(', ')+'</b> · 부딪히거나(충) 서운함이 쌓이기 쉬운(원진) 관계예요. 나쁜 사람이라는 뜻이 아니라, 돈 거래나 큰 약속만 조심하면 돼요.</p>';
    }
    const pct=Math.max(8,Math.min(100,Math.round((total+1.5)/4.2*100)));
    let h='';
    h+='<div class="askHead" data-s="'+total.toFixed(2)+'"><span class="em">'+D.e+'</span><div><b>'+Y+'년 '+(D.special==='caution'?'조심할 것':D.special==='samjae'?'삼재':(/운$/.test(D.n)?D.n:D.n+' 운'))+'</b><span class="ghPill '+GR[gi][1]+'">'+GR[gi][0]+'</span></div></div>';
    h+='<div class="ghBar"><i style="width:'+pct+'%"></i></div>';
    h+='<p class="askV">'+D.v[gi]+'</p>';
    const TNx=TN[(T[t]&&T[t].base)||t]||D.n.replace(/운$/,''),GW=['아주 좋은 편','좋은 편','보통','약한 편'];
    h+=special;
    const skipNat=D.special==='samjae'||D.special==='caution';
    // 타고난 운
    // 쉬운 말로: 칸·문·자리 같은 말 없이 '타고난 운'과 '그해 운'을 한 줄씩
    if(!skipNat){const ng=grade(nat.s),nh=nat.hits[0],age=Y-r.input.y+1;
      h+='<h4>🌱 타고난 '+TNx+' 운</h4><p>타고난 '+TNx+' 운은 <b>'+GW[ng]+'</b>일세. '+['타고나기를 이 일에 도와주는 기운이 있어서, 애쓴 만큼 결과가 잘 나오는 사람일세.','타고나기를 이 일에 힘이 받쳐 주는 편이라, 하는 만큼 따라오네.','타고난 힘은 보통이라, 그해 운과 준비가 결과를 정하네.','타고난 힘은 약한 편이라, 서두르지 말고 좋은 때를 골라 움직이면 되네.'][ng]+
        (nh?(nh.layer==='겉'?' 남 눈에도 잘 보이는 운이라 기회가 먼저 찾아오는 편일세.':' 겉으로 드러나기보다 속으로 쌓이는 운이라, 시간이 지날수록 빛나네.'):'')+(nh&&r.kong.has(nh.p)?' 다만 기대보다 작게 올 수 있으니 욕심은 조금 덜게.':'')+'</p>';
      if(nh){const p=nh.p,[e0,e1]=r.ageE[p],[h0,h1]=r.ageH[p];const rg=(a,c)=>a===c?a+'세':a+'~'+c+'세';
        const fr=[[e0,e1],[h0,h1]].filter(([a,c])=>c>=age&&a<=age+5).map(([a,c])=>'<b>'+rg(Math.max(a,age),c)+'</b>');
        if(fr.length)h+='<p>이 운이 특히 힘을 받는 나이: '+fr.join(', ')+((age>=e0&&age<=e1)||(age>=h0&&age<=h1)?' — <b>바로 지금일세.</b>':'')+'</p>';}
      const yg=grade(ys);
      h+='<h4>📅 '+Y+'년 '+TNx+' 운</h4><p>'+(yg===gi?Y+'년 '+TNx+' 운은':Y+'년 흐름만 떼어 보면')+' <b>'+GW[yg]+'</b>일세. '+['막혔던 일이 술술 풀리는 해일세.','하는 만큼 결과가 따라오는 해일세.','크게 막히지도 트이지도 않는 해일세.','한 박자 쉬어 가며 준비하는 해일세.'][yg]+'</p>';
      if(yi.out.hangPal)h+='<p>'+(lq.includes(rs.lqH[yi.out.hangPal])?Y+'년에는 이 일이 한 해의 <b>중심</b>이 되네. 힘을 실어도 좋네.':Y+'년의 중심은 다른 일이라, 이 일은 조용히 흘러가네.')+'</p>';
    }
    if(D.special==='years'){
      const Y0=new Date().getFullYear();const ys2=[];
      for(let yy=Y0;yy<Y0+5;yy++){try{const rsx=sinsu(yearGZ(yy));const yix=Haeseok.yearly(rsx,r.input.sex,yy-r.input.y+1);let sc=chartScore(rsx,t).s;if(yix.out.hangPal&&lq.includes(rsx.lqH[yix.out.hangPal]))sc+=0.6;ys2.push([yy,sc,yearGZ(yy)]);}catch(e){}}
      const best=ys2.slice().sort((a,b2)=>b2[1]-a[1]).slice(0,2).sort((a,b2)=>a[0]-b2[0]);K.best=best.map(x=>x[0]);const worst=ys2.slice().sort((a,b2)=>a[1]-b2[1]).slice(0,1).sort((a,b2)=>a[0]-b2[0]);
      h+='<h4>💒 앞으로 5년 중 좋은 해</h4><p>'+best.map(([yy,sc,gz])=>'<b>'+yy+'년('+gz+'년, '+(yy-r.input.y+1)+'세)</b>').join(', ')+'</p>';
      h+='<p>이 해에는 배우자의 자리와 가정의 문서가 함께 힘을 받아요. 결혼이나 약혼, 상견례 같은 큰일을 이때로 잡아 보세요.</p>';
      h+='<p class="note">조금 천천히 가도 좋은 해: '+worst.map(([yy])=>yy+'년').join(', ')+'</p>';
    }
    if(D.special==='career'){
      const W={};for(let p=1;p<=9;p++){[[r.lqH[p],1],[r.lqE[p],0.6]].forEach(([q,w])=>{if(q&&q!=='世')W[q]=(W[q]||0)+w*(1+Math.max(0,pScore(r,p,t))*0.5);});}
      const top=Object.entries(W).sort((a,b2)=>b2[1]-a[1]).slice(0,2).map(x=>x[0]);
      const F={官:'공무원, 공공기관, 대기업 관리직, 경찰·군인, 법무처럼 조직과 규칙 속에서 인정받는 일',財:'사업, 영업, 금융·회계, 유통·무역처럼 돈의 흐름을 다루고 성과가 숫자로 보이는 일',孫:'예술·디자인, 콘텐츠·방송, 요리, 기술·개발, 교육·서비스처럼 재능과 표현을 살리는 일',父:'연구, 교육, 출판·기록, 부동산·자격증 전문직처럼 지식과 문서를 다루는 일',兄:'프리랜서, 스포츠, 협업 프로젝트, 중개처럼 사람들과 어울려 함께 해내는 일',鬼:'의료·보건, 보안·안전, 위기 관리처럼 어려움을 다루고 사람을 지키는 일'};
      const E={甲:'목',乙:'목',丙:'화',丁:'화',戊:'토',己:'토',庚:'금',辛:'금',壬:'수',癸:'수'};
      const EF={목:'교육·출판·디자인·환경처럼 기르고 키우는 분야',화:'방송·광고·IT·공연처럼 드러내고 알리는 분야',토:'부동산·건설·상담·중개처럼 사람과 터전을 잇는 분야',금:'금융·법·기계·의료 기술처럼 정확함과 결단이 필요한 분야',수:'무역·유통·연구·기획처럼 흐름을 읽고 생각하는 분야'};
      const el=E[r.pillars[2][0]];
      h+='<h4>🛠️ 잘 맞는 분야</h4>';
      top.forEach(q=>{h+='<p><b>'+LQK[q]+'</b>의 힘이 커요 → '+F[q]+'</p>';});
      h+='<p><b>일간 '+el+'</b>의 기운 → '+EF[el]+'</p>';
      try{const tt=Saju4.personality(r.pillars,r);const TY=typeof GM_TYPES!=='undefined'?GM_TYPES[tt.code]:null;h+='<p><b>'+(TY?TY[0]+' '+TY[1]+' '+TY[2]:'나의 기질')+'</b> · '+tt.work+'</p>';}catch(e){}
    }
    // 좋은 달
    // 좋은 달: 앞으로 올 달만(지난 달은 빼고, 올해가 끝나 가면 내년 달까지), 양력 날짜 범위도 함께
    const mScore=(rsX)=>{const o=[];for(let m=1;m<=12;m++){const p=MPAL[m];const lh=lq.indexOf(rsX.lqH[p]),le=lq.indexOf(rsX.lqE[p]);let v=(lh===0?1.4:lh===1?0.8:le===0?0.6:le===1?0.3:0)+pScore(rsX,p,t)*0.6;if(topicLq(t)[1].includes(rsX.lqH[p]))v-=0.8;o.push(v);}return o;};
    const ms=mScore(rs).map((v,i)=>[i+1,v]);
    const nowL=(()=>{try{const l=Solar.fromDate(new Date()).getLunar();return {y:l.getYear(),m:Math.abs(l.getMonth())};}catch(e){return {y:Y,m:1};}})();
    const solarRange=(ly,lm)=>{try{const a=Lunar.fromYmd(ly,lm,1).getSolar();const nx=lm===12?Lunar.fromYmd(ly+1,1,1):Lunar.fromYmd(ly,lm+1,1);const b=nx.getSolar().next(-1);return a.getMonth()+'/'+a.getDay()+'~'+b.getMonth()+'/'+b.getDay();}catch(e){return '';}};
    const cand=[];
    if(yrOff===0){ms.forEach(([m,v])=>{if(m>=nowL.m)cand.push({y:Y,m,v});});
      if(nowL.m>=7){try{const rs2=sinsu(yearGZ(Y+1));mScore(rs2).forEach((v,i)=>{if(i+1<=nowL.m+3)cand.push({y:Y+1,m:i+1,v});});}catch(e){}}}
    else ms.forEach(([m,v])=>cand.push({y:Y,m,v}));
    const Y0=new Date().getFullYear(),M0=new Date().getMonth()+1;const lab=c=>{const t=smon(c.y,c.m);if(yrOff===0&&t.y===Y0&&t.m===M0)return '이번 달('+t.m+'월)';return (yrOff!==0||t.y>Y0+1?t.y+'년 ':t.y>Y0?'내년 ':'')+t.m+'월';};
    const goodC=cand.filter(c=>c.v>=0.8).sort((a,b)=>b.v-a.v).slice(0,3).sort((a,b)=>a.y-b.y||a.m-b.m);
    const badC=cand.filter(c=>c.v<=-0.4).sort((a,b)=>a.v-b.v).slice(0,2).sort((a,b)=>a.y-b.y||a.m-b.m);
    const good=goodC.map(c=>c.m),badm=badC.map(c=>c.m);K.good=good;K.badm=badm;K.goodC=goodC.map(lab);K.badC=badC.map(lab);K.bestC=goodC.length?lab(goodC.slice().sort((a,b)=>b.v-a.v)[0]):null;
    {const mm=/(음력\s*)?(1[0-2]|[1-9])\s*월/.exec(lastQ||'');if(mm){const m0=+mm[2];let lm=m0;if(!mm[1]){const f=[1,2,3,4,5,6,7,8,9,10,11,12].find(x=>smon(Y,x).m===m0);if(f)lm=f;}K.qm={m:m0,lun:!!mm[1],v:ms[lm-1][1]};}}
    h+='<h4>🗓️ 앞으로 좋은 달 · 조심할 달</h4><p>'+(goodC.length?'<b>좋은 달: '+K.goodC.join(', ')+'</b>. 중요한 일을 이때 하세요.':'앞으로 몇 달 안에는 특별히 강한 달이 없어요. 아래 좋은 날을 활용하세요.')+(badC.length?' 조심할 달: '+K.badC.join(', ')+'.':'')+'</p>';
    // 그날 이 일에 맞는 정도(일진 육친·그날 칸)
    const dcache={};const dayV=dt=>{try{const x=dayInfo(dt.getFullYear(),dt.getMonth()+1,dt.getDate(),dcache);const dp=x.d.p;const li=lq.indexOf(x.rs.lqH[dp]);const dn={子:1,丑:10,寅:3,卯:8,辰:5,巳:2,午:7,未:10,申:9,酉:4,戌:5,亥:6}[x.d.gz[1]],dq=Gimun.liuqin(dn,r.se),di=lq.indexOf(dq==='鬼'&&lq.includes('官')?'官':dq);const v=(di===0?2.2:di===1?1.0:topicLq(t)[1].includes(dq)?-1.2:0)+x.d.g*0.25+(li===0?0.8:li===1?0.4:0)+pScore(x.rs,dp,t)*0.6-(topicLq(t)[1].includes(x.rs.lqH[dp])?0.6:0);return [dt,v,x.d.gz];}catch(e){return null;}};
    // 제일 좋은 달 안에서 좋은 날 2개(그 달과 날이 어긋나지 않게)
    {const bc=goodC.length?goodC.slice().sort((a,b)=>b.v-a.v)[0]:null;K.bestDays=[];
      if(bc){try{const sa=Lunar.fromYmd(bc.y,bc.m,1).getSolar(),sb=(bc.m===12?Lunar.fromYmd(bc.y+1,1,1):Lunar.fromYmd(bc.y,bc.m+1,1)).getSolar();
        const t0=new Date();t0.setHours(12,0,0,0);let d=new Date(sa.getYear(),sa.getMonth()-1,sa.getDay(),12);const end=new Date(sb.getYear(),sb.getMonth()-1,sb.getDay(),12);if(d<=t0)d=new Date(t0.getTime()+864e5);
        const L=[];for(;d<end;d=new Date(d.getTime()+864e5)){const v=dayV(d);if(v)L.push(v);}
        const seen=new Set();for(const x of L.sort((a,b)=>b[1]-a[1])){if(seen.has(x[2][1]))continue;seen.add(x[2][1]);K.bestDays.push(x);if(K.bestDays.length>=2)break;}K.bestDays.sort((a,b)=>a[0]-b[0]);}catch(e){}}}
    // 좋은 날 (올해일 때만, 앞으로 60일)
    if(yrOff===0){
      const now=new Date();const cache={};const days=[];
      for(let i=1;i<=60;i++){const dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);const v=dayV(dt);if(v)days.push(v);}
      const top=[];{const seen=new Set();for(const x of days.slice().sort((a,b)=>b[1]-a[1])){if(seen.has(x[2][1]))continue;seen.add(x[2][1]);top.push(x);if(top.length>=3)break;}}top.sort((a,b)=>a[0]-b[0]);K.days=top.slice().sort((a,b)=>b[1]-a[1]).slice(0,3).sort((a,b)=>a[0]-b[0]);
      if(D.special==='caution'){const low=days.slice().sort((a,c)=>a[1]-c[1]).slice(0,3).sort((a,c)=>a[0]-c[0]);h+='<h4>🚧 앞으로 60일 중 조심할 날</h4><p>'+low.map(([dt])=>'<b>'+(dt.getMonth()+1)+'월 '+dt.getDate()+'일('+'일월화수목금토'[dt.getDay()]+')</b>').join(', ')+'</p>';}
      h+='<h4>✨ 앞으로 60일 중 좋은 날</h4><p>'+top.map(([dt,v,gz])=>'<b>'+(dt.getMonth()+1)+'월 '+dt.getDate()+'일('+'일월화수목금토'[dt.getDay()]+')</b>').join(', ')+'</p><p class="note">'+(D.special==='caution'||D.special==='samjae'?'그날 운이 순하고 탈이 적은 날을 골랐어요.':'그날 운과 '+D.n+jo(D.n,'이','가')+' 잘 맞는 날을 골랐어요.')+'</p>';
    }
    // 방위
    if(D.dir||t==='move'||D.special==='caution'){
      const ps=[1,2,3,4,6,7,8,9].map(p=>[p,pScore(rs,p,t)+(lq.includes(rs.lqH[p])?0.5:0)]).sort((a,b)=>b[1]-a[1]);
      const gd=ps.filter(x=>x[1]>0.5).slice(0,2),bd=ps.slice().reverse().filter(x=>x[1]<0).slice(0,2);K.dir=gd.map(([p])=>dirOf(p));K.badDir=bd.map(([p])=>dirOf(p));
      h+='<h4>🧭 '+Y+'년 좋은 방위</h4>';
      h+=gd.length?'<p>좋은 방위: <b>'+gd.map(([p])=>dirOf(p)).join(', ')+'</b> — 이쪽으로 움직이거나 이쪽을 향해 앉으면 일이 잘 붙어요.</p>':'<p>올해는 특별히 좋은 방향이 두드러지지 않아요. 피할 방위만 조심하세요.</p>';
      if(bd.length)h+='<p>피할 방위: <b>'+bd.map(([p])=>dirOf(p)).join(', ')+'</b> — 큰 이사·계약 장소로는 되도록 피하세요.</p>';
      h+='<p class="note">방위는 지금 사는 곳(또는 집·회사)을 가운데로 놓고 본 방향이에요.</p>';
    }
    h+='<h4>💡 이렇게 해 보세요</h4>'+D.tips.map(x=>'<p>· '+easyTip(x)+'</p>').join('');
    h+='<p class="note">타고난 운과 '+Y+'년 운을 함께 계산한 참고용 풀이예요. 점수, 좋은 날·달, 방위는 앱이 정한 참고용 규칙이라 전통 해단과 다를 수 있어요. 중요한 결정은 상황을 함께 살펴서 하세요.</p>';
    if(t==='gen')h=h.replace(/그 일 운/g,'전체 운').replace(/그 일/g,'전체 운'); // '내 사주 어때?' 같은 전체 질문
    if(histBase!==base){hist=[];histBase=base;}
    const sp=D.special==='caution'||D.special==='samjae';
    const ans=(abQ?decide(abQ,K):talk(t,D,gi,K)).replace(/(<p[^>]*>)\s*(?:\p{Extended_Pictographic}\uFE0F?\s*)+/gu,'$1'); // 문단 앞 그림 글자는 빼고 글로만
    curHtml='<div class="bub me">'+escH(lastQ)+'</div><div class="bub dk"><span class="av"></span><div>'+softTone(fitProf(ans))+'<details class="askMore"'+(sp?' open':'')+'><summary>📜 자세한 풀이 보기</summary>'+hage(softTone(fitProf(h)))+'</details>'+follow(t,D)+'</div></div>';
    if(AI.on()&&!abQ){const oldAns=softTone(fitProf(ans)),id='ai'+Date.now();
      curHtml='<div class="bub me">'+escH(lastQ)+'</div><div class="bub dk"><span class="av"></span><div><div class="aiAns" id="'+id+'"><p class="aiWait">🤖 도깨비가 생각하는 중… 뚝딱</p></div>'+
        '<details class="askMore aiOld"><summary>📋 예전 방식 답 보기(비교)</summary>'+oldAns+'</details><details class="askMore"><summary>📜 자세한 풀이 보기</summary>'+hage(softTone(fitProf(h)))+'</details>'+follow(t,D)+'</div></div>';
      showAll();const myHtml=curHtml;const fx=aiFacts(t,D,gi,K);fx.이번질문.앱의결론=(oldAns.match(/<p[^>]*>[\s\S]*?<\/p>/g)||[]).slice(0,3).map(x=>x.replace(/<[^>]+>/g,'').trim()).filter(Boolean).join(' / ').slice(0,300);AI.ask(lastQ,fx,id,html=>{const fix=x=>x.replace(new RegExp('<div class="aiAns" id="'+id+'">[\\s\\S]*?<\\/div><details class="askMore aiOld">'),'<div class="aiAns">'+html+'</div><details class="askMore aiOld">');
        // 답이 오기 전에 다음 질문을 해서 앞 답이 '지난 대화'로 밀려나도, 거기 남은 '생각하는 중'을 답으로 바꿈
        if(curHtml===myHtml)curHtml=fix(curHtml);else hist=hist.map(fix);});return;}
    showAll();
  }
  // 화면
  const chips=$('askChips');chips.innerHTML=GROUPS.map(([g,l])=>'<p class="askG">'+l+'</p><div class="askChips3">'+ORDER.filter(k=>T[k].g===g).map(k=>'<button type="button" data-t="'+k+'">'+T[k].e+' '+T[k].n+'</button>').join('')+'</div>').join('');
  const allChips=()=>[...chips.querySelectorAll('button')];
  function autoQ(t){const D=T[t],Y=new Date().getFullYear()+yrOff;return D.special==='caution'?Y+'년에 조심할 건 뭐예요?':D.special==='samjae'?Y+'년 삼재가 들었나요?':ACT[t]?Y+'년에 '+D.n+', 해도 될까요?':Y+'년 '+D.n+(/운$/.test(D.n)?'':'운')+' 어때요?';}
  function pick(t,q,ab){if(curHtml&&base===histBase&&curT){hist.push(curHtml);hist=hist.slice(-2);}curHtml='';abQ=ab||null;if(curT!==t)prevT=curT;curT=t;lastQ=q||autoQ(t);chipQ=!q;allChips().forEach(x=>x.classList.toggle('on',x.dataset.t===(T[t].base||t)));render();setTimeout(()=>{const c=$('askOut').querySelector('.cur');(c||$('askOut')).scrollIntoView({behavior:'smooth',block:'start'});},60);}
  chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(b.dataset.t,'');});
  // 질문 속 연도: '2027년'·'27년'·'내후년'·'내년'·'작년' → 올해 기준 몇 해 뒤인지(앞뒤 10년까지)
  const yearOffOf=q=>{const Y0=new Date().getFullYear();let m=/(19\d{2}|20\d{2})\s*년/.exec(q)||/(?:^|[^\d])(\d{2})\s*년(?!\s*(?:생|도생))/.exec(q);
    if(m){let y=+m[1];if(y<100)y+=2000;const o=y-Y0;if(o>=0&&o<=10)return o;}
    return /내후년|다다음 ?해/.test(q)?2:/내년|다음 ?해/.test(q)?1:0;};
  const setYr=v=>{yrOff=v;[...$('askYr').children].forEach(b=>b.classList.toggle('on',+b.dataset.v===yrOff));};
  function ask(){const q0=$('askQ').value.trim();if(!q0)return;
    let parts=/vs|VS|아니면|또는|말까|중에 ?뭐|중 ?어느|뭐가 ?나을/.test(q0)||(q0.match(/[?？]/g)||[]).length<2?[q0]:q0.split(/(?<=[?？])\s*/).map(x=>x.trim()).filter(x=>x.length>2);
    if(parts.length>=2&&!/[?？]$/.test(parts[parts.length-1])){const t=parts.pop();parts[parts.length-1]+=' '+t;}
    if(AI.on())parts=[q0]; // AI는 여러 물음을 한 번에 받아 물음마다 답함
    if(parts.length>=2){multiWhere=parts.some(x=>qkind(x)==='where');parts.slice(0,3).forEach((x,i)=>{multiI=i;askOne(x);});multiI=0;multiWhere=false;$('askQ').value='';return;}
    askOne(q0);$('askQ').value='';}
  let multiI=0,multiWhere=false,whereQ=false;
  const CITY={서울:[37.57,126.98],인천:[37.46,126.71],수원:[37.26,127.03],성남:[37.42,127.13],고양:[37.66,126.83],용인:[37.24,127.18],부천:[37.5,126.77],안산:[37.32,126.83],화성:[37.2,126.83],평택:[36.99,127.11],김포:[37.62,126.72],파주:[37.76,126.78],남양주:[37.64,127.22],의정부:[37.74,127.03],춘천:[37.88,127.73],원주:[37.34,127.92],강릉:[37.75,128.88],속초:[38.21,128.59],청주:[36.64,127.49],충주:[36.99,127.93],천안:[36.82,127.11],대전:[36.35,127.38],세종:[36.48,127.29],전주:[35.82,127.15],군산:[35.97,126.74],익산:[35.95,126.96],광주:[35.16,126.85],목포:[34.81,126.39],여수:[34.76,127.66],순천:[34.95,127.49],대구:[35.87,128.6],포항:[36.02,129.34],구미:[36.12,128.34],안동:[36.57,128.73],경주:[35.86,129.22],울산:[35.54,129.31],부산:[35.18,129.08],창원:[35.23,128.68],김해:[35.23,128.89],진주:[35.18,128.11],제주:[33.5,126.53],서귀포:[33.25,126.56]};
  const HOMEK='hongmyeongguk.home',homeGet=()=>{try{return localStorage.getItem(HOMEK)||'';}catch(e){return '';}};
  const D8=['북쪽','북동쪽','동쪽','남동쪽','남쪽','남서쪽','서쪽','북서쪽'];
  function bearing(a,b){const A=CITY[a],B=CITY[b];if(!A||!B||a===b)return '';const dy=B[0]-A[0],dx=(B[1]-A[1])*Math.cos(A[0]*Math.PI/180);const deg=(Math.atan2(dx,dy)*180/Math.PI+360)%360;return D8[Math.round(deg/45)%8];}
  // 질문에서 출발지·도착지·방향 찾기: 'OO에서/OO서' = 출발지, 나머지 도시 = 가는 곳, 없으면 '지금 사는 곳'
  function placeOf(q){q=q||'';const names=Object.keys(CITY).filter(c=>q.includes(c));let from='',to='';
    for(const c of names){if(new RegExp(c+'\\s*(?:에서|서)\\b|'+c+'\\s*(?:에서|서)(?![가-힣])').test(q)||new RegExp(c+'(?:에서|서) ').test(q))from=c;}
    to=names.find(c=>c!==from)||'';if(!from)from=homeGet();
    const dm=q.match(/(북동|북서|남동|남서|동|서|남|북)쪽/);const dir=to&&from?bearing(from,to):(dm?dm[1]+'쪽':'');
    return {from,to,dir,said:dm?dm[1]+'쪽':''};}
  window.__placeOf=placeOf;
  {const af=document.querySelector('.askFree');if(af&&!$('homeCity')){const d=document.createElement('div');d.className='homeRow';
    d.innerHTML='<label for="homeCity">🏠 지금 사는 곳</label><select id="homeCity"><option value="">고르기 (이사·방향 물을 때 써요)</option>'+Object.keys(CITY).map(c=>'<option>'+c+'</option>').join('')+'</select>';
    af.after(d);const sel=d.querySelector('select');sel.value=homeGet();sel.addEventListener('change',()=>{try{localStorage.setItem(HOMEK,sel.value);}catch(e){}});}}
  function askOne(q){
    setYr(yearOffOf(q));
    let hit0=topicOf(q)||'gen';
    // '남편 승진'·'아들 시험'처럼 사람 말 + 주제 말이 같이 있으면 주제 말을 따름(사람 말은 누구 일인지만)
    {const q2=q.replace(/남편|아내|와이프|신랑|아들|딸|자식|아이|애들|남친|여친|남자친구|여자친구|애인|배우자/g,' ');const h1=topicOf(q2);
      if(h1&&h1!==hit0&&['couple','child','love'].includes(hit0)&&!['people','law','love','couple','reunion','marry','child'].includes(h1))hit0=h1;}const cx=lifeCtx(base&&base.input,base?ageNow(base):0);profNote='';
    if(cx.married&&!cx.single&&['love','reunion','marry'].includes(hit0)&&!/재혼|새 ?인연|이혼/.test(q)){hit0='couple';profNote='자네는 이미 짝이 있으니, 부부 사이로 풀어 보겠네.';}
    else if(cx.single&&hit0==='couple'){hit0='love';profNote='지금 혼자이니, 새 인연으로 풀어 보겠네.';}
    else if(cx.rest&&['jobget','jobmove','promo','career'].includes(hit0))profNote='지금은 일을 쉬고 있으니, 새로 맡을 일·활동으로 보겠네.';
    else if(cx.senior&&hit0==='child')profNote='자녀 일은 자녀 결혼·손주 쪽까지 함께 보겠네.';
    let hit=intentOf(hit0,q);
    if(window.__duoCtx&&/그럼|그러면/.test(q)&&/나도|저도|나까지|저까지/.test(q)){hit=T.exam?'exam':hit;if(!/올해|내년|\d{2,4}\s*년/.test(q))setYr(window.__duoCtx.off||0);}
    if(window.__jobFit&&window.__jobFit(q)&&/맞아|맞을|맞나|맞는지|어울|적성|해도 될|괜찮|어때|어떨|할까|하면/.test(q)&&T.career&&!/언제|몇 ?월|시기/.test(q))hit='career';
    const pl=placeOf(q),goV=/가야|가려|이사|이동|옮기|옮길|갈까|가면|갈건데|간다|가는|내려가|올라가|이전/.test(q);
    if((pl.said||(pl.to&&goV))&&!/주식|코인|투자/.test(q)){hit=T.move?'move':hit;whereQ=true;}
    pick(hit,q,qkind(q)==='ab'&&!whereQ?q:null);whereQ=false;}
  $('askOut').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b||!curT)return;const D=T[curT],f=b.dataset.f;
    if(f==='when')pick(curT,D.n+', 언제가 제일 좋아요?');
    else if(f==='next'){setYr(1);pick(curT,'내년('+(new Date().getFullYear()+1)+') '+nmOf(D)+jo(nmOf(D),'은','는')+'요?',abQ);}
    else if(f==='now'){setYr(0);pick(curT,'올해 '+nmOf(D)+jo(nmOf(D),'은','는')+'요?',abQ);}
    else if(f==='caution')pick('caution',(yrOff?'내년에':'올해')+' 조심할 건요?');
    else if(f==='ab'){const q=D.n+' 할까, 말까?';pick(curT,q,q);}
    else if(f==='home'){if(curHtml){hist.push(curHtml);hist=hist.slice(-2);}curT=null;abQ=null;render();setTimeout(()=>{const c=$('askOut').querySelector('.cur');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});},60);}});
  $('askOut').addEventListener('click',e=>{const b=e.target.closest('button[data-qk]');if(!b)return;const k=b.dataset.qk,Q=QUICK.find(x=>x[0]===k);
    if(k==='ab'||k==='talk'){const i=$('askQ');i.placeholder=k==='ab'?'예: 이직할까 그냥 다닐까? · 주식 vs 부동산':'예: 요즘 너무 지쳐요 · 남편이랑 자꾸 싸워요';i.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>i.focus({preventScroll:true}),300);return;}
    setYr(0);pick(k,Q[2]);});
  $('askTog').addEventListener('click',()=>{const c=$('askChips'),o=c.style.display==='none';c.style.display=o?'':'none';$('askTog').textContent=o?'📋 주제 목록 접기 ▴':'📋 주제 목록에서 고르기 ▾';});
  chips.addEventListener('click',e=>{if(e.target.closest('button')){chips.style.display='none';$('askTog').textContent='📋 주제 목록에서 고르기 ▾';}});
  $('askGo').addEventListener('click',ask);$('askQ').addEventListener('keydown',e=>{if(e.key==='Enter')ask();});
  $('askYr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;yrOff=+b.dataset.v;[...$('askYr').children].forEach(x=>x.classList.toggle('on',x===b));render();});
  const yb=$('askYr').children;yb[0].textContent='올해 ('+new Date().getFullYear()+')';yb[1].textContent='내년 ('+(new Date().getFullYear()+1)+')';
  const _show4=show;show=function(){const res=_show4.apply(this,arguments);$('askCard').style.display=(mode==='gh'||mode==='jm'||mode==='dm')?'none':'';try{render();}catch(e){console.error(e);}return res;};
})();
drawSaved();
LEG0=$('legend').textContent;
// 예시: 처음 열면 1984-05-22 20:00
$('d').value='1984-05-22';$('t').value='20:00';$('yr').value=yearSel;
// ── 방망이 뚝딱: 운 보기를 누르면 방망이를 세 번 두드려야 결과가 열려요(소리·떨림) ──
const ttak=(()=>{let ac=null;const A=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){ac=null;}return ac;};
  const tone=(f,t0,dur,type,vol)=>{const a=A();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,a.currentTime+t0);
    if(type!=='triangle')o.frequency.exponentialRampToValueAtTime(Math.max(40,f*0.4),a.currentTime+t0+dur);g.gain.setValueAtTime(vol||0.5,a.currentTime+t0);g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+t0+dur);o.connect(g);g.connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+dur+0.02);};
  const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}};
  const hit=()=>{tone(150,0,0.18,'sine',0.7);tone(900,0,0.05,'square',0.08);buzz(40);};
  const pop=()=>{const a=A();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(520,a.currentTime);o.frequency.exponentialRampToValueAtTime(140,a.currentTime+0.09);g.gain.setValueAtTime(0.9,a.currentTime);g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+0.11);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+0.13);buzz(25);};
  const chime=()=>{[784,988,1175,1568].forEach((f,i)=>tone(f,i*0.09,0.35,'triangle',0.18));buzz([30,40,30]);};
  const BANG='<svg viewBox="0 0 80 200" class="bangSvg" aria-hidden="true"><defs><linearGradient id="bw" x1="0" x2="1"><stop offset="0" stop-color="#3a2414"/><stop offset=".45" stop-color="#7a5232"/><stop offset="1" stop-color="#2e1b0e"/></linearGradient><radialGradient id="bi" cx="35%" cy="30%"><stop offset="0" stop-color="#cfcabf"/><stop offset="1" stop-color="#4a463f"/></radialGradient></defs><rect x="33" y="118" width="14" height="78" rx="6" fill="url(#bw)"/><path d="M33 128 h14 M33 140 h14" stroke="#1d120a" stroke-width="3"/><path d="M14 34 Q40 -4 66 34 L58 124 Q40 134 22 124 Z" fill="url(#bw)" stroke="#1d120a" stroke-width="3"/><path d="M28 40 Q32 80 30 118 M50 40 Q47 80 50 118" stroke="#2a180b" stroke-width="1.5" fill="none" opacity=".6"/><g fill="url(#bi)" stroke="#2b2824" stroke-width="1.5"><circle cx="30" cy="48" r="6"/><circle cx="50" cy="48" r="6"/><circle cx="40" cy="72" r="6"/><circle cx="28" cy="96" r="5.5"/><circle cx="52" cy="96" r="5.5"/><circle cx="40" cy="116" r="5"/></g></svg>';
  let ov=null,n=0,lastKey='';
  function open(){if(ov)ov.remove();n=0;ov=document.createElement('div');ov.id='ttak';
    ov.innerHTML='<div class="tkIn"><p class="tkH">방망이를 <b>세 번</b> 두드리게!</p><button type="button" class="tkBtn" aria-label="방망이 두드리기"><img src="img/dokkaebi.jpg" alt="" class="tkDk">'+BANG+'</button><p class="tkDots"><i></i><i></i><i></i></p><p class="tkSay">금 나와라 뚝딱!</p><button type="button" class="tkSkip">건너뛰기</button></div>';
    document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('on'));
    ov.querySelector('.tkBtn').addEventListener('click',()=>{if(n>=3)return;n++;hit();const b=ov.querySelector('.tkBtn');b.classList.remove('swing');void b.offsetWidth;b.classList.add('swing');
      ov.querySelectorAll('.tkDots i').forEach((d,i)=>d.classList.toggle('on',i<n));
      for(let k=0;k<6;k++){const c=document.createElement('span');c.className='tkCoin';c.textContent=['🪙','✨','💰'][k%3];c.style.setProperty('--dx',(Math.random()*240-120)+'px');c.style.setProperty('--dy',(-80-Math.random()*160)+'px');ov.querySelector('.tkIn').appendChild(c);setTimeout(()=>c.remove(),900);}
      ov.querySelector('.tkSay').textContent=['금 나와라 뚝딱!','은 나와라 뚝딱!','복 나와라 뚝딱!'][n-1];try{ttak.fountain?ttak.fountain(ov.querySelector('.tkBtn'),n===3?16:10):ttak.money&&ttak.money();}catch(_){}
      if(n===3){setTimeout(()=>{chime();ov.querySelector('.tkH').innerHTML='🧧 <b>복주머니가 열렸네!</b>';ov.classList.add('done');},250);setTimeout(close,1300);}});
    ov.querySelector('.tkSkip').addEventListener('click',close);}
  function close(){if(!ov)return;const o=ov;ov=null;o.classList.remove('on');setTimeout(()=>o.remove(),300);window.scrollTo({top:0,behavior:'smooth'});}
  $('go').addEventListener('click',()=>setTimeout(()=>{if(!base||$('err').style.display!=='none')return;const I=base.input,k=[I.name,I.y,I.m,I.d,I.h,I.mi,I.sex].join('|');
    if(false&&k!==lastKey&&!window.__noTtak&&!window.__fromNotif){lastKey=k;open();}},0)); // 운 보기 때는 안 띄움(사용자 요청: 앱 처음 열 때만)
  return {hit,chime,open,pop,close};})();
// ── 작은 뚝딱: 버튼으로 뭔가를 할 때마다 도깨비 벽돌을 방망이로 두 번 뚝딱 → 다음 화면 ──
// 5만원권(그림)이 펑 튀어나옴
ttak.money=()=>{const N=14;for(let k=0;k<N;k++){const c=document.createElement('span');c.className='tmBill tmGold g'+(k%3?1:2);
    c.innerHTML='';
    const an=(k/N)*Math.PI*2+Math.random()*0.3,dd=70+Math.random()*50,dx=Math.cos(an)*dd*1.5,up=Math.sin(an)*dd*0.55-30; // 옆으로 길쭉한 타원 모양으로 좁게
    c.style.setProperty('--dx',dx+'px');c.style.setProperty('--up',up+'px');c.style.setProperty('--r',(Math.random()*720-360)+'deg');c.style.setProperty('--r0',(Math.random()*40-20)+'deg');
    c.style.animationDelay=(Math.random()*60)+'ms';c.style.animationDuration=(0.7+Math.random()*.2)+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),1100);}};
// 세 번 두드리는 화면: 금덩이가 방망이 자리에서 빠르게 솟았다가 금방 사라짐
ttak.fountain=(el,N)=>{const r=el?el.getBoundingClientRect():null,H=innerHeight,W=innerWidth;
  const x=r?r.left+r.width/2:W/2,y=r?r.top+r.height*0.3:H*0.44;N=N||16;
  for(let k=0;k<N;k++){const w=document.createElement('span');w.className='tfW';
    w.innerHTML='<span class="tmBill tmGold g'+(k%3?1:2)+'"></span>';
    const d=0.85+Math.random()*0.3,dl=k*22+Math.random()*20,side=(k%2?1:-1)*(0.25+Math.random()*0.75);
    w.style.cssText='left:'+x+'px;top:'+y+'px;--d:'+d+'s;--dx:'+(side*Math.min(110,W*0.28))+'px;--up:'+(-(H*0.07+Math.random()*H*0.05))+'px;--fall:'+(H-y+120)+'px;--r0:'+(Math.random()*30-15)+'deg;--r:'+(Math.random()*240-120)+'deg;--fl:'+(Math.random()<.5?-1:1)*(35+Math.random()*30)+'deg;animation-delay:'+dl+'ms';
    w.firstChild.style.animationDelay=dl+'ms';document.body.appendChild(w);setTimeout(()=>w.remove(),dl+d*1000+150);}};
ttak.mini=function(cb,say,auto){if(window.__noTtak){cb&&cb();return;}const BG=document.querySelector('#ttakMini');if(BG)BG.remove();
  const o=document.createElement('div');o.id='ttakMini';o.innerHTML='<div class="tmIn"><div class="tmBox"><img src="img/dokkaebi.jpg" alt="" class="tmDk"><svg viewBox="0 0 80 200" class="tmBang" aria-hidden="true"><rect x="33" y="118" width="14" height="78" rx="6" fill="#5a3a20"/><path d="M14 34 Q40 -4 66 34 L58 124 Q40 134 22 124 Z" fill="#7a5232"/><g fill="#d8d2c4"><circle cx="28" cy="50" r="5"/><circle cx="52" cy="50" r="5"/><circle cx="40" cy="78" r="5"/><circle cx="28" cy="104" r="5"/><circle cx="52" cy="104" r="5"/></g></svg></div><p class="tmSay">'+(auto?(say||'뚝딱!'):'👆 눌러서 <b>뚝딱!</b>')+'</p></div>';
  document.body.appendChild(o);requestAnimationFrame(()=>o.classList.add('on'));
  const box=o.querySelector('.tmBox'),sp=o.querySelector('.tmSay');
  // 5만원권이 펑 튀어나옴(그림 지폐)
  const money=ttak.money;
  const strike=t=>{try{ttak.pop();}catch(e){}box.classList.remove('hit');void box.offsetWidth;box.classList.add('hit');sp.innerHTML=t;money();};
  const end=ms=>setTimeout(()=>{o.classList.remove('on');setTimeout(()=>o.remove(),220);cb&&cb();},ms);
  if(auto){setTimeout(()=>strike((say||'')+' 뚝딱!'),150);end(1100);return;}
  let done=false;o.addEventListener('click',ev=>{ev.stopPropagation();if(done)return;done=true;strike('<b>'+(say?say+' 뚝딱!':'뚝딱!')+'</b>');end(900);});};
{const ACT=[['.bokGo','복 나와라'],['.bjPick','부적 나와라'],['.famGo','서열 나와라'],['#ghGo','궁합 나와라'],['#askGo','답 나와라'],['#jmStart','이름 나와라'],['.qaQ','풀이 나와라']];
  const MINI_ON=false; // 버튼마다 작은 뚝딱은 끔(사용자 요청: 앱 처음 열 때 세 번 두드리기만)
  document.addEventListener('click',e=>{if(window.__noTtak||!MINI_ON)return;for(const [sel,say] of ACT){const b=e.target.closest(sel);if(!b)continue;
    if(b.__tt){b.__tt=false;return;}if(sel==='.qaQ'&&b.closest('.qaI.open'))return;if(sel==='#askGo'&&!($('askQ').value||'').trim())return;
    e.preventDefault();e.stopImmediatePropagation();ttak.mini(()=>{b.__tt=true;b.click();},say);return;}},true);}
// 앱을 처음 열 때: 방망이 세 번 두드리는 화면 → 다 두드리면 첫 화면
window.addEventListener('load',()=>{try{if(!sessionStorage.getItem('hm.tm')){sessionStorage.setItem('hm.tm','1');if(!window.__noTtak)setTimeout(()=>{if(!window.__fromNotif)ttak.open();},250);}}catch(e){}});
// ── 이름을 넣고 운을 본 사람은 저장해 두기(우리 집 서열에 쓰임) ──
$('go').addEventListener('click',()=>setTimeout(()=>{if(!base||!base.input.name||$('err').style.display!=='none')return;try{const it=profileOf(base.input);
  const list=loadSaved().filter(s=>!(s.d===it.d&&s.t===it.t&&s.name===it.name));list.unshift(it);localStorage.setItem(KEY,JSON.stringify(list.slice(0,30)));drawSaved();}catch(e){}},0));
// ── 친구가 보낸 궁합 링크(?with=)로 들어왔을 때: 내 생일만 넣으면 둘의 궁합으로 ──
(function(){let w=null;try{const q=new URLSearchParams(location.search).get('with');if(!q)return;
    w=JSON.parse(decodeURIComponent(escape(atob(q.replace(/-/g,'+').replace(/_/g,'/')))));}catch(e){return;}
  if(!w||!w.y||!w.m||!w.d)return;
  try{localStorage.setItem('hongmyeongguk.partner',JSON.stringify({name:w.n||'',y:+w.y,m:+w.m,d:+w.d,cal:'S',t:w.t||'',sex:w.s==='F'?'F':'M'}));}catch(e){}
  const who=(w.n||'친구').replace(/[<>&"]/g,'');
  const bn=document.createElement('div');bn.className='withBanner';bn.innerHTML='💌 <b>'+who+'</b>님이 궁합을 보자고 했어요!<br><small>아래에 내 생일을 넣고 운 보기를 누르면 둘의 궁합이 바로 나와요.</small>';
  $('form').insertAdjacentElement('afterbegin',bn);
  let pend=true;$('go').addEventListener('click',()=>setTimeout(()=>{if(!pend||!base||$('err').style.display!=='none')return;pend=false;bn.remove();
    const b=$('mode').querySelector('button[data-v="gh"]');if(b)setTimeout(()=>b.click(),1500);},0));})();
// ── 작명: '좋은 이름 찾기'를 누르면 구궁도·오행이 돌며 이름을 짓는 화면을 보여 준 뒤 결과 ──
(function(){let pass=false;const go=$('jmGo');
  const LO=[4,9,2,3,5,7,8,1,6],GUNG={1:['坎','☵','一宮'],2:['坤','☷','二宮'],3:['震','☳','三宮'],4:['巽','☴','四宮'],5:['中','☯','五宮'],6:['乾','☰','六宮'],7:['兌','☱','七宮'],8:['艮','☶','八宮'],9:['離','☲','九宮']},EL=[['木','#3fae5a'],['火','#e8453c'],['土','#c99a2e'],['金','#9aa3ad'],['水','#3b7dd8']];
  go.addEventListener('click',e=>{if(pass||window.__noTtak)return;if(!base)return;e.stopImmediatePropagation();e.preventDefault();
    let I={kuk:'',weak:'',sur:'',sex:'M'};try{I=window.__jmInfo();}catch(_){}
    const chk=go.textContent.includes('풀');
    const steps=chk?['생년월일시로 기문둔갑 명국을 펴는 중…','구궁 아홉 칸에 기운을 앉히는 중…','이름 소리의 오행을 재는 중…','81수리 원형이정 네 격을 따지는 중…','획수 음양을 맞춰 보는 중…','이름 풀이를 마쳤네!']:
      ['생년월일시로 기문둔갑 명국을 펴는 중… ('+I.kuk+')','구궁 아홉 칸에 기운을 앉히는 중…','모자란 '+(I.weak||'오행')+' 기운을 채울 소리를 고르는 중…',I.sur+'씨 획수로 81수리 원형이정을 따지는 중…','음양을 맞추고 꺼리는 글자를 거르는 중…','좋은 이름 세 개를 골랐네!'];
    const ov=document.createElement('div');ov.id='jmAnim';
    ov.innerHTML='<div class="jaIn"><p class="jaT">도깨비작명연구소</p><div class="jaStage"><div class="jaRing">'+EL.map((x,i)=>'<span style="--i:'+i+';--c:'+x[1]+'"><em>'+x[0]+'</em></span>').join('')+'</div>'+
      '<div class="jaGrid">'+LO.map(n=>{const G=GUNG[n];return '<i><small>'+G[1]+'</small><b>'+G[0]+'</b><em>'+G[2]+'</em></i>';}).join('')+'</div></div><p class="jaStep"></p><div class="jaBar"><b></b></div></div>';
    document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('on'));
    const cells=[...ov.querySelectorAll('.jaGrid i')],st=ov.querySelector('.jaStep'),bar=ov.querySelector('.jaBar b');let k=0;
    const order=[7,2,3,6,4,8,1,0,5];const lit=setInterval(()=>{cells.forEach(c=>c.classList.remove('on'));cells[order[k%9]].classList.add('on');k++;},160);
    const T=900;steps.forEach((t,i)=>setTimeout(()=>{st.textContent=t;st.classList.remove('in');void st.offsetWidth;st.classList.add('in');bar.style.width=Math.round((i+1)/steps.length*100)+'%';
      try{if(typeof ttak!=='undefined')ttak.hit&&i<steps.length-1&&navigator.vibrate&&navigator.vibrate(15);}catch(_){}},i*T));
    setTimeout(()=>{clearInterval(lit);cells.forEach(c=>c.classList.add('on'));ov.classList.add('done');try{ttak.chime();}catch(_){}},(steps.length-1)*T);
    setTimeout(()=>{pass=true;go.click();pass=false;ov.classList.remove('on');setTimeout(()=>ov.remove(),300);
      setTimeout(()=>{const r=$('reading');if(r)r.scrollIntoView({behavior:'smooth',block:'start'});},350);},(steps.length-1)*T+900);},true);})();
// ── 말로 묻기: 🎤 누르고 말하면 글로 바꿔 바로 물어봄(앱은 음성 인식 플러그인, 웹은 브라우저 음성 인식) ──
(function(){const q=$('askQ'),go=$('askGo');if(!q||!go)return;
  const mic=document.createElement('button');mic.type='button';mic.id='askMic';mic.setAttribute('aria-label','말로 묻기');mic.innerHTML='🎤';go.before(mic);
  const C=window.Capacitor,native=!!(C&&C.isNativePlatform&&C.isNativePlatform());
  const W=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!native&&!W){mic.style.display='none';return;}
  let busy=false;const ph=q.placeholder;
  const done=t=>{busy=false;mic.classList.remove('on');q.placeholder=ph;if(t){q.value=t;go.click();}};
  const fail=m=>{busy=false;mic.classList.remove('on');q.placeholder=m||ph;setTimeout(()=>q.placeholder=ph,3000);};
  mic.addEventListener('click',async()=>{if(busy)return;busy=true;mic.classList.add('on');q.value='';q.placeholder='듣고 있네… 말해 보게';
    if(native){try{const SR=(C.Plugins&&C.Plugins.SpeechRecognition)||C.registerPlugin('SpeechRecognition');
        const av=await SR.available();if(!av||!av.available)return fail('이 휴대폰은 음성 인식을 못 쓰네. 글로 써 주게.');
        let pm=await SR.checkPermissions();if(pm.speechRecognition!=='granted')pm=await SR.requestPermissions();
        if(pm.speechRecognition!=='granted')return fail('마이크를 허락해야 말로 물을 수 있네.');
        const r=await SR.start({language:'ko-KR',maxResults:1,prompt:'방망이 도깨비한테 말해 보게',partialResults:false,popup:true});
        done(r&&r.matches&&r.matches[0]);}catch(e){fail('잘 못 알아들었네. 다시 눌러 말해 보게.');}
      return;}
    try{const rec=new W();rec.lang='ko-KR';rec.interimResults=true;rec.maxAlternatives=1;let last='';
      rec.onresult=e=>{last=[...e.results].map(x=>x[0].transcript).join('');q.value=last;};
      rec.onerror=()=>fail('잘 못 알아들었네. 다시 눌러 말해 보게.');rec.onend=()=>{if(busy)done(last);};rec.start();}catch(e){fail();}});})();
// ── 현실 장면으로 짚어 주기: 주제·좋고 나쁨·나이대(y 35 아래 / m 35~54 / s 55 이상)마다 생활 속 장면 ──
const SCENE={
  money:{g:{y:['생각지 못한 데서 쏠쏠한 돈이 들어오기 쉽네.','모아 둔 돈이 조금씩 불어나는 게 눈에 보이기 쉽네.'],
           m:['새던 돈이 막히고 통장에 남는 게 늘기 쉽네.','묵혀 둔 일이 돈이 되어 돌아오기 쉽네.'],
           s:['들어오는 돈이 끊기지 않고 꾸준히 이어지기 쉽네.','생각지 못한 데서 쏠쏠한 돈이 들어오기 쉽네.']},
         b:{y:['쓸 데가 한꺼번에 몰려 다음 달 돈을 당겨 쓰기 쉽네.','남 따라 돈을 넣었다가 마음만 졸이기 쉽네.'],
           m:['나갈 돈이 한꺼번에 몰려 통장이 금방 비기 쉽네.','가까운 사람이 돈 얘기를 꺼내 거절하기 어렵기 쉽네.'],
           s:['예상 못 한 지출이 생겨 모아 둔 돈이 줄기 쉽네.','도와 달라는 말에 지갑이 자꾸 열리기 쉽네.']}},
  biz:{g:{y:['입소문으로 새 손님이 붙기 쉽네.','작게 시작한 일이 생각보다 반응이 좋기 쉽네.'],m:['찾아오는 사람이 늘고 먼저 연락이 오기 쉽네.','묵혀 둔 것 하나가 뜻밖에 잘 팔리기 쉽네.'],s:['오래 알던 사람들이 다시 일감을 주기 쉽네.','주변에서 일을 거들어 한결 수월해지기 쉽네.']},
       b:{y:['바쁘긴 한데 남는 게 적기 쉽네.','같이 하는 사람과 돈 나누는 문제로 말이 엇갈리기 쉽네.'],m:['받을 돈은 늦고 나갈 돈은 꼬박꼬박 나가기 쉽네.','비슷한 경쟁자가 생겨 손님이 갈리기 쉽네.'],s:['몸이 예전 같지 않아 일손이 달리기 쉽네.','계속할지 접을지 마음이 오락가락하기 쉽네.']}},
  home:{g:{y:['마음에 드는 집이 나와 조건이 잘 맞기 쉽네.','오가기 편한 곳으로 옮겨 생활이 한결 편해지기 쉽네.'],m:['집 문제가 생각보다 순하게 풀리기 쉽네.','바라던 조건에 맞는 자리가 눈에 띄기 쉽네.'],s:['살기 편한 집으로 옮길 기회가 오기 쉽네.','집 일로 미뤄 둔 걱정이 덜어지기 쉽네.']},
        b:{y:['계약 직전에 조건이 바뀌어 실랑이하기 쉽네.','급하게 정한 집에서 뒤늦게 아쉬운 게 보이기 쉽네.'],m:['보러 오는 사람은 있는데 값 얘기에서 막히기 쉽네.','집 문제가 생각보다 더디게 풀리기 쉽네.'],s:['집에 손볼 데가 한꺼번에 생기기 쉽네.','집 일로 신경 쓸 게 늘기 쉽네.']}},
  work:{g:{y:['기다리던 연락이 오거나 맡는 일이 커지기 쉽네.','윗사람 눈에 들어 기회가 생기기 쉽네.'],m:['해 온 일을 알아봐 주는 곳이 생기기 쉽네.','오래 끌던 일이 마무리돼 인정받기 쉽네.'],s:['쌓은 경험을 찾는 사람이 생기기 쉽네.','하던 일을 넘기며 대접받기 쉽네.']},
        b:{y:['애써도 결과가 늦게 나와 지치기 쉽네.','윗사람과 손발이 안 맞아 마음이 무겁기 쉽네.'],m:['일은 많은데 공은 남이 가져가는 것 같기 쉽네.','자리가 흔들리는 느낌에 마음이 쓰이기 쉽네.'],s:['새로 맡은 일이 생각보다 몸에 부치기 쉽네.','설 자리가 좁아지는 느낌이 들기 쉽네.']}},
  study:{g:{y:['점수가 오르면서 자신감이 붙기 쉽네.','맞는 선생이나 방법을 만나 길이 잡히기 쉽네.'],m:['미뤄 둔 시험이 한 번에 붙기 쉽네.','배우던 게 쓸모를 찾기 쉽네.'],s:['배우고 싶던 걸 시작해 재미를 붙이기 쉽네.','공부 일로 반가운 소식이 들리기 쉽네.']},
         b:{y:['열심히 해도 점수가 제자리라 지치기 쉽네.','시험 날 컨디션이 흔들리기 쉽네.'],m:['시간이 모자라 공부가 밀리기 쉽네.','접수 날짜나 서류를 놓치기 쉽네.'],s:['생각보다 어려워 손을 놓기 쉽네.','공부 일로 마음 졸이기 쉽네.']}},
  love:{g:{y:['말이 잘 통하는 사람을 만나기 쉽네.','연락이 끊겼던 사람에게서 먼저 안부가 오기 쉽네.'],m:['함께할 만한 사람이 눈에 들어오기 쉽네.','좋은 사람을 소개받을 일이 생기기 쉽네.'],s:['말동무가 되어 줄 인연이 닿기 쉽네.','오래 알던 사람과 정이 깊어지기 쉽네.']},
        b:{y:['답장 하나에 마음이 오르락내리락하기 쉽네.','사소한 말 한마디로 서운함이 쌓이기 쉽네.'],m:['만나도 마음이 쉽게 안 열리기 쉽네.','조건 얘기에 망설여지기 쉽네.'],s:['가까워질수록 주변 눈치가 보이기 쉽네.','정을 줬다가 섭섭한 일이 생기기 쉽네.']}},
  couple:{g:{y:['둘이 함께 정한 일이 맞아떨어지기 쉽네.','작은 나들이 하나로 서운한 게 풀리기 쉽네.'],m:['함께 웃을 일이 늘기 쉽네.','짝 쪽에 좋은 소식이 생겨 집안이 밝아지기 쉽네.'],s:['둘이 보내는 시간이 늘며 정이 새로 붙기 쉽네.','서로 챙기는 마음이 커지기 쉽네.']},
          b:{y:['돈 쓰는 습관이 달라 자꾸 부딪히기 쉽네.','집안 행사 문제로 말다툼이 나기 쉽네.'],m:['피곤한 밤에 꺼낸 말이 다툼으로 번지기 쉽네.','양가 일로 서운한 게 쌓이기 쉽네.'],s:['같이 있는 시간이 늘면서 잔소리가 늘기 쉽네.','서로 건강 걱정에 날이 서기 쉽네.']}},
  child:{g:{y:['집안에 반가운 소식이 생기기 쉽네.','아이 일로 한숨 돌리기 쉽네.'],m:['자식 일에 좋은 소식이 들리기 쉽네.','자식이 먼저 속 얘기를 꺼내기 쉽네.'],s:['자식 쪽에 반가운 소식이 오기 쉽네.','아랫사람 덕에 웃을 일이 늘기 쉽네.']},
         b:{y:['아이 일로 몸과 마음이 바쁘기 쉽네.','아이 맡길 곳 문제로 신경 쓰이기 쉽네.'],m:['자식이 말을 아끼는 날이 늘기 쉽네.','자식과 돈 문제로 실랑이하기 쉽네.'],s:['자식 일이 잘 안 풀려 마음이 쓰이기 쉽네.','자식이 도움을 청해 오기 쉽네.']}},
  health:{g:{y:['운동을 시작하면 몸이 바로 가벼워지기 쉽네.','미뤄 둔 치료를 받고 개운해지기 쉽네.'],m:['몸 상태가 생각보다 좋아 한시름 놓기 쉽네.','잠이 깊어지고 아침이 가벼워지기 쉽네.'],s:['걷는 게 편해지고 입맛이 돌기 쉽네.','다니던 병원에서 좋아졌다는 말을 듣기 쉽네.']},
          b:{y:['밤늦게 자는 버릇에 위장이 먼저 탈 나기 쉽네.','무리하다 허리·발목을 삐끗하기 쉽네.'],m:['어깨·목이 뻐근하고 피로가 안 풀리기 쉽네.','건강 수치 하나가 걸려 신경 쓰이기 쉽네.'],s:['무릎·허리가 날씨 따라 쑤시기 쉽네.','혈압·혈당이 오르내려 신경 쓰이기 쉽네.']}},
  people:{g:{y:['윗사람이 먼저 손을 내밀어 주기 쉽네.','새로 알게 된 사람이 뜻밖의 도움이 되기 쉽네.'],m:['오래 연락 안 하던 사람이 좋은 소식을 들고 오기 쉽네.','믿을 만한 사람을 얻기 쉽네.'],s:['오랜 벗들과 다시 모이며 기운을 얻기 쉽네.','가까운 사람이 든든한 힘이 되어 주기 쉽네.']},
          b:{y:['말 한마디가 오해로 번지기 쉽네.','부탁을 거절 못 해 내 일이 밀리기 쉽네.'],m:['돈 얘기가 사람 사이를 틀어지게 하기 쉽네.','뒷말이 귀에 들어와 속상하기 쉽네.'],s:['가까운 사이에 서운한 말이 오가기 쉽네.','서운한 말을 혼자 곱씹기 쉽네.']}},
  gen:{g:{y:['미뤄 둔 일을 하나씩 해치우며 자신감이 붙기 쉽네.','새로 시작한 일에서 좋은 사람을 만나기 쉽네.'],m:['반가운 소식이 하나둘 들어오기 쉽네.','오래 끌던 일이 정리되며 숨통이 트이기 쉽네.'],s:['몸과 마음이 편안해지기 쉽네.','주변 소식이 고루 좋아 웃을 일이 늘기 쉽네.']},
       b:{y:['하는 일마다 두 번 손이 가기 쉽네.','기운이 처져 하고 싶은 일도 미루기 쉽네.'],m:['이 일 저 일 겹쳐 내 시간이 없기 쉽네.','작은 일에도 짜증이 올라오기 쉽네.'],s:['밤잠을 설치고 걱정이 많아지기 쉽네.','신경 쓸 일이 늘기 쉽네.']}}};
function sceneGroup(t){t=String(t||'');return /^(biz|partner)$/.test(t)?'biz':/^(money|invest|loan)$/.test(t)?'money':/^(estate|move)/.test(t)?'home':/^exam/.test(t)?'study':/^(jobget|jobmove|promo|career|job)/.test(t)?'work':/^(couple|marry)$/.test(t)?'couple':/^(love|reunion)$/.test(t)?'love':/^child/.test(t)?'child':/^health/.test(t)?'health':/^(people|law)$/.test(t)?'people':'gen';}
// 같은 묶음(일·인연) 안에서도 주제마다 다른 장면이 나오게 주제별 장면을 먼저 씀
const TSCENE={
  jobget:{g:['서류 낸 곳에서 면접 보자는 연락이 오기 쉽네.','아는 사람 소개로 자리가 나기 쉽네.','생각지 않던 곳에서 먼저 와 달라는 말이 오기 쉽네.'],b:['서류만 내고 답이 늦어 애가 타기 쉽네.','면접까지 가고도 마지막에 미끄러지기 쉽네.','원하던 곳보다 조건이 아쉬운 곳이 먼저 붙기 쉽네.']},
  jobmove:{g:['옛 동료나 아는 사람이 더 나은 자리를 귀띔해 주기 쉽네.','지금보다 조건 좋은 곳에서 먼저 연락이 오기 쉽네.','옮긴 곳에서 금방 자리를 잡고 숨통이 트이기 쉽네.'],b:['그만두고 싶은 마음이 하루에도 몇 번씩 오가기 쉽네.','옮길 곳 조건이 말과 달라 실망하기 쉽네.','윗사람과 부딪혀 욱하는 마음이 들기 쉽네.']},
  promo:{g:['맡은 일이 윗선에 보고되며 이름이 오르내리기 쉽네.','새 직함이나 더 큰 일을 맡아 달라는 말이 나오기 쉽네.','평가 때 칭찬 한마디가 크게 돌아오기 쉽네.'],b:['애쓴 공이 다른 사람 몫이 되기 쉽네.','자리를 두고 동료와 미묘하게 겨루기 쉽네.','기다리던 발표가 미뤄져 속이 타기 쉽네.']},
  career:{g:['하던 일에 새 기술 하나를 붙여 몸값이 오르기 쉽네.','취미 삼아 하던 일이 일감이 되기 쉽네.'],b:['지금 일이 맞나 하는 생각이 자주 들기 쉽네.','이것저것 배우다 손에 남는 게 적기 쉽네.']},
  reunion:{g:['오랜만에 그 사람 소식이 들려오기 쉽네.','우연히 마주치거나 안부 문자가 오기 쉽네.'],b:['연락이 닿아도 예전 서운함이 다시 올라오기 쉽네.','소식은 들리지만 먼저 다가오지는 않기 쉽네.']},
  marry:{g:['양가 어른 만나는 자리가 순하게 흘러가기 쉽네.','결혼 날짜 얘기가 자연스럽게 나오기 쉽네.'],b:['집·돈 문제로 결혼 얘기가 자꾸 미뤄지기 쉽네.','양가 생각이 달라 가운데서 진땀 빼기 쉽네.']},
  invest:{g:['눈여겨본 종목·물건이 제값을 받기 쉽네.','남들 겁낼 때 산 것이 효자가 되기 쉽네.'],b:['남의 말 듣고 샀다가 물리기 쉽네.','급하게 팔고 나서 오르는 걸 보기 쉽네.']},
  loan:{g:['빌려준 돈이 약속한 날 들어오기 쉽네.','빚 갚을 길이 하나 트이기 쉽네.'],b:['돈 빌려 달라는 부탁이 연달아 들어오기 쉽네.','갚겠다던 날이 자꾸 미뤄지기 쉽네.']},
  law:{g:['상대가 먼저 합의하자고 나오기 쉽네.','챙겨 둔 서류 한 장이 결정적이 되기 쉽네.'],b:['말로 한 약속이 뒤집혀 속 끓이기 쉽네.','다툼이 길어져 시간과 돈이 새기 쉽네.']}};
function sceneOf(t,good,seed,stg){if(!base)return '';
  {const TS=TSCENE[t];if(TS&&!stg){const L=TS[good?'g':'b'];let h=0;for(const c of String(seed||'')+t)h=(h*31+c.charCodeAt(0))|0;return (good===0.5?'조금만 애쓰면 ':'')+L[Math.abs(h)%L.length];}}const age=ageNow(base),cx=lifeCtx(base.input,age);let g=sceneGroup(t);if(g==='love'&&cx.married&&!cx.single)g='couple';
  const st=stg||(age<35?'y':age<55?'m':'s'),L=((SCENE[g]||SCENE.gen)[good?'g':'b']||{})[st]||[];const pre=good===0.5?'조금만 애쓰면 ':'';if(!L.length)return '';let h=0;for(const c of String(seed||'')+t)h=(h*31+c.charCodeAt(0))|0;return pre+L[Math.abs(h)%L.length];}
