// Generates storybook/storybook.html from cut data (storybook/cuts.json) — v2 (story-first concept)
// Images: storybook/img/v2/render_<id>.jpg (downscaled from generated/story/v2/*.png). Missing -> grey placeholder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sbDir = path.join(root, 'storybook');
const cuts = JSON.parse(fs.readFileSync(path.join(sbDir, 'cuts.json'), 'utf8'));
const VER = 'v6';
const DOC = `콘텐츠라이브러리&숍 스토리북 ${VER}`;
const DATE = '2026.12.07';
const imgPath = (c) => path.join(sbDir, 'img', VER, `render_${c.id}.jpg`);
const hasImg = (c) => fs.existsSync(imgPath(c));
const img = (c) => pathToFileURL(imgPath(c)).href;
const genDir = path.join(root, 'generated', 'story', VER);
const genFiles = fs.existsSync(genDir) ? fs.readdirSync(genDir) : [];
const srcName = (c) => genFiles.filter((f) => f.startsWith(`render_${c.id}`) && f.endsWith('.png')).sort((a, b) => a.length - b.length || a.localeCompare(b)).pop() || `cap_${c.id}.png`;
const isRender = (c) => srcName(c).startsWith('render_');
const asset = (n) => pathToFileURL(path.join(sbDir, 'img', VER, n)).href;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pic = (c, cls = '') => hasImg(c) ? `<img class="${cls}" src="${img(c)}">` : `<div class="ph ${cls}"><span>CUT ${c.no} · 이미지 준비 중</span></div>`;
const levelTag = (l) => ({ '1F': '1F', 'B1': 'B1F', 'STAIR': 'STAIR', '1F→B1': '1F→B1F', '계단참': '계단참' }[l] || l);
const levelName = (l) => ({ '1F': '1F / 콘텐츠라이브러리 & 숍', 'B1': 'B1F / 콘텐츠라이브러리 & 숍', 'STAIR': '1F–B1F 계단 / 콘텐츠라이브러리 & 숍' }[l] || `${l} / 콘텐츠라이브러리 & 숍`);
const zone = (l) => (l === 'B1' ? '상상케이브' : '컬러 계단실');

const GL = [
  { k: 'VISUAL', ko: '예상 밖의 장면', d: '스케일·빛·작은 구멍으로 시선을 붙잡아 ‘저기 뭐지’ 하고 다가가게 만드는 장면.' },
  { k: 'VARIATION', ko: '익숙한 문법의 재해석', d: '쇼케이스·냉장고·공중전화·오락기처럼 이미 아는 형식에 책과 콘텐츠를 담아 다르게 쓰는 장치.' },
  { k: 'EMOTION', ko: '취향과 정서를 담는 공간', d: '바·알코브·언덕·피트·노을처럼 머무는 시간을 늘리는 곳.' },
  { k: 'RECORD', ko: '기억을 남기는 장치', d: '트레이 영수증·스탬프·히든 룸 회원 스탬프로 경험을 가져가게 하는 장치.' },
];
const glCuts = (k) => cuts.filter((c) => c.keyword === k);

const BENCH_V3 = [{"name":"퐁피두센터 BPI (Piano+Rogers, 파리)","takeaway":"설비·구조를 원색 코드로 드러내는 정직함을 가져와, 층마다 강조색 1개를 기능 요소(바·라인·장치)에만 씁니다."},{"name":"별마당도서관 (코엑스)","takeaway":"장서의 스케일 충격은 가져오되, 1자 서가벽 대신 통과할 수 있는 원통 서가 타워로 나눠 실장서로 정직하게 만듭니다."},{"name":"다이칸야마 츠타야 (Klein Dytham)","takeaway":"안진 라운지의 북바처럼 서가와 바 카운터가 한 몸인 체류형 큐레이션을 콘텐츠 바에 적용합니다."},{"name":"그래픽 매거진 라이브러리 (이태원)","takeaway":"표지 정면 진열과 무채색 재료 위 대형 공용 테이블을 가져와, 책이 그래픽이 되는 장면을 만듭니다."},{"name":"로체스터 센트럴 라이브러리 비밀방 (미국)","takeaway":"어린이 서가의 회전 책장문 비밀방, 휠체어 폭으로 넓힌 히든 입구를 B1 피벗 서가문 기준으로 삼습니다."},{"name":"지브리 미술관 (미타카)","takeaway":"아이 몸에 맞춘 작은 개구부·통로로 스케일을 뒤집는 연출을 B1 원형 창 터널과 계단 아래 작은 집에 가져옵니다."},{"name":"북마운틴 스페이크니서 (MVRDV)","takeaway":"서가 자체를 걷고 앉는 계단형 지형으로 쓴 방식을 B1 라운지 계단식 좌석과 곡선 서가 포드에 적용합니다."},{"name":"Short Edition 단편소설 자판기 (프랑스)","takeaway":"버튼 하나로 이야기를 출력해 소장하는 장치에서 착안해 1F 독서 영수증을 RECORD 장치로 씁니다."}];

const BENCH = [
  { name: '퐁피두센터 BPI (Piano+Rogers, 파리)', takeaway: '설비·구조를 원색 코드로 드러내는 정직함을 가져와, 층마다 강조색을 기능 요소(바·캐노피·라인·장치)에만 쓰고 스테인리스를 두 층 공통 재료로 깝니다.' },
  { name: '별마당도서관 (코엑스)', takeaway: '장서의 스케일 충격은 가져오되, 큰 탑 하나 대신 지름 2.0~2.2m 카테고리 기둥 5개로 나누고 그중 2개는 아치로 통과하게 합니다.' },
  { name: '다이칸야마 츠타야 (Klein Dytham)', takeaway: '안진 라운지의 북바처럼 서가와 바 카운터가 한 몸인 체류형 큐레이션을 테라코타 말굽 바 하부 서가에 적용합니다.' },
  { name: '그래픽 매거진 라이브러리 (이태원)', takeaway: '표지 정면 진열과 무채색 재료 위 대형 공용 테이블을 가져와, 쇼케이스 섬과 S자 다이닝에서 책이 그래픽이 되게 합니다.' },
  { name: '로체스터 센트럴 라이브러리 비밀방 (미국)', takeaway: '회전 책장문 비밀방, 휠체어 폭으로 넓힌 히든 입구를 B1 탭 패널 벽 옆 피벗 책장문의 기준으로 삼습니다.' },
  { name: '지브리 미술관 (미타카)', takeaway: '아이 몸에 맞춘 작은 개구부로 스케일을 뒤집는 연출을 B1 책 돔의 기는 굴과 계단 아래 작은 집에 가져옵니다.' },
  { name: '북마운틴 스페이크니서 (MVRDV)', takeaway: '서가 자체를 걷고 앉는 계단형 지형으로 쓴 방식을 B1 선큰 피트의 계단식 좌석서가와 세이지 그린 언덕 동굴에 적용합니다.' },
  { name: 'Short Edition 단편소설 자판기 (프랑스)', takeaway: '버튼 하나로 이야기를 출력해 소장하는 장치에서 착안해 1F 스토리 메뉴 트레이 영수증을 RECORD 장치로 씁니다.' },
];

