@echo off
setlocal
cd /d "%~dp0"
title LUME Games 50 - Gordey_ap01
echo LUME - Gordey_ap01
echo Open http://127.0.0.1:49372/games.html in Chrome or Edge.
echo Keep this window open. Ctrl+C stops the local game room.
if not exist "runtime\node.exe" goto localNode
"runtime\node.exe" "scripts\hall.mjs"
goto done
:localNode
if not exist "node_modules\ws\package.json" (
  echo Install Node 22+ and run npm ci first, or use the Windows x64 release ZIP.
  pause
  exit /b 1
)
node "scripts\hall.mjs"
:done
if errorlevel 1 pause
endlocal
