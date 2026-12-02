import os


class Config:
    DB_HOST = os.getenv("DB_HOST", "db")
    DB_PORT = int(os.getenv("DB_PORT", 5432))
    DB_NAME = os.getenv("DB_NAME", "soc_triage")
    DB_USER = os.getenv("DB_USER", "soc_admin")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
