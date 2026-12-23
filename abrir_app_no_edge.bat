@echo off
title App Scouting - deixe esta janela aberta
cd /d "%~dp0"
echo A app abre no Edge em http://localhost:8000
echo Deixe esta janela aberta enquanto usa a app. Para parar, feche-a.
start "" /min cmd /c "timeout /t 2 >nul & start msedge http://localhost:8000/"
where py >nul 2>nul && (py -m http.server 8000 --bind 127.0.0.1) || (python -m http.server 8000 --bind 127.0.0.1)
pause
