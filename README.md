# 한판 고스톱

인터넷·로그인 없이 가볍게 즐기는 **Tauri v2 + React + TypeScript** 데스크톱 고스톱 게임입니다.  
AI와의 **2인 맞고** 및 **3인 고스톱** 대전을 지원합니다.

## 주요 기능
- **2인 맞고 & 3인 고스톱**: 2인(10장/바닥 8장/7점 스톱), 3인(7장/바닥 6장/3점 스톱) 정통 규칙
- **특수 규칙 & 설정 커스터마이징**:
  - 보너스패 사용 (황금 2피, 3피)
  - 3뻑 즉시 승리
  - 쪽, 뻑(자뻑 먹기 포함), 따닥, 싹쓸이, 흔들기, 폭탄(폭탄패 2장 지급), 총통
  - 9월 국진 열끗/쌍피 자동 추천 + 직접 전환
  - 광박, 피박, 멍박(멍따), 고박(독박), 나가리 배수
- **AI 난이도 3단계**: 초급 / 중급 / 고수 (패 훔쳐보기 없는 공정한 AI)
- **편안한 UX**:
  - 선명한 48장+2장 전통 화투 SVG 디자인 + 월/족보 라벨 표시(설정으로 ON/OFF)
  - 손패에 마우스를 올리면 바닥 매칭 패 자동 하이라이트
  - Web Audio 효과음("찰싹!") + 한국어 음성 안내("원고!", "쪽!", "따닥!", "폭탄!")
  - 큰 글씨 모드, 게임 속도 조절, 전적·가상 머니 로컬 자동 저장

## 개발 실행 방법
```bash
npm install
npm test            # 규칙 엔진 & AI 200판 시뮬레이션 테스트
npm run tauri dev   # 데스크톱 앱 실행 (개발 모드)
```

## macOS / Windows 설치 파일 빌드 방법

### 방법 1: GitHub Actions 자동 빌드 (추천)
1. **수동 실행**: 저장소의 **Actions → Build Desktop Installers (macOS & Windows) → Run workflow** 에서 `all` / `macos` / `windows`를 선택해 실행하면 Artifact로 다운로드할 수 있습니다.
   - macOS: `hanpan-gostop-macos-universal` (`.dmg` — Apple Silicon & Intel 통합 유니버설 바이너리)
   - Windows: `hanpan-gostop-windows-x64` (`.exe` NSIS / `.msi` 설치 파일)
2. **태그 릴리즈 자동 배포**: `git tag v1.0.0 && git push origin v1.0.0` 처럼 `v*` 태그를 푸시하면 macOS `.dmg`와 Windows `.exe`/`.msi`가 자동으로 빌드되어 **GitHub Releases**에 첨부됩니다.
   - *참고*: Apple Developer 인증서 없이 빌드된 macOS 앱은 최초 실행 시 Gatekeeper 경고가 뜰 수 있으며, 앱을 우클릭 → **열기** (또는 터미널에서 `xattr -cr "/Applications/한판 고스톱.app"`)로 바로 실행할 수 있습니다.

### 방법 2: 로컬에서 직접 빌드
1. [Node.js](https://nodejs.org/), [Rust](https://rustup.rs/) 설치 (Windows는 [Visual Studio Build Tools (C++ 워크로드)](https://visualstudio.microsoft.com/visual-cpp-build-tools/) 추가 필요)
2. 프로젝트 폴더에서 실행:
```bash
npm install
npm run tauri build
```
3. 생성된 설치 파일 위치:
   - macOS: `src-tauri/target/release/bundle/dmg/한판 고스톱_1.0.0_*.dmg`
   - Windows: `src-tauri/target/release/bundle/nsis/한판 고스톱_1.0.0_x64-setup.exe`, `src-tauri/target/release/bundle/msi/한판 고스톱_1.0.0_x64_ko-KR.msi`
