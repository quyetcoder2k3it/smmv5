"use client";
import React, { useState } from 'react';
import Link from 'next/link';

const FAQ_DATA = [
    {
        cat: 'order',
        q: 'Sử dụng dịch vụ có cần cung cấp mật khẩu tài khoản mạng xã hội không?',
        a: 'Tuyệt đối KHÔNG. Hệ thống chỉ yêu cầu Link bài viết, Link trang cá nhân hoặc UID công khai. Chúng tôi không bao giờ hỏi mật khẩu tài khoản Facebook, TikTok, Instagram hay YouTube của bạn.',
    },
    {
        cat: 'recharge',
        q: 'Nạp tiền vào hệ thống bao lâu thì được cộng số dư?',
        a: 'Hệ thống nạp tiền qua Ngân hàng (VietQR) và USDT hoạt động tự động 24/7. Chỉ cần chuyển khoản đúng nội dung hệ thống cung cấp, tiền sẽ được cộng tự động sau 5 – 30 giây.',
    },
    {
        cat: 'order',
        q: 'Đơn hàng bị thiếu, chạy chậm hoặc tụt tương tác thì xử lý thế nào?',
        a: 'Bạn có thể bấm trực tiếp nút Cập nhật tiến độ, nút Bảo hành (với các máy chủ có bảo hành) hoặc nút Hủy đơn ngay tại cột Thao tác trong bảng Lịch sử đơn hàng. Nếu đơn lỗi, hệ thống sẽ hoàn tiền phần chưa chạy về số dư.',
    },
    {
        cat: 'order',
        q: 'Thời gian hoàn thành một đơn hàng mất bao lâu?',
        a: 'Tùy theo máy chủ bạn chọn (máy chủ tốc độ cao thường bắt đầu sau 1–5 phút, các máy chủ tự nhiên/giá rẻ sẽ lên đều đặn để đảm bảo an toàn). Bạn có thể xem tiến độ tham khảo trực tiếp ngay trước khi đặt đơn.',
    },
    {
        cat: 'agency',
        q: 'Tôi có thể đăng ký làm Cộng tác viên / Đại lý hoặc tạo Website riêng không?',
        a: 'Có. Hệ thống tự động nâng cấp bậc tài khoản (Cộng tác viên, Đại lý, Nhà phân phối) để hưởng giá chiết khấu tốt hơn khi đạt mốc tổng nạp. Ngoài ra bạn có thể tạo Website con bán dịch vụ riêng và kết nối API v1/v2 tự động.',
    },
    {
        cat: 'agency',
        q: 'Tài khoản trên website có được bảo mật an toàn không?',
        a: 'Hệ thống trang bị bảo mật nhiều lớp: mã hóa mật khẩu Bcrypt, xác thực 2 lớp (Google Authenticator 2FA), chống tấn công Brute-Force, CSRF/XSS và ghi nhận lịch sử đăng nhập theo IP.',
    },
];

