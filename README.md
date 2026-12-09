# DevPack Experience

One System. Six Experiences. — 하나의 디자인 토큰 · 컴포넌트로 만든 멀티 디바이스 업무 화면 쇼케이스입니다.
3개 사용 환경 · 6개 제품 유형 · 2개 디자인 스타일 · 2개 컬러 테마를 브라우저에서 직접 조작해 볼 수 있습니다.

> 기존 엔터프라이즈 디자인 시스템 설계 경험을 바탕으로 만든 **개인 포트폴리오용 인터랙티브 쇼케이스**입니다.
> 회사 공식 서비스가 아닙니다. 모든 업무 데이터는 가상이며, 실제 서버 · DB · 하드웨어와 연동하지 않습니다.
> Kiosk · PDA · Template Lab은 신규 설계 · 연구 프로토타입이며 납품 실적이 아닙니다.

체험: https://yonghyeoncho-dev.github.io/devpack-experience/

메뉴: **Experience**(디바이스 체험 6종) · **Design System** · **Template Lab** · **About**

| 사용 환경 | 제품 | 바로 가기 |
|---|---|---|
| Desktop Experience | PC / MDI · PC / SDI | `pc.html?m=mdi` · `pc.html?m=sdi` |
| Handheld Experience | Mobile · PDA | `experience.html?device=mobile` · `pda.html` |
| Touch Experience | Tablet · Kiosk | `experience.html?device=tablet` · `kiosk.html` |

- `index.html` — Experience: 6개 제품 선택 · 디자인(A/B) · 테마(White/Black) 선택
- `design-system.html` — Design System: 스타일 · 테마 비교, 토큰, 공통 컴포넌트, 제품별 UX 차이
- `template-lab.html` — Template Lab: DevPack 기반 차세대 업무 템플릿 R&D. 업무 템플릿 11종(변경 비교 · 업무 보드 · 결재선 · 드릴다운 · 대사 · 조건 빌더 · Tree/Grid · Matrix · 대량 입력 · 스케줄러 · 3단 Master/Detail)을 직접 조작합니다. 왼쪽 목록 · 가운데 업무 화면 · 오른쪽 설명(접기), 템플릿마다 Nexacro N 구현 구성(설계안). `template-lab.html#diff` 처럼 템플릿으로 바로 갈 수 있습니다.
- `about.html` — About: 제작 배경, 구현 · 검증 범위, 라이선스 · 면책
- 모든 체험 화면은 주소 매개변수 `d=a|b`(A KRDS Angular · B Apple Rounded) · `t=white|black` 를 받습니다. 위쪽 막대의 "디자인 설정"에서 주요 색(사용자 지정 컬러)도 바꿀 수 있습니다.
- PDA는 Full Touch · Compact Keypad · Rugged Keypad 세 유형, Kiosk는 Cafe · Restaurant · Retail · Public Service 유형을 고릅니다.
- 체험 화면 위쪽 막대에서 제품 · 스타일 · 테마 · 해상도 · 업무를 바꿉니다. 스타일 · 테마를 바꿔도 화면과 입력 상태는 남습니다.
- 공통 토큰 `assets/dp-tokens.css` · 공통 체험 막대 `assets/dp-shell.js` 를 PC · PDA · Kiosk가 함께 씁니다. Mobile · Tablet은 같은 색 값의 A/B 테마 파일을 씁니다.

화면의 회사 · 사람 · 상품 · 금액 · 바코드는 모두 가상 값입니다.
PC · Mobile · Tablet은 실제 납품 화면이나 Nexacro 구현 결과가 아니라 디자인 검토용 HTML 재구성입니다. PC는 대표 업무 6종과 대시보드를 구현했고 그 밖의 메뉴는 구조만 보여 줍니다.
PDA · Kiosk는 새로 설계한 확장 제품군이며 납품 실적이 아닙니다. 실제 스캐너 · 프린터 · 결제 · 기기와 연동하지 않습니다.
Template Lab은 신규 UX 연구 프로토타입입니다. 실제 Nexacro N 구현이나 납품 실적, DevPack 정식 기능이 아니며 실제 고객사 구축 사례와 구분합니다.
해상도 프리셋은 화면 크기 시연용이며 특정 제조사 기기가 아닙니다. 실제 기기에서 확인하지 않았습니다.

서버 · 빌드 도구 없이 정적 파일만으로 동작하고 모든 경로가 상대경로라 GitHub Pages 하위 경로에서도 열립니다 (외부 CDN · API 없음).
아이콘 라이선스는 `NOTICE.md`를 참고하세요.
