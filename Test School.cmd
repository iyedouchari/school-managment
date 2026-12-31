@echo off
cd /d "%~dp0"
node frontend\demo.mjs --prepare-test-db
if errorlevel 1 pause