// v4 floor concepts
const CONCEPT = {"f1":"1F 컬쳐고멧은 '책=마음의 양식'을 레스토랑 문법으로 비튼 스토리 다이너입니다. 3만 권의 무게를 큰 탑 하나 대신 지름 2.0~2.2m의 카테고리 기둥 5개(메뉴의 코스처럼)로 나눠 7.9m 기둥 그리드 사이에 흩고, 그중 2개(P1 만화·웹툰, P3 아트·디자인)는 ref01처럼 아치로 통과합니다. 남측 로비 유리 바로 안쪽의 디저트 쇼케이스 섬 → 아치 기둥 → 오렌지 캐노피 아래 테라코타 말굽 바 → 북측 띠의 S자 다이닝·셰프 카운터(보이드 너머 B1 엿보기)로 이어지며 궁금증과 의외성이 연쇄됩니다. 팔레트는 테라코타 레드·오렌지 캐노피·딥그린·월넛에 브러시드 스테인리스(쇼케이스, 바 상판 엣지, 기둥 하부 링, 창가 카운터, 포크 오브제)를 두 층 공통 재료로 깔고, 선반 엣지 LED와 구형 조명으로 2700K 앰버 톤을 만듭니다. 천장고 3.5m, 서·북 커튼월은 비워 해 질 녘 내부 발광이 외부로 읽히게 합니다.","b1":"B1 상상케이브는 책과 놀이가 섞인 웜화이트·라이트 메이플 동굴로, 서가가 공간을 숨기고 색이 영역을 가릅니다. 1F 보이드 아래 이중 높이 계단홀에는 기어 들어가는 책 돔(ref11)과 계단 하부 작은 집이 있고, 남측 띠는 바닥·벽·천장을 세이지 그린 한 색으로 칠한 언덕 카펫 동굴(ref07+ref19, LED 테두리 니치 ref08), 북측 선큰가든 유리 앞은 계단식 좌석서가와 곡선 저서가가 감싼 원형 선큰 피트(ref09+ref18)입니다. 남측 출입문 쪽은 바닥·벽·천장을 애프리콧 오렌지로 반전한 디지털 존으로, 메이플+오렌지 하부 아치 파티션(ref06·ref10)에 박힌 냉장고 쇼케이스 책장, 스테인리스 전화 오디오북, 벽걸이 아케이드 웹툰 뷰어(ref03)가 모입니다. 그 동쪽 끝의 오목한 메이플 탭 패널 벽에서 오렌지 탭 하나를 당기면 라이트박스가 나오고 옆 책장이 피벗으로 열려 달 모양 흔들의자(ref12)가 있는 앰버 히든 룸이 드러납니다(ref02). 스틸은 냉장고·전화 스탠드·아케이드 케이싱·피트 림·당김 손잡이로 1F와 이어지며, 천장고 3.0m, 저서가 1.2m 이하·통로 1.5m 이상의 BF 기준을 지킵니다.","stair":"NW 보이드의 꺾임 계단은 1F 셰프 카운터 앞 바닥에서 시작한 오렌지·웜화이트 두 줄 라인이 디딤판 코와 스테인리스 핸드레일을 따라 내려가는 '따라가는 길'입니다. 벽 색은 위쪽 딥그린·테라코타에서 중간참을 지나며 웜화이트로 바뀌어 두 층의 온도 차를 몸으로 느끼게 합니다. 보이드 아래로 B1 책 돔의 둥근 등이 먼저 보여 내려갈 이유를 만들고, 라인은 B1 바닥에서 갈라져 하나는 계단 하부 작은 집(x0.8~3.7) 앞 원으로, 하나는 동쪽 순환축으로 이어집니다. 작은 집은 박공 메이플 하우스에 원형 창·피규어 장면·스탬프를 숨긴 기록 장치입니다."};
CONCEPT.zoning = "[1F 컬쳐고멧 — 기둥 5개·섬·곡선 배치] ① 쇼케이스 섬(로비 입구): 곡면 유리+스테인리스 원형 디저트 케이스, 케이크 자리에 책·피규어. ② 카테고리 기둥 5개: P1 만화·웹툰(아치 통과+페이지 캐피털), P2 그림책(하부 쿠션 링), P3 아트·디자인(아치+리딩 포켓), P4 푸드(트레이 링), P5 영화·음악. 지름 2.0~2.2m, H3.0, 선반 엣지 LED 링. ③ 콘텐츠 바(중앙): 테라코타 말굽 바+하부 서가, 스테인리스 상판 엣지, 오렌지 라이트박스 캐노피. ④ 알코브 개인석(서측 커튼월): 월넛 날개벽+딥그린 니치 5칸, 구형 펜던트. ⑤ U자 니치 서가(동측): 딥그린 프레임+월넛 오목 베이 3개. ⑥ 북측 띠: S자 다이닝(포크 책 오브제), 스테인리스 창가 카운터, 보이드 가장자리 셰프 카운터. ⑦ NE 마르셰: 굿즈·큐레이션, 스테인리스 델리 랙. / [계단 — 두 줄의 따라가는 길] ① 1F 셰프 카운터 앞 바닥에서 오렌지·웜화이트 두 줄 시작. ② 디딤판 코·스테인리스 핸드레일을 따라 꺾임 계단 하강, 중간참에서 벽색이 딥그린·테라코타 → 웜화이트로 전환. ③ B1 도착점에서 분기: 계단 하부 작은 집 앞 원, 그리고 동쪽 순환축. ④ 작은 집: 박공 메이플 하우스, 원형 창 속 피규어 장면, 스테인리스 스탬프 함. / [B1 상상케이브 — 웜화이트·메이플 + 색반전 구획] ① 계단홀(이중 높이): 웜화이트 책 돔과 기어 들어가는 굴 2개. ② 세이지 그린 언덕 동굴(남측 띠): 바닥·벽·천장 한 색, 카펫 언덕, LED 테두리 타원 니치. ③ 원형 선큰 피트(북측 선큰가든 앞): 계단식 좌석서가+곡선 저서가, 동측 경사로. ④ 애프리콧 디지털 존(남측 출입문 쪽): 메이플/애프리콧 아치 파티션, 냉장고 쇼케이스 2, 전화 오디오북 2, 아케이드 웹툰 뷰어 3. ⑤ 메이플 탭 패널 벽(동단): 오렌지 탭 당김 → 라이트박스+피벗 책장문. ⑥ 히든 룸: 앰버 2400K, 달 흔들의자 3, 라이트박스 니치. 저서가 1.2m 이하, 통로 1.5m 이상.";

