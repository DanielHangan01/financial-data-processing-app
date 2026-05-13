FROM python:3.11-slim

# install postgres dependencies
RUN apt-get update && \
    apt-get install -y libpq-dev gcc curl && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app
EXPOSE 8000
HEALTHCHECK --interval=5s --timeout=3s CMD curl -f http://localhost:8000/ || exit 1

ENV PYTHONUNBUFFERED=1

# copy all local files required for setup
COPY requirements.txt .
COPY calculations_package ./calculations_package/
COPY src/ ./src/
COPY main.py ./
COPY reset_db.py ./
COPY populate_db.py ./
COPY redis/ssl/ ./redis/ssl/

RUN pip install -r requirements.txt

# run the reset_db.py script and then start the uvicorn server
CMD ["sh", "-c", "export PYTHONPATH=$(pwd) && python reset_db.py && python populate_db.py & uvicorn main:app --host 0.0.0.0 --port 8000"]
