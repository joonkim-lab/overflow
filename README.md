# OVERFLOW EXHIBITION 앱 — 배포 안내

GitHub Pages(화면) + Firebase(RSVP·사진 저장). 모두 **무료 요금제(Spark)** 안에서 돌아갑니다.
사진은 Firebase Storage(유료 Blaze 필요) 대신 압축해서 Firestore 문서에 저장합니다.

## 파일
| 파일 | 역할 |
|---|---|
| index.html | 앱 화면 (맨 위에 Firebase 설정 자리) |
| app.js | RSVP 저장 · MOMENTS 업로드/공개 · 관리자 승인 |
| poster.jpg | ABOUT의 포스터 |
| firestore.rules | 보안 규칙 (관리자 이메일 2곳 수정) |

## 1. Firebase 프로젝트 (10분)
1. console.firebase.google.com → 프로젝트 추가 → 이름 `overflow-exhibition` (애널리틱스 끔)
2. **Build > Firestore Database** → 데이터베이스 만들기 → 위치 `asia-northeast3 (서울)` → 프로덕션 모드
   - 위치는 나중에 못 바꿉니다.
3. **Build > Authentication** → 시작하기 → 로그인 방법에서 **익명**, **Google** 두 개 사용 설정
4. **프로젝트 설정 > 내 앱 > 웹(</>)** → 앱 등록 → 나오는 `firebaseConfig` 값을 index.html 맨 위 `window.FIREBASE_CONFIG`에 붙여넣기
5. **Firestore > 규칙** 탭 → firestore.rules 내용 붙여넣기 → `ADMIN_EMAIL_1`, `ADMIN_EMAIL_2`를 승인할 구글 계정으로 바꾸고 게시

## 2. GitHub Pages
1. joonkim-lab에 새 저장소(예: `overflow`) → 파일 4개 올리기
2. Settings > Pages → Branch `main` / root → 저장 → 1~2분 뒤 `https://joonkim-lab.github.io/overflow/`
3. Firebase **Authentication > 설정 > 승인된 도메인**에 `joonkim-lab.github.io` 추가 (안 하면 관리자 구글 로그인 실패)

## 3. 사용
- 손님: 링크로 RSVP · MOMENTS 사진 업로드 (로그인 필요 없음)
- 관리자: 주소 끝에 `#admin` → 구글 로그인 → 사진 승인/삭제, RSVP 명단 보기·복사
  - 카카오톡 안 브라우저에서는 구글 로그인이 막힐 수 있어요 → 사파리/크롬에서 열기

## 참고
- 사진은 긴 변 1280px로 줄여 저장 (1장 약 0.3~0.6MB). 무료 한도 1GB → 약 2,000장
- 전시 끝난 뒤 사진 백업이 필요하면 말씀 주세요 (일괄 다운로드 스크립트)
