import os
from sqlalchemy import text, inspect
from src.database.models import Base, User, UserRoles, Role
from src.auth import pwd_context
from src.database.database import engine, Session


def write_admin_user_to_db():
    with Session() as session:
        user = User(
            email="admin@example.com",
            username="Admin",
            hashed_password=pwd_context.hash("password"),
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        session.add(
            UserRoles(
                user_id=user.id,
                role_id=session.query(Role.id)
                .filter(Role.name == "POWER_USER")
                .scalar(),
            )
        )
        session.add(
            UserRoles(
                user_id=user.id,
                role_id=session.query(Role.id)
                .filter(Role.name == "MAINTAINER")
                .scalar(),
            )
        )
        session.commit()


if __name__ == "__main__":
    reset_db = os.environ.get("RESET_DB")
    reset_db = reset_db == "true" if reset_db else True
    if reset_db:
        print("Resetting database...")
        inspector = inspect(engine)
        with engine.connect() as connection:
            with connection.begin():
                for table_name in inspector.get_table_names():
                    connection.execute(
                        text(f"DROP TABLE IF EXISTS {table_name} CASCADE")
                    )
                connection.execute(
                    text("DROP TYPE IF EXISTS RiskReturnTimeInterval CASCADE")
                )
                connection.execute(text("DROP TYPE IF EXISTS AssetClass CASCADE"))
                connection.execute(text("DROP TYPE IF EXISTS Currency CASCADE"))
        Base.metadata.create_all(bind=engine)
        with engine.connect() as connection:
            with connection.begin():
                connection.execute(
                    text("INSERT INTO roles VALUES (DEFAULT, 'POWER_USER')")
                )
                connection.execute(
                    text("INSERT INTO roles VALUES (DEFAULT, 'MAINTAINER')")
                )
        write_admin_user_to_db()
    else:
        print("Not resetting database.")
