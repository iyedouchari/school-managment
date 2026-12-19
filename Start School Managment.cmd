@echo off
setlocal
cd /d "%~dp0"
if not exist "backend\target\school-managment-1.1.0.jar" (
  pushd backend
  call mvnw.cmd package
  if errorlevel 1 goto failed
  popd
)
if not exist "frontend\node_modules\.bin\vite.cmd" (
  call npm.cmd --prefix frontend ci
  if errorlevel 1 goto failed
)
start "school managment - Spring Boot" /D "%CD%\backend" java -jar target\school-managment-1.1.0.jar
echo http://127.0.0.1:5173
call npm.cmd --prefix frontend run dev -- --strictPort
if errorlevel 1 goto failed
exit /b 0
:failed
echo Startup failed. See the message above.
pause
exit /b 1
