# riskview-front

This repository contains the codebase for the frontend of the application, built to provide an intuitive and user-friendly interface for interacting with the platform's financial data and tools.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

If backend endpoints for your task are ready, you should test your local changes with docker. If not, you should test your local changes with mock server.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Variables

To correctly run the project, you need to set the environment variables. You can use the `.env-example` file as a template and change the values accordingly. Make sure to include all necessary variables in the `.env` file.

## Docker Setup

1. Install Docker Desktop
2. Create `.env` file in the root directory. Use `.env.example` as an example and do not change DB_HOST=db.
3. Create personal access token here https://github.com/settings/tokens. Choose tokens (classic), create some name and select only "read:packages Download packages from GitHub Package Registry" and click on generate token. Save the token somewhere as you will not be able to see it again.
4. In terminal write command: `echo YOUR_PERSONAL_ACCESS_TOKEN | docker login ghcr.io -u YOUR_GITHUB_USERNAME --password-stdin`
5. In terminal run: `docker compose up` (you can add -d at the to run in detached mode).
6. In your Docker Desktop you will see corresponding images and running containers.

Note you will have to run docker compose pull to ensure you are using the newest docker images from the GitHub remote repositories.

## Testing Local Chnages With Docker

1. Make change to code.
2. Run the below to build

```shell
docker build -t frontend .
```

3. Replace the docker image for the frontend service in the `docker-compose.yml` file with `frontend` to ensure that your new local image is used.
4. Run `docker compose up` to run as normal and wipe & re-configure the database. Switch environment variable `RESET_DB` to `false` to avoid wiping the database. This can be useful while testing.

```shell
docker compose up
```

or

```shell
RESET_DB=false docker compose up
```

## How to use the mock server

1. Make sure you have `NEXT_PUBLIC_API_URL='http://localhost:3001'` in your `.env` file.
2. Create a mock server to test API related functionality.

```bash
npm install
node mock-server/mock-server.js
```

3. Then make API requests by Postman or equivalent tool.
4. Even if you didn't use docker for testing, before you make a pull-request please make sure that command below runs without any errors!

```shell
docker build -t frontend .
```

## Pre-populate the backend database

A `data` directory needs to be present in the project root directory with necessary files in it. This `data` folder can be downloaded [from Google Drive](https://drive.google.com/drive/folders/1VzmK_pxZ2llDnXEVQI4r5Re4gkJtT7h-?usp=share_link) since we cannot upload it to GitHub.

When demoing the project we can populate the database with random data on startup so that the frontend is functional without additional manual imports. This can be done with the below script.

```shell
demo.sh
```

This can be used to start a variant of the backend that automatically populates the database on startup. When testing local changes, this script can be used to avoid needing to manually call data upload endpoints beforehand.
