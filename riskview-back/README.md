# riskview-back

This repository contains the backend codebase for the application, designed to handle the processing, calculation, and management of financial data.

## Development Environment Setup

### 1. Create a virtual environment

```shell
python -m venv .venv
```

### 2. Activate the virtual environment

On Windows:

```shell
.venv\Scripts\activate
```

On macOS/Linux:

```shell
source .venv/bin/activate
```

### 3. Upgrade `pip` to the latest version

```shell
python -m pip install --upgrade pip
```

### 4. Install requirements

```shell
pip install -r requirements-dev.txt
```

### 5. Set up pre-commit hooks

```shell
pre-commit install
```

## Local Development Server

```shell
fastapi dev src/main.py
```

## Unit Tests

### 1. Install test requirements

```shell
pip install -r requirements-test.txt
```

### 2. Run tests

```shell
pytest
```

## Local Database Setup

1. Install PostgreSQL on your system
2. Add DB host, port, and credentials to a `.env` file in the root directory. Use `.env.example` as an example.
3. Run reset_db.py to remove any existing tables, data, and enums, and to set up tables and enums as described by our ORM models.

## Docker Setup

1. Install Docker Desktop
2. Create `.env` file in the root directory. Use `.env.example` as an example and do not change DB_HOST=db.
3. Create personal access token here https://github.com/settings/tokens. Choose tokens (classic), create some name and select only "read:packages Download packages from GitHub Package Registry" and click on generate token. Save the token somewhere as you will not be able to see it again.
4. In terminal write command: `echo YOUR_PERSONAL_ACCESS_TOKEN | docker login ghcr.io -u YOUR_GITHUB_USERNAME --password-stdin`
5. In terminal run: `docker compose up` (you can add -d at the to run in detached mode).
6. In your Docker Desktop you will see corresponding images and running containers.

Note you will have to run `docker compose pull` to ensure you are using the newest docker images from the GitHub remote repositories.

## Testing Local Changes With Docker

1. Make changes to code.
2. Run the below to build a new docker image with the "backend" tag that includes your local code changes.
```shell
docker build -t backend .
```
3. Replace the docker image for the `backend` service in the `docker-compose.yml` file with `backend` to ensure that your new local image is used.
4. Run `docker compose up` to run the docker services.
```shell
docker compose up
```

Two environment variables that could be useful to modify here are:
1. `RESET_DB`
2. `POPULATE_DB`

If you want to run with auto-reload on for FastAPI so that any code changes are automatically loaded into the API as you make them, run the `local.sh` script. It behaves similarly to `docker compose up`, but changes the configuration to allow for a locally hosted API.

## Integration Testing

The project uses Postman/Newman for integration testing. The tests are automated using GitHub Actions and can also be run locally.

### Running Tests Locally

1. Install Postman and import the collection from `Postman/riskview-tests.postman_collection.json`.
2. Import the environment from `Postman/riskview-environment.postman_environment.json`.
3. Run the collection.

### Running a Demo
A `data` directory needs to be present in the project root directory with necessary files in it. This `data` folder can be downloaded [from Google Drive](https://drive.google.com/drive/folders/1VzmK_pxZ2llDnXEVQI4r5Re4gkJtT7h-?usp=share_link) since we cannot upload it to GitHub.

When demoing the project we can populate the database with random data on startup so that the frontend is functional without additional manual imports. This can be done with the below script.
```shell
demo.sh
```

Some notes:
- Risk/return data is as given in Google Drive for Q1 2024 (2024-03), but is randomized for other reference dates.
- Other files are uploaded with identical data multiple times for different reference dates.
- Not all data is available for all reference dates.