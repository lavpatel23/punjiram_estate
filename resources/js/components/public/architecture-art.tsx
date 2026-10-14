import { cn } from '@/lib/utils';

/**
 * Quiet architectural illustration shown where a project has no photograph yet (the homepage
 * design's photo slots). Decorative only; real photos replace it as soon as the team uploads them.
 */
export function ArchitectureArt({ variant = 'tower', className }: { variant?: 'tower' | 'courtyard' | 'row' | 'arch'; className?: string }) {
    const svg = 'block size-full';

    if (variant === 'courtyard') {
        return (
            <svg viewBox="0 0 520 600" preserveAspectRatio="xMidYMid slice" className={cn(svg, className)} aria-hidden="true">
                <rect width="520" height="600" fill="#DCCFB8" />
                <rect width="520" height="260" fill="#EADFC9" />
                <rect x="40" y="90" width="180" height="360" fill="#CDBEA2" />
                <rect x="250" y="40" width="230" height="410" fill="#D6C8AE" />
                <g fill="#5B6A55" opacity=".5">
                    {[120, 180, 240].map((y) => (
                        <rect key={y} x="60" y={y} width="140" height="30" rx="3" />
                    ))}
                    {[80, 146, 212, 278].map((y) => (
                        <rect key={y} x="270" y={y} width="190" height="34" rx="3" />
                    ))}
                </g>
                <rect y="450" width="520" height="150" fill="#B9C2A4" />
                <g fill="#33503A">
                    <circle cx="90" cy="470" r="48" />
                    <circle cx="420" cy="480" r="58" />
                    <circle cx="250" cy="500" r="40" />
                </g>
            </svg>
        );
    }

    if (variant === 'row') {
        return (
            <svg viewBox="0 0 700 560" preserveAspectRatio="xMidYMid slice" className={cn(svg, className)} aria-hidden="true">
                <rect width="700" height="560" fill="#CFC0A3" />
                <rect width="700" height="300" fill="#E5D6BA" />
                <rect x="80" y="70" width="170" height="400" fill="#E9E0CE" />
                <rect x="290" y="30" width="170" height="440" fill="#DED2BC" />
                <rect x="500" y="100" width="150" height="370" fill="#E4DAC6" />
                <g fill="#4D5C4A" opacity=".45">
                    {[100, 150, 200, 250].map((y) => (
                        <rect key={`a${y}`} x="96" y={y} width="138" height="24" />
                    ))}
                    {[60, 110, 160, 210].map((y) => (
                        <rect key={`b${y}`} x="306" y={y} width="138" height="24" />
                    ))}
                    {[130, 180].map((y) => (
                        <rect key={`c${y}`} x="516" y={y} width="118" height="24" />
                    ))}
                </g>
                <rect y="440" width="700" height="120" fill="#3A5240" />
            </svg>
        );
    }

    if (variant === 'arch') {
        return (
            <svg viewBox="0 0 520 270" preserveAspectRatio="xMidYMid slice" className={cn(svg, className)} aria-hidden="true">
                <rect width="520" height="270" fill="#E4D9C4" />
                <path d="M300 270V90q60-70 140 0v180z" fill="#D2C4A8" />
                <path d="M330 270V110q40-40 80 0v160z" fill="#5B6B57" opacity=".35" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 520 680" preserveAspectRatio="xMidYMid slice" className={cn(svg, className)} aria-hidden="true">
            <defs>
                <linearGradient id="art-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#E9D9BD" />
                    <stop offset=".55" stopColor="#F1E4CC" />
                    <stop offset="1" stopColor="#D9C7A6" />
                </linearGradient>
                <linearGradient id="art-tower" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#EDE5D6" />
                    <stop offset="1" stopColor="#CFC3AE" />
                </linearGradient>
            </defs>
            <rect width="520" height="680" fill="url(#art-sky)" />
            <circle cx="392" cy="196" r="54" fill="#F6E7C8" />
            <rect x="150" y="150" width="210" height="530" fill="url(#art-tower)" />
            <g fill="#B9AB92">
                {[190, 250, 310, 370, 430, 490, 550].map((y) => (
                    <rect key={y} x="150" y={y} width="210" height="6" />
                ))}
            </g>
            <g fill="#3E4A3F" opacity=".55">
                {[204, 264, 324, 384, 444].map((y, i) => (
                    <g key={y}>
                        <rect x="166" y={y} width={i % 2 ? 104 : 60} height="38" rx="2" />
                        <rect x={i % 2 ? 284 : 240} y={y} width={i % 2 ? 60 : 104} height="38" rx="2" />
                    </g>
                ))}
            </g>
            <g fill="#E8B87A" opacity=".75">
                <rect x="240" y="204" width="40" height="38" rx="2" />
                <rect x="166" y="384" width="40" height="38" rx="2" />
                <rect x="296" y="444" width="48" height="38" rx="2" />
            </g>
            <rect x="40" y="380" width="110" height="300" fill="#DCD0BA" />
            <rect x="360" y="330" width="130" height="350" fill="#D3C5AC" />
            <g fill="#2F4A37">
                <ellipse cx="70" cy="600" rx="70" ry="64" />
                <ellipse cx="470" cy="610" rx="80" ry="70" />
                <ellipse cx="250" cy="650" rx="140" ry="50" />
            </g>
            <g fill="#3F5E46">
                <ellipse cx="120" cy="630" rx="50" ry="40" />
                <ellipse cx="410" cy="640" rx="56" ry="40" />
            </g>
        </svg>
    );
}
