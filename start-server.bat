@echo off
echo ========================================
echo   小祁的星空励志空间 - 本地测试服务器
echo ========================================
echo.
echo 正在启动本地服务器...
echo.
echo 服务器将运行在: http://localhost:8000
echo 按 Ctrl+C 停止服务器
echo.
echo ========================================
echo.

python -m http.server 8000

pause
