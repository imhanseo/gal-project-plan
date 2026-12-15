/**
 * 지금까지 작성한 설문 두 개를 구글 폼으로 만들어 주는 Apps Script
 *
 *  - createJejuTravelForm() : 제주 여행 경험 설문 (survey.html · report.html 의 바탕이 된 설문)
 *  - createGalForm()        : 제주 로컬 의류 인식 설문 (docs/설문지.md, 갈 GAL 기획서 기반)
 *  - createAllForms()       : 두 폼을 한 번에 만들기
 *
 * 사용법
 *  1. https://script.google.com 에서 [새 프로젝트]를 만듭니다.
 *  2. Code.gs 의 내용을 모두 지우고 이 파일 전체를 붙여넣은 뒤 저장합니다.
 *  3. 위쪽 함수 선택 칸에서 만들 함수를 고르고 [실행]을 누릅니다.
 *  4. 처음 실행할 때 나오는 권한 요청(구글 폼 만들기)을 본인 계정으로 허용합니다.
 *  5. [실행 로그]에 나온 '응답 주소'를 공유하고, '편집 주소'로 폼을 손볼 수 있습니다.
 *     만든 폼은 내 구글 드라이브에도 저장됩니다.
 */

// ────────────────────────────────────────────────
// 1. 제주 여행 경험 설문
// ────────────────────────────────────────────────
var JEJU_TRAVEL_SURVEY = {
  title: '제주 여행 경험 설문',
  description:
    '안녕하세요. 제주 여행 앱 기획을 위해 여행자분들의 경험을 알아보고 있습니다.\n' +
    '좋았던 점이든 아쉬웠던 점이든 있는 그대로 답해 주시면 됩니다. (소요 시간: 약 3분)',
  confirmation: '소중한 응답 감사합니다! 보내주신 이야기는 제주 여행을 더 편하게 만드는 앱 기획에 쓰여요. 🍊',
  sections: [
    {
      title: 'Ⅰ. 기본 정보',
      questions: [
        { type: 'single', title: '1. 연령대를 선택해 주세요.',
          choices: ['10대', '20대', '30대', '40대', '50대', '60대 이상'] },
        { type: 'single', title: '2. 이번 제주 여행은 누구와 함께 오셨나요?',
          choices: ['혼자', '친구·연인', '가족 (아이 동반)', '가족 (아이 미동반)', '회사·단체'], other: true }
      ]
    },
    {
      title: 'Ⅱ. 여행 형태',
      questions: [
        { type: 'single', title: '3. 제주에서 주로 어떤 교통수단을 이용하시나요?', help: '1개 선택',
          choices: ['렌터카', '버스', '택시', '자전거·전동킥보드', '투어 차량·관광버스', '도보'], other: true },
        { type: 'single', title: '4. 여행 일정은 주로 어떻게 정하시나요?', help: '1개 선택',
          choices: ['출발 전 꼼꼼하게 계획한다', '큰 틀만 정하고 현지에서 정한다', '거의 계획 없이 즉흥적으로 다닌다',
                    '다른 사람(동행자 또는 여행사)이 정한 대로 따른다'] }
      ]
    },
    {
      title: 'Ⅲ. 여행 중 경험',
      questions: [
        { type: 'multi', max: 3, title: '5. 제주 여행 중 불편했던 점이 있었다면 골라 주세요.',
          help: '최대 3개 선택 · "특별히 불편한 점은 없었다"를 고르셨다면 다른 보기는 고르지 말아 주세요.',
          choices: ['버스 노선·배차 정보를 알기 어려웠다', '주차할 곳을 찾기 어려웠다', '식당 대기 시간을 미리 알기 어려웠다',
                    '식당·가게의 영업 여부(휴무, 영업시간)를 알기 어려웠다', '관광지 혼잡도를 미리 알기 어려웠다',
                    '날씨 변화(비, 바람)로 일정이 틀어졌다', '동선을 효율적으로 짜기 어려웠다',
                    '현지 장소 정보(맛집, 명소)를 믿기 어려웠다', '가격 정보(입장료, 식비 등)를 알기 어려웠다',
                    '특별히 불편한 점은 없었다'], other: true },
        { type: 'multi', title: '6. 여행 정보를 주로 어디에서 얻으시나요?', help: '복수 선택 가능',
          choices: ['포털 검색 (네이버, 구글 등)', '블로그·카페 후기', '인스타그램·유튜브 등 SNS', '지도 앱 리뷰',
                    '여행 전문 앱', '지인 추천'], other: true },
        { type: 'single', title: '7. 미리 찾아본 여행 정보는 실제 현장과 얼마나 일치했나요?',
          choices: ['매우 일치했다', '대체로 일치했다', '보통이다', '대체로 달랐다', '매우 달랐다', '미리 찾아보지 않았다'] },
        { type: 'single', title: '8. 여행 중 일정이 틀어진 적이 있다면(비, 휴무, 혼잡 등) 주로 어떻게 대처하셨나요?', help: '1개 선택',
          choices: ['그 자리에서 검색해 대체 장소를 찾았다', '숙소로 돌아가 쉬었다', '미리 정해 둔 대체 일정으로 바꿨다',
                    '원래 일정대로 진행했다 (기다리기 포함)', '일정이 틀어진 적은 없었다'], other: true }
      ]
    },
    {
      title: 'Ⅳ. 앱에 대한 기대',
      questions: [
        { type: 'multi', max: 2, title: '9. 제주 여행 앱을 쓴다면 어떤 기능을 원하시나요?',
          help: '최대 2개 선택 · "특별히 원하는 기능은 없다"를 고르셨다면 다른 보기는 고르지 말아 주세요.',
          choices: ['실시간 관광지·식당 혼잡도 확인', '날씨에 맞춘 대체 일정 추천', '버스 실시간 도착 정보',
                    '주차장 실시간 빈자리 정보', '내 위치 기반 주변 장소 추천', '최적 동선 자동 짜기', '할인·쿠폰 정보',
                    '특별히 원하는 기능은 없다'], other: true }
      ]
    },
    {
      title: '마무리',
      questions: [
        { type: 'text', required: false,
          title: '10. 앞에서 다루지 않은, 제주 여행 중 기억에 남는 불편이나 아쉬웠던 경험이 있다면 자유롭게 적어 주세요.',
          help: '선택 사항이에요. 없으면 비워 두고 제출해도 돼요.' }
      ]
    }
  ]
};

