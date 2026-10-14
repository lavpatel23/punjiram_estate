<?php

namespace App\Domain\Rera;

/**
 * Enforces "no RERA documents" and data minimisation before anything is stored:
 *
 *  - every file reference ({name, documentUid, downloadUrl}) becomes {name, available[, blockName]}
 *    so we keep *that* a certificate/NOC exists, never the file or its link;
 *  - the scraper's `_raw` API responses are dropped;
 *  - personal contact data of individuals (PAN, mobile, email, home address) is removed;
 *  - the promoter's company PAN and the escrow account number are lifted out into $secrets
 *    (stored encrypted on their records, never in the snapshot).
 */
class PayloadSanitizer
{
    private const FILE_KEYS = ['downloadUrl', 'documentUid'];

    private const PERSON_LISTS = ['authorizedSignatories', 'associates'];

    private const PERSON_PRIVATE_KEYS = ['panNo', 'mobile', 'email', 'address', 'pinCode', 'profilePhoto'];

    /**
     * @param  array<string, mixed>  $payload
     * @return array{0: array<string, mixed>, 1: array<string, string|null>} [clean payload, secrets]
     */
    public function sanitize(array $payload): array
    {
        // Scraper --raw output: untouched API responses with PANs and file links. Never stored.
        unset($payload['_raw']);

        $secrets = [
            'promoter_pan' => $payload['Promoters']['panNo'] ?? null,
            'bank_account' => $payload['Project Summary']['collectionBankDetails']['accountNumber'] ?? null,
        ];

        if (isset($payload['Project Summary']['collectionBankDetails']['accountNumber'])) {
            unset($payload['Project Summary']['collectionBankDetails']['accountNumber']);
        }

        if (isset($payload['Promoters']) && is_array($payload['Promoters'])) {
            unset($payload['Promoters']['panNo']);

            foreach (self::PERSON_LISTS as $list) {
                foreach ($payload['Promoters'][$list] ?? [] as $i => $person) {
                    foreach (self::PERSON_PRIVATE_KEYS as $key) {
                        unset($payload['Promoters'][$list][$i][$key]);
                    }
                }
            }
        }

        return [$this->stripFiles($payload), $secrets];
    }

    private function stripFiles(mixed $value): mixed
    {
        if (! is_array($value)) {
            return $value;
        }

        if ($this->isFileReference($value)) {
            $clean = [
                'name' => $value['name'] ?? null,
                'available' => filled($value['documentUid'] ?? null) || filled($value['downloadUrl'] ?? null),
            ];

            if (array_key_exists('blockName', $value)) {
                $clean['blockName'] = $value['blockName'];
            }

            return $clean;
        }

        foreach ($value as $key => $item) {
            $value[$key] = $this->stripFiles($item);
        }

        return $value;
    }

    /** @param array<mixed> $value */
    private function isFileReference(array $value): bool
    {
        foreach (self::FILE_KEYS as $key) {
            if (array_key_exists($key, $value)) {
                return true;
            }
        }

        return false;
    }

    /** Stable hash of a payload, independent of key order. */
    public function hash(array $payload): string
    {
        return hash('sha256', json_encode($this->sortKeys($payload), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    private function sortKeys(mixed $value): mixed
    {
        if (! is_array($value)) {
            return $value;
        }

        if (! array_is_list($value)) {
            ksort($value);
        }

        return array_map(fn ($item) => $this->sortKeys($item), $value);
    }
}
