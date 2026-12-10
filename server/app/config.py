from dotenv import load_dotenv
from pathlib import Path
import os

# print("this is my path", str(Path(__file__).parent.parent.parent / ".env"))
load_dotenv(Path(__file__).parent.parent.parent / ".env")




# os.environ, not os.env. 
# - os.environ["DATABASE_URL"] raises an error (KeyError) if the variable is missing, 
# - while os.getenv("DATABASE_URL") returns None.
# - ensures app fails fast during startup if misconfigured

ANTHROPIC_API_KEY = os.environ["ANTHROPIC_API_KEY"]

DATABASE_URL = os.environ["DATABASE_URL"]

SUPABASE_URL = os.environ["SUPABASE_URL"]

# turns string into a list
CORS_ORIGINS = [item.strip() for item in os.environ["CORS_ORIGINS"].split(",")]
