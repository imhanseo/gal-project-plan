/**
 * 제주 여행 불편 사항 설문 — 가상 여행자 50명 응답 자동 제출 (연습용 데이터)
 *
 * ⚠️ 여기서 만드는 응답은 모두 가상의 응답입니다. 분석 연습용으로만 쓰고,
 *    실제 조사 결과처럼 발표하거나 공유하지 마세요.
 *
 * 사용법 (폼에 연결된 Apps Script에서 실행)
 *  1. 구글 폼 편집 화면 → 오른쪽 위 ⋮ → [Apps Script]
 *  2. Code.gs 내용을 모두 지우고 이 파일을 붙여넣은 뒤 저장(Ctrl+S)
 *  3. previewFakeResponses 를 실행하면 제출하지 않고 집계만 로그로 보여 줍니다.
 *  4. submitFakeResponses 를 실행하면 50명분을 실제로 제출합니다.
 *     (폼에 응답이 이미 있으면 두 번 들어가지 않도록 멈춥니다.)
 *  5. 다시 처음부터 하려면 폼의 [응답] 탭에서 응답을 모두 삭제한 뒤 실행하세요.
 *
 * 같은 SEED 값이면 언제 실행해도 같은 50명이 만들어집니다.
 */

var SEED = 20261215;

// 폼에 연결되지 않은 Apps Script에서 실행할 때 쓰는 폼 ID (편집 주소의 /d/ 와 /edit 사이)
var FORM_ID = '1Izmxx5NAxqkGX4x8ARTZ5u1dvmE2b73nApoYBwPCCos';

function getForm_() {
  return FormApp.getActiveForm() || FormApp.openById(FORM_ID);
}

// 보기 이름을 짧게 부르기 위한 표 (실제 폼 보기 글자와 정확히 같아야 합니다)
var C = {
  // 3. 교통수단
  car: '렌터카', bus: '버스', taxi: '택시', bike: '자전거·전동킥보드', tour: '투어 차량·관광버스', walk: '도보',
  // 4. 일정
  plan: '출발 전 꼼꼼하게 계획한다', rough: '큰 틀만 정하고 현지에서 정한다',
  impromptu: '거의 계획 없이 즉흥적으로 다닌다', follow: '다른 사람(동행자 또는 여행사)이 정한 대로 따른다',
  // 5. 불편했던 점
  pBus: '버스 노선·배차 정보를 알기 어려웠다', pPark: '주차할 곳을 찾기 어려웠다',
  pWait: '식당 대기 시간을 미리 알기 어려웠다', pOpen: '식당·가게의 영업 여부(휴무, 영업시간)를 알기 어려웠다',
  pCrowd: '관광지 혼잡도를 미리 알기 어려웠다', pWeather: '날씨 변화(비, 바람)로 일정이 틀어졌다',
  pRoute: '동선을 효율적으로 짜기 어려웠다', pTrust: '현지 장소 정보(맛집, 명소)를 믿기 어려웠다',
  pPrice: '가격 정보(입장료, 식비 등)를 알기 어려웠다', pNone: '특별히 불편한 점은 없었다',
  // 6. 정보 출처
  sPortal: '포털 검색 (네이버, 구글 등)', sBlog: '블로그·카페 후기', sSns: '인스타그램·유튜브 등 SNS',
  sMap: '지도 앱 리뷰', sApp: '여행 전문 앱', sFriend: '지인 추천',
  // 7. 정보 일치도
  m5: '매우 일치했다', m4: '대체로 일치했다', m3: '보통이다', m2: '대체로 달랐다', m1: '매우 달랐다', m0: '미리 찾아보지 않았다',
  // 8. 대처
  cSearch: '그 자리에서 검색해 대체 장소를 찾았다', cRest: '숙소로 돌아가 쉬었다',
  cBackup: '미리 정해 둔 대체 일정으로 바꿨다', cKeep: '원래 일정대로 진행했다 (기다리기 포함)', cNever: '일정이 틀어진 적은 없었다',
  // 9. 원하는 기능
  fCrowd: '실시간 관광지·식당 혼잡도 확인', fWeather: '날씨에 맞춘 대체 일정 추천', fBus: '버스 실시간 도착 정보',
  fPark: '주차장 실시간 빈자리 정보', fNear: '내 위치 기반 주변 장소 추천', fRoute: '최적 동선 자동 짜기',
  fCoupon: '할인·쿠폰 정보', fNone: '특별히 원하는 기능은 없다'
};

