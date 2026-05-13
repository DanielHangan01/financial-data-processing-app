from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import (
    Column,
    Integer,
    String,
    INT,
    DOUBLE_PRECISION,
    TEXT,
    DATE,
    TIMESTAMP,
    Enum,
    ForeignKey,
    func,
    UniqueConstraint,
    DECIMAL,
    LargeBinary,
    Boolean,
)
from sqlalchemy.orm import relationship
from src.enums import RiskReturnTimeInterval, AssetClass, Currency, UpdateType, UserRole

Base = declarative_base()


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(TEXT, unique=True)
    currency = Column(Enum(Currency))
    asset_class = Column(Enum(AssetClass))
    visible = Column(Boolean, nullable=False, server_default="true")
    created_at = Column(TIMESTAMP, server_default=func.now())


class ReferenceDate(Base):
    __tablename__ = "reference_dates"

    id = Column(Integer, primary_key=True, autoincrement=True)
    date = Column(DATE, unique=True)
    explanatory_text = Column(TEXT)
    created_at = Column(TIMESTAMP, server_default=func.now())


class RiskReturnMetric(Base):
    __tablename__ = "risk_return_metrics"

    id = Column(Integer, primary_key=True, autoincrement=True)
    asset_id = Column(Integer, ForeignKey("assets.id"))
    reference_date_id = Column(Integer, ForeignKey("reference_dates.id"))
    time_step = Column(INT)
    time_interval = Column(Enum(RiskReturnTimeInterval))
    mean_return = Column(DOUBLE_PRECISION)
    mean_volatility = Column(DOUBLE_PRECISION)
    var_1 = Column(DOUBLE_PRECISION)
    cvar_1 = Column(DOUBLE_PRECISION)
    var_5 = Column(DOUBLE_PRECISION)
    cvar_5 = Column(DOUBLE_PRECISION)
    created_at = Column(TIMESTAMP, server_default=func.now())

    __table_args__ = (
        UniqueConstraint("asset_id", "reference_date_id", "time_step", "time_interval"),
    )


class Benchmark(Base):
    __tablename__ = "benchmarks"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(TEXT, unique=True, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())


class AssetBenchmarkHistory(Base):
    __tablename__ = "asset_benchmark_history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    asset_id = Column(Integer, ForeignKey("assets.id"))
    benchmark_id = Column(Integer, ForeignKey("benchmarks.id"))
    created_at = Column(TIMESTAMP, server_default=func.now())


class UserRoles(Base):
    __tablename__ = "user_roles"

    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    role_id = Column(Integer, ForeignKey("roles.id"), primary_key=True)
    created_at = Column(TIMESTAMP, server_default=func.now())


class Role(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(Enum(UserRole), unique=True, nullable=False)

    users = relationship("User", secondary="user_roles", back_populates="roles")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    roles = relationship("Role", secondary="user_roles", back_populates="users")


class CapmReturnDecomposition(Base):
    __tablename__ = "capm_return_decomposition"

    id = Column(Integer, primary_key=True, autoincrement=True)
    asset_id = Column(Integer, ForeignKey("assets.id"))
    reference_date_id = Column(
        Integer, ForeignKey("reference_dates.id", ondelete="CASCADE")
    )
    year_index = Column(Integer)
    risk_free_rate = Column(DECIMAL(10, 4))
    beta = Column(DECIMAL(10, 4))
    risk_premium = Column(DECIMAL(10, 4))
    expected_return = Column(DECIMAL(10, 4))
    created_at = Column(TIMESTAMP, server_default=func.now())

    __table_args__ = (UniqueConstraint("asset_id", "reference_date_id", "year_index"),)


class FixedIncomeReturnDecomposition(Base):
    __tablename__ = "fixed_income_return_decomposition"

    id = Column(Integer, primary_key=True, autoincrement=True)
    asset_id = Column(Integer, ForeignKey("assets.id"))
    reference_date_id = Column(
        Integer, ForeignKey("reference_dates.id", ondelete="CASCADE")
    )
    year_index = Column(Integer)
    carry = Column(DECIMAL(10, 4))
    rolldown = Column(DECIMAL(10, 4))
    curve_change = Column(DECIMAL(10, 4))
    fx_return = Column(DECIMAL(10, 4))
    expected_loss = Column(DECIMAL(10, 4))
    created_at = Column(TIMESTAMP, server_default=func.now())

    __table_args__ = (UniqueConstraint("asset_id", "reference_date_id", "year_index"),)


class DataCMM(Base):
    __tablename__ = "data_cmm"

    id = Column(Integer, primary_key=True, autoincrement=True)
    asset_id = Column(INT)
    reference_date_id = Column(Integer, ForeignKey("reference_dates.id"))
    dvd_yld_year1 = Column(DOUBLE_PRECISION)
    bb_yld_year1 = Column(DOUBLE_PRECISION)
    dilution = Column(DOUBLE_PRECISION)
    real_gdp = Column(DOUBLE_PRECISION)
    inflation_year1_10 = Column(DOUBLE_PRECISION)
    inflation_year10_plus = Column(DOUBLE_PRECISION)
    starting_cape = Column(INT)
    target_cape = Column(INT)
    repricing_period = Column(INT)
    created_at = Column(TIMESTAMP, server_default=func.now())

    __table_args__ = (UniqueConstraint("asset_id", "reference_date_id"),)


class EquityCompositeReturnDecomposition(Base):
    __tablename__ = "equity_composite_return_decomposition"

    id = Column(Integer, primary_key=True, autoincrement=True)
    asset_id = Column(INT)
    reference_date_id = Column(Integer, ForeignKey("reference_dates.id"))
    year_index = Column(INT)
    income_yield = Column(DOUBLE_PRECISION)
    economic_growth = Column(DOUBLE_PRECISION)
    pe_return = Column(DOUBLE_PRECISION)
    created_at = Column(TIMESTAMP, server_default=func.now())


class CustomAssetUniverse(Base):
    __tablename__ = "custom_asset_universes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(TEXT, unique=True)
    created_at = Column(TIMESTAMP, server_default=func.now())


class AssetsInUniverse(Base):
    __tablename__ = "assets_in_universe"

    id = Column(Integer, primary_key=True, autoincrement=True)
    universe_id = Column(Integer, ForeignKey("custom_asset_universes.id"))
    asset_id = Column(Integer, ForeignKey("assets.id"))
    created_at = Column(TIMESTAMP, server_default=func.now())


class UpdateHistory(Base):
    __tablename__ = "update_history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    type = Column(Enum(UpdateType), nullable=False)
    reference = Column(TEXT, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    user = Column(TEXT, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())


class Volatilities(Base):
    __tablename__ = "volatilities"

    reference_date_id = Column(
        Integer, ForeignKey("reference_dates.id"), nullable=False
    )
    currency = Column(Enum(Currency), primary_key=True)
    volatilities = Column(LargeBinary, nullable=False)
