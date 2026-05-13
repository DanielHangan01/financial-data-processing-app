docker compose --profile demo down
docker compose --profile demo pull

set -a
source .env
source .env-demo-override
set +a


docker compose up db redis backend frontend nginx-proxy