// v3 floor concepts + zoning (legacy)
const CONCEPT_V3 = {"f1":"1F 컬쳐고멧은 '책을 코스 요리처럼 즐기는 레스토랑급 서점'입니다. 색은 테라코타 레드(곡선 바 카운터), 오렌지(책 단면에서 확장된 조명 박스 캐노피), 딥그린(서가 프레임), 월넛(테이블·벽감), 브러시드 스테인리스(쇼케이스·바 상판 가장자리)이고 다크 노출천장과 웜그레이 석재 바닥으로 받쳐 줍니다. 형태 언어는 곡선과 원입니다. 곡면 유리 쇼케이스, 말굽형 바, 원통형 서가 타워, S자 장테이블처럼 모서리 없는 덩어리를 바닥에 섬처럼 띄워 동선이 휘어 돌게 했습니다. 3만 권은 직선 서가벽 대신 원통 타워 3개(문이 뚫려 통과 가능), 딥그린 U자 서가 베이, 아치 벽감 서가, 섬형 큐레이션 테이블로 나눠 담습니다. 대표 장치는 디저트 쇼케이스 서가, 스토리 메뉴 코스 트레이, 오렌지 캐노피 아래 콘텐츠 바, 보이드를 내려다보는 셰프 카운터입니다.","b1":"B1 상상케이브는 계단을 내려오면 온도가 바뀌는 '밝고 부드러운 비밀 아지트'입니다. 웜화이트 회반죽 벽, 라이트 오크 서가와 계단식 좌석, 라이트그레이 폴리싱 콘크리트 바닥, 원형 화이트 소파와 오렌지 빈백이 기본 팔레트이고, 오렌지는 1F와 이어지는 유일한 공통색으로 포인트에만 씁니다. 형태 언어는 둥근 모서리, 아치, 원형 개구부, 볼트 천장이며 서가는 1.2m 이하 곡선 포드로 놓아 시선은 열고 영역만 나눕니다. 반전은 숨은 장치에서만 일어납니다. 밝은 벽 속 다크우드 서가 한 칸이 열리면 짙은 월넛과 앰버 조명의 비밀 서재가 나타나 '여기만 다르다'는 대비가 생깁니다. 대표 장치는 원형 창 오크 터널, 다크우드 서가 비밀문, 아케이드형 웹툰 뷰어, DIAL-A-STORY 전화 오디오북, 선큰가든을 향한 슈즈오프 라운지입니다.","stair":"계단은 1F의 붉은 미식 공간에서 B1의 하얀 동굴로 온도를 바꿔 주는 전이 장치입니다. 색은 기획안 톤에 맞춰 오렌지와 웜화이트 두 가지만 씁니다. 1F 보이드 앞 바닥의 오렌지 원형 띠에서 시작한 두 줄의 컬러라인이 디딤판 코와 벽을 타고 내려가고, 내려갈수록 벽이 다크톤에서 웜화이트로 밝아집니다. 마지막 런 아래에는 박공 지붕 모양의 하얀 '작은 집' 하이드아웃이 있습니다. 작은 창과 핍홀 안에 캐릭터 피규어 장면을 숨겨 두어, 계단에서 시작된 선이 이야기 하나로 끝나게 했습니다.","zoning":"[1F 컬쳐고멧 — 섬·원통·곡선 배치, 직선 서가벽 없음] ① 쇼케이스 존(로비 입구): 곡면 유리+스테인리스 디저트 케이스 섬 2개, 뒤편 월넛 아치 벽감 서가(벽감 단위로 끊어 리듬을 줌). ② 스토리 메뉴 스탠드: 쇼케이스와 바 사이 원형 월넛 큐레이션 테이블. ③ 콘텐츠 바(중앙): 테라코타 레드 말굽형 곡선 바와 바를 관통하는 딥그린·월넛 원통 서가 타워 3개(1개는 아치 문으로 통과), 머리 위 오렌지 조명 박스 캐노피. ④ 서가 베이: 동측에 딥그린 U자 서가 베이 3개가 각각 작은 방이 되어 동선이 들어갔다 나오도록 꺾임. ⑤ 벽면형 개인석(서측 커튼월): 월넛 날개벽 알코브가 하나씩 끊어지는 개인석. ⑥ 다이닝 존(북측 띠): S자 테라코타 장테이블. ⑦ 셰프 카운터(보이드 가장자리): 계단 보이드를 내려다보는 곡선 스테인리스 카운터. 3만 권은 원통 타워, U자 베이, 아치 벽감, 섬형 테이블로 나눠 담음. / [계단] 1F 보이드 오렌지 원형 바닥 띠 → 디딤판·벽 2색 라인(오렌지+웜화이트) → B1 착지 → 계단 하부 작은 집 하이드아웃. / [B1 상상케이브 — 곡선 포드·방·터널, 직선 서가벽 없음] ① 도착 홀: 계단 앞 라이트 오크 곡선 저서가 포드(1.2m 이하) 3개가 원형 섬을 이루고 통로 1.5m 이상 확보. ② 원형 창 터널: 오크 볼트 터널이 도착 홀과 라운지를 잇는 샛길(옆은 평지 BF 통로 병행). ③ 히든 스페이스: 웜화이트 곡면 벽 속 다크우드 서가 비밀문 → 월넛 비밀 서재(유일한 어두운 방). ④ 디지털 알코브(서측): 아치 니치 속 게임기형 웹툰 뷰어, DIAL-A-STORY 전화 오디오북. ⑤ 슈즈오프 라운지(선큰가든 유리벽 앞 약 30평): 원형 화이트 소파, 오렌지 빈백, 라이트 오크 계단식 좌석, 경사로+손잡이. 모든 존은 섬·방·니치 단위로 끊기며, 연속된 1자 서가벽은 어느 층에도 두지 않음."};
// zoning string -> 3 columns [1F, STAIR, B1]
const zoneCols = CONCEPT.zoning.split(' / ').map((seg) => {
  const m = seg.match(/^\[(.+?)\]\s*([\s\S]*)$/);
  const [h, sub] = m[1].split(' — ');
  let out = `<div class="sp-h">${esc(h)}</div>` + (sub ? `<div class="sp-s">${esc(sub)}</div>` : '');
  const parts = m[2].split(/(?=[①-⑨])/).map((s) => s.trim()).filter(Boolean);
  parts.forEach((p) => {
    const mm = p.match(/^([①-⑨]\s*[^:]+):\s*([\s\S]*)$/);
    out += mm ? `<p><b>${esc(mm[1])}</b> ${esc(mm[2])}</p>` : `<p>${esc(p)}</p>`;
  });
  return out;
});
// legacy v2 zone spec text (unused in v3)
const SPEC = {"f1":"[1F 컬쳐고멧] FL Y 0, 천장고는 기획안 값 3.5m(바 상부 3.8)를 적용합니다(모델 2.49는 무시). 진입은 남측 로비 유리 x 13.5~15.5, Z -11.3입니다. 강조색: 테라코타 레드(바)와 앰버 간접광.\n■ 존 배치 (three X/Z)\n1) 디저트 쇼케이스 서가 [VARIATION]: 진입 정면, 남측 유리 안쪽 x 3.0~11.0, Z -13.0, H 1.1입니다. 곡면 유리와 헤어라인 스테인리스로 만든 3단 face-out 진열대이고 회전 스테인리스 턴테이블을 둡니다. '오늘의 코스' 큐레이션 3권 세트를 진열합니다. 진열 길이 24m, 약 500권.\n2) 그랜드 서가벽 A [VISUAL]: 동측 내부유리 앞 x 17.4(깊이 0.4), Z -26.9~-12.0, 길이 14.8m, H 3.3m 9단입니다. 하부 6단은 열람용, 상부 3단은 롤링 사다리 레일을 둡니다. 눈높이에 아치 벽감 5개(W0.9, H1.4)를 내어 큐레이션 오브제를 놓습니다. 선반 133m.\n3) 콘텐츠 바 [VISUAL·VARIATION]: x 1.5~14.5, Z -17.8, W1.2, H1.05입니다. 양끝 각 1.5m는 H0.75 BF 구간입니다. ","b1":"[B1 상상케이브] FL Y -5.4, 천장고 3.0입니다. 범위는 x -0.6~23.7, Z -36.0~-27.3입니다. 진입은 계단 마지막 런(x 4.05~6.3, Z -35.2~-34.0)과 남측 문 x 17.3~19.2입니다. 강조색은 코발트 블루(장치 케이싱)와 시그널 오렌지(계단 라인 종착, 빈백 1~2개)입니다. BF 기준: 전 구간 무단차, 주통로 1.5m, 회전 Ø1.5, 서가는 라운지 측 H1.2 이하, 모든 모서리 R50 이상, 히든 장치마다 휠체어 대체 진입구를 둡니다.\n■ 서가 통로 (첫 장면) [VISUAL]: x 6.6~15.4, Z -31.0~-27.6, 폭 3.4입니다. 남측 벽 Z -27.3 앞 서가 H2.1입니다. AUD문 x 2.2/5.2와 실내창 AW 구간은 비우고 창 하부에만 낮은 서가를 둡니다.\n■ 숨은 장치\nH1 원형 터널 서가벽 [VISUAL]: Z -31.0, x 7.6~15.4, 두께 1.2, H2.1입니다. 남측은 서가, 북측은 라운지 계단식 좌석과 맞닿습니다. 아이용 원형 개구부 Ø0.9(바닥 +0.3) 3개가 x 9.0/10.6/12.2에 있어 터널 길이 1.2m를 기어 지나 라운지로 나옵니다. BF용 원","stair":"[계단] 범위 X -0.18~7.9, Z -35.64~-27.47, Y -5.42~0.81입니다. 모델 형상과 유리난간은 그대로 유지합니다. 천장 '날아오르는 책' 조형은 넣지 않습니다.\n■ 컬러라인 1줄 [VISUAL]: 폭 60mm 시그널 오렌지 파우더코팅 스틸 인레이입니다. 1F 콘텐츠 바 동단 바닥 (14.5, 0, -18.6)에서 출발해 바닥을 따라 셰프 테이블 옆 (9.5, 0, -34.5)로 가고, 상부 런 x 5.7~7.6, Z -35.2~-33.9의 디딤판 코 끝(논슬립 겸용)을 지납니다. 중간참에서는 계단 벽(x "};
const trimSentence = (s) => { s = s.trim(); const i = Math.max(s.lastIndexOf('다.'), s.lastIndexOf('권.'), s.lastIndexOf('m.')); return i >= 0 ? s.slice(0, i + 2) : s; };
const specHtml = (s) => trimSentence(s).split('\n').map((ln) => {
  ln = esc(ln.trim());
  const head = ln.match(/^\[(.+?)\]\s*(.*)$/);
  if (head) return `<div class="sp-h">${head[1]}</div><p>${head[2]}</p>`;
  if (ln.startsWith('■')) { const m = ln.slice(1).trim().match(/^([^:]+):?\s*(.*)$/); return m[2] ? `<div class="sp-s">${m[1]}</div><p>${m[2]}</p>` : `<div class="sp-s">${m[1]}</div>`; }
  const m = ln.match(/^((?:\d\)|H\d)\s*[^:]+):\s*(.*)$/);
  if (m) return `<p><b>${m[1]}</b> ${m[2]}</p>`;
  return `<p>${ln}</p>`;
}).join('');

