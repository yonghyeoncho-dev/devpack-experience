# DevPack Experience

One System. Six Experiences. — 하나의 디자인 토큰 · 컴포넌트로 만든 멀티 디바이스 업무 화면 쇼케이스입니다.
3개 사용 환경 · 6개 제품 유형 · 2개 디자인 스타일 · 7개 컬러 테마를 브라우저에서 직접 조작해 볼 수 있습니다.

> DevPack Experience는 **디자인 시스템 및 업무 UI 예시를 위한 인터랙티브 쇼케이스**입니다.
> 모든 데이터는 예시이며 실제 운영 데이터가 아닙니다. 실제 서버 · DB · 하드웨어와 연동하지 않습니다.
> Kiosk · PDA · Template Lab · Brand Studio는 신규 설계 · 연구 프로토타입이며 납품 실적이 아닙니다.

체험: https://yonghyeoncho-dev.github.io/devpack-experience/

메뉴: **Experience**(디바이스 체험 6종) · **Brand Studio** · **Design System ▼**(Overview · Components · Themes) · 오른쪽 끝 **Template Lab** — **About** 은 꼬리글 링크

| 사용 환경 | 제품 | 바로 가기 |
|---|---|---|
| Desktop Experience | PC / MDI · PC / SDI | `pc.html?m=mdi` · `pc.html?m=sdi` |
| Handheld Experience | Mobile · PDA | `experience.html?device=mobile` · `pda.html` |
| Touch Experience | Tablet · Kiosk | `experience.html?device=tablet` · `kiosk.html` |

- `index.html` — Experience: 6개 제품 카드 (스타일 · 테마 선택은 각 체험 화면 위쪽 툴바에서)
- `design-system.html` — Design System: 스타일 비교, 테마 7종 토큰 · 대비 표, 토큰, 공통 컴포넌트, 제품별 UX 차이
- `template-lab.html` — Template Lab: DevPack 기반 차세대 업무 템플릿 R&D. 업무 템플릿 11종(변경 비교 · 업무 보드 · 결재선 · 드릴다운 · 대사 · 조건 빌더 · Tree/Grid · Matrix · 대량 입력 · 스케줄러 · 3단 Master/Detail)을 직접 조작합니다. 왼쪽 목록 · 가운데 업무 화면 · 오른쪽 설명(접기), 템플릿마다 Nexacro N 구현 구성(설계안). `template-lab.html#diff` 처럼 템플릿으로 바로 갈 수 있습니다.
- `brand-studio.html` — Brand Studio: 기존 체험 화면(PC MDI · PC SDI · Mobile · Tablet · 로그인 · 대시보드 · 대표 업무 화면)에 기업명 · 로고 · 로그인 배경 · 주요 색 · A/B · White/Black 을 미리 입혀 봅니다. 바꾸면 보고 있는 화면에 곧바로 반영되고(다시 로그인하지 않음), 이미지는 브라우저 안에서만 처리합니다. 작업 중인 설정은 같은 탭의 새로고침 후 복원되고, 명시적으로 저장한 설정은 이 브라우저에서 다시 불러올 수 있습니다. 로고 색 찾기는 픽셀 빈도 규칙 계산이며 AI 분석이 아닙니다. 예시 로고 · 배경은 직접 그린 가상 이미지입니다.
- `about.html` — About: 제작 배경, 구현 · 검증 범위, 라이선스 · 면책
- 모든 체험 화면은 주소 매개변수 `d=a|b`(A KRDS Angular · B Apple Rounded) · `th=white|dark|blue|deepblue|orange|quartzlight|quartzdark` · `pr=RRGGBB`(사용자 지정 주요 색)를 받습니다. `t=white|black` 도 계속 받습니다.
- 테마 7종: 기본 White · Dark / DevPack 색 계열을 참고해 독립 설계한 Blue · Deep Blue · Orange / SAP Fiori 디자인을 참고한 독립적인 UX 연구 테마 Quartz Light · Quartz Dark (SAP 공식 테마 아님 · SAP 로고 · 서체 · 아이콘 미사용). 체험 화면 위쪽 툴바의 원형 단추로 바꾸고, 오른쪽 끝 컬러 피커로 고른 테마의 주요 색을 개인화합니다.
- PDA는 Full Touch · Compact Keypad · Rugged Keypad 세 유형과 방향 개념 세 가지(세로 본체 + 세로 화면 · 세로 본체 + 가로 LCD + 키패드 · 가로 사용)를 고릅니다. 가로 LCD Compact는 자체 설계 제안, Rugged 가로형 본체는 연구 프로토타입입니다. Kiosk는 Cafe · Restaurant · Retail · Public Service 유형을 고르고 업종 브랜드 색을 따로 씁니다.
- 체험 화면 위쪽 막대에서 제품 · 스타일 · 테마 · 해상도 · 업무를 바꿉니다. 스타일 · 테마를 바꿔도 화면과 입력 상태는 남습니다.
- 공통 토큰 `assets/dp-tokens.css` · 공통 체험 막대 `assets/dp-shell.js` 를 PC · PDA · Kiosk가 함께 씁니다. Mobile · Tablet은 같은 색 값의 A/B 테마 파일을 씁니다.

[고객 디자인 제안 사용 안내](BRAND_PROPOSALS.md)에서 시안 관리, 제안본 확정과 설정 파일 전달 절차를 확인할 수 있습니다.

화면의 회사 · 사람 · 상품 · 금액 · 바코드는 모두 가상 값입니다.
PC · Mobile · Tablet은 실제 납품 화면이나 Nexacro 구현 결과가 아니라 디자인 검토용 HTML 재구성입니다. PC는 대표 업무 6종과 대시보드를 구현했고 그 밖의 메뉴는 구조만 보여 줍니다.
PDA · Kiosk는 새로 설계한 확장 제품군이며 납품 실적이 아닙니다. 실제 스캐너 · 프린터 · 결제 · 기기와 연동하지 않습니다.
Template Lab은 신규 UX 연구 프로토타입입니다. 실제 Nexacro N 구현이나 납품 실적, DevPack 정식 기능이 아니며 실제 고객사 구축 사례와 구분합니다.
해상도 프리셋은 화면 크기 시연용이며 특정 제조사 기기가 아닙니다. 실제 기기에서 확인하지 않았습니다.
PDA 단말 외형은 공개 사양서를 참고한 독립 설계이며 특정 제조사 제품 · 로고 · 이미지를 쓰지 않았습니다.

서버 · 빌드 도구 없이 정적 파일만으로 동작하고 모든 경로가 상대경로라 GitHub Pages 하위 경로에서도 열립니다 (외부 CDN · API 없음).
아이콘 라이선스는 `NOTICE.md`를 참고하세요.
