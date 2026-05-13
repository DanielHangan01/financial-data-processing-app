import requests
import time
import json
import os
from typing import List

from src.database.database import Session
from src.database.models import RiskReturnMetric
from src.enums import UserRole

BASE_URL = f"http://localhost:8000{os.getenv('ROOT_PATH')}/"
REFERENCE_DATES = {
    "2024-03-31": [
        "api/upload/return-decomposition",
        "api/upload/benchmarks",
        "api/upload/equity-return",
    ],
    "2024-06-30": ["api/upload/return-decomposition", "api/upload/equity-return"],
    "2024-09-30": ["api/upload/equity-return"],
}
DATA_DIRECTORY = "./data/"
RISK_RETURN_FILE = "randomized-risk-return-data.json"
EXPLANATORY_TEXT_FILE = "explanatory_texts.json"
EXPLANATORY_TEXT_ENDPOINT = "api/reference-date/explanatory-text"
ENDPOINT_FILES = {
    "api/upload/return-decomposition": ["validation_report_Q1_2024.xlsx"],
    "api/upload/benchmarks": ["validation_report_Q1_2024.xlsx"],
    "api/upload/equity-return": [
        "equity_return_calculation_Q4_2023.xlsx",
        "equity_return_calculation_Q1_2024_randomized.xlsx",
    ],
}
ASSET_UNIVERSE_ENDPOINT = "api/custom-asset-universe"
ASSET_UNIVERSES = {
    "Equities Europe": [1, 11, 34],
    "Small Cap Equities": [1, 19, 28, 31],
    "Government Bonds": [
        97,
        99,
        36,
        38,
        39,
        42,
        43,
        44,
        46,
        47,
        48,
        52,
        53,
        55,
        59,
        60,
        105,
        115,
        117,
        123,
        63,
        64,
        67,
        68,
        76,
        77,
        82,
        84,
        87,
        88,
        90,
    ],
}
REGISTER_ENDPOINT = "auth/register"
LOGIN_ENDPOINT = "auth/login"
ACCESS_TOKEN = None


def main():
    wait_for_connection()
    login_admin()
    print("populating database")
    register_users()
    upload_files()
    put_explanatory_texts()
    write_risk_return_data_to_db()
    post_asset_universes()
    print("database populated")


def wait_for_connection():
    while True:
        try:
            response = requests.get(BASE_URL)
            if response.status_code == 200:
                break
        except Exception:
            pass
        finally:
            time.sleep(1)


def register_users():
    register_user(
        email="poweruser@example.com",
        username="Poweruser",
        password="password",
        roles=[UserRole.POWER_USER],
    )
    register_user(
        email="maintainer@example.com",
        username="Maintainer",
        password="password",
        roles=[UserRole.MAINTAINER],
    )


def register_user(email: str, username: str, password: str, roles: List[str]):
    url = BASE_URL + REGISTER_ENDPOINT
    payload = {
        "data": {
            "email": email,
            "username": username,
            "password": password,
        },
        "roles": roles,
    }
    headers = {"Authorization": f"Bearer {ACCESS_TOKEN}"}
    response = requests.post(url, json=payload, headers=headers)
    if response.status_code != 201:
        print(f"error registering user: {username}")


def login_admin():
    global ACCESS_TOKEN
    url = BASE_URL + LOGIN_ENDPOINT
    payload = {"email": "admin@example.com", "password": "password"}
    response = requests.post(url, json=payload)
    if response.status_code != 200:
        print("error login admin user")
    else:
        ACCESS_TOKEN = response.json().get("access_token")


def upload_files():
    counters = {endpoint: 0 for endpoint in ENDPOINT_FILES.keys()}
    for reference_date, endpoints in REFERENCE_DATES.items():
        for endpoint in endpoints:
            file_names = ENDPOINT_FILES[endpoint]
            counter = counters[endpoint]
            if counter >= len(file_names):
                counter = 0
            file_name = file_names[counter]
            counters[endpoint] += 1
            upload_file(reference_date, endpoint, file_name)


def upload_file(reference_date: str, endpoint: str, file_name: str):
    url = BASE_URL + endpoint
    params = {"reference_date": reference_date}
    headers = {"Authorization": f"Bearer {ACCESS_TOKEN}"}
    file_path = DATA_DIRECTORY + file_name
    file_type = get_file_type(file_name)
    with open(file_path, "rb") as file:
        files = {
            "file": (
                file_name,
                file,
                file_type,
            )
        }
        response = requests.post(url, params=params, files=files, headers=headers)
    if response.status_code != 201:
        print(
            f"error uploading file {file_name} with status code {response.status_code}: {response.text}"
        )


def get_file_type(file_name: str) -> str:
    if ".xlsx" in file_name:
        return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    else:
        return "application/octet-stream"


def put_explanatory_texts():
    with open(DATA_DIRECTORY + EXPLANATORY_TEXT_FILE, "r") as file:
        explanatory_texts = json.load(file)
    for reference_date, explanatory_text in explanatory_texts.items():
        put_explanatory_text(reference_date, explanatory_text)


def put_explanatory_text(reference_date: str, explanatory_text: str):
    url = BASE_URL + EXPLANATORY_TEXT_ENDPOINT
    body = {"reference_date": reference_date, "explanatory_text": explanatory_text}
    headers = {"Authorization": f"Bearer {ACCESS_TOKEN}"}
    response = requests.put(url, json=body, headers=headers)
    if response.status_code != 200:
        print(
            f"error uploading explanatory text for reference date {reference_date}: {explanatory_text}"
        )


def write_risk_return_data_to_db():
    with open(DATA_DIRECTORY + RISK_RETURN_FILE, "r") as file:
        rows = json.load(file)
    rows = [RiskReturnMetric(**row) for row in rows]
    with Session() as db:
        for row in rows:
            db.add(row)
        db.commit()


def post_asset_universes():
    url = BASE_URL + ASSET_UNIVERSE_ENDPOINT
    headers = {"Authorization": f"Bearer {ACCESS_TOKEN}"}
    for name, asset_ids in ASSET_UNIVERSES.items():
        body = {
            "name": name,
            "assets": asset_ids,
        }
        response = requests.post(url, json=body, headers=headers)
        if response.status_code != 201:
            print(f"error posting asset universe {name}")


if __name__ == "__main__":
    populate_db = os.environ.get("POPULATE_DB")
    populate_db = populate_db == "true" if populate_db else False
    if populate_db:
        main()
