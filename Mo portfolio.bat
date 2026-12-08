@echo off
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Can cai Python truoc: https://www.python.org/downloads/
  pause
  exit /b
)
start "" http://localhost:5178/
echo Portfolio dang chay tai http://localhost:5178  -  dong cua so nay de tat.
python -m http.server 5178 --bind 127.0.0.1