const fontFaces = [['Thin',100],['ExtraLight',200],['Light',300],['Regular',400],['Medium',500],['SemiBold',600],['Bold',700],['ExtraBold',800],['Heavy',900]]
  .map(([n, w]) => `@font-face{font-family:'SUITX';font-weight:${w};src:local('SUIT ${n}'),local('SUIT-${n}'),url('file:///C:/Windows/Fonts/SUIT-${n}.ttf') format('truetype');}`).join('\n');

const pages = [];
const header = (right) => `<div class="hd"><span class="hl">03 / INTERIOR DESIGN PLAN</span><span class="hr">${esc(right)}</span></div><div class="hline"></div>`;
const kwTag = (k) => `<span class="kw">${k}</span>`;

// v5: B1 상상케이브 + 계단실
const R5 = 'B1F + 계단실 / 콘텐츠라이브러리 & 숍';
pages.push({ cls: 'cover', noFooter: true, html: `
<div class="cv">
  <div class="cv-k">서울창조산업허브 · 콘텐츠라이브러리&amp;숍</div>
  <div class="cv-line"></div>
  <div class="cv-t">콘텐츠라이브러리&amp;숍 <b>B1 상상케이브 · 계단실</b></div>
  <div class="cv-s">6차 스토리북</div>
  <div class="cv-kw">VISUAL &nbsp;·&nbsp; VARIATION &nbsp;·&nbsp; EMOTION &nbsp;·&nbsp; RECORD</div>
  <div class="cv-line"></div>
  <div class="cv-m">${DATE} &nbsp;|&nbsp; 서울창조산업허브 건립공사 인테리어 기획 &nbsp;|&nbsp; ${VER}</div>
</div>` });

