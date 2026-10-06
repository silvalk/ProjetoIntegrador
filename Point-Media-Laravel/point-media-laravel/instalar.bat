@echo off
setlocal
cd /d "%~dp0"
if exist ".local\php\php.exe" set "PATH=%~dp0.local\php;%PATH%"
where php >nul 2>nul
if errorlevel 1 (
    echo PHP nao encontrado. Instale PHP 8.3 ou superior e adicione ao PATH.
    pause
    exit /b 1
)
php -r "exit(PHP_VERSION_ID >= 80300 ? 0 : 1);"
if errorlevel 1 (
    echo Este projeto precisa de PHP 8.3 ou superior.
    pause
    exit /b 1
)
where composer >nul 2>nul
if errorlevel 1 (
    echo Composer nao encontrado. Instale o Composer e reinicie o terminal.
    pause
    exit /b 1
)
if not exist .env copy .env.example .env >nul
call composer install --no-interaction
if errorlevel 1 goto falha
php artisan pointmedia:install --no-interaction
if errorlevel 1 goto falha
echo.
echo Instalacao concluida. Execute iniciar.bat para abrir o sistema.
pause
exit /b 0
:falha
echo.
echo A instalacao encontrou um problema. Confira a mensagem acima.
pause
exit /b 1
