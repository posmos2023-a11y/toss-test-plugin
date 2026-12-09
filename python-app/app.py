"""버튼을 누르면 1000원짜리 아무 상품을 토스프론트 결제창으로 보내는 테스트 앱 (과세/면세)."""
import json
import random
import threading
import tkinter as tk
import urllib.request

SERVER_URL = "https://toss-test-relay.onrender.com"
TOKEN = "test1234"
NAMES = ["아메리카노", "콜라", "초코바", "삼각김밥", "생수", "껌", "사탕", "커피우유", "바나나", "컵라면"]


def push(server: str, title: str, price: int, tax_free: bool = False) -> str:
    req = urllib.request.Request(
        server.rstrip("/") + "/push",
        data=json.dumps({"title": title, "price": price, "taxFree": tax_free}).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {TOKEN}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as r:  # Render 무료 서버가 깨어나는 데 시간이 걸릴 수 있음
        return r.read().decode("utf-8")


def main() -> None:
    root = tk.Tk()
    root.title("토스프론트 테스트")
    root.geometry("400x280")

    tk.Label(root, text="서버 주소").pack(pady=(12, 0))
    url_var = tk.StringVar(value=SERVER_URL)
    tk.Entry(root, textvariable=url_var, width=48).pack()

    status = tk.StringVar(value="버튼을 누르면 단말기에 1000원 결제창이 열려요")
    buttons: list[tk.Button] = []

    def send(tax_free: bool) -> None:
        kind = "면세" if tax_free else "과세"
        title = random.choice(NAMES)
        status.set(f"보내는 중… [{kind}] {title} 1,000원")
        for b in buttons:
            b.config(state="disabled")

        def work() -> None:
            try:
                push(url_var.get(), title, 1000, tax_free)
                msg = f"보냈어요: [{kind}] {title} 1,000원"
            except Exception as e:  # noqa: BLE001
                msg = f"실패: {e}"

            def done() -> None:
                status.set(msg)
                for b in buttons:
                    b.config(state="normal")

            root.after(0, done)

        threading.Thread(target=work, daemon=True).start()

    row = tk.Frame(root)
    row.pack(pady=16, fill="x", padx=20)
    font = ("맑은 고딕", 14, "bold")
    b1 = tk.Button(row, text="과세 1000원", font=font, height=2, bg="#3182f6", fg="white", command=lambda: send(False))
    b2 = tk.Button(row, text="면세 1000원", font=font, height=2, bg="#03b26c", fg="white", command=lambda: send(True))
    b1.pack(side="left", expand=True, fill="x", padx=4)
    b2.pack(side="left", expand=True, fill="x", padx=4)
    buttons.extend([b1, b2])

    tk.Label(root, textvariable=status, wraplength=360).pack()
    root.mainloop()


if __name__ == "__main__":
    main()
