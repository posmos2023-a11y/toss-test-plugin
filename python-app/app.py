"""버튼을 누르면 1000원짜리 아무 상품을 토스 POS 장바구니로 보내는 테스트 앱."""
import json
import random
import threading
import tkinter as tk
import urllib.request

SERVER_URL = "https://toss-test-relay.onrender.com"
TOKEN = "test1234"
NAMES = ["아메리카노", "콜라", "초코바", "삼각김밥", "생수", "껌", "사탕", "커피우유", "바나나", "컵라면"]


def push(server: str, title: str, price: int) -> str:
    req = urllib.request.Request(
        server.rstrip("/") + "/push",
        data=json.dumps({"title": title, "price": price}).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {TOKEN}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as r:  # Render 무료 서버가 깨어나는 데 시간이 걸릴 수 있음
        return r.read().decode("utf-8")


def main() -> None:
    root = tk.Tk()
    root.title("토스 POS 테스트")
    root.geometry("380x220")

    tk.Label(root, text="서버 주소").pack(pady=(12, 0))
    url_var = tk.StringVar(value=SERVER_URL)
    tk.Entry(root, textvariable=url_var, width=45).pack()

    status = tk.StringVar(value="버튼을 누르면 1000원 상품이 POS 장바구니에 들어가요")

    def on_click() -> None:
        title = random.choice(NAMES)
        status.set(f"보내는 중… {title} 1,000원")
        btn.config(state="disabled")

        def work() -> None:
            try:
                push(url_var.get(), title, 1000)
                msg = f"보냈어요: {title} 1,000원"
            except Exception as e:  # noqa: BLE001
                msg = f"실패: {e}"
            root.after(0, lambda: (status.set(msg), btn.config(state="normal")))

        threading.Thread(target=work, daemon=True).start()

    btn = tk.Button(root, text="1000원 상품 담기", font=("맑은 고딕", 16, "bold"), height=2, command=on_click)
    btn.pack(pady=14, fill="x", padx=30)
    tk.Label(root, textvariable=status, wraplength=340).pack()
    root.mainloop()


if __name__ == "__main__":
    main()
