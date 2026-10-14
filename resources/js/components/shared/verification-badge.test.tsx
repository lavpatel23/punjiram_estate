import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BADGES, VerificationBadge } from '@/components/shared/verification-badge';
import type { VerificationStatus } from '@/types';

describe('VerificationBadge', () => {
    it('renders a text label for every status (never colour alone)', () => {
        for (const status of Object.keys(BADGES) as VerificationStatus[]) {
            const { unmount } = render(<VerificationBadge status={status} />);
            expect(screen.getByText(BADGES[status].label)).toBeInTheDocument();
            unmount();
        }
    });

    it('shows the source, link and last-checked date in the popover', () => {
        render(
            <VerificationBadge
                status="verified"
                source={{ name: 'GujRERA portal', url: 'https://gujrera.gujarat.gov.in/', checkedAt: '2026-10-01' }}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: /verified — show source/i }));

        expect(screen.getByRole('link', { name: /gujrera portal/i })).toHaveAttribute('href', 'https://gujrera.gujarat.gov.in/');
        expect(screen.getByText('1 Oct 2026')).toBeInTheDocument();
    });
});
