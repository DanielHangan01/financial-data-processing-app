Postman Collection and Environment Setup

This folder contains the Postman collection and environment for testing our API.

Overview
- The Postman collection includes API endpoints from our FastAPI app.
- Base URL: http://localhost:8000 (can be changed if needed).

Endpoints Included:
- GET /: Returns "Hello World"
  - Response: 
    - Status Code: 200 OK
    - Body: {"message": "Hello World"}

Environment Variables:
- Base URL:
  - Key: baseUrl
  - Value: http://localhost:8000

Testing the Collection:
1. Open Postman.
2. Import the Postman collection and Environment from this folder.
4. Make requests to the API.
