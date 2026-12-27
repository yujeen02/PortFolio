# Yujeen.dev

Vue 3의 Composition API와 단일 파일 컴포넌트로 화면을 구성하고 Vite로 빌드합니다. frontend/App.vue에서 시작하며 Spring Boot가 API와 빌드된 화면을 제공합니다.

Java 21, Maven, Node.js 22.12 이상이 필요합니다. 저장소 루트에서 실행합니다.

```sh
npm ci
npm run package
npm start
```

http://localhost:8080 에서 Spring Boot가 정적 화면과 API를 함께 제공합니다. 배포 파일은 backend/target/portfolio-1.0.0.jar입니다. 화면과 데이터 변경 후 다시 패키징합니다.

개발 중에는 두 터미널에서 각각 `npm run backend`와 `npm run dev`를 실행합니다. Vite가 /api 요청을 Spring으로 전달합니다.

## 콘텐츠와 실습

- frontend/portfolio.json에서 경력, 이메일, 프로젝트 설명, 검색어를 관리합니다. 출처는 [GitHub 프로필](https://github.com/yujeen02/yujeen02)과 개별 공개 저장소입니다. JSON 변경 후 Spring을 다시 시작합니다.
- 채용 요약은 주요 기능, 개발자 모드는 데이터 흐름과 펼쳐진 실습을 보여줍니다. 선택은 브라우저에 저장됩니다.
- 도면 실습은 네 구역 사이 통로의 연결을 계산합니다. 맛집과 날씨 실습은 로컬 예시 데이터를 사용합니다. 점검 가이드는 실제 장애 이력과 구분합니다.
- frontend/public/resume.pdf는 공개 경력 초안입니다. `npm test -- --resume`은 테스트 통과 후 세 언어의 PDF를 다시 생성합니다.

## 선택적 환경 변수

Spring 실행 프로세스에만 전달합니다.

- GITHUB_TOKEN이 있으면 GitHub GraphQL 기여 캘린더를 요청합니다. 기본값은 공개 GitHub 잔디 페이지이며 15분 동안 캐시합니다. 연결 실패 시 저장된 활동을 표시합니다.
- OPENAI_API_KEY가 있으면 질문과 검색한 공개 자료를 OpenAI로 보내 답변을 생성합니다. 키가 없거나 생성에 실패하면 검색 결과를 직접 표시합니다. 유료 API를 외부에 공개하기 전 요청량 제한을 구성하세요.

## 검증

- `mvn -f backend/pom.xml test`로 서버 단위 테스트를 실행합니다.
- 설치된 Chrome에서 `npm test`로 Vite 화면을 검사합니다. JAR 실행 중에는 `TEST_URL=http://localhost:8080 npm test`로 패키징된 화면을 검사할 수 있습니다.


## 다국어

첫 방문 시 한국어로 표시합니다. 상단에서 한국어, 영어, 일본어를 선택할 수 있고 브라우저에 저장합니다. 화면 문구는 frontend/i18n.js, 영어와 일본어 프로젝트 및 경력은 frontend/translations.json에서 관리합니다. 프로젝트 번역은 원본의 repo 값과 연결됩니다.

POST /api/chat 요청에는 질문 q와 선택한 lang(ko, en, ja)을 전달합니다. lang이 없으면 한국어로 답변합니다.
