@echo off
cd /d "%~dp0"
pushd backend
call mvnw.cmd -o package
if errorlevel 1 exit /b 1
popd
pushd frontend
if not exist node_modules\.bin\vite.cmd call npm.cmd ci
if errorlevel 1 exit /b 1
call npm.cmd run build
if errorlevel 1 exit /b 1
popd
node frontend\init-oracle-tunisien.mjs %*
if errorlevel 1 pause
