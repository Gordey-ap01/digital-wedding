@echo off
setlocal
cd /d "%~dp0"
title LUME - Gordey_ap01
echo LUME - Gordey_ap01
echo Operator: http://127.0.0.1:49381/crowd.html#race
echo Keep this window open. Ctrl+C ends the show.
if not exist "runtime\node.exe" goto localNode
"runtime\node.exe" "scripts\crowd.mjs" --open
goto done
:localNode
if not exist "node_modules\ws\package.json" (
  echo Please extract the entire LUME-Crowd-Windows-x64.zip first.
  pause
  exit /b 1
)
node "scripts\crowd.mjs" --open
:done
if errorlevel 1 pause
endlocal
