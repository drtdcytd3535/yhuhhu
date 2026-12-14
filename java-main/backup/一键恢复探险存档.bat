@echo off
chcp 65001 >nul
title 仙逆 - 探险存档恢复
setlocal

set "MYSQL=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
set "USER=root"
set "PASS=123456"
set "DB=spring_boot_test"
set "DIR=%~dp0"

echo ============================================================
echo   仙逆 - 探险存档恢复（道号 wanglin）
echo ============================================================
echo.
echo 此操作会把探险存档覆盖到备份时的状态。
echo 覆盖后，备份之后新玩的数据将被丢弃，请确认后再继续。
echo.

set "SQLFILE="
for %%f in ("%DIR%探险存档_恢复_*.sql") do set "SQLFILE=%%f"

if not defined SQLFILE (
  echo [失败] 未找到恢复用的 SQL 文件（探险存档_恢复_*.sql）。
  echo.
  pause
  exit /b 1
)

echo 将使用：%SQLFILE%
echo.
set /p CONFIRM=确认恢复请输入 Y，其它键取消：
if /i not "%CONFIRM%"=="Y" (
  echo 已取消。
  echo.
  pause
  exit /b 0
)

"%MYSQL%" --default-character-set=utf8mb4 -u%USER% -p%PASS% -h127.0.0.1 %DB% < "%SQLFILE%"

if errorlevel 1 (
  echo [失败] 恢复未成功，请确认 MySQL 正在运行。
) else (
  echo [成功] 探险存档已恢复。重新登录游戏即可看到。
)
echo.
pause
