<?php

namespace App\Services\WeatherStack\Exceptions;

final class ApiErrorException extends WeatherStackException
{
    public function __construct(
        string $message,
        public readonly int $errorCode,
        public readonly string $errorType,
        int $code = 0,
        ?\Throwable $previous = null,
    ) {
        parent::__construct($message, $code, $previous);
    }

    /**
     * @param  array<string, mixed>  $error
     */
    public static function fromPayload(array $error): self
    {
        return new self(
            message: (string) ($error['info'] ?? 'WeatherStack API error'),
            errorCode: (int) ($error['code'] ?? 0),
            errorType: (string) ($error['type'] ?? 'unknown'),
        );
    }
}