const OVER = "지하 1층 상상케이브는 최초 '한눈에 보기'의 동선을 그대로 따릅니다. 입구와 홀은 평범한 서점처럼 보이고, 남측 창벽의 슈즈오프 구멍창굴 라운지와 긴 서가를 지나면 책장 벽 뒤에 숨은 해치 작업실이 나타납니다. 맨케이브에서 착안한 어른도 머물고 싶은 아지트로, 현실에 있을 법한 실사 톤입니다. 화이트·원목·스틸·테라조의 뉴트럴 바탕에 포인트 컬러는 딥 오렌지 하나만 쓰고, 강조는 뉴트럴 조명(간접광, 선반 LED, 스탠드·글로브 조명)으로 줍니다. 비밀의 문은 한눈에 보기 구성 그대로 책장이 돌아 열리고, 그 안에 수문장 같은 해치 조형이 서 있습니다. 슈즈오프존은 원형 공간에 대형 스탠드 조명을 포인트로 둡니다. 계단실은 딥 오렌지 한 색과 반투명 화이트 유리 시트로 빛 그림자를 깔고, 캐릭터 발자국 라인이 1층에서 계단 밑 일곱 굴까지 이어집니다. 계단 밑은 섞은 안으로, 굴 6개는 해치·청룡·주작·백호·현무 이야기 굴, 가장 큰 굴은 캐릭터 독서모임 포토스팟이며 B1 천장고는 3.0 m 기준입니다.";
const seqNodes = [
  { tag: 'B1F', name: '입구·홀', cuts: '01–04', sub: '구멍창굴 · 긴 서가 · 쇼케이스' },
  { tag: 'B1F', name: '비밀의 문', cuts: '05–07', sub: '책장이 돌아 열린다' },
  { tag: 'B1F', name: '해치 작업실', cuts: '08–11', sub: '별 천장 · 달 · 다락' },
  { tag: 'B1F', name: 'PLAY · 냉장고', cuts: '12–15', sub: '오락기 · 공중전화 · 냉장고 문' },
  { tag: 'STAIR', name: '일곱 굴 · 계단', cuts: '16–20', sub: '독서모임 · 컬러 시트 · 발자국' },
];
const flowSvg = (() => {
  const W = 576, y = 60, w = 100, gap = 19; let s = `<svg viewBox="0 0 ${W} 150" width="${W}pt" height="150pt" xmlns="http://www.w3.org/2000/svg" font-family="SUITX">`;
  seqNodes.forEach((n, i) => {
    const x = i * (w + gap), fill = n.tag === 'STAIR' ? '#E9F7FF' : '#F2F2F2';
    s += `<rect x="${x}" y="${y}" width="${w}" height="64" fill="${fill}"/>`;
    s += `<rect x="${x + 8}" y="${y - 7}" width="${n.tag.length * 6 + 14}" height="14" rx="7" fill="#1CA9FC"/><text x="${x + 15}" y="${y + 3.2}" font-size="7" font-weight="700" fill="#fff">${n.tag}</text>`;
    s += `<text x="${x + 10}" y="${y + 26}" font-size="10.5" font-weight="700" fill="#111">${n.name}</text>`;
    s += `<text x="${x + 10}" y="${y + 40}" font-size="7" font-weight="300" fill="#555">${n.sub}</text>`;
    s += `<text x="${x + 10}" y="${y + 55}" font-size="7" font-weight="500" fill="#222">CUT ${n.cuts}</text>`;
    if (i < seqNodes.length - 1) { const ax = x + w + 3; s += `<line x1="${ax}" y1="${y + 32}" x2="${ax + 10}" y2="${y + 32}" stroke="#222" stroke-width="0.7"/><path d="M${ax + 9} ${y + 29} L${ax + 13} ${y + 32} L${ax + 9} ${y + 35}Z" fill="#222"/>`; }
  });
  s += `<text x="0" y="20" font-size="7.5" fill="#222" letter-spacing="0.3">VISITOR FLOW</text>`;
  s += `<line x1="0" y1="${y + 82}" x2="${W}" y2="${y + 82}" stroke="#BDBDBD" stroke-width="0.5"/>`;
  return s + '</svg>';
})();
pages.push({ right: R5, html: `
<div class="lc">
  <div class="lab">SPACE OVERVIEW</div>
  <div class="ttl">평범한 서점 뒤에 숨은<br><b>B1 상상케이브</b></div>
  <div class="lead">책장이 돌아 열리면<br>해치의 작업실이 나타나고,<br>계단은 오렌지 빛으로 두 층을 잇는다.</div>
  <div class="meta"><div><div class="ml">PALETTE</div><div class="mv">화이트 · 원목 · 스틸<br>원 포인트 딥 오렌지</div></div><div><div class="ml">SCOPE</div><div class="mv">B1F 상상케이브<br>1F↔B1 계단실 · 천장고 3.0m</div></div></div>
</div>
<div class="vr"></div>
<div class="rc ov">
  <div class="card" style="position:absolute;top:74pt;left:0;width:576pt"><span class="pill">B1F + STAIR</span><div class="ct">6차 스토리북 <b>개요</b></div><div class="cb" style="font-size:9pt;line-height:1.75">${esc(OVER)}</div></div>
  ${flowSvg}
</div>` });

