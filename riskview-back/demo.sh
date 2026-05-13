cleanup() {
  echo "Cleaning up..."
  docker compose down
  echo "Cleanup complete."
}
trap cleanup SIGINT SIGTERM

docker compose down db redis backend frontend nginx-proxy
docker compose pull db redis backend frontend nginx-proxy

set -a
source .env
source .env-demo-override
set +a

docker compose up db redis backend frontend nginx-proxy
cleanup