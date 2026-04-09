@echo off
echo Starting Backend...
start cmd /k "cd backend && uvicorn main:app --reload --port 8001"

timeout /t 3

echo Starting Frontend...
start cmd /k "npm run dev"

echo Project Started!
pause