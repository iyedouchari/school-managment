@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"
set "ROOT=%~dp0"
set "APP_URL=http://127.0.0.1:5174"

echo ==================================================
echo   EduGestion - Demarrage Oracle XE + App
echo ==================================================

:: 1. Prevent duplicate instances if 127.0.0.1:5174 is already listening
powershell -NoProfile -Command "try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 5174); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
if %errorlevel%==0 (
  echo [INFO] EduGestion est deja actif sur %APP_URL%.
  start "" "%APP_URL%"
  exit /b 0
)

:: 2. Check and start Oracle XE & Oracle Listener if needed (elevate only if required)
set "NEED_ORACLE_START=0"
for %%S in (OracleServiceXE OracleOraDB21Home1TNSListener) do (
  sc query "%%S" | findstr /I "RUNNING" >nul 2>&1
  if errorlevel 1 set "NEED_ORACLE_START=1"
)

if "%NEED_ORACLE_START%"=="1" (
  echo [INFO] Demarrage des services Oracle XE...
  net start OracleServiceXE >nul 2>&1
  net start OracleOraDB21Home1TNSListener >nul 2>&1
  for %%S in (OracleServiceXE OracleOraDB21Home1TNSListener) do (
    sc query "%%S" | findstr /I "RUNNING" >nul 2>&1
    if errorlevel 1 set "NEED_ELEVATION=1"
  )
  if "%NEED_ELEVATION%"=="1" (
    echo [INFO] Droits administrateur requis pour demarrer Oracle...
    powershell -NoProfile -Command "Start-Process cmd -ArgumentList '/c net start OracleServiceXE & net start OracleOraDB21Home1TNSListener' -Verb RunAs -Wait"
  )
  for %%S in (OracleServiceXE OracleOraDB21Home1TNSListener) do (
    sc query "%%S" | findstr /I "RUNNING" >nul 2>&1
    if errorlevel 1 (
      echo [ERREUR] Le service %%S n'a pas pu demarrer.
      pause
      exit /b 1
    )
  )
)
echo [OK] Services Oracle XE actifs.

:: 3. Load backend/.env and verify Oracle EDUGESTION_DEV configuration (no H2 fallback)
if not exist "%ROOT%backend\.env" (
  echo [ERREUR] Fichier "%ROOT%backend\.env" introuvable.
  pause
  exit /b 1
)
for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%ROOT%backend\.env") do (
  if not "%%A"=="" set "%%A=%%B"
)
if /I not "%DB_USER%"=="EDUGESTION_DEV" (
  echo [ERREUR] DB_USER doit etre EDUGESTION_DEV ^(actuel: %DB_USER%^).
  pause
  exit /b 1
)
echo "%DB_URL%" | findstr /I "jdbc:oracle:" >nul
if errorlevel 1 (
  echo [ERREUR] DB_URL doit cibler Oracle ^(actuel: %DB_URL%^).
  pause
  exit /b 1
)

:: Verify Oracle EDUGESTION_DEV connection via sqlplus if available, otherwise TCP 1521
set "SQLPLUS=C:\app\iyedo\product\21c\dbhomexe\bin\sqlplus.exe"
if exist "%SQLPLUS%" (
  echo SELECT 1 FROM dual; | "%SQLPLUS%" -S -L "%DB_USER%/%DB_PASSWORD%@//127.0.0.1:1521/XEPDB1" >nul 2>&1
  if errorlevel 1 (
    echo [ERREUR] Connexion Oracle a EDUGESTION_DEV sur 127.0.0.1:1521/XEPDB1 echouee.
    pause
    exit /b 1
  )
) else (
  powershell -NoProfile -Command "try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 1521); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
  if errorlevel 1 (
    echo [ERREUR] Ecouteur Oracle inaccessible sur 127.0.0.1:1521.
    pause
    exit /b 1
  )
)
echo [OK] Connexion Oracle EDUGESTION_DEV verifiee.

:: 4. Recompile automatically only when Java or React sources changed or build is missing
set "BUILD_BE=0"
powershell -NoProfile -Command "$jar='%ROOT%backend\target\school-managment-1.1.0.jar'; if(!(Test-Path $jar)){exit 1}; Add-Type -AssemblyName System.IO.Compression.FileSystem; try{$zip=[IO.Compression.ZipFile]::OpenRead($jar); $reader=[IO.StreamReader]::new($zip.GetEntry('META-INF/MANIFEST.MF').Open()); if($reader.ReadToEnd() -notmatch '(?m)^Main-Class: \S+'){exit 1}}catch{exit 1}finally{if($reader){$reader.Dispose()}; if($zip){$zip.Dispose()}}; $jt=(Get-Item $jar).LastWriteTime; $newer=Get-ChildItem '%ROOT%backend\src','%ROOT%backend\pom.xml' -Recurse -File | Where-Object {$_.LastWriteTime -gt $jt} | Select-Object -First 1; if($newer){exit 1}else{exit 0}" >nul 2>&1
if errorlevel 1 set "BUILD_BE=1"
if "%BUILD_BE%"=="1" (
  echo [INFO] Sources Java modifiees ou JAR absent ou invalide - compilation du backend...
  pushd "%ROOT%backend"
  call mvnw.cmd -o package -DskipTests
  if errorlevel 1 ( popd & pause & exit /b 1 )
  popd
)

if not exist "%ROOT%frontend\node_modules\.bin\vite.cmd" (
  echo [INFO] Installation des dependances frontend...
  pushd "%ROOT%frontend"
  call npm.cmd ci
  if errorlevel 1 ( popd & pause & exit /b 1 )
  popd
)

set "BUILD_FE=0"
powershell -NoProfile -Command "$dist='%ROOT%frontend\dist\index.html'; if(!(Test-Path $dist)){exit 1}; $dt=(Get-Item $dist).LastWriteTime; $newer=Get-ChildItem '%ROOT%frontend\src','%ROOT%frontend\package.json','%ROOT%frontend\index.html','%ROOT%frontend\vite.config.ts' -Recurse -File | Where-Object {$_.LastWriteTime -gt $dt} | Select-Object -First 1; if($newer){exit 1}else{exit 0}" >nul 2>&1
if errorlevel 1 set "BUILD_FE=1"
if "%BUILD_FE%"=="1" (
  echo [INFO] Sources React modifiees ou dist absent - compilation du frontend...
  pushd "%ROOT%frontend"
  call npm.cmd run build
  if errorlevel 1 ( popd & pause & exit /b 1 )
  popd
)

:: 5. Open browser automatically once http://127.0.0.1:5174 is ready
start "" /B powershell -NoProfile -Command "for($i=0;$i -lt 60;$i++){ try{ $r=Invoke-WebRequest -Uri '%APP_URL%' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){ Start-Process '%APP_URL%'; break } }catch{}; Start-Sleep -Seconds 1 }"

:: 6. Reuse existing launcher (no seeding, Oracle only)
echo [INFO] Demarrage du backend Spring Boot et du frontend React...
node "%ROOT%frontend\init-oracle-tunisien.mjs" %*
if errorlevel 1 (
  echo [ERREUR] Arret inattendu de l'application.
  pause
  exit /b 1
)
