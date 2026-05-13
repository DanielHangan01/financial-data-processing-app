import os
from typing import Callable, Optional
from fastapi import APIRouter, HTTPException, Depends, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone
import jwt

from src.database.database import get_db
from src.database.models import Role, User
from src.enums import UserRole
from src.schemas.requests import LoginData, RegisterData
from src.schemas.responses import Token

router = APIRouter()

SECRET_KEY: str = os.getenv("SECRET_KEY", "")
if not SECRET_KEY:
    raise Exception("SECRET_KEY is not set in the environment variables")

ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

# Initialize password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(
    data: dict, roles: list[UserRole], expires_delta: timedelta = None
) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=30))
    to_encode.update(
        {
            "exp": expire,
            "roles": [role.value for role in roles],
        }
    )
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


@router.post("/login", response_model=Token)
def login(data: LoginData, db: Session = Depends(get_db)):
    # Query for the user by email
    try:
        user = db.query(User).filter(User.email == data.email).first()
        if not user or not verify_password(data.password, user.hashed_password):
            raise HTTPException(status_code=400, detail="Incorrect email or password")

        user_roles_list = user.roles
        roles = [role.name for role in user_roles_list]

        # Generate an access token for the authenticated user
        access_token = create_access_token(
            data={"sub": user.email, "username": user.username},
            roles=roles,
            expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        )
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "roles": roles,
            "username": user.username,
        }
    except SQLAlchemyError:
        raise HTTPException(status_code=500, detail="A database error occurred")


# Setting up a security instance for bearer token authorization
security = HTTPBearer(auto_error=False)


@router.get("/validate-token")
def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Security(security),
) -> Optional[dict]:
    # Extracts and verifies JWT token to return the user's payload or raises an exception if token is invalid or expired
    if not credentials:
        return None

    try:
        token = credentials.credentials
        payload = jwt.decode(
            token, SECRET_KEY, algorithms=[ALGORITHM], options={"verify_exp": True}
        )
        return payload

    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication token")


def require_roles(*allowed_roles: UserRole) -> Callable:
    # function that ensures the current user has the required role
    def role_checker(current_user: Optional[dict] = Depends(get_current_user)) -> dict:
        user_roles: list[UserRole]
        if current_user:
            user_roles = current_user.get("roles", [])
        else:
            user_roles = []
        allowed_roles_values = [role.value for role in allowed_roles]
        if not any(role in allowed_roles_values for role in user_roles):
            raise HTTPException(
                status_code=403,
                detail=f"Access denied. Required roles: {allowed_roles_values}",
            )
        return current_user

    return role_checker


@router.post("/register", status_code=201)
async def register_user(
    data: RegisterData,
    roles: list[UserRole],
    db: Session = Depends(get_db),
    _: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    try:
        user = User(
            email=data.email,
            hashed_password=pwd_context.hash(data.password),
            username=data.username,
        )

        roles_to_assign = (
            db.query(Role).filter(Role.name.in_([role.value for role in roles])).all()
        )

        user.roles.extend(roles_to_assign)

        db.add(user)
        db.commit()
        return {"message": "User created successfully"}
    except SQLAlchemyError:
        raise HTTPException(status_code=500, detail="Unable to register user")
