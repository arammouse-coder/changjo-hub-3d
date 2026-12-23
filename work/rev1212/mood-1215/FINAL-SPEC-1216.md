# 컬쳐고멧 1F 최종 설계 결정서 (12-16 밤)

- 결정자: Fable(설계). 구현은 Opus, 대상 파일은 `3d-space/src/rev1212/block1215.js` · `plan1215.data.js` · `work/rev1212/mood-1215/plan-1215.json`.
- 읽은 것: `FURNITURE-DETAIL.md`, `MIX-9차-현재.md`, `plan-1215.json`, 확정 컷 `m28_bar_b3.png`, r17 컷 5장(m47 · m35 · m36 · m37 · m34), 새로운무드1 13장, 핀터레스트 08 · 11 · 14 · 17 · 22.
- 확인하지 못한 것: 3D 를 돌려 보지 않았다(실행 금지 조건). 통로 수치는 `plan-1215.json` 좌표로만 계산했다. 서울색 공식 색값과 SBA 좌석 수 요구는 대조하지 못했다. 북쪽 우물 좌표는 도면 환산값이라 ±0.5 m 오차가 있다.
- 좌표는 모델 좌표 m (x = 동, y = 북), 치수는 mm.

## 0. 핵심 결정 한눈에

| # | 결정 | 이유 한 줄 |
|---|---|---|
| 1 | 빨강은 맞다. 버밀리언 **#D4351C** 한 값 | 서울 상징색(단청빨간색) + 다이너의 붉은 카운터 + 책의 인주·가름끈, 세 근거가 한 색에서 만난다 |
| 2 | 바 밖의 빨강은 면이 아니라 점과 선, 7곳 | 사용자 지시 그대로. 책에서 빨강이 쓰이는 방식(도장, 끈)과 같다 |
| 3 | 코냑 · 탠 가죽 **쓰지 않는다**. 전 좌석 아이보리 + 버밀리언 파이핑 | 12-14 금지와 9차 산만함의 원인. 대비는 파이핑이 맡는다 |
| 4 | 재질은 6계열 상한, 새 계열 0 | 9차는 8계열에 위계가 없었다 |
| 5 | 부스 탁자 빨간 유리 상판 **기각**, 아이보리 뒤칠 유리 | 상판은 면이고 거부된 「빨간 상판」과 가깝다 |
| 6 | 북쪽 우물 그라데이션 후드 **기각**, 대신 접시 펜던트 11개 | 우물 둘레 전체가 빨강 면이 된다. 그라데이션은 서가만 가져야 강하다 |
| 7 | 쇼케이스 4,800 × 1,200 모따기 팔각 파티세리 장, 위 발광 링 삭제 | 브리프의 「쇼케이스는 작게」, 바와 같은 공식 반복 끊기 |
| 8 | 좌석은 묶음 배치로 101 → 85 | 원반 스툴 줄이 패스트푸드 기호 1번이다 |
| 9 | 해질녘 컷 **안 한다**. 전 컷 밝은 흐린 낮 + 손 높이 등 켬 | 사용자가 9차의 밝은 낮 실사 톤을 골랐고 시간대 연출 문구는 AI 티 판정을 받았다 |
| 10 | 확정 바(m28)는 형태 · 재질 무변경, 빠진 디테일만 복원 | 이미 고른 것을 되돌리는 일이라 위험이 없다 |

---

## A. 빨강 검토

### A-1. 결론: 맞다. 단 「빨강」이 아니라 「주홍 한 값, 한 덩어리」여야 한다

| 근거 | 내용 |
|---|---|
| 서울 | 2008 서울색 체계의 상징색이 단청빨간색(궁궐 단청의 주홍 기 도는 빨강), 기조색이 한강은백색이다. 주홍 타일 + 은백 스틸은 상징색 + 기조색 조합이다. 공식 색값은 대조하지 못했으므로 아래 HEX 는 설계값이다 |
| 책 | 책에서 빨강은 원래 작게 쓰인다: 장서인의 인주, 가름끈, 꽃천, 교정 펜. 「바 밖은 작은 포인트」 규칙의 출처가 여기다 |
| 다이너 | 붉은 카운터는 유리 밖에서 식당으로 읽히는 가장 짧은 기호다. 「식당인 줄 알았는데 서점」 반전의 장치다 |
| 집중 | 빨강은 각성색이라 읽는 면에는 맞지 않는다. 그래서 덩어리는 허리 아래(H 1,050 이하), 눈높이에는 점만 둔다. 색이 틀린 것이 아니라 위치 규칙이 필요한 색이다 |
| 건물 | 1F 는 한 색, 계단과 B1 은 여러 색이라는 기존 방향과 맞는다 |

- 다른 빨강을 버린 이유: 와인 · 버건디는 사용자가 「죽은 색」으로 거부했다. 순적 + 흰색 + 플라스틱 광택은 패스트푸드 브랜드 문법이다. 주홍은 유약, 칠, 단청의 색이라 재질 속 색으로 읽힌다.
- 다른 색을 버린 이유: 집중에 좋은 하늘색 · 남색은 9차의 하늘색 서가가 산만함의 원인이었고 식당 기호가 없다.

### A-2. 기준 값

- **버밀리언 #D4351C** 하나. 유약의 자연 편차만 허용한다.
- 노랑과 짝짓지 않는다. 빨강 + 흰색 줄무늬 · 체크를 만들지 않는다.
- 빨강은 두께가 있는 재질에만 둔다: 유약, 아크릴 속, 가죽 파이핑, 갓 안쪽, 종이 위 인주와 끈. 도장한 판재와 시트는 금지다.

### A-3. 바 밖의 빨강 7곳

