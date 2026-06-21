import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from backend.app.core.config import settings

logger = logging.getLogger("app.database")

Base = declarative_base()
engine = None
SessionLocal = None

def init_db_engine():
    global engine, SessionLocal
    
    # Try PostgreSQL first
    try:
        if settings.DATABASE_URL.startswith("postgresql"):
            logger.info("Attempting to connect to PostgreSQL...")
            # Set a shorter connection timeout so it fails fast if not running
            engine = create_engine(
                settings.DATABASE_URL,
                connect_args={"connect_timeout": 5}
            )
            # Test connectivity
            with engine.connect() as conn:
                pass
            SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
            logger.info("Successfully connected to PostgreSQL database.")
            return
    except Exception as e:
        logger.warning(f"Failed to connect to PostgreSQL: {e}")
    
    # Fallback to SQLite
    if settings.USE_SQLITE_FALLBACK:
        logger.info(f"Falling back to SQLite at: {settings.SQLITE_URL}")
        # sqlite needs check_same_thread=False
        connect_args = {"check_same_thread": False} if settings.SQLITE_URL.startswith("sqlite") else {}
        engine = create_engine(settings.SQLITE_URL, connect_args=connect_args)
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        logger.info("Successfully connected to SQLite database.")
    else:
        raise ConnectionError("Could not connect to PostgreSQL and SQLite fallback is disabled.")

# Initialize the engine
init_db_engine()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
