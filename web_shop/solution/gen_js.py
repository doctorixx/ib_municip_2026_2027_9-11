"""Генерирует assets/secrets.js: купон лежит на фронтенде в открытом виде, но собран по символам.
Флаг на фронтенде не хранится, он лежит в flag.txt на стороне сервера."""
import os

COUPON = "SHARK-100-OFF"

here = os.path.dirname(os.path.abspath(__file__))
js = "var COUPON = %s;\n" % "+".join('"%s"' % ch for ch in COUPON)
with open(os.path.join(here, "..", "assets", "secrets.js"), "w", encoding="utf8", newline="\n") as f:
    f.write(js)
print("ok")