const FEED = [
  ['5차가 유아틱함 / 맨케이브 착안 실사 톤', '현실에 있을 법한 아지트 톤, 봉제인형·파스텔·만화 그래픽 제외', '전체'],
  ['색이 떠 보임', '포인트 컬러 딥 오렌지 1개 + 화이트·원목·스틸, 강조는 뉴트럴 조명', '전체'],
  ['슈즈오프존', '원형 공간 + 대형 스탠드 조명 포인트, 뒤 창벽 구멍창굴', '02'],
  ['최초 한눈에 보기 동선 유지', '입구·홀 → 구멍창굴 라운지 → 긴 서가 → 비밀의 문 → 작업실 순서 유지', '01–11'],
  ['비밀의 문', '한눈에 보기 구성(책장이 돌아 열림) 유지, 안에는 수문장 같은 해치 조형, 닫힘·열리는 중·열림 3컷', '05–08'],
  
  ['전화 교환대 형태 변경', '레트로 공중전화 부스·벽걸이 공중전화 오디오북', '13'],
  ['냉장고 문 입구', '옛 냉장고 문을 두 번째 입구로 유지(원 포인트 톤)', '14–15'],
  ['계단 밑 공간', '섞은 안: 아치 일곱 굴 중 6개 캐릭터 이야기 굴, 가장 큰 굴은 독서모임 포토스팟', '16–17'],
  ['날아오르는 책 조형 제외', '딥 오렌지·반투명 화이트 유리 시트의 빛 그림자로 대체', '18–19'],
  ['1층과 B1 연결', '캐릭터 발자국 라인을 1층에서 계단 밑 굴까지 연결, 「1F」 글자·유도등 제외', '20'],
  ['캐릭터 상품 진열', '해치·사신 캐릭터 조립 모형과 피규어 쇼케이스', '04'],
];
pages.push({ right: R5, html: `
<div class="lc">
  <div class="lab">FEEDBACK</div>
  <div class="ttl">의견 반영<br><b>요약</b></div>
  <div class="lead">의견서 항목별로<br>어떻게 바꿨는지 정리했다.</div>
</div>
<div class="vr"></div>
<div class="rc"><table class="fbt"><tr><th>의견서 항목</th><th>반영 방식</th><th>컷</th></tr>${FEED.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td class="fc">${c}</td></tr>`).join('')}</table></div>` });

const ZONES = [{"name":"1 입구·홀","desc":"남측 출입문(x17.3~19.2)으로 들어와 보이는 밝은 서점 홀입니다. 크림 바탕에 귤색 바닥 컬러라인이 시작되어 계단 발치까지 이어집니다."},{"name":"2 프런트·쇼케이스","desc":"입구 동측의 프런트와 진열 서가입니다. 해치 등 캐릭터 조립 모형 상자와 피규어를 꿀색 원목·코발트 선반에 진열합니다."},{"name":"3 슈즈오프 구멍창굴 라운지","desc":"남측 실내창 벽을 따라 신발을 벗고 들어가는 꿀색 나무 굴입니다. 둥근 구멍 속에 책 칸과 색 속살이 있고, 앞에는 신발장 턱과 펠트 쿠션 마당을 둡니다."},{"name":"4 긴 서가","desc":"홀에서 계단 쪽으로 길게 뻗은 서가와 몸이 쏙 들어가는 책 굴입니다. 시선을 계단과 비밀의 문 쪽으로 모읍니다."},{"name":"5 비밀의 문","desc":"작업실 동측 면의 책장 벽입니다. 책 한 권을 밀면 책장 한 칸이 옆으로 미끄러져 열리고, 노란 빛이 바닥에 쏟아집니다."},{"name":"6 해치 작업실 + 다락","desc":"계단참 밑 약 4 m 높이의 숨은 방입니다. 분홍 해치 대형 조형, 따뜻하고 어두운 별 천장, 계단참 바닥 둥근 유리 달, 작업대가 있고 위는 다락입니다."},{"name":"7 PLAY","desc":"북측 선큰가든 유리 앞의 오락기 꼴 화면석과 빈백입니다. 귤색·코발트·민트로 색을 맞춥니다."},{"name":"8 공중전화 오디오북","desc":"레트로 공중전화 부스와 벽걸이 공중전화입니다. 수화기를 들면 이야기가 들립니다."},{"name":"9 냉장고 문","desc":"PLAY 쪽 작업실 벽의 민트색 옛 냉장고 문입니다. 열면 책 칸이 있고 그 너머로 작업실이 보이는 두 번째 입구입니다."},{"name":"10 계단 밑 일곱 굴(캐릭터 6굴)","desc":"높이 2.2 m에서 0.28 m까지 키 순서로 놓인 아치 굴입니다. 굴 6개 안쪽에서 해치·청룡·주작·백호·현무 이야기를 만납니다."},{"name":"11 가장 큰 굴 독서모임 포토스팟","desc":"가장 큰 굴을 벽으로 일부 막은 아지트입니다. 캐릭터 친구들이 둘러앉아 함께 책을 읽고, 사진을 찍는 자리입니다."},{"name":"12 계단 발치","desc":"B1 마지막 계단 런이 도착하는 자리입니다. 컬러 유리 시트의 색 그림자와 발자국 라인이 여기에 닿습니다."},{"name":"13 계단 보이드(1F↔B1)","desc":"1F 보이드(x −0.2~7.9, y 27.5~35.7)입니다. 난간과 창 쪽에 노랑·자홍·청록 컬러 유리 시트를 붙여 디딤판과 바닥에 색 그림자를 깝니다. 날아오르는 책 조형은 빼고 빛으로 대신합니다."}];
pages.push({ right: R5, html: `
<div class="lc">
  <div class="lab">FLOOR PLAN · B1</div>
  <div class="ttl" style="top:100pt">B1 상상케이브<br><b>평면 배치도</b></div>
  <div class="pll" style="top:160pt">${ZONES.map((z) => { const m = z.name.match(/^(\d+)\s+(.*)$/); return `<div class="pli"><span class="pln">${m[1]}</span><b>${esc(m[2])}</b><span>${esc(z.desc)}</span></div>`; }).join('')}</div>
</div>
<div class="vr"></div>
<div class="rc"><div class="fmeta" style="left:0;right:auto">B1 · 탑뷰 · 천장고 3.0m</div><img class="hero plan" src="${asset('plan_B1.jpg')}"></div>` });

pages.push({ right: R5, html: `
<div class="lc">
  <div class="lab">DESIGN GUIDELINE</div>
  <div class="ttl">모든 장면의 기준,<br><b>궁금증과 의외성</b></div>
  <div class="lead">‘저기 뭐지’ 하고 다가가게 만들고,<br>다가가면 예상과 다른 것을 보여 준다.</div>
  <div class="body">${cuts.length}개의 컷은 아래 네 가지 가이드라인 중 하나를 맡습니다. 각 컷 페이지 상단에 해당 태그를 표시했습니다.</div>
</div>
<div class="vr"></div>
<div class="rc gl">${GL.map((g, i) => `<div class="glr" style="top:${74 + i * 108}pt"><div class="glk"><div class="kwb">${g.k}</div><div class="glko">${g.ko}</div><div class="gld">${g.d}</div></div><div class="glt">${glCuts(g.k).map((c) => `<div class="glc">${pic(c, 'gi')}<div class="gln"><b>${c.no}</b> ${esc(c.title)}</div></div>`).join('')}</div></div>`).join('')}</div>` });

pages.push({ right: R5, html: `
<div class="thead"><div class="lab">STORYBOARD</div><div class="tt">B1 상상케이브 · 계단실 <b>— 한눈에 보기</b></div><div class="ts">컷 ${cuts.length}장 · B1 홀 01–04 · 비밀의 문 05–07 · 작업실 08–11 · PLAY 12–15 · 일곱 굴 16–17 · 계단 18–20 · 낮 ${cuts.filter((c) => c.time === '낮').length}컷 / 해 질 녘 ${cuts.filter((c) => c.time !== '낮').length}컷</div></div>
<div class="grid" style="grid-template-columns:repeat(5,1fr)">${cuts.map((c) => `<div class="th">${pic(c, 'ti')}<div class="tc"><span class="tn">${c.no}</span> ${esc(c.title)}</div><div class="tm">${levelTag(c.level)} · ${esc(c.time)} · ${c.keyword}</div></div>`).join('')}</div>` });

cuts.forEach((c) => {
  const no = c.no;
  pages.push({ right: levelName(c.level), html: `
<div class="lc">
  <div class="lab">SCENE ${no}</div>
  <div class="cutno">${no}</div>
  <div class="ttl s"><b>${esc(c.title)}</b><span class="time"> · ${esc(c.time)}</span></div>
  <div class="pillrow"><span class="pill">${levelTag(c.level)}</span><span class="zn">${zone(c.level)}</span>${kwTag(c.keyword)}</div>
  <div class="sec" style="top:250pt"><div class="sl">보이는 것</div><div class="sv">${esc(c.seen)}</div></div>
  <div class="sec" style="top:338pt"><div class="sl">의도</div><div class="sv">${esc(c.intent)}</div></div>
  <div class="meta"><div><div class="ml">LEVEL</div><div class="mv">${levelTag(c.level)} · ${zone(c.level)}</div></div><div><div class="ml">GUIDELINE</div><div class="mv">${c.keyword} · ${GL.find((g) => g.k === c.keyword).ko}</div></div></div>
