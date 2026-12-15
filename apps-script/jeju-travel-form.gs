/**
 * 제주 여행 불편 사항 설문을 구글 폼으로 만드는 Apps Script
 *
 * 사용법
 *  1. https://script.google.com 에서 [새 프로젝트]를 만듭니다.
 *  2. Code.gs 의 내용을 모두 지우고 이 파일 전체를 붙여넣은 뒤 저장합니다(Ctrl+S).
 *  3. 위쪽 함수 선택 칸에서 createJejuTravelForm 을 고르고 [실행]을 누릅니다.
 *  4. 처음 실행할 때 나오는 권한 요청(구글 폼 만들기)을 본인 계정으로 허용합니다.
 *  5. [실행 로그]에 나온 '응답 주소'를 공유하고, '편집 주소'로 폼을 손볼 수 있습니다.
 */

var JEJU_TRAVEL_SURVEY = {
  title: '제주 여행 불편 사항 설문',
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
// 실행 함수
// ────────────────────────────────────────────────
function createJejuTravelForm() { return buildForm_(JEJU_TRAVEL_SURVEY); }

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
