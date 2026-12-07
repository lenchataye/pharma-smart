@echo off
cd /d "%~dp0"
copy /b js\*.js ..\app.js >nul
copy /b css\*.css ..\style.css >nul
echo Rebuilt app.js and style.css
