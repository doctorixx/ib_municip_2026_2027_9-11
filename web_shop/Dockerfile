FROM python:3.12-slim

WORKDIR /app

# Зависимости ставятся из локальных колёс, интернет не нужен
COPY wheels /wheels
RUN pip install --no-index --find-links=/wheels flask && rm -rf /wheels

COPY app.py /app/app.py
COPY index.html aero.html cart.html /app/public/
COPY assets /app/public/assets
COPY flag.txt /flag.txt

RUN useradd -r -u 1001 shark && chmod 444 /flag.txt
USER shark

EXPOSE 8080
CMD ["python", "app.py"]
