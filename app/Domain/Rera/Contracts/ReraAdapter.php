<?php

namespace App\Domain\Rera\Contracts;

use App\Domain\Rera\Data\ReraProjectData;

/**
 * Turns one state portal's scraped project payload into the state-neutral ReraProjectData.
 * Persistence is handled by ReraImporter, so adding a new state only needs a new adapter.
 */
interface ReraAdapter
{
    /** data_sources.code this adapter reads from, e.g. 'gujrera'. */
    public function sourceCode(): string;

    /** Bump when parsing rules change; stored on every snapshot. */
    public function parserVersion(): string;

    /** @param array<string, mixed> $payload sanitized scraper payload (no file links) */
    public function parse(array $payload): ReraProjectData;
}
