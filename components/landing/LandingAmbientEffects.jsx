"use client";
import React, { useState, useMemo } from 'react';

const HERO_SOCIAL_ORBS = [
    { icon: 'ti ti-brand-facebook', color: '#60a5fa', glow: 'rgba(59, 130, 246, 0.45)', left: '7%', top: '20%', size: 46, dur: 6.2, delay: 0 },
    { icon: 'ti ti-brand-tiktok', color: '#f472b6', glow: 'rgba(236, 72, 153, 0.45)', left: '44%', top: '16%', size: 42, dur: 7.4, delay: -1.8 },
    { icon: 'ti ti-brand-instagram', color: '#fb7185', glow: 'rgba(244, 63, 94, 0.45)', left: '89%', top: '22%', size: 48, dur: 6.8, delay: -3.1 },
    { icon: 'ti ti-brand-youtube', color: '#f87171', glow: 'rgba(239, 68, 68, 0.45)', left: '12%', top: '76%', size: 44, dur: 7.8, delay: -2.4 },
    { icon: 'ti ti-brand-telegram', color: '#38bdf8', glow: 'rgba(14, 165, 233, 0.45)', left: '52%', top: '78%', size: 44, dur: 6.6, delay: -0.9 },
    { icon: 'ti ti-heart-filled', color: '#fb7185', glow: 'rgba(244, 63, 94, 0.5)', left: '91%', top: '68%', size: 38, dur: 5.8, delay: -4.2 },
    { icon: 'ti ti-thumb-up-filled', color: '#93c5fd', glow: 'rgba(96, 165, 250, 0.45)', left: '34%', top: '82%', size: 38, dur: 7.1, delay: -2.7 },
    { icon: 'ti ti-flame', color: '#fb923c', glow: 'rgba(249, 115, 22, 0.45)', left: '74%', top: '14%', size: 40, dur: 6.4, delay: -1.3 },
];

/**
 * Hiệu ứng các icon nền tảng MXH bay lơ lửng CHỈ hiển thị bên trong Hero Banner
 */
export function HeroSocialFloating() {
    return (
        <>
            <style>{`
                .hsf-layer {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    overflow: hidden;
                    z-index: 1;
                }
                .hsf-orb {
                    position: absolute;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(255, 255, 255, 0.24);
                    will-change: transform, opacity;
                    animation: hsfFloatOrb var(--dur) ease-in-out var(--delay) infinite;
                }
                @keyframes hsfFloatOrb {
                    0%, 100% {
                        transform: translate3d(0, 0, 0) rotate(-6deg) scale(0.96);
                        opacity: 0.72;
                    }
                    50% {
                        transform: translate3d(8px, -18px, 0) rotate(8deg) scale(1.06);
                        opacity: 0.98;
                    }
                }
                @media (max-width: 768px) {
                    .hsf-orb {
                        opacity: 0.45 !important;
                        transform: scale(0.8);
                    }
                }
            `}</style>
            <div className="hsf-layer" aria-hidden="true">
                {HERO_SOCIAL_ORBS.map((orb, idx) => (
                    <div
                        key={idx}
                        className="hsf-orb"
                        style={{
                            left: orb.left,
                            top: orb.top,
                            width: `${orb.size}px`,
                            height: `${orb.size}px`,
                            color: orb.color,
                            fontSize: `${Math.round(orb.size * 0.5)}px`,
                            boxShadow: `0 0 22px ${orb.glow}, inset 0 0 10px rgba(255,255,255,0.12)`,
                            '--dur': `${orb.dur}s`,
                            '--delay': `${orb.delay}s`,
                        }}
                    >
                        <i className={orb.icon}></i>
                    </div>
                ))}
            </div>
        </>
    );
}

/**
 * Hiệu ứng tuyết rơi nhẹ toàn trang + nút bật/tắt góc trái dưới
 */
