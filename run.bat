@echo off
echo Starting Supermarket POS System...
echo.

cd /d "%~dp0backend"

echo Installing Python dependencies...
pip install -r requirements.txt

echo.
echo Starting Flask server...
python app.py

pause