// ────────────────────────────────────────────────
// 2. 제주 로컬 의류 인식 설문 (갈 GAL)
// ────────────────────────────────────────────────
var GAL_SURVEY = {
  title: '제주 로컬 의류 인식 설문',
  description:
    '안녕하세요. 제주에서 만드는 데일리웨어 브랜드를 준비하며, 옷을 고르는 기준과 여행지 의류에 대한 생각을 알아보고 있습니다.\n' +
    '정답은 없으니 평소 생각대로 편하게 답해 주세요. (소요 시간: 약 3분)',
  confirmation: '설문에 참여해 주셔서 감사합니다.',
  sections: [
    {
      title: 'Ⅰ. 기본 정보',
      questions: [
        { type: 'single', title: '1. 연령대를 선택해 주세요.',
          choices: ['10대', '20대', '30대', '40대', '50대 이상'] },
        { type: 'single', title: '2. 제주와는 어떤 관계이신가요?', help: '1개 선택',
          choices: ['제주에 살고 있다', '최근 1년 안에 제주를 여행했다', '1년보다 전에 제주를 여행했다', '아직 제주에 가 본 적이 없다'] }
      ]
    },
    {
      title: 'Ⅱ. 옷을 고르는 기준',
      questions: [
        { type: 'multi', max: 2, title: '3. 옷을 살 때 가장 중요하게 보는 것은 무엇인가요?', help: '최대 2개 선택',
          choices: ['디자인·스타일', '가격', '소재와 품질', '오래 입을 수 있는 튼튼함', '입었을 때의 편안함', '브랜드가 가진 이야기나 가치'],
          other: true },
        { type: 'single', title: '4. 빈티지·워크웨어 스타일(낡은 듯한 색감, 작업복에서 온 디자인)에 얼마나 관심이 있나요?',
          choices: ['매우 관심 있다', '관심 있는 편이다', '보통이다', '관심 없는 편이다', '전혀 관심 없다'] },
        { type: 'single', title: '5. 햇빛과 세탁에 따라 색이 점점 옅어지는 옷에 대해 어떻게 생각하시나요?', help: '1개 선택',
          choices: ['시간이 지날수록 멋이 생겨 좋다', '크게 상관없다', '새 옷 같은 색이 유지되는 편이 좋다', '잘 모르겠다'] }
      ]
    },
    {
      title: 'Ⅲ. 여행지 의류 경험',
      questions: [
        { type: 'single', title: '6. 여행지에서 산 옷이나 기념품을 여행 후에 얼마나 쓰셨나요?', help: '1개 선택',
          choices: ['자주 입거나 쓴다', '가끔 입거나 쓴다', '거의 입거나 쓰지 않는다', '여행지에서 옷이나 기념품을 산 적이 없다'] },
        { type: 'single', title: '7. 제주에서 만든 스웨트셔츠 한 벌을 산다면, 얼마까지 낼 수 있나요?', help: '1개 선택',
          choices: ['3만 원 미만', '3만 원 이상 ~ 5만 원 미만', '5만 원 이상 ~ 8만 원 미만', '8만 원 이상 ~ 12만 원 미만',
                    '12만 원 이상', '가격과 관계없이 사지 않을 것 같다'] }
      ]
    },
    {
      title: 'Ⅳ. 매장과 재방문',
      questions: [
        { type: 'multi', max: 2, title: '8. 제주의 의류 매장에서 해 보고 싶은 경험이 있다면 골라 주세요.', help: '최대 2개 선택',
          choices: ['천연 염색(감물염색) 체험', '바지 밑단 줄이기 등 현장 수선', '다른 손님이 오래 입은 옷 구경하기',
                    '지역 농장·카페와 함께 만든 소품 구경하기', '옷만 둘러보고 사는 것으로 충분하다'], other: true },
        { type: 'multi', max: 2, title: '9. 한 번 산 브랜드의 매장을 다시 찾게 된다면 어떤 이유일 것 같나요?', help: '최대 2개 선택',
          choices: ['구매한 옷의 무료 수선·재염색', '계절 한정 신제품', '내가 입은 옷 사진이 매장에 전시되는 것',
                    '염색 체험을 다시 하고 싶어서', '제주에 다시 갈 일이 있어서', '다시 찾을 이유가 특별히 없다'], other: true }
      ]
    },
    {
      title: 'Ⅴ. 자유 의견',
      questions: [
        { type: 'text', required: false, title: '10. 제주에서 만든 옷이나 이런 브랜드에 대해 떠오르는 생각을 자유롭게 적어 주세요.' }
      ]
    }
  ]
};