const THEMES = {
    indigo: {
        sectionBg: '#f8fafc',
        titleColor: '#0f172a',
        subColor: '#64748b',
        underline: 'linear-gradient(90deg, #ef4444, #f97316)',
        cardBg: '#ffffff',
        cardBorder: '#e2e8f0',
        activeBorder: '#2563eb',
        activeShadow: '0 14px 30px rgba(37, 99, 235, 0.12)',
        questionColor: '#0f172a',
        answerColor: '#475569',
        accent: '#2563eb',
        accentSoft: '#eff6ff',
        pillBg: '#ffffff',
        pillBorder: '#e2e8f0',
        pillText: '#475569',
        pillActiveBg: '#2563eb',
        pillActiveText: '#ffffff',
        ctaBg: 'linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%)',
        ctaBorder: '#dbeafe',
        btnBg: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
    },
    emerald: {
        sectionBg: '#f0fdf4',
        titleColor: '#064e3b',
        subColor: '#475569',
        underline: 'linear-gradient(90deg, #10b981, #f59e0b)',
        cardBg: '#ffffff',
        cardBorder: '#d1fae5',
        activeBorder: '#059669',
        activeShadow: '0 14px 30px rgba(5, 150, 105, 0.14)',
        questionColor: '#064e3b',
        answerColor: '#475569',
        accent: '#059669',
        accentSoft: '#ecfdf5',
        pillBg: '#ffffff',
        pillBorder: '#a7f3d0',
        pillText: '#065f46',
        pillActiveBg: '#059669',
        pillActiveText: '#ffffff',
        ctaBg: 'linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%)',
        ctaBorder: '#a7f3d0',
        btnBg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    },
    neon: {
        sectionBg: '#111116',
        titleColor: '#ffffff',
        subColor: '#a1a1aa',
        underline: 'linear-gradient(90deg, #a855f7, #ec4899)',
        cardBg: 'rgba(24, 24, 27, 0.9)',
        cardBorder: 'rgba(255, 255, 255, 0.09)',
        activeBorder: '#a855f7',
        activeShadow: '0 14px 34px rgba(147, 51, 234, 0.25)',
        questionColor: '#ffffff',
        answerColor: '#d4d4d8',
        accent: '#c084fc',
        accentSoft: 'rgba(168, 85, 247, 0.18)',
        pillBg: 'rgba(24, 24, 27, 0.9)',
        pillBorder: 'rgba(255, 255, 255, 0.14)',
        pillText: '#d4d4d8',
        pillActiveBg: 'linear-gradient(135deg, #9333ea, #ec4899)',
        pillActiveText: '#ffffff',
        ctaBg: 'linear-gradient(135deg, rgba(147, 51, 234, 0.16) 0%, rgba(236, 72, 153, 0.14) 100%)',
        ctaBorder: 'rgba(192, 132, 252, 0.3)',
        btnBg: 'linear-gradient(135deg, #9333ea 0%, #ec4899 100%)',
    },
};

