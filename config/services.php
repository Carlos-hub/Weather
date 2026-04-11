<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'weatherstack' => [
        'access_key' => env('WEATHERSTACK_ACCESS_KEY'),
        /*
         * O plano gratuito costuma exigir HTTP; HTTPS pode devolver "Access Restricted" (403/105).
         * Planos pagos: define WEATHERSTACK_BASE_URI=https://api.weatherstack.com no .env
         */
        'base_uri' => env('WEATHERSTACK_BASE_URI', 'http://api.weatherstack.com'),
    ],

    'viacep' => [
        'base_uri' => env('VIACEP_BASE_URI', 'https://viacep.com.br'),
    ],

];
