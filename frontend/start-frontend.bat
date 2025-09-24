@echo off
echo ================================================
echo        Microservices Frontend Server
echo ================================================
echo.
echo Starting frontend server on http://localhost:8080
echo.
echo Make sure backend services are running:
echo   - Primary Service: http://localhost:9001
echo   - Client Service:  http://localhost:9002
echo.
echo Press Ctrl+C to stop the server
echo ================================================
echo.

python server.py

pause
