<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        Model::preventLazyLoading(! $this->app->isProduction());
        RateLimiter::for('login', fn (Request $requisicao) => [
            Limit::perMinute(30)->by($requisicao->ip()),
            Limit::perMinute(5)->by(Str::lower((string) $requisicao->input('email')).'|'.$requisicao->ip()),
        ]);
        RateLimiter::for('register', fn (Request $requisicao) => Limit::perMinute(5)->by($requisicao->ip()));
        RateLimiter::for('applications', fn (Request $requisicao) => Limit::perMinute(10)->by($requisicao->user()->id));
    }
}
