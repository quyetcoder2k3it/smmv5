"use client";
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import LandingFaqSection from './LandingFaqSection';
import LandingAmbientEffects, { HeroSocialFloating } from './LandingAmbientEffects';
import './landing-compat.css';

function useCountUp(target, duration = 1800, start = false, replayKey = 0) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!start) return;
        let startTime = null;
        let rafId = null;

        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) {
                rafId = requestAnimationFrame(step);
            } else {
                setCount(target);
            }
        };

        rafId = requestAnimationFrame(step);
        return () => rafId && cancelAnimationFrame(rafId);
    }, [target, duration, start, replayKey]);

    return count;
}

export default function Landing3({ host = '', stats = {}, site = {}, isLoggedIn = false }) {

    const siteTitle = site?.title || site?.name || host || 'Hệ thống dịch vụ MXH';
    const logoUrl = site?.logo || '';

    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [statsVisible, setStatsVisible] = useState(false);
    const [servicesVisible, setServicesVisible] = useState(false);
    const [activeFeature, setActiveFeature] = useState(0);
    const [selectedPlatform, setSelectedPlatform] = useState(null);
    const [statPulse, setStatPulse] = useState({ 0: 0, 1: 0, 2: 0 });
    const [bursts, setBursts] = useState([]);

    const [reviews, setReviews] = useState([
        {
            id: 1,
            name: 'Nguyễn Minh Quân',
            role: 'Chủ Shop Thời Trang',
            avatar: 'MQ',
            avatarBg: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
            platform: 'Facebook',
            rating: 5,
            date: '2 ngày trước',
            content: 'Mình dùng buff like và mắt livestream bên này hơn 1 năm rồi. Lên đơn cực nhanh, nạp tiền QR tự động chưa tới 10 giây là có số dư, rất ổn định.',
            likes: 42,
            liked: false,
        },
        {
            id: 2,
            name: 'Trần Thảo Vy',
            role: 'KOC / Content Creator',
            avatar: 'TV',
            avatarBg: 'linear-gradient(135deg, #ec4899, #f43f5e)',
            platform: 'TikTok',
            rating: 5,
            date: '5 ngày trước',
            content: 'Dịch vụ tăng view và follow TikTok giá rất mềm so với các bên khác. Có bảo hành rõ ràng, giao diện đặt đơn trên điện thoại mượt lắm.',
            likes: 36,
            liked: false,
        },
        {
            id: 3,
            name: 'Lê Hoàng Nam',
            role: 'Đại lý Website Con',
            avatar: 'HN',
            avatarBg: 'linear-gradient(135deg, #06b6d4, #6366f1)',
            platform: 'Đại lý API',
            rating: 5,
            date: '1 tuần trước',
            content: 'Mình tạo site con và đấu API v2 chạy tự động hoàn toàn. Chiết khấu đại lý tốt, có nút cập nhật tiến độ và bảo hành cho khách cực tiện.',
            likes: 58,
            liked: false,
        },
        {
            id: 4,
            name: 'Phạm Khánh Linh',
            role: 'Kinh doanh Mỹ Phẩm',
            avatar: 'KL',
            avatarBg: 'linear-gradient(135deg, #a855f7, #3b82f6)',
            platform: 'Instagram',
            rating: 5,
            date: '2 tuần trước',
            content: 'Mình thường xuyên mua follow Instagram và like Reels. Tài khoản lên đều, tự nhiên, nhân viên hỗ trợ ticket trả lời rất nhiệt tình.',
            likes: 29,
            liked: false,
        },
        {
            id: 5,
            name: 'Đặng Quốc Bảo',
            role: 'Quản trị Cộng Đồng',
            avatar: 'QB',
            avatarBg: 'linear-gradient(135deg, #14b8a6, #6366f1)',
            platform: 'Telegram',
            rating: 5,
            date: '3 tuần trước',
            content: 'Kéo member channel Telegram và auto view bài mới chuẩn giờ. Bảo mật tốt, có 2FA nên nạp số dư lớn vẫn rất yên tâm.',
            likes: 31,
            liked: false,
        },
        {
            id: 6,
            name: 'Vũ Anh Tuấn',
            role: 'Agency Marketing',
            avatar: 'AT',
            avatarBg: 'linear-gradient(135deg, #f59e0b, #ec4899)',
            platform: 'YouTube',
            rating: 5,
            date: '1 tháng trước',
            content: 'Bên mình chạy nhiều dự án YouTube và Shopee cho khách. Hệ thống báo tiến độ minh bạch, hoàn tiền nhanh nếu đơn bị lỗi.',
            likes: 47,
            liked: false,
        },
    ]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewHoverStar, setReviewHoverStar] = useState(0);
    const [newReview, setNewReview] = useState({ name: '', platform: 'Facebook', rating: 5, content: '' });
    const [reviewSuccessToast, setReviewSuccessToast] = useState(false);

    const statsRef = useRef(null);
    const servicesRef = useRef(null);

    const ordersCount = useCountUp(stats?.orders || 109168, 1600, statsVisible, statPulse[0]);
    const usersCount = useCountUp(stats?.users || 4339, 1400, statsVisible, statPulse[1]);
    const partnersCount = useCountUp(stats?.partners || 168, 1200, statsVisible, statPulse[2]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const obs1 = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setStatsVisible(true);
                    obs1.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        if (statsRef.current) obs1.observe(statsRef.current);

        const obs2 = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setServicesVisible(true);
                    obs2.disconnect();
                }
            },
            { threshold: 0.1 }
        );
        if (servicesRef.current) obs2.observe(servicesRef.current);

        return () => {
            obs1.disconnect();
            obs2.disconnect();
        };
    }, []);

    const triggerRipple = (e, rippleColor = 'rgba(168, 85, 247, 0.32)') => {
        const target = e.currentTarget;
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 1.4;
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        const ripple = document.createElement('span');
        ripple.className = 'l3-ripple-wave';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.style.background = rippleColor;

        target.appendChild(ripple);
        setTimeout(() => ripple.remove(), 650);
    };

    const triggerSparkleBurst = (e, idx) => {
        triggerRipple(e, 'rgba(236, 72, 153, 0.35)');
        setStatPulse((prev) => ({ ...prev, [idx]: prev[idx] + 1 }));

        const id = Date.now() + Math.random();
        setBursts((prev) => [...prev, { id, x: e.clientX, y: e.clientY }]);
        setTimeout(() => {
            setBursts((prev) => prev.filter((b) => b.id !== id));
        }, 750);
    };

    const handleToggleReviewLike = (e, reviewId) => {
        e.stopPropagation();
        triggerRipple(e, 'rgba(168, 85, 247, 0.3)');
        setReviews((prev) =>
            prev.map((r) =>
                r.id === reviewId
                    ? { ...r, liked: !r.liked, likes: r.liked ? r.likes - 1 : r.likes + 1 }
                    : r
            )
        );
    };

    const handleSubmitReview = (e) => {
        e.preventDefault();
        const trimmedName = newReview.name.trim();
        const trimmedContent = newReview.content.trim();
        if (!trimmedName || !trimmedContent) return;

        const words = trimmedName.split(/\s+/);
        const initials = (words.length >= 2
            ? words[words.length - 2][0] + words[words.length - 1][0]
            : trimmedName.slice(0, 2)
        ).toUpperCase();

        setReviews((prev) => [
            {
                id: Date.now(),
                name: trimmedName,
                role: 'Khách hàng mới',
                avatar: initials,
                avatarBg: 'linear-gradient(135deg, #a855f7, #ec4899)',
                platform: newReview.platform,
                rating: newReview.rating,
                date: 'Vừa xong',
                content: trimmedContent,
                likes: 1,
                liked: true,
            },
            ...prev,
        ]);
        setNewReview({ name: '', platform: 'Facebook', rating: 5, content: '' });
        setShowReviewModal(false);
        setReviewSuccessToast(true);
        setTimeout(() => setReviewSuccessToast(false), 3200);
    };

    const avgRating = (
        reviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(reviews.length, 1)
    ).toFixed(1);

    const scrollToSection = (id) => {
        setMenuOpen(false);
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
    };

    const platforms = [
        {
            name: 'Facebook',
            desc: 'Tăng Like, Follow, Share, Comment, Mắt Live',
            icon: 'ti ti-brand-facebook',
            color: '#60a5fa',
            bg: 'rgba(59, 130, 246, 0.16)',
            highlights: ['Tăng Follow cá nhân / Fanpage siêu tốc', 'Tăng Like bài viết, cảm xúc đa dạng', 'Tăng Mắt Livestream ổn định & Buff Comment'],
        },
        {
            name: 'TikTok',
            desc: 'Tăng Tym, Follow, View Video, Mắt Live TikTok',
            icon: 'ti ti-brand-tiktok',
            color: '#f472b6',
            bg: 'rgba(236, 72, 153, 0.16)',
            highlights: ['Tăng View TikTok lên xu hướng nhanh chóng', 'Tăng Follow mở khóa Livestream & TikTok Shop', 'Tăng Tym, Share & Bình luận tự nhiên'],
        },
        {
            name: 'Instagram',
            desc: 'Tăng Follow, Like bài viết, View Story/Reels',
            icon: 'ti ti-brand-instagram',
            color: '#fb7185',
            bg: 'rgba(244, 63, 94, 0.16)',
            highlights: ['Tăng Follow thật/quốc tế có bảo hành', 'Tăng Like ảnh & View Reels tự động', 'Tăng tương tác Story & Comment'],
        },
        {
            name: 'YouTube',
            desc: 'Tăng Subscribe, View giờ xem, Like bình luận',
            icon: 'ti ti-brand-youtube',
            color: '#f87171',
            bg: 'rgba(239, 68, 68, 0.16)',
            highlights: ['Tăng Subscribe kênh an toàn, ổn định', 'Tăng 4000 giờ xem hỗ trợ bật kiếm tiền', 'Tăng View & Like video đề xuất'],
        },
        {
            name: 'Telegram',
            desc: 'Tăng Member Group/Channel, View bài viết',
            icon: 'ti ti-brand-telegram',
            color: '#38bdf8',
            bg: 'rgba(14, 165, 233, 0.16)',
            highlights: ['Tăng Member Channel/Group tốc độ cao', 'Tăng View & Reaction bài đăng tự động', 'Hỗ trợ VIP auto view bài mới'],
        },
        {
            name: 'Shopee & Khác',
            desc: 'Tăng Follow Shop, Yêu thích sản phẩm đa kênh',
            icon: 'ti ti-shopping-bag',
            color: '#fb923c',
            bg: 'rgba(249, 115, 22, 0.16)',
            highlights: ['Tăng Follow gian hàng Shopee uy tín', 'Tăng Tim sản phẩm & Lượt xem Livestream', 'Hỗ trợ thêm X (Twitter), Threads, Discord'],
        },
    ];

    const features = [
        {
            icon: 'ti ti-bolt',
            title: 'Tự động hóa 24/7',
            desc: 'Hệ thống nạp tiền và xử lý đơn hàng hoàn toàn tự động chỉ sau vài giây.',
            extra: 'Nạp ngân hàng QR / USDT tự động cộng tiền trong 5-30 giây, lên đơn ngay lập tức kể cả ban đêm.',
        },
        {
            icon: 'ti ti-shield-lock',
            title: 'Bảo mật tuyệt đối',
            desc: 'Không yêu cầu mật khẩu tài khoản MXH, bảo vệ dữ liệu chuẩn bảo mật cao.',
            extra: 'Chỉ cần dán Link/UID công khai. Hỗ trợ bảo mật 2FA Google Authenticator và mã hóa dữ liệu chuẩn OWASP.',
        },
        {
            icon: 'ti ti-coin',
            title: 'Chi phí tối ưu nhất',
            desc: 'Bảng giá gốc cạnh tranh cho cả khách lẻ, cộng tác viên và đại lý.',
            extra: 'Hệ thống tự động nâng cấp bậc chiết khấu (CTV, Đại lý, Nhà phân phối) khi đạt mốc tổng nạp.',
        },
        {
            icon: 'ti ti-headset',
            title: 'Hỗ trợ tận tâm',
            desc: 'Đội ngũ kỹ thuật hỗ trợ xử lý đơn hàng và bảo hành nhanh chóng.',
            extra: 'Tích hợp nút cập nhật tiến độ, bảo hành & hủy đơn trực tiếp trên lịch sử đơn hàng 1 chạm.',
        },
    ];

    const statItems = [
        { value: ordersCount, label: 'Đơn Hàng', color: '#c084fc' },
        { value: usersCount, label: 'Khách Hàng', color: '#f472b6' },
        { value: partnersCount, label: 'Đối Tác', color: '#38bdf8' },
    ];

    return (
        <div id="top" className="l3-wrapper">

            <style>{`
                /* ==========================================================
                   LANDING 3 — CYBER DARK NEON VIOLET & MAGENTA THEME
                   ========================================================== */
                .l3-wrapper {
                    font-family: 'Inter', 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    color: #f8fafc;
                    background: #09090b;
                    min-height: 100vh;
                    overflow-x: hidden;
                }
                .l3-container {
                    width: 100%;
                    max-width: 1180px;
                    margin: 0 auto;
                    padding: 0 20px;
                }
                .l3-ripple-host {
                    position: relative;
                    overflow: hidden;
                    user-select: none;
                    -webkit-tap-highlight-color: transparent;
                }
                .l3-ripple-wave {
                    position: absolute;
                    border-radius: 50%;
                    transform: scale(0);
                    animation: l3Ripple 0.65s cubic-bezier(0.22, 1, 0.36, 1);
                    pointer-events: none;
                    z-index: 5;
                }
                @keyframes l3Ripple {
                    to { transform: scale(2.2); opacity: 0; }
                }

                /* Sparkle Burst */
                .l3-sparkle-container {
                    position: fixed;
                    pointer-events: none;
                    z-index: 9999;
                }
                .l3-sparkle-dot {
                    position: absolute;
                    width: 7px;
                    height: 7px;
                    border-radius: 50%;
                    animation: l3SparkleFly 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                @keyframes l3SparkleFly {
                    0% { transform: translate(0, 0) scale(1); opacity: 1; }
                    100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
                }

                /* Header */
                .l3-header {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    z-index: 100;
                    padding: 16px 0;
                    transition: all 0.3s ease;
                }
                .l3-header.scrolled {
                    background: rgba(9, 9, 11, 0.88);
                    backdrop-filter: blur(16px);
                    border-bottom: 1px solid rgba(168, 85, 247, 0.22);
                    padding: 12px 0;
                }
                .l3-header-inner {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                }
                .l3-brand {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    text-decoration: none;
                    font-size: 20px;
                    font-weight: 800;
                    color: #ffffff;
                    letter-spacing: -0.3px;
                }
                .l3-brand img {
                    height: 40px;
                    max-width: 160px;
                    object-fit: contain;
                }
                .l3-nav {
                    display: flex;
                    align-items: center;
                    gap: 28px;
                }
                .l3-nav-link {
                    position: relative;
                    color: #cbd5e1;
                    text-decoration: none;
                    font-size: 15px;
                    font-weight: 500;
                    cursor: pointer;
                    background: none;
                    border: none;
                    padding: 4px 0;
                    transition: color 0.2s;
                }
                .l3-nav-link::after {
                    content: '';
                    position: absolute;
                    left: 0;
                    bottom: 0;
                    width: 0;
                    height: 2px;
                    background: linear-gradient(90deg, #a855f7, #ec4899);
                    transition: width 0.25s ease;
                }
                .l3-nav-link:hover { color: #ffffff; }
                .l3-nav-link:hover::after { width: 100%; }

                .l3-nav-actions {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .l3-btn-outline {
                    padding: 9px 18px;
                    border-radius: 10px;
                    border: 1px solid rgba(192, 132, 252, 0.45);
                    background: rgba(139, 92, 246, 0.1);
                    color: #e9d5ff;
                    font-size: 14px;
                    font-weight: 600;
                    text-decoration: none;
                    transition: all 0.2s;
                }
                .l3-btn-outline:hover {
                    background: rgba(139, 92, 246, 0.25);
                    border-color: #c084fc;
                    transform: translateY(-2px);
                    color: #ffffff;
                }
                .l3-btn-outline:active { transform: scale(0.95); }
                .l3-btn-neon {
                    position: relative;
                    overflow: hidden;
                    padding: 10px 22px;
                    border-radius: 10px;
                    background: linear-gradient(135deg, #9333ea 0%, #ec4899 100%);
                    color: #ffffff;
                    font-size: 14px;
                    font-weight: 700;
                    text-decoration: none;
                    box-shadow: 0 0 22px rgba(236, 72, 153, 0.4);
                    transition: all 0.2s;
                }
                .l3-btn-neon:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 0 32px rgba(236, 72, 153, 0.6);
                    color: #ffffff;
                }
                .l3-btn-neon:active { transform: scale(0.95); }
                .l3-mobile-btn {
                    display: none;
                    background: rgba(168, 85, 247, 0.16);
                    border: 1px solid rgba(168, 85, 247, 0.35);
                    color: #ffffff;
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    font-size: 22px;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                }

                /* Hero — Dark Neon Mesh */
                .l3-hero {
                    position: relative;
                    background: radial-gradient(circle at 20% 20%, rgba(124, 58, 237, 0.35) 0%, transparent 45%),
                                radial-gradient(circle at 85% 30%, rgba(236, 72, 153, 0.28) 0%, transparent 45%),
                                #09090b;
                    padding: 146px 0 110px;
                    overflow: hidden;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
                }
                .l3-hero-grid {
                    position: relative;
                    z-index: 2;
                    display: grid;
                    grid-template-columns: 1.05fr 0.95fr;
                    align-items: center;
                    gap: 48px;
                }
                .l3-hero-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    background: rgba(168, 85, 247, 0.16);
                    border: 1px solid rgba(192, 132, 252, 0.4);
                    padding: 6px 14px;
                    border-radius: 999px;
                    font-size: 13px;
                    font-weight: 600;
                    color: #e9d5ff;
                    margin-bottom: 20px;
                }
                .l3-hero-title {
                    font-size: 46px;
                    font-weight: 800;
                    line-height: 1.18;
                    margin: 0 0 20px;
                    background: linear-gradient(135deg, #ffffff 0%, #e9d5ff 55%, #f9a8d4 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    letter-spacing: -0.5px;
                }
                .l3-hero-text {
                    font-size: 16.5px;
                    line-height: 1.7;
                    color: #a1a1aa;
                    margin: 0 0 32px;
                    max-width: 520px;
                }
                .l3-hero-cta {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 14px;
                }
                .l3-cta-primary {
                    position: relative;
                    overflow: hidden;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 14px 28px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, #9333ea 0%, #ec4899 100%);
                    color: #ffffff;
                    font-size: 16px;
                    font-weight: 700;
                    text-decoration: none;
                    box-shadow: 0 10px 30px rgba(236, 72, 153, 0.42);
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .l3-cta-primary::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 60%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent);
                    transform: skewX(-20deg);
                    transition: left 0.6s ease;
                }
                .l3-cta-primary:hover::before { left: 140%; }
                .l3-cta-primary:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 14px 36px rgba(236, 72, 153, 0.56);
                    color: #ffffff;
                }
                .l3-cta-primary:active { transform: scale(0.95); }
                .l3-cta-secondary {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 14px 24px;
                    border-radius: 12px;
                    background: rgba(255, 255, 255, 0.06);
                    border: 1px solid rgba(255, 255, 255, 0.16);
                    color: #ffffff;
                    font-size: 15px;
                    font-weight: 600;
                    text-decoration: none;
                    transition: all 0.2s;
                }
                .l3-cta-secondary:hover {
                    background: rgba(255, 255, 255, 0.12);
                    border-color: rgba(192, 132, 252, 0.5);
                    transform: translateY(-2px);
                    color: #ffffff;
                }
                .l3-float {
                    animation: l3Float 4.6s ease-in-out infinite;
                    filter: drop-shadow(0 20px 45px rgba(147, 51, 234, 0.3));
                }
                @keyframes l3Float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-12px); }
                }

                /* Sections */
                .l3-section { padding: 88px 0; background: #09090b; }
                .l3-section-alt {
                    background: radial-gradient(circle at 80% 20%, rgba(124, 58, 237, 0.16) 0%, transparent 50%),
                                #111116;
                    border-top: 1px solid rgba(255, 255, 255, 0.06);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
                }
                .l3-section-head {
                    text-align: center;
                    max-width: 640px;
                    margin: 0 auto 48px;
                }
                .l3-section-title {
                    font-size: 32px;
                    font-weight: 800;
                    color: #ffffff;
                    margin: 0 0 12px;
                    letter-spacing: -0.3px;
                }
                .l3-underline {
                    position: relative;
                    display: inline-block;
                    padding-bottom: 14px;
                }
                .l3-underline::after {
                    content: '';
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 84px;
                    height: 4px;
                    border-radius: 99px;
                    background: linear-gradient(90deg, #a855f7, #ec4899);
                }
                .l3-underline-center::after {
                    left: 50%;
                    transform: translateX(-50%);
                }
                .l3-section-sub {
                    color: #a1a1aa;
                    font-size: 15.5px;
                    line-height: 1.6;
                    margin: 0;
                }

                /* Glass Dark Cards */
                .l3-platforms-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 22px;
                }
                .l3-platform-card {
                    background: rgba(24, 24, 27, 0.85);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 18px;
                    padding: 26px 24px;
                    cursor: pointer;
                    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
                                box-shadow 0.28s ease,
                                border-color 0.25s ease,
                                opacity 0.5s ease;
                    opacity: 0;
                    transform: translateY(24px);
                }
                .l3-platform-card.revealed { opacity: 1; transform: translateY(0); }
                .l3-platform-card:hover {
                    transform: translateY(-7px);
                    border-color: rgba(192, 132, 252, 0.65);
                    box-shadow: 0 18px 40px rgba(147, 51, 234, 0.22);
                }
                .l3-platform-card:active { transform: scale(0.96); }
                .l3-platform-icon {
                    width: 52px;
                    height: 52px;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 26px;
                    margin-bottom: 16px;
                    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                .l3-platform-card:hover .l3-platform-icon { transform: scale(1.14) rotate(-6deg); }
                .l3-platform-card h3 {
                    font-size: 18px;
                    font-weight: 700;
                    margin: 0 0 8px;
                    color: #ffffff;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .l3-platform-card p {
                    font-size: 14px;
                    color: #a1a1aa;
                    margin: 0;
                    line-height: 1.55;
                }

                /* About & Stats */
                .l3-about-grid {
                    display: grid;
                    grid-template-columns: 0.95fr 1.05fr;
                    align-items: center;
                    gap: 56px;
                }
                .l3-about-text {
                    font-size: 15.5px;
                    line-height: 1.75;
                    color: #a1a1aa;
                    margin: 0 0 16px;
                }
                .l3-stats-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 16px;
                    margin-top: 28px;
                }
                .l3-stat-card {
                    background: rgba(24, 24, 27, 0.9);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 16px;
                    padding: 22px 14px;
                    text-align: center;
                    cursor: pointer;
                    transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                .l3-stat-card:hover {
                    transform: translateY(-6px);
                    border-color: var(--stat-color, #c084fc);
                    box-shadow: 0 14px 32px rgba(168, 85, 247, 0.24);
                }
                .l3-stat-card:active { transform: scale(0.93); }
                .l3-stat-num {
                    font-size: 26px;
                    font-weight: 800;
                    color: var(--stat-color, #c084fc);
                    margin: 0 0 4px;
                }
                .l3-stat-label {
                    font-size: 13.5px;
                    font-weight: 600;
                    color: #a1a1aa;
                    margin: 0;
                }

                /* Features Grid */
                .l3-features-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 20px;
                    margin-top: 48px;
                }
                .l3-feature-card {
                    background: rgba(24, 24, 27, 0.85);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 16px;
                    padding: 24px 20px;
                    cursor: pointer;
                    transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
                }
                .l3-feature-card:hover,
                .l3-feature-card.active {
                    transform: translateY(-6px);
                    border-color: #a855f7;
                    box-shadow: 0 16px 34px rgba(168, 85, 247, 0.22);
                }
                .l3-feature-card:active { transform: scale(0.95); }
                .l3-feature-icon {
                    width: 46px;
                    height: 46px;
                    border-radius: 12px;
                    background: rgba(168, 85, 247, 0.16);
                    color: #c084fc;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 22px;
                    margin-bottom: 14px;
                    transition: all 0.3s;
                }
                .l3-feature-card:hover .l3-feature-icon,
                .l3-feature-card.active .l3-feature-icon {
                    background: linear-gradient(135deg, #9333ea, #ec4899);
                    color: #ffffff;
                    transform: scale(1.12) rotate(-6deg);
                }
                .l3-feature-card h4 {
                    font-size: 16px;
                    font-weight: 700;
                    margin: 0 0 6px;
                    color: #ffffff;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .l3-feature-card p {
                    font-size: 13.5px;
                    color: #a1a1aa;
                    margin: 0;
                    line-height: 1.55;
                }
                .l3-feature-extra {
                    margin-top: 12px;
                    padding-top: 12px;
                    border-top: 1px dashed rgba(192, 132, 252, 0.35);
                    font-size: 12.5px;
                    color: #e9d5ff;
                    line-height: 1.55;
                }

                /* Reviews */
                .l3-rating-banner {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                    background: linear-gradient(135deg, rgba(147, 51, 234, 0.18) 0%, rgba(236, 72, 153, 0.14) 100%);
                    border: 1px solid rgba(192, 132, 252, 0.3);
                    border-radius: 18px;
                    padding: 24px 28px;
                    margin-bottom: 32px;
                }
                .l3-rating-pill {
                    background: rgba(24, 24, 27, 0.9);
                    border: 1px solid rgba(255, 255, 255, 0.12);
                    border-radius: 999px;
                    padding: 6px 14px;
                    font-size: 13px;
                    font-weight: 600;
                    color: #e4e4e7;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                }
                .l3-reviews-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 22px;
                }
                .l3-review-card {
                    background: rgba(24, 24, 27, 0.85);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 16px;
                    padding: 22px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    gap: 14px;
                    transition: all 0.25s ease;
                }
                .l3-review-card:hover {
                    transform: translateY(-6px);
                    border-color: rgba(236, 72, 153, 0.55);
                    box-shadow: 0 16px 34px rgba(147, 51, 234, 0.2);
                }
                .l3-like-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    padding: 5px 11px;
                    border-radius: 999px;
                    border: 1px solid rgba(255, 255, 255, 0.14);
                    background: rgba(255, 255, 255, 0.05);
                    color: #d4d4d8;
                    font-size: 12.5px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .l3-like-btn:hover { border-color: #c084fc; color: #ffffff; }
                .l3-like-btn.liked { border-color: #ec4899; background: linear-gradient(135deg, #9333ea, #ec4899); color: #ffffff; }

                /* Modal & Toast */
                .l3-modal-backdrop {
                    position: fixed;
                    inset: 0;
                    background: rgba(0, 0, 0, 0.72);
                    backdrop-filter: blur(6px);
                    z-index: 300;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                }
                .l3-modal-box {
                    background: #18181b;
                    border: 1px solid rgba(192, 132, 252, 0.35);
                    color: #f8fafc;
                    border-radius: 20px;
                    max-width: 460px;
                    width: 100%;
                    padding: 28px;
                    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
                }
                .l3-dark-input {
                    background: #09090b !important;
                    border: 1px solid rgba(255, 255, 255, 0.16) !important;
                    color: #ffffff !important;
                }
                .l3-toast {
                    position: fixed;
                    bottom: 24px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: linear-gradient(135deg, #9333ea, #ec4899);
                    color: #ffffff;
                    padding: 12px 22px;
                    border-radius: 999px;
                    font-size: 14px;
                    font-weight: 600;
                    z-index: 400;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    box-shadow: 0 12px 30px rgba(236, 72, 153, 0.45);
                }

                /* Footer */
                .l3-footer {
                    background: #050507;
                    border-top: 1px solid rgba(255, 255, 255, 0.08);
                    color: #a1a1aa;
                    padding: 34px 0;
                    text-align: center;
                    font-size: 14px;
                }
                .l3-footer strong { color: #ffffff; }
                .l3-go-top {
                    position: fixed;
                    right: 22px;
                    bottom: 22px;
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, #9333ea, #ec4899);
                    color: #ffffff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 20px;
                    text-decoration: none;
                    box-shadow: 0 8px 22px rgba(236, 72, 153, 0.45);
                    opacity: 0;
                    pointer-events: none;
                    transition: all 0.25s;
                    z-index: 90;
                }
                .l3-go-top.visible { opacity: 1; pointer-events: auto; }
                .l3-go-top:hover { transform: translateY(-3px); color: #ffffff; }

                @media (max-width: 991px) {
                    .l3-nav, .l3-nav-actions { display: none; }
                    .l3-mobile-btn { display: inline-flex; }
                    .l3-hero { padding: 112px 0 80px; }
                    .l3-hero-grid, .l3-about-grid { grid-template-columns: 1fr; text-align: center; }
                    .l3-hero-title { font-size: 32px; }
                    .l3-hero-text { margin: 0 auto 28px; }
                    .l3-hero-cta { justify-content: center; }
                    .l3-underline::after { left: 50%; transform: translateX(-50%); }
                    .l3-platforms-grid, .l3-features-grid, .l3-reviews-grid { grid-template-columns: repeat(2, 1fr); }
                }
                @media (max-width: 576px) {
                    .l3-platforms-grid, .l3-features-grid, .l3-stats-grid, .l3-reviews-grid { grid-template-columns: 1fr; }
                }
            `}</style>

            {/* Sparkle Particle Bursts */}
            {bursts.map((burst) => (
                <div key={burst.id} className="l3-sparkle-container" style={{ left: burst.x, top: burst.y }}>
                    {[
                        { tx: '-38px', ty: '-36px', c: '#c084fc' },
                        { tx: '38px', ty: '-34px', c: '#ec4899' },
                        { tx: '-44px', ty: '14px', c: '#38bdf8' },
                        { tx: '44px', ty: '18px', c: '#a855f7' },
                        { tx: '0px', ty: '-48px', c: '#f472b6' },
                        { tx: '18px', ty: '36px', c: '#22d3ee' },
                        { tx: '-20px', ty: '34px', c: '#f59e0b' },
                    ].map((p, i) => (
                        <span key={i} className="l3-sparkle-dot" style={{ '--tx': p.tx, '--ty': p.ty, background: p.c }} />
                    ))}
                </div>
            ))}

            {/* Header */}
            <header className={`l3-header ${scrolled ? 'scrolled' : ''}`}>
                <div className="l3-container l3-header-inner">
                    <Link href={isLoggedIn ? '/home' : '/login'} className="l3-brand">
                        {logoUrl ? <img src={logoUrl} alt={siteTitle} /> : <span>{siteTitle}</span>}
                    </Link>

                    <nav className="l3-nav">
                        <button type="button" onClick={() => scrollToSection('home')} className="l3-nav-link">Trang Chủ</button>
                        <button type="button" onClick={() => scrollToSection('services')} className="l3-nav-link">Dịch vụ</button>
                        <button type="button" onClick={() => scrollToSection('about')} className="l3-nav-link">Về chúng tôi</button>
                        <button type="button" onClick={() => scrollToSection('reviews')} className="l3-nav-link">Đánh giá</button>
                        <button type="button" onClick={() => scrollToSection('faq')} className="l3-nav-link">FAQ</button>
                    </nav>

                    <div className="l3-nav-actions">
                        {isLoggedIn ? (
                            <Link href="/home" className="l3-btn-neon l3-ripple-host" onClick={(e) => triggerRipple(e, 'rgba(255,255,255,0.35)')}>
                                <i className="ti ti-layout-dashboard me-1"></i> Vào hệ thống
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" className="l3-btn-outline l3-ripple-host" onClick={(e) => triggerRipple(e)}>
                                    Đăng nhập
                                </Link>
                                <Link href="/register" className="l3-btn-neon l3-ripple-host" onClick={(e) => triggerRipple(e, 'rgba(255,255,255,0.35)')}>
                                    Đăng ký ngay
                                </Link>
                            </>
                        )}
                    </div>

                    <button type="button" className="l3-mobile-btn" aria-label="Mở menu" onClick={() => setMenuOpen(true)}>
                        <i className="ti ti-menu-2"></i>
                    </button>
                </div>
            </header>

            {/* Mobile Drawer */}
            {menuOpen && (
                <>
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 199 }} onClick={() => setMenuOpen(false)} />
                    <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 280, background: '#18181b', borderLeft: '1px solid rgba(192,132,252,0.25)', zIndex: 200, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div className="d-flex justify-content-between align-items-center pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                            <span className="fw-bold fs-18 text-white">{siteTitle}</span>
                            <button type="button" className="btn btn-sm btn-dark" onClick={() => setMenuOpen(false)}>
                                <i className="ti ti-x fs-18"></i>
                            </button>
                        </div>
                        <button type="button" onClick={() => scrollToSection('home')} className="btn btn-dark text-start fw-medium">Trang Chủ</button>
                        <button type="button" onClick={() => scrollToSection('services')} className="btn btn-dark text-start fw-medium">Dịch vụ</button>
                        <button type="button" onClick={() => scrollToSection('about')} className="btn btn-dark text-start fw-medium">Về chúng tôi</button>
                        <button type="button" onClick={() => scrollToSection('reviews')} className="btn btn-dark text-start fw-medium">Đánh giá</button>
                        <hr style={{ borderColor: 'rgba(255,255,255,0.1)' }} className="my-1" />
                        {isLoggedIn ? (
                            <Link href="/home" className="l3-btn-neon text-center">Vào hệ thống</Link>
                        ) : (
                            <>
                                <Link href="/login" className="l3-btn-outline text-center">Đăng nhập</Link>
                                <Link href="/register" className="l3-btn-neon text-center">Đăng ký tài khoản</Link>
                            </>
                        )}
                    </div>
                </>
            )}

            {/* Hero Section (Same 2 images from Landing 1, Dark Neon Theme) */}
            <section className="l3-hero" id="home">
                <HeroSocialFloating />
                <div className="l3-container l3-hero-grid">
                    <div>
                        <div className="l3-hero-badge">
                            <i className="ti ti-sparkles"></i>
                            <span>Nền tảng SMM tự động 24/7 thế hệ mới</span>
                        </div>
                        <h1 className="l3-hero-title">
                            Website cung cấp dịch vụ mạng xã hội đa kênh
                        </h1>
                        <p className="l3-hero-text">
                            Hệ thống chuyên cung cấp các tương tác Mạng xã hội như Facebook, Instagram, TikTok, YouTube, Telegram... với tốc độ nhanh, ổn định và chi phí tối ưu nhất.
                        </p>
                        <div className="l3-hero-cta">
                            <Link
                                href={isLoggedIn ? '/home' : '/login'}
                                className="l3-cta-primary l3-ripple-host"
                                onClick={(e) => triggerRipple(e, 'rgba(255,255,255,0.4)')}
                            >
                                <i className="ti ti-rocket"></i>
                                <span>{isLoggedIn ? 'Vào bảng điều khiển' : 'Bắt đầu ngay'}</span>
                            </Link>
                            {!isLoggedIn && (
                                <Link
                                    href="/register"
                                    className="l3-cta-secondary l3-ripple-host"
                                    onClick={(e) => triggerRipple(e, 'rgba(192,132,252,0.3)')}
                                >
                                    <i className="ti ti-user-plus"></i>
                                    <span>Tạo tài khoản miễn phí</span>
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="l3-float">
                        <img
                            src="https://s3.ap-northeast-1.amazonaws.com/h.files/images/1726857652835_tCaMVltXYq.png"
                            alt="hero-banner"
                            width="694"
                            height="529"
                            style={{ width: '100%', height: 'auto', display: 'block' }}
                        />
                    </div>
                </div>
            </section>

            {/* Services Section */}
            <section className="l3-section" id="services" ref={servicesRef}>
                <div className="l3-container">
                    <div className="l3-section-head">
                        <h2 className="l3-section-title l3-underline l3-underline-center">
                            Hệ Sinh Thái Dịch Vụ Đa Nền Tảng
                        </h2>
                        <p className="l3-section-sub">
                            Bấm vào từng nền tảng để xem chi tiết các gói dịch vụ tăng tương tác nổi bật.
                        </p>
                    </div>

                    <div className="l3-platforms-grid">
                        {platforms.map((p, i) => (
                            <div
                                key={i}
                                className={`l3-platform-card l3-ripple-host ${servicesVisible ? 'revealed' : ''}`}
                                style={{ transitionDelay: servicesVisible ? `${i * 60}ms` : '0ms' }}
                                onClick={(e) => {
                                    triggerRipple(e, 'rgba(168, 85, 247, 0.3)');
                                    setTimeout(() => setSelectedPlatform(p), 120);
                                }}
                            >
                                <div className="l3-platform-icon" style={{ background: p.bg, color: p.color }}>
                                    <i className={p.icon}></i>
                                </div>
                                <h3>
                                    <span>{p.name}</span>
                                    <i className="ti ti-arrow-right" style={{ fontSize: 16, color: '#c084fc' }}></i>
                                </h3>
                                <p>{p.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About & Stats Section */}
            <section className="l3-section l3-section-alt" id="about" ref={statsRef}>
                <div className="l3-container">
                    <div className="l3-about-grid">
                        <div className="l3-float">
                            <img
                                src="https://s3.ap-northeast-1.amazonaws.com/h.files/images/1726857424772_afwcNP6Ate.png"
                                alt="about banner"
                                width="700"
                                height="532"
                                loading="lazy"
                                style={{ width: '100%', height: 'auto', display: 'block' }}
                            />
                        </div>

                        <div>
                            <h2 className="l3-section-title l3-underline" style={{ marginBottom: 22 }}>
                                Vì Sao Nên Chọn Dịch Vụ Của Chúng Tôi ?
                            </h2>
                            <p className="l3-about-text">
                                Chúng tôi tự hào là một trong những hệ thống cung cấp dịch vụ về nền tảng mạng xã hội Online hàng đầu Việt Nam. Chúng tôi luôn là đối tác lớn mạnh của Cá nhân, Kinh doanh online, Công ty, Ca sĩ, Doanh nghiệp.
                            </p>
                            <p className="l3-about-text">
                                Với đội ngũ nhân viên chuyên nghiệp, chúng tôi cam kết sẽ đem lại cho Quý Khách những dịch vụ chất lượng đáp ứng đầy đủ nhu cầu của khách hàng khi kinh doanh phát triển trên internet.
                            </p>

                            <div className="l3-stats-grid">
                                {statItems.map((st, idx) => (
                                    <div
                                        key={idx}
                                        className="l3-stat-card l3-ripple-host"
                                        style={{ '--stat-color': st.color }}
                                        onClick={(e) => triggerSparkleBurst(e, idx)}
                                    >
                                        <p className="l3-stat-num">{st.value.toLocaleString('en-US')}+</p>
                                        <p className="l3-stat-label">{st.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="l3-features-grid">
                        {features.map((f, i) => {
                            const isActive = activeFeature === i;
                            return (
                                <div
                                    key={i}
                                    className={`l3-feature-card l3-ripple-host ${isActive ? 'active' : ''}`}
                                    onClick={(e) => {
                                        triggerRipple(e, 'rgba(168, 85, 247, 0.28)');
                                        setActiveFeature(isActive ? -1 : i);
                                    }}
                                >
                                    <div className="l3-feature-icon">
                                        <i className={f.icon}></i>
                                    </div>
                                    <h4>
                                        <span>{f.title}</span>
                                        <i
                                            className={`ti ${isActive ? 'ti-circle-check-filled' : 'ti-chevron-down'}`}
                                            style={{ fontSize: 16, color: isActive ? '#ec4899' : '#71717a' }}
                                        ></i>
                                    </h4>
                                    <p>{f.desc}</p>
                                    {isActive && <div className="l3-feature-extra">{f.extra}</div>}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Reviews Section */}
            <section className="l3-section" id="reviews">
                <div className="l3-container">
                    <div className="l3-section-head">
                        <h2 className="l3-section-title l3-underline l3-underline-center">
                            Đánh Giá Từ Khách Hàng
                        </h2>
                        <p className="l3-section-sub">
                            Hàng nghìn khách hàng, shop online và đại lý tin tưởng sử dụng hệ thống mỗi ngày.
                        </p>
                    </div>

                    <div className="l3-rating-banner">
                        <div className="d-flex align-items-center gap-3">
                            <div style={{ fontSize: 42, fontWeight: 800, color: '#ffffff', lineHeight: 1 }}>{avgRating}</div>
                            <div>
                                <div className="d-flex gap-1" style={{ color: '#f59e0b', fontSize: 16 }}>
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <i key={s} className="ti ti-star-filled"></i>
                                    ))}
                                </div>
                                <div style={{ fontSize: 13.5, color: '#d4d4d8', marginTop: 4, fontWeight: 600 }}>
                                    Dựa trên {(2480 + reviews.length).toLocaleString('en-US')}+ đánh giá xác thực
                                </div>
                            </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                            {[
                                { icon: 'ti ti-bolt', iconColor: '#c084fc', label: 'Tốc độ 4.9' },
                                { icon: 'ti ti-coin', iconColor: '#34d399', label: 'Giá cả 5.0' },
                                { icon: 'ti ti-headset', iconColor: '#f472b6', label: 'Hỗ trợ 4.9' },
                            ].map((p, idx) => (
                                <span key={idx} className="l3-rating-pill">
                                    <i className={p.icon} style={{ color: p.iconColor }}></i>
                                    <span>{p.label}</span>
                                    <i className="ti ti-star-filled" style={{ color: '#f59e0b', fontSize: 13 }}></i>
                                </span>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="l3-btn-neon l3-ripple-host border-0"
                            style={{ cursor: 'pointer' }}
                            onClick={(e) => {
                                triggerRipple(e, 'rgba(255,255,255,0.35)');
                                setShowReviewModal(true);
                            }}
                        >
                            <i className="ti ti-edit me-1"></i> Viết đánh giá
                        </button>
                    </div>

                    <div className="l3-reviews-grid">
                        {reviews.map((rev) => (
                            <div
                                key={rev.id}
                                className="l3-review-card l3-ripple-host"
                                onClick={(e) => triggerRipple(e, 'rgba(168, 85, 247, 0.2)')}
                            >
                                <div>
                                    <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                                        <div className="d-flex align-items-center gap-2">
                                            <div style={{ width: 44, height: 44, borderRadius: 12, background: rev.avatarBg, color: '#fff', fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {rev.avatar}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 700, fontSize: 14.5, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 5 }}>
                                                    <span>{rev.name}</span>
                                                    <i className="ti ti-rosette-discount-check-filled" style={{ fontSize: 15, color: '#c084fc' }}></i>
                                                </div>
                                                <div style={{ fontSize: 12.5, color: '#a1a1aa' }}>{rev.role}</div>
                                            </div>
                                        </div>
                                        <span style={{ background: 'rgba(168, 85, 247, 0.16)', color: '#e9d5ff', fontSize: 11.5, fontWeight: 700, padding: '4px 10px', borderRadius: 999 }}>
                                            {rev.platform}
                                        </span>
                                    </div>

                                    <div className="d-flex gap-1 mb-2" style={{ fontSize: 14 }}>
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <i key={s} className={s <= rev.rating ? 'ti ti-star-filled' : 'ti ti-star'} style={{ color: s <= rev.rating ? '#f59e0b' : '#3f3f46' }}></i>
                                        ))}
                                    </div>

                                    <p style={{ fontSize: 14, lineHeight: 1.65, color: '#d4d4d8', margin: 0 }}>“{rev.content}”</p>
                                </div>

                                <div className="d-flex align-items-center justify-content-between pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 12.5, color: '#71717a' }}>
                                    <span>{rev.date}</span>
                                    <button
                                        type="button"
                                        className={`l3-like-btn l3-ripple-host ${rev.liked ? 'liked' : ''}`}
                                        onClick={(e) => handleToggleReviewLike(e, rev.id)}
                                    >
                                        <i className={rev.liked ? 'ti ti-thumb-up-filled' : 'ti ti-thumb-up'}></i>
                                        <span>Hữu ích ({rev.likes})</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Platform Modal */}
            {selectedPlatform && (
                <div className="l3-modal-backdrop" onClick={() => setSelectedPlatform(null)}>
                    <div className="l3-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <div className="d-flex align-items-center gap-3">
                                <div style={{ width: 48, height: 48, borderRadius: 14, background: selectedPlatform.bg, color: selectedPlatform.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                                    <i className={selectedPlatform.icon}></i>
                                </div>
                                <div>
                                    <h4 className="mb-0 fw-bold text-white" style={{ fontSize: 20 }}>Dịch vụ {selectedPlatform.name}</h4>
                                    <span style={{ fontSize: 13, color: '#a1a1aa' }}>Tự động 24/7 • Giá gốc</span>
                                </div>
                            </div>
                            <button type="button" className="btn btn-sm btn-dark rounded-circle" style={{ width: 32, height: 32 }} onClick={() => setSelectedPlatform(null)}>
                                <i className="ti ti-x"></i>
                            </button>
                        </div>

                        <div className="d-flex flex-column gap-2 my-3">
                            {selectedPlatform.highlights.map((h, idx) => (
                                <div key={idx} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 14px', fontSize: 14, color: '#e4e4e7', display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <i className="ti ti-circle-check-filled" style={{ color: '#c084fc', fontSize: 18 }}></i>
                                    <span>{h}</span>
                                </div>
                            ))}
                        </div>

                        <Link
                            href={isLoggedIn ? '/home' : '/login'}
                            className="l3-cta-primary l3-ripple-host w-100 justify-content-center mt-3"
                            style={{ padding: '12px 18px', fontSize: 14.5 }}
                            onClick={(e) => triggerRipple(e, 'rgba(255,255,255,0.35)')}
                        >
                            <span>{isLoggedIn ? 'Đặt đơn ngay' : 'Đăng nhập để sử dụng'}</span>
                            <i className="ti ti-arrow-right"></i>
                        </Link>
                    </div>
                </div>
            )}

            {/* Write Review Modal */}
            {showReviewModal && (
                <div className="l3-modal-backdrop" onClick={() => setShowReviewModal(false)}>
                    <div className="l3-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <div>
                                <h4 className="mb-0 fw-bold text-white" style={{ fontSize: 19 }}>Gửi đánh giá dịch vụ</h4>
                                <span style={{ fontSize: 13, color: '#a1a1aa' }}>Chia sẻ trải nghiệm thực tế của bạn</span>
                            </div>
                            <button type="button" className="btn btn-sm btn-dark rounded-circle" style={{ width: 32, height: 32 }} onClick={() => setShowReviewModal(false)}>
                                <i className="ti ti-x"></i>
                            </button>
                        </div>

                        <form onSubmit={handleSubmitReview}>
                            <div className="mb-3 text-center py-2" style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12 }}>
                                {[1, 2, 3, 4, 5].map((star) => {
                                    const filled = star <= (reviewHoverStar || newReview.rating);
                                    return (
                                        <button
                                            key={star}
                                            type="button"
                                            style={{ background: 'none', border: 'none', fontSize: 28, cursor: 'pointer' }}
                                            onMouseEnter={() => setReviewHoverStar(star)}
                                            onMouseLeave={() => setReviewHoverStar(0)}
                                            onClick={() => setNewReview((prev) => ({ ...prev, rating: star }))}
                                        >
                                            <i className={filled ? 'ti ti-star-filled' : 'ti ti-star'} style={{ color: filled ? '#f59e0b' : '#52525b' }}></i>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold text-light" style={{ fontSize: 13.5 }}>Tên hiển thị</label>
                                <input type="text" className="form-control l3-dark-input" placeholder="Ví dụ: Nguyễn Văn A" value={newReview.name} onChange={(e) => setNewReview((prev) => ({ ...prev, name: e.target.value }))} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold text-light" style={{ fontSize: 13.5 }}>Dịch vụ đã sử dụng</label>
                                <select className="form-select l3-dark-input" value={newReview.platform} onChange={(e) => setNewReview((prev) => ({ ...prev, platform: e.target.value }))}>
                                    <option value="Facebook">Facebook</option>
                                    <option value="TikTok">TikTok</option>
                                    <option value="Instagram">Instagram</option>
                                    <option value="YouTube">YouTube</option>
                                    <option value="Telegram">Telegram</option>
                                    <option value="Đại lý API">Đại lý API</option>
                                </select>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold text-light" style={{ fontSize: 13.5 }}>Nội dung đánh giá</label>
                                <textarea className="form-control l3-dark-input" rows={3} placeholder="Nhập cảm nhận của bạn..." value={newReview.content} onChange={(e) => setNewReview((prev) => ({ ...prev, content: e.target.value }))} required />
                            </div>
                            <button type="submit" className="l3-cta-primary w-100 justify-content-center border-0" style={{ padding: '12px 18px', fontSize: 14.5 }}>
                                <i className="ti ti-send"></i>
                                <span>Đăng đánh giá ngay</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {reviewSuccessToast && (
                <div className="l3-toast">
                    <i className="ti ti-circle-check-filled fs-18"></i>
                    <span>Cảm ơn bạn đã gửi đánh giá!</span>
                </div>
            )}

            {/* Ambient Snowfall & Floating Social Icons */}
            <LandingAmbientEffects theme="neon" />

            {/* FAQ Section */}
            <LandingFaqSection theme="neon" isLoggedIn={isLoggedIn} />

            {/* Footer */}
            <footer className="l3-footer">
                <div className="l3-container">
                    <p className="mb-0">
                        Copyright © {new Date().getFullYear()} <strong>{host || siteTitle}</strong>. All rights reserved.
                    </p>
                </div>
            </footer>

            {/* Go To Top */}
            <a
                href="#top"
                className={`l3-go-top l3-ripple-host ${scrolled ? 'visible' : ''}`}
                aria-label="Lên đầu trang"
                onClick={(e) => {
                    e.preventDefault();
                    triggerRipple(e, 'rgba(255,255,255,0.4)');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
            >
                <i className="ti ti-arrow-up"></i>
            </a>
        </div>
    );
}

