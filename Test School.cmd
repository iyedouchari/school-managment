@echo off
cd /d "%~dp0"
node frontend\demo.mjs
if errorlevel 1 pause