/**
 * 여행자 유형. 숫자는 '고를 가능성의 비율'(가중치)입니다.
 * pickN: 체크박스 문항에서 몇 개를 고를지 [최소, 최대]
 * none : '특별히 … 없다'만 단독으로 고를 확률
 */
var PERSONAS = [
  {
    type: '20대 커플 (렌터카)', count: 11,
    q1: { '20대': 9, '30대': 2 },
    q2: { '친구·연인': 1 },
    q3: { car: 8, taxi: 1, bike: 1, bus: 1 },
    q4: { rough: 6, plan: 3, impromptu: 3 },
    q5: { w: { pPark: 6, pWait: 6, pWeather: 5, pCrowd: 4, pOpen: 3, pTrust: 3, pRoute: 2, pPrice: 2 }, pickN: [2, 3], none: 0.05 },
    q6: { w: { sSns: 8, sMap: 6, sBlog: 5, sPortal: 4, sApp: 2, sFriend: 1 }, pickN: [1, 3] },
    q7: { m4: 5, m3: 4, m2: 3, m5: 1, m1: 1 },
    q8: { cSearch: 7, cKeep: 2, cRest: 2, cBackup: 1, cNever: 1 },
    q9: { w: { fCrowd: 6, fPark: 5, fWeather: 4, fNear: 3, fCoupon: 2, fRoute: 2 }, pickN: [1, 2], none: 0.03 },
    q10: { p: 0.4, text: [
      '애월 카페 거리에서 주차 자리 찾느라 20분 넘게 돌았어요.',
      '인스타에서 본 식당이 막상 가 보니 웨이팅이 1시간이라 포기했어요.',
      '비 오는 날 갈 만한 실내 데이트 코스를 찾기 어려웠어요.',
      '렌터카 반납 시간 맞추느라 마지막 날 일정이 빠듯했어요.'
    ] }
  },
  {
    type: '가족 여행 (아이 동반)', count: 9,
    q1: { '30대': 5, '40대': 5 },
    q2: { '가족 (아이 동반)': 1 },
    q3: { car: 9, taxi: 1 },
    q4: { plan: 6, rough: 4 },
    q5: { w: { pWeather: 6, pWait: 6, pPark: 5, pCrowd: 4, pOpen: 3, pRoute: 3, pPrice: 2 }, pickN: [2, 3], none: 0.03 },
    q6: { w: { sBlog: 7, sPortal: 6, sMap: 3, sSns: 3, sFriend: 2, sApp: 2 }, pickN: [1, 3] },
    q7: { m4: 5, m3: 4, m2: 2, m5: 1 },
    q8: { cBackup: 5, cRest: 4, cSearch: 3, cKeep: 2 },
    q9: { w: { fWeather: 6, fCrowd: 5, fPark: 4, fNear: 2, fRoute: 2 }, pickN: [1, 2], none: 0.02 },
    q10: { p: 0.5, text: [
      '아이랑 갈 수 있는 식당인지(아기 의자, 키즈 메뉴) 미리 알기 어려웠어요.',
      '비가 와서 아이가 지루해했는데 실내 체험 장소가 금방 꽉 찼어요.',
      '유모차 끌고 다니기 힘든 관광지가 많았어요.',
      '휴무일을 모르고 갔다가 아이가 실망한 적이 있어요.'
    ] }
  },
  {
    type: '혼자 여행 (뚜벅이)', count: 10,
    q1: { '20대': 5, '30대': 4, '40대': 1 },
    q2: { '혼자': 1 },
    q3: { bus: 7, walk: 2, bike: 1, taxi: 1 },
    q4: { rough: 5, impromptu: 4, plan: 2 },
    q5: { w: { pBus: 9, pOpen: 7, pTrust: 4, pWeather: 4, pRoute: 3, pCrowd: 2, pPrice: 1 }, pickN: [2, 3], none: 0.02 },
    q6: { w: { sMap: 6, sBlog: 5, sSns: 5, sPortal: 4, sApp: 2 }, pickN: [1, 3] },
    q7: { m4: 3, m3: 3, m2: 4, m1: 1 },
    q8: { cSearch: 8, cRest: 2, cKeep: 1 },
    q9: { w: { fBus: 9, fNear: 5, fWeather: 3, fCrowd: 2, fRoute: 2 }, pickN: [1, 2], none: 0.02 },
    q10: { p: 0.5, text: [
      '버스 배차가 40분이 넘는 노선이 많아서 일정이 계속 밀렸어요.',
      '막차 시간을 몰라서 택시를 불렀는데 잘 안 잡혔어요.',
      '지도 앱에는 영업 중이라고 나왔는데 가 보니 문이 닫혀 있었어요.',
      '혼자 들어가기 편한 식당 정보가 있으면 좋겠어요.'
    ] }
  },
  {
    type: '외국인 여행자', count: 7,
    q1: { '20대': 4, '30대': 3 },
    q2: { '친구·연인': 4, '혼자': 3 },
    q3: { bus: 4, taxi: 2, tour: 2, car: 0.5 },
    q4: { rough: 4, plan: 3, impromptu: 1 },
    q5: { w: { pTrust: 5, pBus: 5, pOpen: 4, pPrice: 3, pRoute: 3, pWeather: 2 }, pickN: [2, 3], none: 0 },
    q6: { w: { sSns: 5, sPortal: 4, sMap: 4, sApp: 4, sBlog: 1 }, pickN: [1, 3] },
    q7: { m2: 4, m3: 3, m4: 2, m1: 1 },
    q8: { cSearch: 5, cRest: 2, cKeep: 2 },
    q9: { w: { fBus: 5, fNear: 4, fRoute: 4, fCrowd: 2, fCoupon: 1 }, pickN: [1, 2], none: 0 },
    q10: { p: 0.85, text: [
      'Most restaurant menus and reviews were only in Korean, so it was hard to choose.',
      'Bus stop names in English would help a lot.',
      'Many shops did not accept foreign credit cards.',
      'It was difficult to know which places were open on Mondays.'
    ] }
  },
  {
    type: '친구 여행', count: 5,
    q1: { '20대': 4, '10대': 1, '30대': 1 },
    q2: { '친구·연인': 1 },
    q3: { car: 4, bus: 1, taxi: 1 },
    q4: { impromptu: 4, rough: 3, plan: 1 },
    q5: { w: { pWait: 5, pPark: 4, pCrowd: 4, pOpen: 3, pPrice: 3, pWeather: 3 }, pickN: [1, 3], none: 0.05 },
    q6: { w: { sSns: 8, sMap: 4, sBlog: 3, sFriend: 2 }, pickN: [1, 2] },
    q7: { m4: 3, m3: 3, m2: 2 },
    q8: { cSearch: 6, cKeep: 2, cRest: 1 },
    q9: { w: { fCrowd: 5, fCoupon: 4, fNear: 3, fPark: 2 }, pickN: [1, 2], none: 0.05 },
    q10: { p: 0.3, text: [
      '사람 많은 시간대를 피하고 싶은데 미리 알 방법이 없었어요.',
      '여럿이 나눠 낼 때 입장료·식비를 미리 알면 좋겠어요.'
    ] }
  },
  {
    type: '회사·단체 여행', count: 4,
    q1: { '40대': 3, '50대': 2, '60대 이상': 1 },
    q2: { '회사·단체': 1 },
    q3: { tour: 5, car: 0.5 },
    q4: { follow: 5, rough: 1 },
    q5: { w: { pCrowd: 4, pWait: 4, pPrice: 2, pWeather: 2 }, pickN: [1, 2], none: 0.3 },
    q6: { w: { sFriend: 4, sPortal: 3, sBlog: 1 }, pickN: [1, 2] },
    q7: { m0: 5, m3: 2, m4: 1 },
    q8: { cKeep: 5, cNever: 3, cBackup: 1 },
    q9: { w: { fCrowd: 3, fCoupon: 3, fWeather: 2 }, pickN: [1, 2], none: 0.25 },
    q10: { p: 0.2, text: [
      '관광지마다 단체 관광객이 몰려서 사진 찍기도 어려웠어요.',
      '자유 시간에 근처에서 갈 만한 곳을 빨리 찾고 싶었어요.'
    ] }
  },
  {
    type: '부모님 동반 가족', count: 4,
    q1: { '30대': 1, '50대': 2, '60대 이상': 1 },
    q2: { '가족 (아이 미동반)': 1 },
    q3: { car: 3, taxi: 1 },
    q4: { plan: 3, rough: 1 },
    q5: { w: { pWait: 4, pPark: 3, pCrowd: 3, pWeather: 3, pPrice: 2 }, pickN: [1, 3], none: 0.05 },
    q6: { w: { sBlog: 3, sPortal: 3, sFriend: 2 }, pickN: [1, 2] },
    q7: { m4: 3, m3: 2 },
    q8: { cRest: 3, cBackup: 2, cKeep: 2 },
    q9: { w: { fCrowd: 3, fWeather: 3, fPark: 2, fCoupon: 1 }, pickN: [1, 2], none: 0.05 },
    q10: { p: 0.3, text: [
      '부모님이 오래 걷기 힘드셔서 주차장에서 가까운 곳 정보가 필요했어요.',
      '식당 대기 줄이 길어서 부모님이 힘들어하셨어요.'
    ] }
  }
];