</div>
<div class="vr"></div>
<div class="rc"><div class="fkw">${kwTag(c.keyword)}</div><div class="fmeta">${levelTag(c.level)} · ${srcName(c)}</div>${pic(c, 'hero')}<div class="cap">Ref. 이해를 돕기 위한 생성형 이미지</div></div>` });
});

const bf = [
  ['01', 'STEP-FREE', '단차 0mm', 'B1 전 구간 무단차. 슈즈오프 라운지는 신발장 턱 대신 옆 평지 진입구를 함께 둡니다.'],
  ['02', 'WIDE PATH', '주통로 1.5m · 회전 Ø1.5m', '주통로 1.5m 이상, 서가 사이 1.2m 이상. 천장고 3.0m.'],
  ['03', 'REACHABLE', '저서가 H1.2m', '라운지·굴 주변 서가 H1.2m 이하, 손 닿는 상한 1.8m.'],
  ['04', 'BF DEVICE', '전화 0.85m · 화면 0.75m', '벽걸이 공중전화 1대는 수화기 FL+0.85m, PLAY 화면석 1대는 하단 0.75m.'],
  ['05', 'ALT ENTRY', '문 유효폭 0.9m 이상', '비밀의 문 슬라이딩 칸·냉장고 문 모두 휠체어 유효폭 0.9m 이상.'],
  ['06', 'CAVES', '굴 H2.2 → 0.28m', '가장 큰 굴(H2.2m)은 휠체어 진입 가능한 포토스팟, 작은 굴은 아이·인형 스케일.'],
];
pages.push({ right: R5, html: `
<div class="lc">
  <div class="lab">CX POINT</div>
  <div class="ttl">누구나 찾을 수 있는<br><b>배리어프리 기준</b></div>
  <div class="lead">숨은 장치는 아이 눈높이로 만들되,<br>모든 장치에 휠체어로 닿는 길을 함께 둔다.</div>
  <div class="meta"><div><div class="ml">CEILING</div><div class="mv">B1 천장고 3.0m<br>작업실 약 4m(계단참 밑)</div></div><div><div class="ml">PATH</div><div class="mv">주통로 ≥1.5m<br>서가 사이 ≥1.2m</div></div></div>
</div>
<div class="vr"></div>
<div class="rc cx">${bf.map(([n, en, ko, d], i) => `<div class="cxi" style="left:${(i % 3) * 200}pt;top:${74 + Math.floor(i / 3) * 92}pt"><div class="cxn">${n}</div><div class="cxe">${en}</div><div class="cxk">${ko}</div><div class="cxd">${d}</div></div>`).join('')}
  <div class="cximgs">${[cuts[6], cuts[15], cuts[17]].map((c) => pic(c, 'ci')).join('')}</div>
  <div class="cap">Ref. 이해를 돕기 위한 생성형 이미지</div>