| # | 무엇 | 어디 | 크기 | 재질 |
|---|---|---|---|---|
| 1 | 서가 발치 그라데이션 (기존 유지) | 카테고리 서가 6대의 세로 핀 | 발치 버밀리언 → H 1,200 위 서리 흰색 | 그라데이션 아크릴. 바에서 번져 온 유일한 면 |
| 2 | 가죽 파이핑 | 모든 좌석: 바 스툴 좌판 둘레, 창가 스툴 등 윗선, 부스 등판 윗선 · 끝선, 다이닝 · 카페 의자 스티치 | Ø5 한 줄 (의자 슬링은 굵은 실 스티치) | 버밀리언 가죽 파이핑 |
| 3 | 접시 등갓 안쪽 | 부스 탁상등 6개 | 갓 Ø200 안쪽 면 | 경면 스틸 갓 + 안쪽 버밀리언 유광 |
| 4 | 오늘의 접시 | 접시 벽 2개(긴 필드마다 1), 북쪽 우물 펜던트 1개, 쇼케이스 굽 접시 1개 | Ø260 ~ 340 | 버밀리언 유약 접시 |
| 5 | 사인의 점 | 바 글자 링의 가운뎃점, 서가 코스 번호판, 폴 사인 | Ø24 ~ 70 | 버밀리언 원 (글자는 검정 그대로) |
| 6 | 가름끈과 도장 | 펼쳐 둔 책마다 끈 한 가닥, 크림 티켓의 원형 도장 | 끈 폭 6, 도장 Ø18 | 버밀리언 리본, 인주 |
| 7 | 부스 번호 점 | 부스 통로 쪽 엔드캡 8곳 | Ø70, 중심 H 1,050 | 버밀리언 유약 원반 + 흰 숫자 |

### A-4. 원칙과 면적 상한

- 빨강 면은 바 몸통과 서가 발치 둘뿐이다. 그 밖에서 이어진 빨강은 0.1 m² 를 넘지 않는다(접시 한 장 크기).
- 상판, 좌판, 벽, 천장, 바닥에는 쓰지 않는다. 빨간 타일 몸통은 바 하나뿐이다(r17 m34 의 빨간 타일 스탠드, m36 의 빨간 아크릴 기둥 통은 삭제).
- 컷당 상한: 바가 주인인 컷(m47 · m48 · m35 · m38) 15%, 서가 컷(m34) 12%, 바도 서가도 없는 컷(m36 · m37) 2% 이하에 점 5개 안쪽.
- 한 컷의 빨강 주인은 하나다. 나머지는 그 주인을 가리키는 점이다.

---

## B. 머테리얼 분석

### B-1. 계열 상한

