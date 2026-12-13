
import sys
from pathlib import Path

# Make the src directory available for Python imports
PROJECT_ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(PROJECT_ROOT / "src"))

# Import the existing FastAPI application
from customer_support_automation.main import app