// ────────────────────────────────────────────────
// 실행 함수
// ────────────────────────────────────────────────

/** 제출하지 않고 만들어질 응답을 집계만 해서 보여 줍니다. */
function previewFakeResponses() {
  var form = getForm_();
  var items = findItems_(form);
  var people = makePeople_();
  validate_(people, items);
  logSummary_(people);
  Logger.log('미리보기만 했습니다. 실제 제출은 submitFakeResponses 를 실행하세요.');
}

/** 가상 응답 50개를 실제로 제출합니다. */
function submitFakeResponses() {
  var form = getForm_();
  var existing = form.getResponses().length;
  if (existing > 0) {
    throw new Error('폼에 이미 응답이 ' + existing + '개 있어서 멈췄습니다. ' +
      '두 번 들어가지 않게 하려는 것이니, 다시 넣으려면 [응답] 탭에서 응답을 모두 삭제한 뒤 실행하세요.');
  }
  if (!form.isAcceptingResponses()) throw new Error('폼이 응답을 받지 않는 상태입니다. [응답] 탭에서 응답받기를 켜 주세요.');

  var items = findItems_(form);
  var people = makePeople_();
  validate_(people, items);   // 한 명이라도 문제가 있으면 아무것도 제출하지 않습니다.

  people.forEach(function (p, i) {
    var res = form.createResponse();
    res.withItemResponse(items[1].asMultipleChoiceItem().createResponse(p.q1));
    res.withItemResponse(items[2].asMultipleChoiceItem().createResponse(p.q2));
    res.withItemResponse(items[3].asMultipleChoiceItem().createResponse(p.q3));
    res.withItemResponse(items[4].asMultipleChoiceItem().createResponse(p.q4));
    res.withItemResponse(items[5].asCheckboxItem().createResponse(p.q5));
    res.withItemResponse(items[6].asCheckboxItem().createResponse(p.q6));
    res.withItemResponse(items[7].asMultipleChoiceItem().createResponse(p.q7));
    res.withItemResponse(items[8].asMultipleChoiceItem().createResponse(p.q8));
    res.withItemResponse(items[9].asCheckboxItem().createResponse(p.q9));
    if (p.q10) res.withItemResponse(items[10].asParagraphTextItem().createResponse(p.q10));
    res.submit();
    if ((i + 1) % 10 === 0) Logger.log('%s명 제출', i + 1);
  });

  logSummary_(people);
  Logger.log('✅ 가상 응답 %s개를 제출했습니다. 폼의 [응답] 탭에서 확인하세요.', people.length);
}

