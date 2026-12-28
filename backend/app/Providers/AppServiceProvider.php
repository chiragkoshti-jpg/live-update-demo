<?php

namespace App\Providers;

use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // PHP writes request bodies over 16 KB, such as a signature, to a temporary file.
        // On Windows it finds the folder through TEMP, which "artisan serve" removes by default.
        array_push(ServeCommand::$passthroughVariables, 'TEMP', 'TMP');

        // Load php/uploads.ini too, which allows uploads as big as a phone photo.
        // An empty first part keeps PHP's own ini folder.
        if ($this->app->runningInConsole()) {
            $_ENV['PHP_INI_SCAN_DIR'] = getenv('PHP_INI_SCAN_DIR').PATH_SEPARATOR.base_path('php');
        }
    }
}