export default function LandingAmbientEffects({ theme = 'indigo' }) {
    const [enabled, setEnabled] = useState(true);

    const snowflakes = useMemo(() => {
        return Array.from({ length: 34 }, (_, i) => {
            const seed = (i * 37 + 13) % 100;
            const size = 4 + (i % 5) * 1.8;
            const left = (i * 3.03 + (seed % 7)) % 99;
            const duration = 7 + (i % 7) * 1.6;
            const delay = -((i * 1.1) % 12);
            const drift = (i % 2 === 0 ? 1 : -1) * (18 + (seed % 34));
            const opacity = 0.45 + (i % 4) * 0.14;
            return { id: i, size, left, duration, delay, drift, opacity };
        });
    }, []);

    const isDark = theme === 'neon';
    const snowColor = isDark
        ? 'rgba(255, 255, 255, 0.92)'
        : (theme === 'emerald' ? 'rgba(209, 250, 229, 0.95)' : 'rgba(219, 234, 254, 0.95)');
    const snowShadow = isDark
        ? '0 0 8px rgba(192, 132, 252, 0.85)'
        : '0 0 6px rgba(37, 99, 235, 0.35)';

    return (
        <>
            <style>{`
                .lae-layer {
                    position: fixed;
                    inset: 0;
                    pointer-events: none;
                    overflow: hidden;
                    z-index: 60;
                }
                .lae-flake {
                    position: absolute;
                    top: -20px;
                    border-radius: 50%;
                    will-change: transform, opacity;
                    animation: laeSnowFall var(--dur) linear var(--delay) infinite;
                }
                @keyframes laeSnowFall {
                    0% {
                        transform: translate3d(0, -10px, 0) rotate(0deg);
                        opacity: 0;
                    }
                    10% {
                        opacity: var(--op);
                    }
                    85% {
                        opacity: var(--op);
                    }
                    100% {
                        transform: translate3d(var(--drift), 106vh, 0) rotate(360deg);
                        opacity: 0;
                    }
                }
                .lae-toggle-btn {
                    position: fixed;
                    left: 18px;
                    bottom: 22px;
                    z-index: 95;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 14px;
                    border-radius: 999px;
                    font-size: 12.5px;
                    font-weight: 600;
                    cursor: pointer;
                    backdrop-filter: blur(10px);
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                }
                .lae-toggle-btn:hover { transform: translateY(-2px); }
                .lae-toggle-btn:active { transform: scale(0.94); }
            `}</style>

            {enabled && (
                <div className="lae-layer" aria-hidden="true">
                    {snowflakes.map((f) => (
                        <span
                            key={`sf-${f.id}`}
                            className="lae-flake"
                            style={{
                                left: `${f.left}%`,
                                width: `${f.size}px`,
                                height: `${f.size}px`,
                                background: snowColor,
                                boxShadow: snowShadow,
                                '--dur': `${f.duration}s`,
                                '--delay': `${f.delay}s`,
                                '--drift': `${f.drift}px`,
                                '--op': f.opacity,
                            }}
                        />
                    ))}
                </div>
            )}

            <button
                type="button"
                className="lae-toggle-btn"
                onClick={() => setEnabled((prev) => !prev)}
                title={enabled ? 'Tắt hiệu ứng tuyết rơi' : 'Bật hiệu ứng tuyết rơi'}
                style={{
                    background: isDark ? 'rgba(24, 24, 27, 0.85)' : 'rgba(255, 255, 255, 0.9)',
                    color: isDark ? '#e9d5ff' : '#1e293b',
                    border: isDark ? '1px solid rgba(192, 132, 252, 0.35)' : '1px solid rgba(148, 163, 184, 0.35)',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.14)',
                }}
            >
                <i className={enabled ? 'ti ti-snowflake text-info' : 'ti ti-snowflake-off text-muted'} style={{ fontSize: 15 }}></i>
                <span>{enabled ? 'Tuyết rơi: Bật' : 'Tuyết rơi: Tắt'}</span>
            </button>
        </>
    );
}