// ────────────────────────────────────────────────
// 응답 만들기
// ────────────────────────────────────────────────

function makePeople_() {
  var rand = mulberry32_(SEED);
  var people = [];
  PERSONAS.forEach(function (ps) {
    for (var k = 0; k < ps.count; k++) {
      people.push({
        type: ps.type,
        q1: pick_(rand, ps.q1),
        q2: pick_(rand, ps.q2),
        q3: C[pick_(rand, ps.q3)],
        q4: C[pick_(rand, ps.q4)],
        q5: pickMany_(rand, ps.q5, 'pNone'),
        q6: pickMany_(rand, ps.q6),
        q7: C[pick_(rand, ps.q7)],
        q8: C[pick_(rand, ps.q8)],
        q9: pickMany_(rand, ps.q9, 'fNone'),
        q10: rand() < ps.q10.p ? ps.q10.text[Math.floor(rand() * ps.q10.text.length)] : ''
      });
    }
  });
  // 유형이 몰려서 들어가지 않도록 순서를 섞습니다.
  for (var i = people.length - 1; i > 0; i--) {
    var j = Math.floor(rand() * (i + 1));
    var t = people[i]; people[i] = people[j]; people[j] = t;
  }
  return people;
}

/** 가중치 표에서 하나를 고릅니다. */
function pick_(rand, weights) {
  var keys = Object.keys(weights), total = 0;
  keys.forEach(function (k) { total += weights[k]; });
  var r = rand() * total;
  for (var i = 0; i < keys.length; i++) { r -= weights[keys[i]]; if (r < 0) return keys[i]; }
  return keys[keys.length - 1];
}

