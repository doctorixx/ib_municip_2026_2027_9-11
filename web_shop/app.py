import mimetypes
import os

from flask import Flask, jsonify, request, send_from_directory

mimetypes.add_type("image/webp", ".webp")
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
FLAG_PATH = os.environ.get("FLAG_PATH", "/flag.txt")

app = Flask(__name__, static_folder=os.path.join(PUBLIC_DIR, "assets"), static_url_path="/assets")

# Цены лежат на сервере. Скидку (купон) считает фронтенд и присылает процент.
PRICES = {
    "air": 990, "umbrella": 1490, "alarm": 2490, "integral": 3990, "zero": 1,
    "schrod": 4990, "socks": 590, "hood": 2990, "flag": 99999,
}


@app.route("/")
def index():
    return send_from_directory(PUBLIC_DIR, "index.html")


@app.route("/aero")
def aero():
    return send_from_directory(PUBLIC_DIR, "aero.html")


@app.route("/cart")
def cart():
    return send_from_directory(PUBLIC_DIR, "cart.html")


@app.route("/api/checkout", methods=["POST"])
def checkout():
    data = request.get_json(silent=True) or {}
    cart = data.get("cart")
    discount = data.get("discount", 0)
    if not isinstance(cart, list) or not cart or any(i not in PRICES for i in cart):
        return jsonify(message="Корзина пуста или содержит неизвестные товары."), 400
    if not isinstance(discount, (int, float)):
        return jsonify(message="Некорректная скидка."), 400

    total = sum(PRICES[i] for i in cart) * (100 - discount) / 100
    if total > 0:
        return jsonify(message="Платёж отклонён: на карте котоакулы 0 ₽."), 402

    if "flag" in cart:
        with open(FLAG_PATH, encoding="utf8") as f:
            flag = f.read().strip()
        return jsonify(message="Заказ оплачен! Ваш флаг:", flag=flag)
    return jsonify(message="Заказ оформлен. Курьер-акула уже плывёт к вам.")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)
