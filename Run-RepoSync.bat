@echo off
setlocal
set "PROJECT_DIR=D:\Code\Sync_repo_deleter\github-repo-deleter"
if not exist "%PROJECT_DIR%\package.json" set "PROJECT_DIR=%~dp0"
cd /d "%PROJECT_DIR%"

if not exist "%PROJECT_DIR%\package.json" (
  echo RepoSync project folder was not found: %PROJECT_DIR%
  pause
  exit /b 1
)

if not exist "%PROJECT_DIR%\node_modules" (
  echo Dependencies are missing. Run npm install in this folder first.
  pause
  exit /b 1
)

curl.exe --silent --output nul --max-time 2 http://localhost:3000 >nul 2>nul
if not errorlevel 1 (
  start "" "http://localhost:3000"
  exit /b 0
)

start "RepoSync Server" /D "%PROJECT_DIR%" cmd /k "npm run dev"
echo Starting RepoSync...
for /l %%i in (1,1,60) do (
  curl.exe --silent --output nul --max-time 2 http://localhost:3000 >nul 2>nul
  if not errorlevel 1 (
    start "" "http://localhost:3000"
    exit /b 0
  )
  timeout /t 1 /nobreak >nul
)

echo RepoSync is taking longer than expected to start.
echo Check the RepoSync Server window for errors, then open http://localhost:3000
pause