/** 체크박스: 겹치지 않게 여러 개를 고릅니다. none 확률이면 '없다' 보기 하나만. */
function pickMany_(rand, spec, noneKey) {
  if (noneKey && spec.none && rand() < spec.none) return [C[noneKey]];
  var w = {}; Object.keys(spec.w).forEach(function (k) { w[k] = spec.w[k]; });
  var n = spec.pickN[0] + Math.floor(rand() * (spec.pickN[1] - spec.pickN[0] + 1));
  var out = [];
  while (out.length < n && Object.keys(w).length) {
    var k = pick_(rand, w);
    out.push(C[k]);
    delete w[k];
  }
  return out;
}

/** 같은 SEED면 같은 결과가 나오는 난수 */
function mulberry32_(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// ────────────────────────────────────────────────
// 폼 문항 찾기와 검사
// ────────────────────────────────────────────────

/** 제목 앞 번호(1. ~ 10.)로 문항을 찾습니다. */
function findItems_(form) {
  var items = {};
  form.getItems().forEach(function (it) {
    var m = it.getTitle().match(/^(\d+)\./);
    if (m) items[Number(m[1])] = it;
  });
  for (var n = 1; n <= 10; n++) {
    if (!items[n]) throw new Error(n + '번 문항을 찾지 못했습니다. 문항 제목이 "' + n + '. "으로 시작하는지 확인하세요.');
  }
  return items;
}

/** 만든 답이 폼의 보기와 정확히 맞는지 제출 전에 모두 검사합니다. */
function validate_(people, items) {
  var choiceSets = {};
  [1, 2, 3, 4, 7, 8].forEach(function (n) {
    var mc = items[n].asMultipleChoiceItem();
    choiceSets[n] = { values: mc.getChoices().map(function (c) { return c.getValue(); }), other: mc.hasOtherOption() };
  });
  [5, 6, 9].forEach(function (n) {
    var cb = items[n].asCheckboxItem();
    choiceSets[n] = { values: cb.getChoices().map(function (c) { return c.getValue(); }), other: cb.hasOtherOption() };
  });
  var max = { 5: 3, 9: 2 };
  people.forEach(function (p, i) {
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (n) {
      var vals = [].concat(p['q' + n]);
      if (!vals.length || vals.some(function (v) { return !v; })) throw new Error((i + 1) + '번째 응답 ' + n + '번이 비어 있습니다.');
      vals.forEach(function (v) {
        if (choiceSets[n].values.indexOf(v) < 0) {
          throw new Error((i + 1) + '번째 응답 ' + n + '번 보기 "' + v + '"가 폼에 없습니다.');
        }
      });
      if (max[n] && vals.length > max[n]) throw new Error((i + 1) + '번째 응답 ' + n + '번이 최대 ' + max[n] + '개를 넘습니다.');
    });
  });
}

function logSummary_(people) {
  var byType = {};
  people.forEach(function (p) { byType[p.type] = (byType[p.type] || 0) + 1; });
  Logger.log('여행자 유형: %s', JSON.stringify(byType));
  [3, 5, 9].forEach(function (n) {
    var cnt = {};
    people.forEach(function (p) { [].concat(p['q' + n]).forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; }); });
    Logger.log('%s번 집계: %s', n, JSON.stringify(cnt));
  });
  Logger.log('주관식 작성: %s명', people.filter(function (p) { return p.q10; }).length);
}
