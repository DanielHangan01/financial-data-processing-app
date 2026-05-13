cleanup() {
  echo "Cleaning up..."
  kill $FASTAPI_PID
  wait $FASTAPI_PID 2>/dev/null
  docker compose down
  echo "Cleanup complete."
}
trap cleanup SIGINT SIGTERM

docker compose down db redis backend integration-test
docker compose pull db redis backend integration-test

set -a
source .env
source .env-local-override
set +a

docker compose up db redis -d
python reset_db.py
export PYTHONPATH=$(pwd)
fastapi dev main.py & FASTAPI_PID=$!
python populate_db.py
wait $FASTAPI_PID
cleanup