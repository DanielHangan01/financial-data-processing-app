from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from src.database.config import DB_HOST, DB_NAME, DB_USER, DB_PASS

engine = create_engine(f"postgresql+psycopg://{DB_USER}:{DB_PASS}@{DB_HOST}/{DB_NAME}")
Session = sessionmaker(bind=engine)


def get_db():
    # Create a new database session using SessionLocal
    db = Session()
    try:
        # Yield the database session, allowing it to be used within FastAPI route handlers.
        yield db
    finally:
        # Ensure that the session is properly closed after use to avoid connection leaks.
        db.close()
