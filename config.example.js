// 지금제주 · AI 연결 설정 견본 (config.example.js)
// 사용법: 이 파일을 config.js로 복사해서 값을 채워요. config.js는 .gitignore라 GitHub에 올라가지 않아요.
//
// aiMode
//   'off'   : 연결 안 함 (지금 상태). 결과 화면은 점수 규칙 추천만 보여 줘요.
//   'mock'  : 가짜 AI. 연결 없이 "AI 추천 받기" 흐름과 답 형식 검사만 시험해 볼 때 써요.
//   'proxy' : 내 서버(중간 서버)로 요청을 보내요. endpoint에 주소를 적어요.
//
// ⚠ 이 파일은 누구나 볼 수 있어요. API 키·비밀번호는 절대 여기에 적지 마세요.
//   키는 중간 서버에만 두고, 시스템 프롬프트(prompts/system-prompt.md)도 서버가 붙여요.
window.JIGEUM_CONFIG = {
  aiMode: 'off',
  endpoint: '',        // 예: 'https://내-서버.example.com/recommend' (aiMode가 'proxy'일 때만 씀)
  timeoutMs: 15000,    // 이 시간 안에 답이 없으면 규칙 추천으로 돌아가요
  model: ''            // 서버에 알려 줄 모델 이름(선택). 비우면 서버가 정해요
};
