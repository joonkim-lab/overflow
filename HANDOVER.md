# HANDOVER — OVERFLOW EXHIBITION 앱

> 이 문서를 처음 읽는 사람(또는 Claude)에게: 이 문서만 읽으면 지금까지의 결정을 이어받아 작업할 수 있도록 썼습니다.
> **작업 전에 끝까지 읽고, "결정된 것"은 바꾸지 마세요.** 바꿔야 하면 먼저 준킴쌤에게 확인하세요.

최종 갱신: 2026-11-25

---

## 1. 무엇을 만드는가

5인 공동 전시 **「OVERFLOW EXHIBITION」** 의 모바일 안내 앱 (한 페이지 웹앱).

| 항목 | 내용 |
|---|---|
| 전시 기간 | 2026.12.04(금) – 12.05(토) |
| 장소 | UM갤러리 3층 · 서울 강남구 **도산대로25길 35** (신사동 가로수길) |
| 작가 (이 순서로 고정) | 김하원 Hawon Kim · 황수아 Sua Hwang · 이승주 Seungju Lee · 이예담 Yedam Lee · 박소윤 Soyun Park |
| 앱 기능 | 전시 소개 · 작가 소개 · 관람객 사진(MOMENTS) · 약도 · 방문 신청(RSVP) · 관리자 승인 |
| 디자인 레퍼런스 | Kiaf SEOUL VIP 앱 (진한 메인색 + 기울어진 색 블록 + 굵은 메뉴 리스트) |

---

## 2. 지금 상태

| 구분 | 상태 |
|---|---|
| 미리보기 (Claude 아티팩트) | ✅ 공개 링크로 작가들에게 공유 중 — https://claude.ai/artifact/Cb6B6zCK7Auwb7EtZ6s7zA |
| 미리보기의 저장 기능 | ❌ RSVP·사진은 저장 안 됨 (아티팩트는 외부 서버 연결이 막혀 있음) |
| Firebase (RSVP·사진 저장) | ✅ 설정 완료 — 프로젝트 `overflow-exhibition` |
| GitHub Pages 배포 | ⏳ 저장소는 만들었고, 파일 업로드와 Pages 켜기가 남음 |

---

## 3. 파일

