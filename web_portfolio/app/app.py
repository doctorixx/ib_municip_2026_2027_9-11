import mimetypes
import os

from flask import Flask, Response, abort, render_template, request

mimetypes.add_type("image/webp", ".webp")

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MEDIA_DIR = os.path.join(BASE_DIR, "media")

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/media")
def media():
    # Отдаём фото из папки media по имени файла
    name = request.args.get("file", "")
    path = os.path.join(MEDIA_DIR, name)
    try:
        with open(path, "rb") as f:
            data = f.read()
    except (FileNotFoundError, IsADirectoryError, PermissionError):
        abort(404)
    mime = mimetypes.guess_type(path)[0] or "text/plain"
    return Response(data, mimetype=mime)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