// ────────────────────────────────────────────────
// 실행 함수
// ────────────────────────────────────────────────
function createJejuTravelForm() { return buildForm_(JEJU_TRAVEL_SURVEY); }
function createGalForm()        { return buildForm_(GAL_SURVEY); }
function createAllForms()       { createJejuTravelForm(); createGalForm(); }

// ────────────────────────────────────────────────
// 폼 만들기 (공통)
// ────────────────────────────────────────────────
function buildForm_(survey) {
  var form = FormApp.create(survey.title);
  form.setDescription(survey.description)
      .setConfirmationMessage(survey.confirmation)
      .setProgressBar(true)            // 맨 위 진행 바
      .setCollectEmail(false)          // 익명 응답
      .setAllowResponseEdits(false)
      .setShowLinkToRespondAgain(false);

  survey.sections.forEach(function (section, i) {
    // 섹션마다 새 페이지로 넘어가도록 (첫 섹션은 첫 페이지 머리말)
    if (i === 0) {
      form.addSectionHeaderItem().setTitle(section.title);
    } else {
      form.addPageBreakItem().setTitle(section.title);
    }
    section.questions.forEach(function (q) { addQuestion_(form, q); });
  });

  Logger.log('✅ "%s" 폼을 만들었습니다.', survey.title);
  Logger.log('   응답 주소(공유용): %s', form.getPublishedUrl());
  Logger.log('   편집 주소(수정용): %s', form.getEditUrl());
  return form;
}

function addQuestion_(form, q) {
  var required = q.required !== false;   // 지정하지 않으면 필수
  var item;

  if (q.type === 'single') {
    item = form.addMultipleChoiceItem().setChoiceValues(q.choices);
    if (q.other) item.showOtherOption(true);   // '기타' + 직접 입력
  } else if (q.type === 'multi') {
    item = form.addCheckboxItem().setChoiceValues(q.choices);
    if (q.other) item.showOtherOption(true);
    if (q.max) {
      item.setValidation(
        FormApp.createCheckboxValidation()
          .setHelpText('최대 ' + q.max + '개까지 고를 수 있어요.')
          .requireSelectAtMost(q.max)
          .build()
      );
    }
  } else if (q.type === 'text') {
    item = form.addParagraphTextItem();
  } else {
    throw new Error('알 수 없는 문항 형식: ' + q.type);
  }

  item.setTitle(q.title).setRequired(required);
  if (q.help) item.setHelpText(q.help);
  return item;
}