| 파일 | 역할 |
|---|---|
| `index.html` | 화면 전체 (CSS·내용·라우팅). 맨 위 `window.FIREBASE_CONFIG`에 Firebase 설정 |
| `app.js` | RSVP 저장, MOMENTS 업로드·공개, 관리자(#admin) 화면. 설정이 없으면 "미리보기 모드"로 동작 |
| `poster.jpg` | ABOUT에 들어가는 공식 포스터 (파란 물결 + 큰 OVER 타이포 버전) |
| `firestore.rules` | Firestore 보안 규칙 (관리자 이메일 2곳 수정 필요) |
| `README.md` | 배포 절차 상세 |
| `HANDOVER.md` | 이 문서 |

화면 이동은 주소의 `#` 으로 합니다: `#about` `#artists` `#moments` `#map` `#rsvp` `#admin`(관리자, 메뉴에 없음)

---

## 4. 남은 일 (우선순위 순)

1. **파일을 GitHub 저장소 `joonkim-lab/overflow`에 올리고 Pages 켜기** (Settings > Pages > Branch `main`)
2. 배포 후 실제 폰(아이폰 사파리·카카오톡 브라우저)에서 RSVP·사진 업로드·`#admin` 승인 테스트
3. **관람 시간 확정** → `index.html` ABOUT > INFORMATION의 "시간: 미정" 교체
4. **작가 노트 받기** → 황수아, 이예담 (지금은 임시 문구 + "작가 노트는 준비 중입니다")

### 이미 끝난 것 (2026-11-25)
- GitHub: 저장소 `joonkim-lab/overflow`(공개) 생성, `merielkim` 협업자 추가, Claude GitHub 앱에 이 저장소 접근 허용
- Firebase 프로젝트 `overflow-exhibition` 생성 (소유 계정 joon.kim@educlesia.com · 무료 Spark · Gemini/애널리틱스 끔)
- Firestore: Standard · **서울(asia-northeast3)** · `firestore.rules` 게시 완료
- Authentication: 익명 + Google 켬, 승인된 도메인에 `joonkim-lab.github.io` 추가
- 웹 앱 `overflow-web` 등록 → 설정값을 `index.html`의 `window.FIREBASE_CONFIG`에 넣음
- 관리자(사진 승인·RSVP 열람): joon.kim@educlesia.com, creativemeriel@gmail.com
  - 바꾸려면 `firestore.rules` 수정 후 Firebase 콘솔 > Firestore > 규칙에 다시 게시

---

## 5. 결정된 것 (바꾸지 말 것)

### 5-1. 화면 구성 — 첫 화면 위에서부터
1. 상단바(연보라): **OVERFLOW EXHIBITION** (※ "APP" 넣지 않음)
2. 히어로(울트라마린): 큰 제목 OVERFLOW / EXHIBITION → 오른쪽에 `um gallery`(라임) + 날짜 `2026.12.4–12.5` → 작가 이름 3줄
   - 배경에 라임·코랄·연보라 **색 블록만** (그림·사진 없음)
   - 날짜·제목·작가 이름은 블록보다 앞(z-index 3)
3. 메뉴 순서: **ABOUT → ARTISTS → MOMENTS → MAP → RSVP**
4. 맨 아래 코랄 띠: "다섯 개의 넘쳐흐름, 하나의 물결"
   - ❌ 라임 "RSVP NOW" 띠는 삭제됨 (RSVP 중복이라서)

### 5-2. 색 (A안 · 확정)
| 이름 | 값 | 쓰는 곳 |
|---|---|---|
| ultra | `#1A36B0` | 히어로, ABOUT 상단, 강조 글자 |
| deep | `#0E1F6E` | 상단바 글자 |
| lilac | `#B6A6FF` | 상단바, MAP 상단 |
| lime | `#D7FF3C` | 블록, RSVP 상단, um gallery 글자 |
| coral | `#FF6A4D` | 블록, ARTISTS 상단, 맨 아래 띠 |
| sky | `#8FD3FF` | MOMENTS 상단 |

- 폰트: Oswald(영문 제목) + Noto Sans KR(한글)
- 하위 화면 상단: 색 띠 + 큰 제목 + 오른쪽 아래 기울어진 색 조각

### 5-3. 내용 규칙
- 작가 순서는 **어디서나** 김하원 → 황수아 → 이승주 → 이예담 → 박소윤 (첫 화면·ABOUT·ARTISTS 모두). ARTISTS 번호는 01–05 그대로
- 작가 활동명: 김하원=MK, 황수아=$u, 이승주=Adele, 박소윤=Yun, 이예담=없음
- **출생연도·학년·출생국은 넣지 않음** (공개 앱이고 작가들이 미성년)
- PPT의 작품 사진·작품 목록은 넣지 않음 (임시 배치였음)
- 장소(UM GALLERY)와 작가 이름은 시각적으로 분리
- 주소는 **35** (예전 포스터의 25는 오기)

### 5-4. 시도했다가 버린 것 (다시 제안하지 말 것)
- 포스터 그림(거품·폭포)을 히어로에 넣기 → 네모 블록, 물줄기 오려 붙이기 모두 "어색함/오버플로우 느낌 안 남" → **색 블록만**으로 결정
- B안(딥 틸 + 그릇 폭포 포스터), 첫 화면 시안 5종 → 비교용으로만 남김
- 코발트+오렌지 단색 조합 → "한 가지 색이라 심심" → 여러 색 조합으로 변경

---

## 6. 데이터 구조 (Firebase · 무료 Spark 요금제)

사진은 Storage(유료) 대신 **브라우저에서 압축(긴 변 1280px, 약 0.3~0.6MB)해서 Firestore 문서에 base64로 저장**. 무료 1GB ≈ 2,000장.

| 컬렉션 | 필드 | 권한 |
|---|---|---|
| `rsvps` | name, phone, date(`12월 4일(금)`/`12월 5일(토)`), guests(1–10), msg, uid, createdAt | 손님: 쓰기만 · 읽기: 관리자만 (연락처 보호) |
| `moments` | name, caption, img(data URL), status(`pending`/`approved`), uid, createdAt | 손님: `pending`으로만 생성 · 공개: `approved`만 · 승인/삭제: 관리자 |

- 손님은 **익명 로그인**(자동), 관리자는 **구글 로그인** + 규칙의 이메일 목록으로 판별
- 관리자 화면(`#admin`): 대기 사진 승인/삭제, RSVP 명단·날짜별 인원, 엑셀 붙여넣기용 복사
- 보안: 사진 src는 `data:image/jpeg;base64,` 형식만 렌더(app.js `safeSrc`), 규칙에서도 같은 형식·크기 검사

---

## 7. 작업 방식 메모 (준킴쌤 선호)
- 답은 짧게, 비교는 표로
- 되돌리기 어려운 작업(도메인·계정·위치 설정 등)은 **절차보다 주의사항 먼저**
- 터미널 명령 블록은 첫 줄에 기기 라벨을 `: 【맥북】` 형태로 (줄 안 `#` 주석 금지)
- 새 결정이 생기면 이 문서 5장에 추가하고 날짜 갱신