- **가구 · 마감 6계열이 상한이고 이번에 새로 들이는 계열은 0 이다.** 화이트 / 스테인리스 / 아이보리 가죽 / 버밀리언(유약 · 아크릴) / 유리 / 크림 오팔 빛.
- 바닥 2톤과 창틀 흑연(#2D2D30)은 배경이라 세지 않는다. 흑연은 창가 카운터 기둥에만 한 번 받는다.
- 9차의 교훈: 계열 수보다 위계가 문제였다. 주인공 1(버밀리언 타일) → 바탕 3(화이트, 스테인리스, 아이보리 가죽) → 빛과 투명 2(오팔, 유리) 순서를 컷마다 지킨다.
- 금지: 코냑 · 탠 가죽, 모든 목재, 황동, 검정 철제 가구, 직조 체크, 벨벳 · 부클레, 정맥 무늬 석재, 앰버 아크릴.

### B-2. 코냑 가죽: 쓰지 않는다

- 이유 1: 12-14 에 탠 · 월넛을 금지했고 9차가 산만했던 원인이다.
- 이유 2: 갈색 면이 들어오면 빨강의 짝이 생겨 「주홍 한 색」 규칙이 흐려진다.
- 이유 3: 레퍼런스의 갈색 가죽이 고급스러운 까닭은 색이 아니라 느슨한 주름, 파이핑, 스티치다. 그것만 가져온다.
- 대신: 전 좌석 아이보리 세미아닐린 #EDE4D3 + 버밀리언 파이핑. 구역 차이는 색이 아니라 좌석의 꼴과 봉제로 낸다.

### B-3. 재질 표

| 재질 | 어디에 | 왜 (이야기 · 기능) | 평당 500만원 급 사양 | 싸 보이게 되는 함정 |
|---|---|---|---|---|
| 버밀리언 유약 핑거 타일 #D4351C | 콘텐츠바 몸통뿐 (확정) | 다이너의 붉은 카운터, 서울 상징색. 유약의 깊이가 「색이 재질 속에 있다」를 만든다 | 자기질 압출 핑거 타일 25 × 150, 고화도 유광, 로트 안 자연 편차. 세로 통줄눈 2, 줄눈은 톤온톤. R 1,350 곡면을 타일 폭으로 돌려 꺾임 없음. 위아래 헤어라인 띠로 마구리 감춤 | 큰 직사각 · 정사각 타일, 흰 줄눈이나 검은 줄눈, 색이 균일한 인쇄 타일, 무광, 바 밖에 복제 |
| 스테인리스 STS304 | 헤어라인: 바 상판, 탁자 테, 접시 벽 패널, 사이드보드 몸통. 경면: 봉, 림, 받침, 킥, 접시, 엣지 | 주방과 카운터의 재질, 서울 기조색 한강은백색. 빨강과 책 표지를 비추는 거울 | 상판 2.0t 이상 + 방수 합판 받침, 이음은 맞댐 용접 뒤 연마로 지움. 넓은 면은 헤어라인, 손 닿는 선은 경면으로 두 단계. 지문 방지 코팅, 노출 피스 없음 | 전부 같은 헤어라인, 얇은 판의 울렁임, 리브 · 골 무늬(골함석), 접은 모서리의 벌어진 틈 |
| 화이트 (솔리드 서피스 #EFE9DC, 도장 #F4F1EA, 흰 테라조) | 창가 카운터, 다이닝 테이블, 책 매스 선반, 바 아래 바닥 | 접시와 식탁보의 흰색. 책 표지가 유일한 색이 되게 하는 바탕 | 아크릴계 솔리드 서피스 12t 를 30(카운터) · 80(식탁)으로 빌드업, 무이음 접합, 반 불노즈 R15, 아래 그늘 줄눈 10. 선반 도장은 무광 우레탄 | 흰 라미네이트 + 엣지 띠, 18t 얇은 판, 푸른 순백, 누런 조명 아래 누렇게 뜨는 흰색 |
| 아이보리 세미아닐린 가죽 #EDE4D3 | 모든 좌석 | 식당 의자와 냅킨의 색. 오래 앉는 자리의 촉감 | 천연 세미아닐린 1.2 ~ 1.4t, 광택 10% 이하, 채널 골에 자연 주름. 버밀리언 파이핑 Ø5, 겹박음. 방염 내장재 | 팽팽한 비닐 광택, 솔기 없는 통판, 얇은 원반 좌판, 가구마다 같은 봉제 |
| 그라데이션 아크릴 | 카테고리 서가 핀뿐 (기존, 손대지 않음) | 바의 색이 계단 쪽으로 번지는 서사. 유일하게 칭찬받은 가구 | 캐스팅 아크릴 15t 이상, 색은 표면 시트가 아니라 판 속. 마구리 불광 연마, 스탠드오프 볼트 노출 | 표면 시트지 인쇄, 얇아서 휘는 판, 톱자국 마구리, 다른 구역에 복제 |
| 유리 (저철분 곡유리, 뒤칠 유리 아이보리 #F0E9DA, 미러 바리솔) | 쇼케이스 후드 · 패널 · 상판, 부스 · 카페 탁자 상판, 바 우물(확정) | 디저트 쇼케이스의 재질. 책을 음식처럼 보이게 한다 | 10t 저철분 강화, 윗모서리 R150 열성형. 뒤칠 유리 10 ~ 12t + 헤어라인 스틸 테 H25, 유리보다 1 올림. 실리콘 노출 없음 | 녹색 끼 도는 일반 유리, 아크릴 돔(긁힘과 먼지), 테 없는 유리 모서리 |
| 크림 오팔 빛 #F4E8CC, 3000K | 바 글자 링(확정), 창가 겹 루버 등, 접시 등의 구, 접시 벽 발광 접시 | 식당의 낮은 등. 손 높이에 빛 웅덩이를 만든다 | 오팔 아크릴 5t, 구는 오팔 유리. CRI 95 이상, LED 점이 보이지 않게 이격 40 이상 | LED 점 노출, 6500K, 얇은 PC 갓, 가구마다 도는 LED 띠(네 곳만 허용: 바, 창가 카운터 밑, 접시 벽 위, 책 매스 선반) |
| 바닥 2톤 (배경) | 길은 웜그레이 테라조, 머무는 섬은 한 톤 짙은 카펫 | 걷는 곳과 머무는 곳을 발로 구분, 카펫은 흡음 | 테라조는 큰 판과 스틸 분할 띠, 카펫은 무늬 없는 롤 카펫 + 스틸 테두리 | 사무실 카펫 타일의 격자, 테라조 무늬를 찍은 타일 |
| 흑연 분체 #2D2D30 (배경) | 창가 카운터 기둥뿐 | 창틀 색을 받아 카운터가 창에서 자란 것처럼 | 스타디움 단면 강관 + 무광 분체 | 가는 검정 봉 다리(기성 카페 가구), 다른 가구로 번지는 것 |

### B-4. 돈이 보여야 하는 순서

1. 콘텐츠바: 10 m 무이음 스틸 상판, 유약 타일, 미러 우물, 글자 링.
2. 손 닿는 가죽: 파이핑, 스티치, 주름.
3. 쇼케이스의 곡유리와 경면 계단 몰딩.

나머지는 조용히 둔다. 모든 가구에 같은 힘을 주면 다시 9차가 된다.

---

## C. [확인] 항목 결정

### C-1. FURNITURE-DETAIL 4절 「먼저 정해 주실 것」

| 항목 | 결정 | 이유 |
|---|---|---|
| 코냑 가죽 #8A4B2D | **불채택.** 전 좌석 아이보리 + 버밀리언 파이핑 | B-2. 대비는 파이핑이 맡고, 사용자가 예로 든 「가죽 파이핑」을 그대로 쓴다 |
| 부스 탁자 버밀리언 유리 상판 | **불채택.** 아이보리 뒤칠 유리 + 스틸 테 | 상판은 면이다. 읽는 면에 빨강을 두지 않는다. 부스의 빨강은 파이핑, 등갓 안쪽, 번호 점, 가름끈이 맡는다 |
| 북쪽 우물 그라데이션 후드 | **불채택.** 접시 펜던트 11개로 대체 | 우물 둘레 전체가 빨강 면이 된다. 스프링클러 · 공조 · 방염 검토도 걸린다. 그라데이션을 복제하면 서가의 값이 떨어진다 |
| 바 링의 메뉴 칸 분할 | **불채택** | 확정 요소. 한 줄 글자 유지, 가운뎃점 색만 버밀리언 |
| 바 우물 리드 테 | **불채택** | m28 의 스틸 테 60 그대로 |
| 타일 캡 · 코브 베이스 | **불채택** | m28 그대로 |
| 입구 문틀 라이닝 | **현행 스틸 문틀 유지**, 타일 옆면은 넣지 않음 | 빨간 타일은 바 하나뿐이라는 원칙 |
| 쇼케이스 길이 4,800과 팔각 | **채택.** [13.7, 31.0, 18.5, 32.2], 모서리 45° 모따기 300 | 브리프 「북쪽 홀 쇼케이스는 작게」. 바의 스타디움과 꼴이 갈린다. 통로는 남 3,200 · 서 5,400 · 동 3,500 · 북 1,720 |
| 좌석 수 | **묶음 배치 채택, 101 → 85석** (C-3) | 등간격 원반 스툴 줄이 패스트푸드 기호 1번이다 |
| 평판등 디밍, 해질녘 컷 | **해질녘 컷 없음.** 전 컷 밝은 흐린 낮, 손 높이 등은 켠 상태 | 사용자가 9차의 밝은 낮 실사 톤을 좋아했고 시간대 연출 문구가 AI 티 판정을 받았다. 디밍(좌석 30%, 서가 50 ~ 60%)은 시공 권장으로만 적는다 |

### C-2. 본문에 흩어진 [확인] 과 그 밖의 결정

| 항목 | 결정 | 이유 |
|---|---|---|
| 바 스툴 | m28 의 스툴(두꺼운 쿠션 + 낮은 튜브 테 + 트럼펫 받침)로 되돌리고 파이핑만 더함. r17 의 높은 손잡이 고리와 발걸이 링 삭제 | 확정 컷과 맞추는 것이 먼저다 |
| 좌판 밑 겹 크롬 링 3줄 | **불채택.** m28 의 경면 띠 한 줄 | 출처(e1d4f9)가 버거 매장이다 |
| 머리 끝 스탠드 | 2단 케이크 스탠드만 서쪽 머리에. 그라데이션 랜턴은 뺌 | 그라데이션은 서가만. 꼭대기 약 1,730 으로 링 하단 2,550 과 800 이상 뜬다 |
| 추천 티켓 출력기 | **넣지 않음.** 벨 1 + 티켓 스핀들 1 | 운영 주체가 없고 기계는 매장 문법이다 |
| 창가 스툴 | 낮은 등 통의자(가죽으로 감싼 등) + 경면 썰매 다리. 흑연 다리 아님 | 가는 검정 봉은 기성 카페 스툴로 읽힌다 |
| 창가 자리 깔개(코냑) | 뺌 | 코냑 불채택 |
| 6인 다이닝 테이블 | **채택 1대.** 창가가 아니라 서쪽 사이드보드 자리 [3.2, 19.40, 5.6, 20.30] | 브리프의 「다이닝 테이블에서 머묾」이 지금 평면에 없다. 창가 조망석을 줄이지 않는다. 통로는 남 1,240 · 북 1,270 |
| 부스 등판 높이 | 1,250 | 1,300 은 홀에서 창을 가린다 |
| 부스 램프 | 직조 체크 갓 **불채택.** 접시 등(경면 갓 + 안쪽 버밀리언 + 오팔 구) | 직조는 새 계열이다. 사용자가 예로 든 「램프 갓 안쪽」을 쓴다 |
| 둥근 끝 6인 부스 | 안 함 | 통로 미검증 |
| 쇼케이스 사인(포털 + 글자 구) | 안 함. 글자는 뒤 접시 벽의 M · E · N · U 발광 접시 4개 | 한 구역에 주인공 하나. 근거는 핀 11 |
| 쇼케이스 스툴 | 바와 같은 스툴(테 없음) 4개, 좌고 620. 십자 강판 스툴은 불채택 | 흑연 가구를 늘리지 않는다 |
| 접시 벽 | 격자와 패널 450 □, 접시 Ø340 유지. 접시만 진짜 깊은 경면 접시(깊이 45)로 | 문제는 격자가 아니라 깊이와 광택이다 |
| 접시 벽 메뉴 접시 Ø1,000 | 안 함 | 긴 목록 글자는 이미지에서 깨진다. MENU 네 글자로 대신한다 |
| 벽 뱅켓 | 이번에는 안 함. 의자 가죽만 탠 → 아이보리 | 통로 1,200 미검증 |
| 기둥 랙 | 현행(헤어라인 각봉 + 레지 2단) 유지, 무타공 원칙만 기록. 흑연 평철, 날개등, 오팔 구 2 × 4 는 안 함 | 재질과 조명 종류를 늘리지 않는다 |
| 알약 블레이드 사인 | 폴 사인 1곳(호스트 옆)만 | 글자 자리를 줄인다 |
| 쇼윈도 카트 | 안 함. 웨이팅 벤치 양 끝 3단 케이크 스탠드로 대신 | 통로 미검증, 역할이 겹친다 |
| 가운데 우물(서가 위) | 손대지 않음 | 서가가 주인공이다 |
| 바 링을 경면 띠 + 푸시스루 글자로 | 불채택 | 확정 요소 |
| MIX 의 손 높이 소품 | 이번에 넣음: 유리 클로슈(바 4, 스탠드 1), 굽 달린 경면 접시, 서비스 벨 2(바, 호스트), 크림 티켓 + 스핀들, 가름끈, RESERVED 텐트(부스 6). 오팔 돔 램프는 접시 등으로 바꿈 | 한 구역 3종, 1.2 ~ 2 m 에 하나라는 밀도 규칙 유지 |
| MIX 의 자리별 디지털 | 원칙 채택(서 있는 화면 0대, 동쪽 유리 한 줄만, 닫으면 가죽 메뉴판). 이번 3D 에는 동쪽 창가 6석의 가죽 메뉴 커버와 스틸 꽂이만 | 대표 7컷에 동쪽 줄이 나오지 않는다 |
| 묵은 문구 | `plan-1215.json` 의 `wells` 가운데 · 북 항목 「레드 상판」 문구 삭제, `meta.seats` 를 C-3 으로 고침 | 다음 작업자가 빨간 상판을 되살리지 않게 |

### C-3. 좌석 수

| 구역 | 지금 (plan 도형 기준) | 결정 | 배치 |
|---|---|---|---|
| 바 | 38 | 23 | 긴 변마다 3석 묶음 × 3, 서쪽 머리 5, 동쪽 머리 0 |
| 창가 | 33 | 30 | 남 18(3석 묶음 × 6), 서 6, 동 6. 남동 토막은 휠체어 2자리(스툴 없음) |
| 부스 | 12 | 12 | 그대로 |
| 쇼케이스 | 8 | 4 | 북쪽 4 |
| 카페 | 6 | 6 | 그대로 |
| 웨이팅 | 4 | 4 | 그대로 |
| 다이닝 테이블 | 0 | 6 | 신규 1대 |
| 합계 | 101 | **85** | |

- 바 동쪽 머리를 비우는 이유: 뒤가 1,200 메인 통로라 사람이 앉으면 통로가 막힌다.
- 좌석 수 요구가 문서로 확인되면 이 순서로 되살린다: 동쪽 사이드보드도 6인 테이블로(+6) → 서 · 동 창가 4석 복귀(+4) → 바 동쪽 머리 3석(+3). 98석까지 간다.

---

## D. 오늘 밤 3D 반영 목록 (우선순위 순, 12개)

공통 재질 이름과 값

- `vermilion` #D4351C 유광 / `ivoryLeather` #EDE4D3 반무광 / `ivorySolid` #EFE9DC 무광 / `ivoryGlass` #F0E9DA 유광 / `opalCream` #F4E8CC 발광 3000K / `graphite` #2D2D30 무광 / `steelHairline` 거칠기 0.35 / `steelMirror` 거칠기 0.05 / `clearGlass` 저철분.
- 1 ~ 6 은 반드시, 7 ~ 12 는 순서대로 되는 데까지.

### 1. 바 스툴 교체와 묶음 배치 (plan 7) — m47 · m48 · m35 · m38

- 형태(스툴 A): 좌판 Ø400 × 두께 90 `ivoryLeather`, 가장자리 R25, 윗 모서리 둘레에 Ø5 `vermilion` 파이핑 한 줄. 좌판 밑 `steelMirror` 띠 Ø400 × H30. 기둥 Ø60 `steelMirror`, 트럼펫 받침 Ø380. 좌판 윗면 H 780.
- 등 테: Ø22 `steelMirror` 튜브가 좌판 뒤 200° 를 반지름 215 로 돌고 윗선은 좌판 +130. **높은 손잡이 고리와 발걸이 링은 삭제.**
- 스툴 B(서쪽 머리 5개): 스툴 A + 등 테에 얹은 등 패드 320 × 110 × 40 `ivoryLeather` + 파이핑.
- 개수와 위치: 38 → 23.
  - 남쪽 긴 변 y 14.15, 북쪽 긴 변 y 17.41. x = 5.45 · 6.07 · 6.69 / 8.115 · 8.735 · 9.355 / 10.78 · 11.40 · 12.02 (묶음 안 620, 묶음 사이 빈 베이 약 1,000).
  - 서쪽 머리 B: (3.32, 15.78), (3.63, 14.82), (3.63, 16.74), (4.45, 14.23), (4.45, 17.33). 간격 약 1,020.
  - 동쪽 머리: 없음.

### 2. 창가 카운터: 좌석, 상판, 등 (plan 8 · 9 · 10) — m35 · m38 · m47

- 스툴 W: 좌판 Ø420 × 80, 뒤 160° 를 감싸는 등 쉘(좌판 위 200, 두께 50), 모두 `ivoryLeather`. 등 바깥 면에 세로 채널 스티치 @60, 등 윗선에 `vermilion` 파이핑 Ø5. 다리는 Ø19 `steelMirror` 환봉 썰매 다리 2개(폭 400, 바닥 런너 420) + 발걸이 가로봉 H 260. 좌판 윗면 H 720.
- 배치: 묶음 안 650, 묶음 사이는 진열 칸.
  - 남쪽 y 12.32: x = 0.80 · 1.45 · 2.10 / 3.30 · 3.95 · 4.60 / 5.80 · 6.45 · 7.10 / 8.70 · 9.35 · 10.00 / 11.20 · 11.85 · 12.50 / 13.70 · 14.35 · 15.00.
  - 서쪽 x 0.35, 동쪽 x 16.98: y = 13.35 · 14.00 · 14.65 / 16.85 · 17.50 · 18.15.
  - 남동 토막(16.2 ~ 17.75)은 H 740 휠체어 2자리, 스툴 없음.
- 상판: 30t `ivorySolid`, 앞 반 불노즈 R15, 깊이 450, 윗면 H 1,000. 아래 그늘 줄눈 10, 40 물린 `steelHairline` 에이프런 H60. 밑면 앞에서 60 들여 3000K 빛줄. **리브 스틸 띠와 스틸 날개 다리는 삭제. 회색 상판 금지.**
- 받침: `graphite` 스타디움 기둥 120 × 360(긴 쪽이 유리에 직각), H 0 ~ 955. 진열 칸 아래와 토막 양 끝. 남쪽 x = 0.45 · 2.70 · 5.20 · 7.45 / 8.35 · 10.60 · 13.10 · 15.35.
- 등: 기존 긴 레일과 구슬 램프 삭제. 묶음마다 포털 겹 루버 등 1개(남 6, 서 2, 동 2 = 10).
  - Ø25 `steelHairline` 튜브 포털, 폭 1,300, 상판 위 420, 굽힘 R60, 관통부 Ø45 플랜지. 유리 쪽 가장자리에서 80 안쪽(남쪽 y 11.63).
  - 루버: 5t `opalCream` 판 4장, 900 × 70, 장 사이 12, Ø6 `steelMirror` 스페이서. 아랫면은 상판 +320.
  - 중심 x(남쪽) = 1.45 · 3.95 · 6.45 · 9.35 · 11.85 · 14.35.
- 진열 칸(남쪽 x 2.70 · 5.20 · 10.60 · 13.10, 서 · 동은 토막 끝): 3t `steelMirror` V 크래들 폭 320 + 펼친 책 + `vermilion` 가름끈, 표지가 보이게 세운 책 1권.

### 3. 쇼케이스를 작은 파티세리 장으로 (plan 21 · 22 · 23 · 30) — m37

- 평면: 스타디움 [11.535, 30.945, 20.535, 32.245] → **팔각 [13.7, 31.0, 18.5, 32.2]**, 네 모서리 45° 모따기 300, H 900.
- 몸통: 면마다 `steelMirror` 계단 몰딩 틀(틀 폭 60, 3단, 단 8) + `ivoryGlass` 패널. 긴 면은 패널 폭 600 × 7. 굽은 60 물린 `steelMirror` 킥 H100. **바닥 빛줄 삭제.**
- 상판: 12t `ivoryGlass` + `steelHairline` 테 H25. 긴 두 변에 갤러리 레일 Ø10 `steelMirror`(가장자리 25 안쪽, 높이 70, Ø8 기둥 @450).
- 코어 받침: [14.4, 31.38, 17.8, 31.82], 상판 +120, `ivoryGlass` + 스틸 테. 가운데 스틸 등받이 띠, 태블릿, 헤드폰, 나무 받침 클로슈 삭제.
- 유리 후드 3개: `clearGlass` 10t, 각 L 1,000 × W 440 × H 380, 윗 긴 모서리 R150, 아랫단 `steelMirror` 테 20. x = 14.4 ~ 15.4 / 15.6 ~ 16.6 / 16.8 ~ 17.8.
- 후드 안: 굽 달린 `steelMirror` 접시 Ø260(굽 Ø110 × H45) 2개씩, 접시마다 책 한 권 또는 오브제. 가운데 후드의 한 접시만 `vermilion`.
- 후드 사이와 남쪽 선반: 표지가 보이게 세운 아트북 6권 @600, 서쪽 끝에 펼친 아트북 1권 + 가름끈.
- 스툴: 8 → 4, 스툴 A 에서 등 테를 뺀 것, 좌판 윗면 H 620. (14.9 · 15.7 · 16.5 · 17.3, 32.53).
- **위 타원 글자 링(plan 30)과 와이어 삭제.**

### 4. 북쪽 우물 접시 펜던트 11개 (신규) — m37

- 형태: 우물 천장(3,800)에서 Ø10 `steelMirror` 봉, 캐노피 Ø80. 끝에 스피닝 접시 Ø340 × 깊이 50 `steelMirror` 를 엎어 달고(오목한 면이 아래) 그 아래 `opalCream` 구 Ø130.
- 위치: 남쪽 줄 y 31.3, x = 14.1 · 14.9 · 15.7 · 16.5 · 17.3 · 18.1, 접시 테 H 2,350. 북쪽 줄 y 31.9, x = 14.5 · 15.3 · 16.1 · 16.9 · 17.7, 접시 테 H 2,600.
- (16.1, 31.9) 한 개만 접시가 `vermilion`.
- 기존 600각 등기구, 디퓨저, 스프링클러와 300 이상 띄우고, 겹치면 펜던트를 옮긴다(기존 설비는 그대로).

### 5. 접시 벽: 진짜 접시, 오늘의 접시, MENU (plan 24 · 34) — m37

- 패널 450 □ `steelHairline` 과 5단 격자는 유지, 패널 사이 그늘 줄눈 3.
- 얕은 링 엠보 → 칸마다 실제 접시: Ø340, 깊이 45, 림 35, `steelMirror`, 오목한 면이 홀 쪽.
- 책: 눈높이 두 줄(중심 H 1,275 · 1,725)에만 세 접시에 한 권, 실제 표지.
- 오늘의 접시: 12열 필드 9열째와 7열 필드 5열째의 H 1,725 줄 접시를 `vermilion` 으로(2개).
- MENU: 4열 필드 [16.3 ~ 18.1] 맨 윗줄(중심 H 2,175) 4칸을 `opalCream` 발광 돔 Ø340 으로, 검정 대문자 M · E · N · U (H 160).
- 발광 접시: 카페 탁자 위치(x 11.0 · 13.8 · 20.8)의 H 1,725 줄 접시 1개씩을 `opalCream` 발광 돔으로.
- 아래 글로우 삭제, 위 코브 3000K 유지.
- 카페석(plan 34): 원탁 상판을 10t `ivoryGlass` + 스틸 테 H25 로(받침은 `steelMirror` 원뿔 유지). 의자 가죽 탠 → `ivoryLeather` 슬링 + 가장자리 `vermilion` 굵은 실 스티치, 관은 Ø25 `steelMirror`.

### 6. 부스: 봉제, 탁자, 등 (plan 19 · 20) — m36

- 등판: H 1,100 → 1,250. 세로 채널 폭 100 × 깊이 25(좌판 위 30 ~ H 1,140) + 머리 롤 Ø110 한 줄. 윗선과 양 끝선에 `vermilion` 파이핑 Ø5. `ivoryLeather`. 굵은 가로 롤 4단은 삭제.
- 좌판: H 450, 깊이 500, 쿠션 둘로 분할(틈 10), 앞 R40 워터폴. `ivoryLeather`.
- 엔드캡(통로 쪽 끝 8곳): `steelMirror` 판, 모서리 R40, 5 돌출. 중심 H 1,050 에 `vermilion` 원반 Ø70 + 흰 숫자 1 ~ 8.
- 윗 레일: Ø32 `steelMirror` 튜브, 등판 위 70, Ø12 지주 @600, 끝은 R60 으로 내려 엔드캡에 붙임.
- 굽: H100, 60 물림, `steelMirror`. 빛줄 없음.
- 탁자 6: 850 × 650 × H 740, 모서리 R80, 10t `ivoryGlass` + `steelHairline` 테 H25. 받침은 `steelMirror` 드럼 Ø300 하나. 리브 띠, 외기둥 + 원판 삭제.
- 접시 등 6: 받침 Ø110, 기둥 Ø12 × 300 `steelMirror`, 갓은 접시 Ø200 × H90(바깥 `steelMirror`, 안쪽 `vermilion`), 갓 아래 `opalCream` 구 Ø80. 전체 H 380, 탁자의 유리 쪽 끝.
- 소품: 탁자마다 펼친 책 + 가름끈, `steelMirror` RESERVED 텐트 120 × 60.
- 부스 앞 기둥의 빨간 아크릴 통이 3D 에 있으면 삭제(흰 기둥 그대로).

### 7. 책을 진짜 책으로 (전 구역) — 전 컷

- 무지 크림 책 금지. 표지가 보이게 세운 책에는 색 표지(남색, 초록, 겨자, 청록, 분홍, 검정, 흰색 등 10색 안팎, 순빨강은 랭크당 1권까지)와 표지 그림 자리(어두운 사각 블록 정도)를 준다.
- 책등으로 꽂힌 책은 크림 · 흰색 · 회색 · 먹색 70% + 색 30%.
- 바 책 매스: 아래 3단은 같은 판형 5 ~ 6권을 15 간격으로 세운 랭크(폭 약 1,000), 랭크 사이 180. 위 6단은 흰 책등과 눕힌 책.
- 서가: 구조는 손대지 않음. 가운데 경사 단의 표지만 색 표지로.

### 8. 천장 표현 바로잡기 — 전 컷

- 도면은 M-BAR + 15T 어쿠스틱 패널(우물은 라인 타공, 그 밖은 단타공)이다. 노출 T바 격자가 아니다.
- 3D 천장에 600 격자선이 그려져 있으면 지우거나 대비 5% 이하로 낮추고, 미세 타공 질감의 매끈한 무광 흰 면으로 둔다.
- 600각 등기구, 원형 디퓨저, 스프링클러, 우물 위치는 그대로 둔다.

### 9. 바의 m28 디테일 복원과 상판 소품 (plan 2 · 33) — m47 · m48

- 발판 레일: Ø38 `steelMirror`, 중심 H 300, 타일 면에서 170, 로제트 브래킷 Ø64 @900, 이음은 브래킷 안.
- 상판 밑과 킥의 3000K 빛줄(m28 처럼).
- 서쪽 머리 케이크 스탠드: 중심 (4.95, 15.78). 아랫단 Ø900 은 상판 +120, 윗단 Ø560 은 상판 +360, 판 두께 18 `steelMirror` 엣지, 가운데 기둥 Ø60 + 단 사이 `steelMirror` 십자 핀 4장(3t). 아랫단에 표지가 보이는 책 8권, 윗단에 유리 클로슈 Ø280 × H300 과 책 한 권.
- 긴 변 빈 베이 4곳 (7.40 · 10.07, 14.73 / 16.83): 굽 달린 접시 + 책 한 권 + 유리 클로슈 Ø280.
- 동쪽 머리 (13.2, 15.78): 서비스 벨 1, 크림 티켓을 꽂은 `steelMirror` 스핀들 1.
- 글자 링: 형태와 글자는 그대로, 가운뎃점만 `vermilion` 원 Ø70.

### 10. 6인 다이닝 테이블 (plan 18 서쪽 1대 교체) — m47 왼쪽 · m34

- 서쪽 사이드보드 [3.2, 19.5, 5.6, 20.0] 삭제. 동쪽 사이드보드는 유지하되 몸통은 `steelHairline`(빨간 타일 금지).
- 상판: [3.2, 19.40, 5.6, 20.30] = 2,400 × 900, 두께 80 `ivorySolid`, 모서리 R100, 윗면 H 740.
- 받침: `steelMirror` 드럼 Ø450 × 2, 중심 (3.85, 19.85) · (4.95, 19.85).
- 의자 6: 카페석과 같은 캔틸레버 의자. x = 3.6 · 4.4 · 5.2, y = 19.15(남) · 20.55(북).
- 등: 2번의 포털 겹 루버 등 1개를 상판 가운데 길이 방향으로.
- 통로: 남 1,240(바 스툴 뒤), 북 1,270(서가 번호판).

### 11. 서가 머리판을 코스 번호판으로 (plan 14) — m34

- 흰 판 450 × 600 삭제.
- 크림 에나멜 판 240 × 320(#F4E8CC, 두께 6), 남쪽 끝 핀 바깥 면, H 1,420 ~ 1,740, `steelMirror` 집게 2.
- 검정 숫자 01 ~ 06(H 150) + `vermilion` 점 Ø24 + 분류 이름 한 줄(H 18).
- 서가 핀, 선반, 그라데이션은 건드리지 않는다.

### 12. 입구와 정리 (plan 26 · 27 · 28) — m37 · m38

- 폴 사인 (21.7, 31.05): 받침 Ø300, Ø34 `steelMirror` 파이프 H 1,400, 알약 라이트박스 560 × 180 × 60 `opalCream`, 검정 대문자 두 줄 PLEASE WAIT / TO BE SEATED(H 55), `vermilion` 점 하나.
- 호스트 스탠드: 몸통 `steelHairline`, 상판 `ivorySolid`. 벨 1, 아이보리 가죽 메뉴판 더미.
- 웨이팅 벤치 양 끝 (18.9, 27.575) · (21.9, 27.575): 3단 `steelMirror` 케이크 스탠드(H 150 / 300 / 450) + 클로슈.
- 동쪽 창가 6석: 닫힌 아이보리 가죽 메뉴 커버 210 × 290 과 `steelHairline` 꽂이 260 × 90 × 120.
- 바 밖에 남은 빨간 타일 · 빨간 아크릴 몸통, 갈색 가죽, 파란 탁자, 원목 부스가 3D 에 있으면 모두 위 규칙의 재질로 바꾼다.
- `plan-1215.json` 의 묵은 문구(C-2 마지막 줄)를 고친다.

---

## E. 이미지 프롬프트 (영문)

### E-0. 7컷 공통

Photograph of a real, finished interior — follow the geometry, camera, furniture positions and counts of the 3D reference exactly, and do not add or remove walls, columns, glazing, stairs or ceiling steps. The palette is strict: warm white, ivory leather, stainless steel (soft hairline on broad surfaces, mirror polish on rods, rims, bases and plates), clear and ivory back-painted glass, cream opal light, and one accent only, a deep orange-red vermilion (#D4351C). Vermilion appears as a surface only on the bar's glazed tile body and at the feet of the gradient shelf fins; everywhere else it is a small point or a thin line — leather piping, the inside of a lamp shade, a single glazed dish, a dot on a sign, a ribbon bookmark — never a seat, a tabletop, a wall or a ceiling. The ceiling is a smooth matte white micro-perforated acoustic panel surface with barely visible joints, not an exposed grid of office ceiling tiles; the flush square light panels, round air diffusers and sprinkler heads stay exactly where the reference shows them, softly lit and not blown out. Light is bright, soft overcast daylight through the full-height glazing with a neutral white balance and no yellow cast, and the small warm 3000K lamps at hand height are switched on, giving gentle pools of light, soft contact shadows and true reflections in the polished metal. Books are real: printed cover art in many colours on the books shown face-out, titled spines mostly cream, white, grey and black with a few colours, never blank beige dummy volumes. Leather is soft semi-aniline with a low sheen, relaxed natural creases and visible stitching; steel tops are thick and seamless; glazed tiles show slight tonal variation. Architectural interior photography, full-frame camera, 24 mm tilt-shift lens, straight verticals, natural exposure and fine material grain. No logos or brand names, no faces (any visitor is seen from behind), no screens or neon, no wood, no brown or tan leather, no brass, no black furniture, no patterned floor, and no lettering other than what the reference shows.

### E-1. m47_bar_full — 바 전체, 서쪽 끝에서 길이 방향

A long stadium-shaped reading bar seen from its rounded west end, running away down the room. The thick hairline stainless top has a mirror-polished beaded edge and floats over a body of glossy vermilion glazed finger tiles set vertically with tone-on-tone joints, washed by a warm line of light under the top and above a recessed mirror kick, with a mirror-polished foot rail carried on small round rosette brackets. Bar stools with thick ivory leather cushions, a fine vermilion piping line, a low polished tube back rail and a single flared mirror pedestal stand widely spaced around the near curve, then in groups of three along the sides with open standing bays between the groups. On the near end of the counter a two-tier polished steel cake stand carries face-out books and a glass cloche over a single book. Above, a cream opal light ring with black capital letters separated by small vermilion dots hangs in a mirrored ceiling well that reflects the white book tower rising from the centre of the bar — colourful covers ranked face-out like bottles on its three lowest shelves, white spines above. To the left a thick ivory dining table on two mirror-polished drums and the red-footed gradient shelves; to the right the ivory window counter with its glowing louvre lamps.

### E-2. m48_bar_close — 바 근접, 남쪽 통로

A close view along the south side of the bar from the aisle, near enough to read the materials. Each narrow vermilion tile has a wet, deep glaze with slight shade variation and tight matching joints; above it the stainless top shows fine hairline grain and a mirror-polished beaded edge that picks up the red below. Three ivory leather stools stand as a group — thick roll-edged cushions with a single stitched seam, thin vermilion piping, a polished band under the seat, a low tube back rail — and beside them an open bay of counter holds a glass cloche over one book on a footed mirror plate. The polished foot rail runs on rosette brackets above a softly lit recessed kick and a white terrazzo floor. Behind the counter the white shelves of the book tower carry tight ranks of face-out books with varied printed covers, each shelf underlit by a thin warm line.

### E-3. m34_shelves — 카테고리 서가

Open double-sided bookshelves standing on a plain carpet island, their upright fins made of thick translucent frosted acrylic that is saturated vermilion at the floor and fades to frosted white by shoulder height; the polished edges of the acrylic and the small steel standoff bolts are clearly visible. Thin hairline stainless shelves carry real books with titled spines, and the slanted middle tier shows colourful covers face-out under a clear guard. On the end of each row a small cream enamel plate carries a large black course numeral and one vermilion dot. Beyond the shelves the red tile body of the bar and the ivory window seating can be glimpsed; the low sideboard and the column display nearby are hairline stainless with ivory tops and carry no red. Soft even daylight from the glazing on two sides.

### E-4. m35_window — 창가 카운터 + 오른쪽 바

A window counter running along full-height glazing with dark graphite mullions on the left, the bar on the right, a clear aisle between them. The counter is a thick ivory solid-surface top with a soft half-round front edge and a fine shadow gap beneath, standing on slim graphite posts, with a warm line of light under its front edge. Low-back tub stools fully wrapped in ivory leather, channel-stitched on the outer back and edged with a vermilion piping line, sit on mirror-polished sled legs in groups of three; between the groups an open display bay holds an open book on a small mirror cradle with a red ribbon bookmark. Over each group a bent satin-steel tube rises through the counter and carries a lamp of four stacked cream opal leaves, glowing warm against the daylight. On the right the vermilion tile body, steel top and ivory stools of the bar, with the cream letter ring and white book tower above.

### E-5. m36_booth — 창가 부스

Dining booths set at right angles to the full-height glazing, with trees and an overcast sky outside. The banquettes are ivory semi-aniline leather with vertically channelled backs under a single fat head roll, a thin vermilion piping line tracing the top and end edges, split seat cushions with a soft waterfall front, and relaxed creases in the channels. Each booth end is closed by a mirror-polished steel cap carrying a small vermilion glazed number disc, a bent polished tube rail runs above each back, and the base is a recessed mirror plinth. The tables have ivory back-painted glass tops inside a thin hairline steel rim with rounded corners, each on one mirror-polished drum; on every table stands a small lamp — a polished steel dish shade, vermilion inside, over an opal globe — beside an open book with a red ribbon and a tiny polished RESERVED tent. The white structural column in the foreground is left plain.

### E-6. m37_showcase — 입구 홀 쇼케이스 + 뒤 접시 벽

The entrance hall, with a compact patisserie-style showcase in the foreground and the plate wall behind it. The showcase is an elongated cabinet with chamfered corners: mirror-polished stepped steel mouldings frame ivory back-painted glass panels above a recessed mirror plinth, and the ivory glass top has a thin steel rim and a low polished gallery rail. On it three vaulted clear glass hoods cover books and small art objects presented on footed mirror plates, one of the plates glazed vermilion, and stacks of art books stand open to the hand between the hoods. Above, hanging at two heights inside the recessed ceiling well, eleven pendants — each a mirror-polished spun-steel dish over a small glowing opal globe, one dish vermilion — replace any illuminated ring. Behind, the wall is a strict grid of hairline steel panels, each holding a real deep mirror-polished dish that reflects the room; books rest in the dishes of the two eye-level rows, two dishes are vermilion, and four glowing opal dishes in the top row spell M E N U. In front of the wall small round tables with ivory glass tops on polished cones are paired with polished tube cantilever chairs slung in ivory saddle leather with red stitching.

### E-7. m38_exterior — 유리 밖에서 본 외관

Seen from outside under the covered pilotis, through full-height clear glazing with dark graphite mullions and faint true reflections of the soffit and trees. From here the room reads as a restaurant: the long vermilion-tiled bar with its steel top, ivory stools in small groups, the cream letter ring and the white book tower rising into a mirrored ceiling well. Directly behind the glass runs the ivory window counter with low-back ivory leather stools in groups of three and warm stacked-opal louvre lamps at hand height, a line of light under the counter edge, and open books on small mirror cradles in the bays between groups. All seating is ivory leather and polished steel; daylight is soft and overcast, the interior slightly brighter than the shaded foreground. Nothing is printed on the glass.

---

## F. PDF 문구 (표지 · 마지막 쪽)

### 한 줄 콘셉트

**오늘의 코스는 이야기입니다 — 스토리 다이너, 컬쳐고멧**

### 세 줄 설명

1. 유리 밖에서는 붉은 카운터가 보이는 식당, 문을 열면 서점이 되는 반전.
2. 메뉴를 고르듯 접시 벽과 쇼케이스와 코스 서가에서 한 권을 고르고, 바 · 창가 · 부스 · 식탁 가운데 오늘의 자리에 머문다.
3. 스틸과 흰색, 아이보리 가죽 위에 주홍 한 색. 재질은 여섯, 색은 하나.

### 빨강 원칙 3줄

1. 주홍은 한 값(#D4351C), 한 덩어리: 콘텐츠바의 유약 타일.
2. 바 밖에서는 면이 아니라 점과 선: 가죽 파이핑, 등갓 안쪽, 오늘의 접시, 사인의 점, 가름끈.
3. 읽는 면에는 쓰지 않는다. 서가 발치로 번진 한 번만 예외.

### 재질 위계 요약

| 위계 | 재질 | 역할 |
|---|---|---|
| 주인공 1 | 주홍 유약 타일 (콘텐츠바 몸통), 그 번짐인 그라데이션 아크릴 (서가) | 밖에서 식당으로 읽히는 한 덩어리 |
| 바탕 3 | 화이트 · 스테인리스(넓은 면 헤어라인, 손 닿는 선 경면) · 아이보리 가죽 | 접시, 주방, 식당 의자 |
| 빛과 투명 2 | 크림 오팔 빛 · 유리(곡유리 후드, 뒤칠 유리 상판, 미러 우물) | 손 높이의 등, 디저트 쇼케이스 |
| 배경 | 웜그레이 테라조와 한 톤 짙은 카펫, 창틀의 흑연 | 길과 머무는 섬 |

쓰지 않는 것: 갈색 가죽, 목재, 황동, 검정 가구, 패턴, 빨간 좌석과 빨간 상판.
