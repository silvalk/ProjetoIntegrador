#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v php >/dev/null || { echo 'Instale PHP 8.3 ou superior.'; exit 1; }
php -r 'exit(PHP_VERSION_ID >= 80300 ? 0 : 1);' || { echo 'Este projeto exige PHP 8.3 ou superior.'; exit 1; }
command -v composer >/dev/null || { echo 'Instale o Composer.'; exit 1; }
if [ ! -f .env ]; then cp .env.example .env; fi
composer install --no-interaction
php artisan pointmedia:install --no-interaction
echo 'Instalação concluída. Inicie com: php artisan serve'