export default function LandingFaqSection({ theme = 'indigo', isLoggedIn = false }) {
    const t = THEMES[theme] || THEMES.indigo;
    const [activeCat, setActiveCat] = useState('all');
    const [openIdx, setOpenIdx] = useState(0);

    const categories = [
        { key: 'all', label: 'Tất cả' },
        { key: 'order', label: 'Đặt đơn & Bảo hành' },
        { key: 'recharge', label: 'Nạp tiền' },
        { key: 'agency', label: 'Đại lý & Bảo mật' },
    ];

    const filteredFaqs = activeCat === 'all'
        ? FAQ_DATA
        : FAQ_DATA.filter((item) => item.cat === activeCat);

    return (
        <section
            id="faq"
            style={{
                padding: '88px 0',
                background: t.sectionBg,
                borderTop: theme === 'neon' ? '1px solid rgba(255,255,255,0.06)' : 'none',
            }}
        >
            <div style={{ width: '100%', maxWidth: 960, margin: '0 auto', padding: '0 20px' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 36px' }}>
                    <h2
                        style={{
                            fontSize: 32,
                            fontWeight: 800,
                            color: t.titleColor,
                            margin: '0 0 12px',
                            letterSpacing: '-0.3px',
                            position: 'relative',
                            display: 'inline-block',
                            paddingBottom: 14,
                        }}
                    >
                        Câu Hỏi Thường Gặp (FAQ)
                        <span
                            style={{
                                position: 'absolute',
                                bottom: 0,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: 84,
                                height: 4.5,
                                borderRadius: 99,
                                background: t.underline,
                            }}
                        />
                    </h2>
                    <p style={{ color: t.subColor, fontSize: 15.5, lineHeight: 1.6, margin: 0 }}>
                        Giải đáp nhanh các thắc mắc phổ biến về quy trình nạp tiền, đặt đơn, bảo hành và bảo mật.
                    </p>
                </div>

                {/* Category Filter Tabs */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginBottom: 28 }}>
                    {categories.map((c) => {
                        const active = activeCat === c.key;
                        return (
                            <button
                                key={c.key}
                                type="button"
                                onClick={() => {
                                    setActiveCat(c.key);
                                    setOpenIdx(0);
                                }}
                                style={{
                                    padding: '8px 18px',
                                    borderRadius: 999,
                                    border: `1px solid ${active ? 'transparent' : t.pillBorder}`,
                                    background: active ? t.pillActiveBg : t.pillBg,
                                    color: active ? t.pillActiveText : t.pillText,
                                    fontSize: 13.5,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    boxShadow: active ? '0 6px 16px rgba(0,0,0,0.12)' : 'none',
                                }}
                            >
                                {c.label}
                            </button>
                        );
                    })}
                </div>

                {/* Accordion List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {filteredFaqs.map((item, idx) => {
                        const isOpen = openIdx === idx;
                        return (
                            <div
                                key={item.q}
                                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                                style={{
                                    background: t.cardBg,
                                    border: `1.5px solid ${isOpen ? t.activeBorder : t.cardBorder}`,
                                    borderRadius: 16,
                                    padding: '18px 22px',
                                    cursor: 'pointer',
                                    boxShadow: isOpen ? t.activeShadow : 'none',
                                    transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span
                                            style={{
                                                width: 30,
                                                height: 30,
                                                borderRadius: 9,
                                                background: t.accentSoft,
                                                color: t.accent,
                                                fontWeight: 800,
                                                fontSize: 13,
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                            }}
                                        >
                                            {idx + 1}
                                        </span>
                                        <span style={{ fontSize: 15.5, fontWeight: 700, color: t.questionColor, lineHeight: 1.45 }}>
                                            {item.q}
                                        </span>
                                    </div>
                                    <span
                                        style={{
                                            width: 30,
                                            height: 30,
                                            borderRadius: '50%',
                                            background: isOpen ? t.accentSoft : 'transparent',
                                            color: isOpen ? t.accent : t.subColor,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.25s ease',
                                        }}
                                    >
                                        <i className="ti ti-chevron-down" style={{ fontSize: 18 }}></i>
                                    </span>
                                </div>

                                {isOpen && (
                                    <div
                                        style={{
                                            marginTop: 14,
                                            paddingTop: 14,
                                            paddingLeft: 42,
                                            borderTop: `1px dashed ${t.cardBorder}`,
                                            fontSize: 14.5,
                                            lineHeight: 1.7,
                                            color: t.answerColor,
                                        }}
                                    >
                                        {item.a}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Bottom Quick CTA */}
                <div
                    style={{
                        marginTop: 32,
                        background: t.ctaBg,
                        border: `1.5px solid ${t.ctaBorder}`,
                        borderRadius: 18,
                        padding: '22px 26px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                    }}
                >
                    <div>
                        <div style={{ fontSize: 16.5, fontWeight: 700, color: t.titleColor }}>
                            Vẫn còn câu hỏi cần giải đáp?
                        </div>
                        <div style={{ fontSize: 13.5, color: t.subColor, marginTop: 3 }}>
                            Đăng nhập để gửi Ticket hỗ trợ hoặc trải nghiệm trực tiếp hệ thống ngay hôm nay.
                        </div>
                    </div>
                    <Link
                        href={isLoggedIn ? '/tickets' : '/register'}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '11px 22px',
                            borderRadius: 10,
                            background: t.btnBg,
                            color: '#ffffff',
                            fontSize: 14,
                            fontWeight: 700,
                            textDecoration: 'none',
                            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.16)',
                        }}
                    >
                        <i className="ti ti-message-circle"></i>
                        <span>{isLoggedIn ? 'Gửi hỗ trợ ngay' : 'Đăng ký miễn phí'}</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}

