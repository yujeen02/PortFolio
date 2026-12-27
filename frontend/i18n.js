import { computed, ref, watchEffect } from "vue";
import { content } from "./data.js";
export const languages = { ko: "한국어", en: "English", ja: "日本語" };
export const lang = ref(
  Object.hasOwn(languages, localStorage.lang) ? localStorage.lang : "ko",
);
export const portfolio = computed(() => content(lang.value));
const rows = {
  language: ["언어", "Language", "言語"],
  skip: ["프로젝트로 건너뛰기", "Skip to projects", "プロジェクトへスキップ"],
  about: ["소개", "About", "自己紹介"],
  projects: ["프로젝트", "Projects", "プロジェクト"],
  contact: ["연락처", "Contact", "連絡先"],
  palette: ["커맨드 팔레트", "Command palette", "コマンドパレット"],
  theme: ["테마 전환", "Toggle theme", "テーマ切替"],
  art: [
    "보랏빛 밤하늘 아래 도시를 바라보는 픽셀 고양이",
    "A pixel cat watching the city under a violet night sky",
    "紫の夜空の下で街を眺めるドット絵の猫",
  ],
  hello: ["안녕하세요, ", "Hi, I’m ", "こんにちは、"],
  name: ["최유진", "Yujeen Choi", "チェ・ユジン"],
  end: ["입니다", "", "です"],
  period: [".", ".", "。"],
  intro: [
    "웹 서비스부터 AI 백엔드까지,",
    "I build web apps and AI backends",
    "WebサービスからAIバックエンドまで、",
  ],
  intro2: [
    "사용자에게 필요한 기능을 설계하고 구현합니다.",
    "around what people need.",
    "ユーザーに必要な機能を設計・実装します。",
  ],
  copy: ["이메일 복사", "Copy email", "メールをコピー"],
  resume: ["이력서 다운로드", "Get résumé", "履歴書を保存"],
  ask: ["AI에게 질문", "Ask AI", "AIに質問"],
  copied: [
    "이메일이 복사되었습니다",
    "Email copied",
    "メールアドレスをコピーしました",
  ],
  manual: ["직접 복사해 주세요", "Copy manually", "手動でコピーしてください"],
  go: ["프로젝트 이동", "Go to projects", "プロジェクトへ移動"],
  download: ["이력서 PDF 다운로드", "Download résumé PDF", "履歴書のPDFを保存"],
  search: ["명령어 검색", "Search commands", "コマンド検索"],
  empty: [
    "검색 결과가 없습니다.",
    "No results found.",
    "検索結果がありません。",
  ],
  close: ["닫기", "Close", "閉じる"],
  all: ["전체", "All", "すべて"],
  mode: ["프로젝트 보기 방식", "Project view", "表示モード"],
  summary: ["채용 요약", "Recruiter", "採用担当者"],
  dev: ["개발자", "Developer", "開発者"],
  details: ["프로젝트 상세", "Project details", "プロジェクト詳細"],
  demo: ["미니 실습", "Try it", "ミニ体験"],
  sample: ["예시 데이터", "Sample data", "サンプルデータ"],
  toc: [
    ["개요", "아키텍처", "데모", "문제 점검"],
    ["Overview", "Architecture", "Demo", "Checks"],
    ["概要", "構成", "デモ", "確認手順"],
  ],
  guide: [
    "트러블슈팅 점검 가이드",
    "Troubleshooting guide",
    "トラブル時の確認手順",
  ],
  stored: [
    "저장된 활동 표시 중",
    "Showing saved activity",
    "保存済みの活動を表示中",
  ],
  retry: ["다시 시도", "Retry", "再試行"],
  date: [" 기준", "", " 時点"],
  activity: ["GitHub Activity", "GitHub Activity", "GitHubの活動"],
  stack: ["Tech Stack", "Tech Stack", "技術スタック"],
  count: ["contributions", "contributions", "件の貢献"],
  less: ["Less", "Less", "少"],
  more: ["More", "More", "多"],
  chat: ["포트폴리오 AI", "Portfolio AI", "ポートフォリオAI"],
  chatIntro: [
    "최유진의 공개 경력과 프로젝트를 검색해 답변합니다.",
    "Ask about Yujeen Choi’s experience and public projects.",
    "チェ・ユジンの公開経歴とプロジェクトをもとに回答します。",
  ],
  prompts: [
    ["백엔드 경험을 요약해 줘", "날씨 프로젝트를 소개해 줘"],
    ["Summarize your backend experience", "Tell me about the weather project"],
    ["バックエンドの経験を教えて", "天気のプロジェクトを紹介して"],
  ],
  question: ["질문을 입력하세요", "Ask a question", "質問を入力してください"],
  send: ["전송", "Send", "送信"],
  loading: ["검색 중…", "Searching…", "検索中…"],
  menus: [
    ["성수 · 수제버거", "연남 · 파스타", "성수 · 카레"],
    ["Seongsu · Burger", "Yeonnam · Pasta", "Seongsu · Curry"],
    ["聖水 · ハンバーガー", "延南 · パスタ", "聖水 · カレー"],
  ],
  food: [
    "지역 또는 메뉴 검색",
    "Search by area or dish",
    "地域名や料理名で検索",
  ],
  walls: [
    ["위 통로", "왼쪽 통로", "오른쪽 통로", "아래 통로"],
    ["Top passage", "Left passage", "Right passage", "Bottom passage"],
    ["上の通路", "左の通路", "右の通路", "下の通路"],
  ],
  hint: [
    "벽을 눌러 통로를 열어 보세요",
    "Select a wall to open a passage",
    "壁を押して通路を開きます",
  ],
  passages: ["열린 통로 #개", "Open passages: #", "開いた通路 #か所"],
  rooms: ["방 #개", "Rooms: #", "部屋数 #"],
  cities: [
    ["서울", "부산"],
    ["Seoul", "Busan"],
    ["ソウル", "釜山"],
  ],
  weather: [
    ["구름 조금", "맑음"],
    ["Partly cloudy", "Sunny"],
    ["薄曇り", "晴れ"],
  ],
};
export const ui = computed(() => {
  const i = Object.keys(languages).indexOf(lang.value);
  return Object.fromEntries(
    Object.entries(rows).map(([key, values]) => [key, values[i]]),
  );
});
watchEffect(() => {
  document.documentElement.lang = lang.value;
  document.title = ui.value.name + " · Full Stack Developer";
  localStorage.lang = lang.value;
});
