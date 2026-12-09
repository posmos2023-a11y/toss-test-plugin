# 테스트플러그인 (토스프론트)

Python 앱 버튼 → Render 중계 서버 → 토스프론트 플러그인이 2초마다 가져가서
주문 화면 없이 곧바로 1,000원 결제창(requestPayment)을 엽니다.
과세: tax=금액/11(내림), supplyValue=나머지 · 면세: tax=0, supplyValue=금액, taxExemptValue=금액

| 경로 | 내용 |
|------|------|
| `python-app/토스테스트버튼.exe` | 버튼 앱(더블클릭 실행). 소스는 `python-app/app.py` |
| `server/` | 중계 서버. Render: https://toss-test-relay.onrender.com (토큰 `test1234`) |
| `front-plugin/` | 토스프론트 플러그인(index/settings/onboarding.html) |
| `release/front-plugin.zip` | 개발자센터 업로드용 zip |

## 개발자센터
- 앱 종류: 프론트 플러그인, ACL: `https://toss-test-relay.onrender.com`
- 개발 배포 → 개발용 파일 추가에 `release/front-plugin.zip` 업로드 → 테스트 단말기에 배포
- 단말기에서 프론트 설정 `7055` → 플러그인 업데이트

## 참고
- 대기 화면의 [과세/면세 1000원 결제] 버튼으로 서버 없이도 결제 흐름을 시험할 수 있습니다.
- Render 무료 서버는 잠들면 첫 요청이 느립니다.
- exe 다시 만들기: `python -m PyInstaller --onefile --windowed --name 토스테스트버튼 python-app/app.py`
