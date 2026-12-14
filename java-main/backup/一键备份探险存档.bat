@echo off
chcp 65001 >nul
title 仙逆 - 探险存档备份
setlocal

set "MYSQL=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
set "DUMP=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe"
set "USER=root"
set "PASS=123456"
set "DB=spring_boot_test"
set "DIR=%~dp0"

for /f "tokens=1-3 delims=/- " %%a in ('echo %date%') do set "D=%%a%%b%%c"
for /f "tokens=1-2 delims=: " %%a in ('echo %time%') do set "T=%%a%%b"
set "TS=%D%_%T%"

echo ============================================================
echo   仙逆 - 探险存档备份
echo ============================================================
echo.

"%DUMP%" --default-character-set=utf8mb4 -u%USER% -p%PASS% -h127.0.0.1 ^
  --single-transaction --routines --triggers --databases %DB% ^
  > "%DIR%仙逆游戏_完整数据库备份_%TS%.sql"

if errorlevel 1 (
  echo [失败] 备份未成功，请确认 MySQL 正在运行。
) else (
  echo [成功] 备份已保存：
  echo   %DIR%仙逆游戏_完整数据库备份_%TS%.sql
)
echo.
pause
