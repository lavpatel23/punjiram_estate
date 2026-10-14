import { describe, expect, it } from 'vitest';

import { formatPrice } from '@/lib/utils';

describe('formatPrice', () => {
    it('uses Indian units', () => {
        expect(formatPrice(12500000)).toBe('₹1.25 Cr');
        expect(formatPrice(8500000)).toBe('₹85 L');
        expect(formatPrice(null)).toBe('Price on request');
    });
});
