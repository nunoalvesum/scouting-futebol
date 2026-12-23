@echo off
title App Scouting - deixe esta janela aberta
cd /d "%~dp0"
echo A app abre no Edge em http://localhost:8000
echo Deixe esta janela aberta enquanto usa a app. Para parar, feche-a.
start "" /min cmd /c "timeout /t 2 >nul & start msedge http://localhost:8000/"
rem Servidor simples do Python. O no-cache obriga o navegador a usar sempre os ficheiros atuais.
set "SERVIDOR=import http.server as h; B=h.SimpleHTTPRequestHandler; C=type('C',(B,),dict(end_headers=lambda s:(s.send_header('Cache-Control','no-cache'),B.end_headers(s)))); h.ThreadingHTTPServer(('127.0.0.1',8000),C).serve_forever()"
where py >nul 2>nul && (py -c "%SERVIDOR%") || (python -c "%SERVIDOR%")
pause
