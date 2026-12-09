# 토스 POS 테스트 플러그인

Python 앱 버튼 → Render 중계 서버 → 토스 POS 플러그인 탭이 2초마다 가져가서 장바구니에 1000원 상품 담기.

| 폴더 | 내용 |
|------|------|
| `server/` | 중계 서버 (Render: https://toss-test-relay.onrender.com, 토큰 `test1234`) |
| `plugin/` | 토스 POS 탭 플러그인 소스. `npm run release` → `release/toss-test-plugin-1.0.0.zip` |
| `python-app/app.py` | 버튼 앱. `python python-app/app.py` |

## 토스 개발자센터에서 할 일
1. `release/toss-test-plugin-1.0.0.zip` 업로드
2. ACL 에 `https://toss-test-relay.onrender.com` 등록
3. 매장에 설치 → POS 에서 "테스트 상품 담기" 탭을 열어 둔 상태로 Python 버튼 누르기

- POS 에 판매 중인 상품이 최소 1개 있어야 합니다(그 상품을 밑판으로 이름·금액만 바꿔 담음).
- 탭의 "여기서 바로 1000원 담기" 버튼으로 서버 없이도 담기를 시험할 수 있습니다.
- Render 무료 서버는 잠들면 첫 요청이 느립니다.