</div>` });

const N = pages.length;
const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(DOC)}</title>
<style>
${fontFaces}
@page{size:338.67mm 190.5mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff}
body{font-family:'SUITX','SUIT',sans-serif;color:#222;-webkit-print-color-adjust:exact;print-color-adjust:exact;word-break:keep-all}
.pg{position:relative;width:960pt;height:540pt;overflow:hidden;page-break-after:always;break-after:page;background:#fff}
.pg:last-child{page-break-after:auto;break-after:auto}
.hd{position:absolute;left:48pt;right:48pt;top:9pt;display:flex;justify-content:space-between;align-items:baseline}
.hl{font-size:7.5pt;font-weight:500;color:#222;letter-spacing:.2pt}
.hr{font-size:6.5pt;color:#666;margin-right:48pt}
.hline{position:absolute;left:48pt;right:48pt;top:29pt;border-top:.5pt solid #BDBDBD}
.ft{position:absolute;right:48pt;top:516pt;font-size:6.5pt;color:#999}
.vr{position:absolute;left:302pt;top:29pt;height:486pt;border-left:.5pt solid #BDBDBD}
.lc{position:absolute;left:48pt;top:0;width:240pt;height:540pt}
.lab{position:absolute;top:74pt;font-size:7.5pt;color:#222;letter-spacing:.3pt;text-transform:uppercase}
.ttl{position:absolute;top:140pt;font-size:19pt;line-height:1.35;color:#222;font-weight:400}
.ttl b{font-weight:800;color:#111}
.lead{position:absolute;top:232pt;font-size:9.5pt;font-weight:700;color:#111;line-height:1.45}
.body{position:absolute;top:300pt;font-size:9pt;font-weight:300;color:#555;line-height:1.55}
.meta{position:absolute;top:440pt;left:0;width:254pt;border-top:.5pt solid #BDBDBD;padding-top:16pt;display:flex}
.meta>div{flex:1}
.ml{font-size:7pt;font-weight:500;color:#222;letter-spacing:.3pt;margin-bottom:7pt}
.mv{font-size:8pt;font-weight:300;color:#555;line-height:1.5}
.pill{display:inline-block;background:#1CA9FC;color:#fff;font-size:7pt;font-weight:700;padding:2pt 7pt;border-radius:999px;line-height:1.3}
.kw{display:inline-block;border:.6pt solid #111;color:#111;font-size:6.5pt;font-weight:700;letter-spacing:.6pt;padding:1.5pt 6pt;border-radius:999px;line-height:1.3}
.ph{background:#E6E6E6;display:flex;align-items:center;justify-content:center}
.ph span{font-size:7pt;color:#9A9A9A;font-weight:500;letter-spacing:.3pt}
/* cut page */
.cutno{position:absolute;top:96pt;font-size:34pt;font-weight:200;color:#BDBDBD;line-height:1}
.ttl.s{top:146pt;font-size:18pt}
.ttl.s .time{font-size:10pt;font-weight:400;color:#777}
.pillrow{position:absolute;top:212pt;display:flex;align-items:center;gap:8pt}
.zn{font-size:8pt;color:#555;font-weight:500}
.lc>.sec{position:absolute;left:0;width:236pt}
.sl{font-size:7pt;font-weight:600;color:#222;letter-spacing:.3pt;margin-bottom:5pt}
.sv{font-size:9.3pt;font-weight:300;color:#555;line-height:1.6}
.rc{position:absolute;left:336pt;top:0;width:576pt;height:540pt}
.fkw{position:absolute;top:70pt;left:0}
.fmeta{position:absolute;top:74pt;right:0;font-size:6.5pt;color:#999}
.hero{position:absolute;top:100pt;left:0;width:576pt;height:324pt;object-fit:cover;display:block}
.rc .cap{position:absolute;top:428pt;left:0;font-size:6.5pt;color:#777}
/* cover */
.cv{position:absolute;left:0;right:0;top:168pt;text-align:center}
.cv-k{font-size:8pt;font-weight:500;color:#222;letter-spacing:.4pt}
.cv-line{width:36pt;margin:22pt auto;border-top:.6pt solid #222}
.cv-t{font-size:30pt;line-height:1.3;font-weight:400;color:#222}
.cv-t b{font-weight:800;color:#111}
.cv-s{margin-top:16pt;font-size:10pt;font-weight:600;color:#111}
.cv-kw{margin-top:12pt;font-size:7.5pt;font-weight:500;color:#1CA9FC;letter-spacing:1pt}
.cv-m{font-size:6.5pt;color:#666}
/* overview */
.ov .cards{position:absolute;top:74pt;left:0;width:576pt;display:flex;gap:16pt}
.card{flex:1;border-top:.5pt solid #BDBDBD;padding-top:12pt}
.ct{margin-top:10pt;font-size:11pt;line-height:1.4;color:#222}
.ct b{font-weight:800;color:#111}
.cb{margin-top:6pt;font-size:7pt;font-weight:300;color:#555;line-height:1.5}
.ov svg{position:absolute;top:362pt;left:0}
/* spec */
.spec{display:flex;gap:18pt;padding-top:74pt}
.spc{flex:1;border-top:.5pt solid #BDBDBD;padding-top:10pt}
.sp-h{font-size:10pt;font-weight:800;color:#111;margin-bottom:6pt}
.sp-s{font-size:7.5pt;font-weight:700;color:#1CA9FC;margin:8pt 0 3pt}
.spc p{font-size:7.4pt;font-weight:300;color:#444;line-height:1.55;margin-bottom:3pt}
.spc p b{font-weight:700;color:#111}
/* guideline */
.glr{position:absolute;left:0;width:576pt;height:100pt;border-top:.5pt solid #BDBDBD;padding-top:9pt;display:flex;gap:14pt}
.glk{width:150pt;flex:none}
.kwb{font-size:13pt;font-weight:800;color:#111;letter-spacing:.6pt}
.glko{font-size:8.5pt;font-weight:600;color:#1CA9FC;margin-top:3pt}
.gld{font-size:7.3pt;font-weight:300;color:#555;line-height:1.5;margin-top:5pt}
.glt{flex:1;display:flex;gap:5pt;align-items:flex-start}
.glc{width:54pt;flex:none}
.gi{width:54pt;height:30.4pt;object-fit:cover;display:flex}
.gln{font-size:5.6pt;color:#555;margin-top:3pt;line-height:1.35}
.gln b{color:#1CA9FC;font-weight:800}
.gi.ph span{font-size:4.5pt}
/* benchmark */
.bmc{position:absolute;width:133pt;border-top:.5pt solid #BDBDBD;padding-top:10pt}
.bmn{font-size:16pt;font-weight:200;color:#BDBDBD}
.bmt{font-size:9pt;font-weight:700;color:#111;margin-top:8pt;line-height:1.4;min-height:26pt}
.bmd{font-size:7.8pt;font-weight:300;color:#555;line-height:1.6;margin-top:8pt}
/* thumbs */
.thead{position:absolute;left:48pt;top:0;width:864pt}
.thead .lab{top:46pt}
.tt{position:absolute;top:60pt;font-size:16pt;color:#222;white-space:nowrap}
.tt b{font-weight:800;color:#111}
.ts{position:absolute;top:86pt;font-size:8pt;font-weight:300;color:#555;white-space:nowrap}
.grid{position:absolute;left:48pt;top:110pt;width:864pt;display:grid;grid-template-columns:repeat(6,1fr);gap:9pt 6pt}
.ti{width:100%;aspect-ratio:16/9;object-fit:cover;display:flex}
.tc{margin-top:3pt;font-size:7pt;font-weight:600;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tn{color:#1CA9FC;font-weight:800}
.tm{font-size:6pt;color:#999;margin-top:1pt}
/* cx */
.cxi{position:absolute;width:176pt}
.cxn{font-size:6pt;color:#999}
.cxe{font-size:6pt;color:#999;letter-spacing:.3pt;margin-top:3pt}
.cxk{font-size:9pt;font-weight:600;color:#111;margin-top:4pt}
.cxd{font-size:7.5pt;font-weight:300;color:#555;line-height:1.5;margin-top:4pt}
.cximgs{position:absolute;top:262pt;left:0;width:576pt;height:162pt;display:flex;gap:3pt}
.ci{flex:1;min-width:0;object-fit:cover;display:flex}
.next{position:absolute;top:330pt;width:240pt;border-top:.5pt solid #BDBDBD;padding-top:14pt}
/* floor plan */
.lead.pl{top:200pt}
.pll{position:absolute;top:212pt;left:0;width:240pt}
.pli{position:relative;padding-left:18pt;margin-bottom:3.4pt;line-height:1.3}
.pli b{display:block;font-size:7.2pt;font-weight:700;color:#111}
.pli span:last-child{display:block;font-size:6.3pt;font-weight:300;color:#555}
.pli .pln{position:absolute;left:0;top:0;width:12pt;height:12pt;border-radius:50%;background:#1CA9FC;color:#fff;font-size:6pt;font-weight:700;text-align:center;line-height:12pt}
.hero.plan{object-fit:contain;background:#fff;border:.5pt solid #E0E0E0}
.pnote{position:absolute;top:432pt;left:0;width:576pt;font-size:7pt;font-weight:300;color:#555;line-height:1.5}
.plmeta{position:absolute;top:462pt;left:0;width:576pt;border-top:.5pt solid #BDBDBD;padding-top:10pt;display:flex;gap:40pt}
/* detail */
.dti{position:absolute;width:280pt;border-top:.5pt solid #BDBDBD;padding-top:7pt}
.dth{display:flex;align-items:baseline;gap:6pt}
.dtn{font-size:12pt;font-weight:200;color:#BDBDBD}
.dth b{font-size:9pt;font-weight:700;color:#111}
.dtr{margin-left:auto;font-size:6.3pt;font-weight:600;color:#1CA9FC;letter-spacing:.2pt}
.dtd{margin-top:5pt;font-size:7.4pt;font-weight:300;color:#555;line-height:1.55}
/* reference map */
.rgrid{position:absolute;left:48pt;top:108pt;width:864pt;display:grid;grid-template-columns:repeat(7,1fr);gap:8pt 8pt}
.rf{min-width:0}
.ri{width:100%;height:84pt;object-fit:cover;display:block;background:#EEE}
.rn{margin-top:4pt;font-size:7pt;font-weight:700;color:#111;line-height:1.35}
.rw{margin-top:2pt;font-size:6.5pt;font-weight:300;color:#555;line-height:1.4}
.fbt{position:absolute;top:74pt;left:0;width:576pt;border-collapse:collapse;font-size:8pt;color:#555}.fbt th{text-align:left;font-size:7pt;color:#222;font-weight:600;border-bottom:.6pt solid #222;padding:5pt 6pt}.fbt td{border-bottom:.5pt solid #DDD;padding:7pt 6pt;line-height:1.45;vertical-align:top}.fbt td b{color:#111}.fbt .fc{color:#1CA9FC;font-weight:700;white-space:nowrap}
.nt{font-size:11pt;font-weight:800;color:#1CA9FC;margin-bottom:8pt}
</style></head><body>
${pages.map((p, i) => `<section class="pg ${p.cls || ''}">${p.cls === 'cover' ? '' : header(p.right)}${p.html}${p.noFooter ? '' : `<div class="ft">${esc(DOC)} · ${DATE} &nbsp;|&nbsp; ${i + 1} / ${N}</div>`}</section>`).join('\n')}
</body></html>`;

fs.writeFileSync(path.join(sbDir, 'storybook.html'), html, 'utf8');
console.log('pages', N, 'missing images', cuts.filter((c) => !hasImg(c)).map((c) => c.no).join(',') || 'none');