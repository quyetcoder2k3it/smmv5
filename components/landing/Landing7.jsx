"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Code2,
  CreditCard,
  Flame,
  Globe,
  Headphones,
  Heart,
  Menu,
  MessageCircle,
  Play,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
} from "lucide-react";

const PLATFORMS = [
  {
    id: "instagram",
    name: "Instagram",
    color: "#e1306c",
    rate: "$0.45",
    speed: "1–5 mins",
    warranty: "60-Day Refill",
    services: [
      "Instagram Real Followers",
      "Instagram Reels Views",
      "Instagram Post Likes",
      "Instagram Story Views",
      "Instagram Saves & Shares",
      "Instagram Custom Comments",
    ],
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#111827",
    rate: "$0.25",
    speed: "Instant",
    warranty: "30-Day Refill",
    services: [
      "TikTok Viral Video Views",
      "TikTok Followers",
      "TikTok Video Likes",
      "TikTok Live Viewers",
      "TikTok Saves & Favorites",
      "TikTok Shares",
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#ff0000",
    rate: "$1.20",
    speed: "Steady",
    warranty: "90-Day Refill",
    services: [
      "YouTube High-Retention Views",
      "YouTube Subscribers",
      "YouTube 4000h Watch Time",
      "YouTube Shorts Views",
      "YouTube Likes & Comments",
      "YouTube Live Stream Views",
    ],
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877f2",
    rate: "$0.60",
    speed: "1–5 mins",
    warranty: "30-Day Refill",
    services: [
      "Facebook Page Likes & Followers",
      "Facebook Profile Followers",
      "Facebook Post Likes & Reactions",
      "Facebook Live Stream Views",
      "Facebook Reels & Video Views",
      "Facebook Group Members",
    ],
  },
  {
    id: "telegram",
    name: "Telegram",
    color: "#2aabee",
    rate: "$0.55",
    speed: "Instant",
    warranty: "Non-Drop",
    services: [
      "Telegram Channel Members",
      "Telegram Group Members",
      "Telegram Premium Members",
      "Telegram Post Views",
      "Telegram Channel Boosts",
      "Telegram Emoji Reactions",
    ],
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    color: "#0f172a",
    rate: "$0.80",
    speed: "2–8 mins",
    warranty: "30-Day Refill",
    services: [
      "X (Twitter) Followers",
      "X (Twitter) Likes",
      "X (Twitter) Retweets",
      "X (Twitter) Tweet Views",
      "X (Twitter) Impressions",
      "X (Twitter) Space Listeners",
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    color: "#1db954",
    rate: "$0.75",
    speed: "10–30 mins",
    warranty: "Lifetime",
    services: [
      "Spotify Track Plays",
      "Spotify Monthly Listeners",
      "Spotify Artist Followers",
      "Spotify Playlist Plays",
      "Spotify Album Plays",
      "Spotify Podcast Plays",
    ],
  },
  {
    id: "discord",
    name: "Discord",
    color: "#5865f2",
    rate: "$1.50",
    speed: "5–15 mins",
    warranty: "30-Day Refill",
    services: [
      "Discord Online Members",
      "Discord Offline Members",
      "Discord Server Boosts",
      "Discord Message Reactions",
      "Discord Community Growth",
      "Discord Friend Requests",
    ],
  },
];

function PlatformIcon({ id, className = "size-5" }) {
  switch (id) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07-3.2 0-3.58-.01-4.85-.07-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85 0-3.2.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84ZM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm6.41-11.85a1.44 1.44 0 1 0 1.44 1.44 1.44 1.44 0 0 0-1.44-1.44Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.54 12 3.54 12 3.54s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
        </svg>
      );
    case "telegram":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M11.94 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0h-.06Zm4.96 7.22c.1-.01.32.02.47.14a.5.5 0 0 1 .17.33c.02.09.04.29.02.46-.18 1.9-.96 6.5-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.06-1.23-.46-1.9-.9-1.06-.7-1.65-1.13-2.68-1.8-1.18-.78-.41-1.21.26-1.91.18-.18 3.25-2.98 3.31-3.23a.24.24 0 0 0-.06-.21.27.27 0 0 0-.25-.03c-.11.03-1.79 1.14-5.06 3.35-.48.33-.91.49-1.3.48-.43-.01-1.25-.24-1.86-.44-.75-.24-1.35-.37-1.3-.79.03-.22.33-.44.89-.67 3.5-1.52 5.83-2.53 7-3.02 3.33-1.39 4.02-1.63 4.48-1.64Z" />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "spotify":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.52 17.34c-.24.36-.66.48-1.02.24-2.82-1.74-6.36-2.1-10.56-1.14-.42.12-.78-.18-.9-.54-.12-.42.18-.78.54-.9 4.56-1.02 8.52-.6 11.64 1.32.42.18.48.66.3 1.02zm1.44-3.3c-.3.42-.84.6-1.26.3-3.24-1.98-8.16-2.58-11.94-1.38-.48.12-1.02-.12-1.14-.6-.12-.48.12-1.02.6-1.14 4.38-1.32 9.78-.66 13.5 1.62.36.18.54.78.24 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.3c-.6.18-1.2-.18-1.38-.72-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.72 1.62.54.3.72 1.02.42 1.56-.3.42-1.02.6-1.56.3z" />
        </svg>
      );
    case "discord":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04A19.74 19.74 0 0 0 3.68 4.37a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01c.12.1.25.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.23 2a.08.08 0 0 0 .08.03 19.83 19.83 0 0 0 6-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
        </svg>
      );
    default:
      return <Globe className={className} />;
  }
}

function SunsetPaymentBar() {
  const pill =
    "inline-flex items-center gap-1.5 rounded-full border border-rose-200/70 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs";
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <span className={pill}>
        <svg viewBox="0 0 36 12" className="h-3 w-auto" aria-hidden="true">
          <text x="0" y="10.5" fill="#1a1f71" fontFamily="system-ui, sans-serif" fontWeight="900" fontStyle="italic" fontSize="12">
            VISA
          </text>
        </svg>
      </span>
      <span className={pill}>
        <svg viewBox="0 0 28 18" className="h-3.5 w-auto" aria-hidden="true">
          <circle cx="10" cy="9" r="7" fill="#eb001b" />
          <circle cx="18" cy="9" r="7" fill="#f79e1b" fillOpacity="0.9" />
        </svg>
        <span>Mastercard</span>
      </span>
      <span className={pill}>
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" aria-hidden="true">
          <path d="M7.5 20.5 9.2 9.2h4.9c2.5 0 4-1.3 4.4-3.7.4-2.1-.9-3.5-3.4-3.5H7.8L5 19.5h2.5Z" fill="#0070ba" />
          <path d="M10 21.5 11.4 12h4c2.1 0 3.4-1 3.8-3 .3-1.6-.6-2.8-2.6-2.8H10.3L8 21.5h2Z" fill="#003087" fillOpacity="0.75" />
        </svg>
        <span>PayPal</span>
      </span>
      <span className={pill}>
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#26a17b" />
          <path d="M7 7h10v2.2h-3.8v1.6c2.6.15 4.5.7 4.5 1.35s-1.9 1.2-4.5 1.35V18h-2.4v-4.5c-2.6-.15-4.5-.7-4.5-1.35s1.9-1.2 4.5-1.35V9.2H7V7Z" fill="#fff" />
        </svg>
        <span>USDT</span>
      </span>
      <span className={pill}>
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#f7931a" />
          <path d="M15.4 10.6c.2-1.4-.9-2.2-2.4-2.7l.5-1.9-1.2-.3-.5 1.8-.9-.2.5-1.8-1.2-.3-.5 1.9-2.4-.6-.3 1.3s.9.2.9.2c.5.1.6.4.6.7l-1.4 5.5c-.1.2-.3.5-.8.4l-.9-.2-.6 1.4 2.3.6-.5 1.9 1.2.3.5-1.9.9.2-.5 1.9 1.2.3.5-1.9c2 .4 3.5.2 4.1-1.6.5-1.4 0-2.3-1-2.8.8-.2 1.3-.7 1.5-1.9Zm-2.7 3.7c-.4 1.4-2.8.7-3.6.5l.6-2.6c.8.2 3.4.6 3 2.1Zm.4-3.7c-.3 1.3-2.3.6-3 .5l.6-2.3c.7.2 2.8.5 2.4 1.8Z" fill="#fff" />
        </svg>
        <span>BTC</span>
      </span>
      <span className={pill}>
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
          <path d="M12 2 6.5 7.5l2 2L12 6l3.5 3.5 2-2L12 2Zm-7.5 7.5L2.5 11.5l2 2 2-2-2-2Zm15 0-2 2 2 2 2-2-2-2ZM12 9.5 9.5 12 12 14.5 14.5 12 12 9.5Zm-3.5 5-2 2L12 22l5.5-5.5-2-2L12 18l-3.5-3.5Z" fill="#f0b90b" />
        </svg>
        <span>Binance</span>
      </span>
      <span className={pill}>
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="#e11d48" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 19h2" />
        </svg>
        <span>QR / Bank</span>
      </span>
    </div>
  );
}

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    gradient: "from-rose-500 to-pink-500",
    title: "No Password Ever",
    desc: "Just paste your public post, reel, or profile link. Your social credentials remain 100% private.",
  },
  {
    icon: CreditCard,
    gradient: "from-orange-500 to-amber-500",
    title: "Instant 24/7 Top-Up",
    desc: "Automated deposits via Visa, Mastercard, PayPal, Crypto, and QR/Bank credit within seconds.",
  },
  {
    icon: RefreshCw,
    gradient: "from-violet-500 to-indigo-500",
    title: "Auto-Refill Protection",
    desc: "Keep your numbers strong with 30 to 90-day refill guarantees and automatic partial refunds.",
  },
  {
    icon: Code2,
    gradient: "from-fuchsia-500 to-purple-600",
    title: "Agency & Reseller API v2",
    desc: "Automate high-volume orders with JSON API v2 endpoints and unlock automatic wholesale tiers.",
  },
];

const STEPS = [
  { num: "01", title: "Sign Up Free", desc: "Create your creator account in 15 seconds with zero upfront commitment." },
  { num: "02", title: "Add Funds", desc: "Top up securely 24/7 via cards, crypto, PayPal, or instant bank QR." },
  { num: "03", title: "Go Viral", desc: "Pick a package, paste your link, and watch live engagement roll in." },
];

const CREATOR_REVIEWS = [
  {
    name: "Sofia Laurent",
    role: "Lifestyle Creator • 480K",
    badge: "+380K Reels Views",
    quote:
      "My new reels get immediate momentum within minutes of posting. Super intuitive dashboard and reliable refill support.",
  },
  {
    name: "Jake Rivera",
    role: "YouTube & Shorts Producer",
    badge: "+95K Subscribers",
    quote:
      "Clear speed estimates, zero password risk, and instant deposits. Easily the cleanest SMM panel I have used.",
  },
  {
    name: "Naomi Chen",
    role: "Social Media Agency Lead",
    badge: "+52K Client Orders",
    quote:
      "We manage 30+ brand accounts through API v2 here. Fast ticket responses and consistent retention across every platform.",
  },
];

const FAQS = [
  {
    q: "Is it safe to boost my creator accounts here?",
    a: "Yes. We never ask for passwords or login access — only public URLs. Our servers follow gradual, natural delivery curves.",
  },
  {
    q: "How quickly do orders start after I submit?",
    a: "Most services start automatically within 1 to 10 minutes. Each server clearly lists its start time, daily speed, and refill period.",
  },
  {
    q: "Which payment methods can I use?",
    a: "You can fund your wallet 24/7 using Visa, Mastercard, PayPal, USDT, Bitcoin, Binance Pay, or Instant Bank / QR.",
  },
  {
    q: "What if an order drops or doesn't complete?",
    a: "Refill-covered servers allow one-click replacement directly in Order History, and any undelivered portion is refunded automatically.",
  },
];

function formatNumber(n) {
  const num = Number(n || 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-US");
}

export default function Landing7({ host = "", stats = {}, site = {}, isLoggedIn = false }) {
  const siteName = site?.name || site?.title || host || "SMM Panel";
  const logoUrl = site?.logo || "";
  const supportUrl =
    site?.telegram || site?.zalo || site?.facebook || (isLoggedIn ? "/tickets" : "/login");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activePlatformId, setActivePlatformId] = useState("instagram");
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activePlatform = useMemo(
    () => PLATFORMS.find((p) => p.id === activePlatformId) || PLATFORMS[0],
    [activePlatformId]
  );

  return (
    <div className="min-h-screen bg-[#fffafb] text-slate-900 antialiased selection:bg-rose-500 selection:text-white">
      <style jsx global>{`
        @keyframes l7-bob {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
          50% { transform: translate3d(4px, -11px, 0) rotate(3deg); }
        }
        .l7-b1 { animation: l7-bob 5.5s ease-in-out infinite; }
        .l7-b2 { animation: l7-bob 6.5s ease-in-out infinite; animation-delay: 0.9s; }
      `}</style>

      {/* SUNSET TRANSLUCENT HEADER */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
          scrolled
            ? "border-b border-rose-100 bg-white/90 backdrop-blur-lg py-3 shadow-xs"
            : "bg-transparent py-4"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={siteName}
                className="h-8 w-auto max-w-[160px] object-contain"
              />
            ) : (
              <>
                <span className="flex size-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#ff3d77] via-[#ff7b00] to-[#6366f1] text-sm font-black text-white shadow-md shadow-rose-500/25">
                  {siteName.slice(0, 1).toUpperCase()}
                </span>
                <span className="text-base font-extrabold tracking-tight text-slate-900">
                  {siteName}
                </span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <a href="#hub" className="hover:text-rose-600 transition">
              Services
            </a>
            <a href="#highlights" className="hover:text-rose-600 transition">
              Features
            </a>
            <a href="#steps" className="hover:text-rose-600 transition">
              How It Works
            </a>
            <a href="#faq" className="hover:text-rose-600 transition">
              FAQ
            </a>
            <Link href="/services" className="hover:text-rose-600 transition">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {!isLoggedIn && (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50 transition"
              >
                Sign in
              </Link>
            )}
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ff3d77] via-[#ff6b35] to-[#ff8a00] px-4 py-2 text-sm font-bold text-white shadow-md shadow-rose-500/25 transition hover:brightness-105"
            >
              {isLoggedIn ? "Dashboard" : "Start Growing"}
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex md:hidden size-9 items-center justify-center rounded-full border border-rose-200 bg-white text-slate-700"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-rose-100 bg-white px-4 py-4 space-y-1 shadow-lg">
            {[
              { label: "Services", href: "#hub" },
              { label: "Features", href: "#highlights" },
              { label: "How It Works", href: "#steps" },
              { label: "FAQ", href: "#faq" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-rose-50"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-rose-50"
            >
              Full Price List
            </Link>
            {!isLoggedIn && (
              <div className="pt-3 mt-2 border-t border-rose-100 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="flex items-center justify-center rounded-xl border border-rose-200 py-2.5 text-sm font-semibold text-slate-800"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="flex items-center justify-center rounded-xl bg-gradient-to-r from-[#ff3d77] to-[#ff8a00] py-2.5 text-sm font-bold text-white"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main>
        {/* SUNSET CREATOR HERO */}
        <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
          {/* Warm Sunset Orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/4 h-[380px] w-[380px] rounded-full bg-rose-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 right-1/4 h-[360px] w-[360px] rounded-full bg-amber-300/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[260px] w-[480px] rounded-full bg-indigo-400/15 blur-3xl"
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-4 py-1.5 text-xs font-bold text-rose-600 shadow-2xs">
              <Flame className="size-3.5 text-orange-500" />
              <span>Built for Creators, Influencers &amp; Modern Brands</span>
            </div>

            <h1 className="mx-auto mt-6 max-w-4xl text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
              Turn Every Post Into a{" "}
              <span className="bg-gradient-to-r from-[#ff3d77] via-[#ff7b00] to-[#6366f1] bg-clip-text text-transparent">
                Viral Moment.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              Accelerate your reach on Instagram, TikTok, YouTube, Facebook, Telegram, and 25+
              networks with <strong className="text-slate-900">{siteName}</strong> — instant
              automated delivery, high retention, and zero password required.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={isLoggedIn ? "/new" : "/register"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#ff3d77] via-[#ff6b35] to-[#ff8a00] px-7 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-105"
              >
                {isLoggedIn ? "Place New Order" : "Create Free Account"}
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-rose-200 bg-white px-7 text-sm font-bold text-slate-800 shadow-2xs transition hover:border-rose-300 hover:bg-rose-50/40"
              >
                Explore All Prices
              </Link>
            </div>

            {/* CREATOR GROWTH CARD DECK */}
            <div className="relative mx-auto mt-14 grid max-w-4xl grid-cols-1 md:grid-cols-3 gap-5 text-left">
              <div className="l7-b1 rounded-3xl border border-rose-100 bg-white p-5 shadow-[0_20px_50px_-15px_rgba(225,48,108,0.16)]">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white">
                    <PlatformIcon id="instagram" className="size-5" />
                  </span>
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600">
                    ↗ +18.5K
                  </span>
                </div>
                <p className="mt-4 text-xs font-semibold text-slate-400">Instagram Growth</p>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">Real Followers &amp; Reels</p>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                  <Heart className="size-3.5 fill-rose-500 text-rose-500" />
                  <span>60-Day Auto Refill</span>
                </div>
              </div>

              <div className="l7-b2 rounded-3xl border border-orange-100 bg-white p-5 shadow-[0_20px_50px_-15px_rgba(255,123,0,0.16)]">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#06b6d4] text-white">
                    <PlatformIcon id="tiktok" className="size-5" />
                  </span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                    ↗ +240K
                  </span>
                </div>
                <p className="mt-4 text-xs font-semibold text-slate-400">TikTok Momentum</p>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">For You Views &amp; Likes</p>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-orange-600 font-semibold">
                  <Play className="size-3.5 fill-orange-500 text-orange-500" />
                  <span>Instant 1-Min Start</span>
                </div>
              </div>

              <div className="l7-b1 rounded-3xl border border-indigo-100 bg-white p-5 shadow-[0_20px_50px_-15px_rgba(99,102,241,0.16)]">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff0000] to-[#dc2626] text-white">
                    <PlatformIcon id="youtube" className="size-5" />
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-600">
                    ↗ +42K hrs
                  </span>
                </div>
                <p className="mt-4 text-xs font-semibold text-slate-400">YouTube Monetization</p>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">Watch Time &amp; Subs</p>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-indigo-600 font-semibold">
                  <Users className="size-3.5" />
                  <span>90-Day Guarantee</span>
                </div>
              </div>
            </div>

            {/* STATS + PAYMENTS BAR */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-600">
              <span>
                <strong className="text-slate-900">{formatNumber(stats?.orders || 109168)}+</strong>{" "}
                Orders Completed
              </span>
              <span className="text-rose-200">•</span>
              <span>
                <strong className="text-slate-900">{formatNumber(stats?.users || 4339)}+</strong>{" "}
                Happy Creators
              </span>
              <span className="text-rose-200">•</span>
              <span>
                <strong className="text-slate-900">{formatNumber(stats?.partners || 168)}+</strong>{" "}
                Agency Partners
              </span>
            </div>

            <div className="mt-7">
              <SunsetPaymentBar />
            </div>
          </div>
        </section>

        {/* INTERACTIVE CREATOR SERVICE HUB */}
        <section id="hub" className="border-y border-rose-100 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">
                Creator Service Hub
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Pick Your Platform &amp; Boost Instantly
              </h2>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
              {PLATFORMS.map((p) => {
                const selected = p.id === activePlatform.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePlatformId(p.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                      selected
                        ? "border-transparent bg-gradient-to-r from-[#ff3d77] to-[#ff7b00] text-white shadow-md shadow-rose-500/20"
                        : "border-rose-100 bg-[#fffafb] text-slate-700 hover:border-rose-300"
                    }`}
                  >
                    <span style={{ color: selected ? "#ffffff" : p.color }}>
                      <PlatformIcon id={p.id} className="size-4" />
                    </span>
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 rounded-3xl border border-rose-100 bg-[#fffafb] p-5 sm:p-7 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-rose-100">
                <div className="flex items-center gap-3.5">
                  <span
                    className="flex size-12 items-center justify-center rounded-2xl bg-white shadow-xs border border-rose-100"
                    style={{ color: activePlatform.color }}
                  >
                    <PlatformIcon id={activePlatform.id} className="size-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {activePlatform.name} Packages
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Starting from <strong className="text-rose-600">{activePlatform.rate}/1K</strong>{" "}
                      • Start: {activePlatform.speed} • {activePlatform.warranty}
                    </p>
                  </div>
                </div>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600 transition"
                >
                  Full Price List <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activePlatform.services.map((svc) => (
                  <Link
                    key={svc}
                    href={isLoggedIn ? "/new" : "/register"}
                    className="group flex items-center justify-between rounded-2xl border border-rose-100/90 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-rose-300 hover:shadow-sm"
                  >
                    <span className="truncate pr-2">{svc}</span>
                    <ArrowRight className="size-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-rose-500" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4 CREATOR HIGHLIGHTS */}
        <section id="highlights" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
                Why Creators Choose {siteName}
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Fast, Safe &amp; Built for Consistency
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {HIGHLIGHTS.map((h) => {
                const Icon = h.icon;
                return (
                  <div
                    key={h.title}
                    className="rounded-3xl border border-rose-100 bg-white p-6 shadow-2xs transition hover:-translate-y-1 hover:shadow-lg hover:shadow-rose-500/8"
                  >
                    <span
                      className={`inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${h.gradient} text-white shadow-md`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-5 text-base font-extrabold text-slate-900">{h.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{h.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3-STEP LAUNCH */}
        <section id="steps" className="border-y border-rose-100 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Start Growing in 3 Easy Steps
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((s) => (
                <div
                  key={s.num}
                  className="rounded-3xl border border-rose-100 bg-[#fffafb] p-7"
                >
                  <span className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#ff3d77] to-[#ff8a00] px-3 py-1 text-xs font-extrabold text-white">
                    Step {s.num}
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold text-slate-900">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CREATOR REVIEWS */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Loved by Creators Worldwide
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              {CREATOR_REVIEWS.map((rv) => (
                <article
                  key={rv.name}
                  className="flex flex-col justify-between rounded-3xl border border-rose-100 bg-white p-6 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="size-4 fill-amber-400" />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600">
                        <TrendingUp className="size-3" /> {rv.badge}
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-slate-700 leading-relaxed">
                      &ldquo;{rv.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-rose-50">
                    <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      {rv.name}
                      <BadgeCheck className="size-4 text-rose-500" />
                    </p>
                    <p className="text-xs text-slate-500">{rv.role}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-rose-100 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`rounded-2xl border transition ${
                      isOpen
                        ? "border-rose-300 bg-[#fffafb]"
                        : "border-rose-100 bg-white hover:border-rose-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-[15px] font-bold text-slate-900">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`size-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? "rotate-180 text-rose-500" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SUNSET GRADIENT FINALE CTA */}
        <section className="py-16 sm:py-20 px-4 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-[34px] bg-gradient-to-r from-[#ff3d77] via-[#ff6b35] to-[#6366f1] px-6 py-14 sm:px-12 sm:py-18 text-center text-white shadow-xl shadow-rose-500/20">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
              <Sparkles className="size-3.5" />
              Ready to Go Viral?
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Start Growing With {siteName} Today
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-white/90">
              Free account, instant 24/7 deposits, refill protection, and wholesale API v2 pricing.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={isLoggedIn ? "/home" : "/register"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-extrabold text-slate-900 shadow-lg transition hover:bg-rose-50"
              >
                {isLoggedIn ? "Open Dashboard" : "Create Free Account"}
                <ArrowRight className="size-4" />
              </Link>
              <a
                href={supportUrl}
                target={supportUrl.startsWith("http") ? "_blank" : undefined}
                rel={supportUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Headphones className="size-4" />
                24/7 Support
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-rose-100 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-rose-100">
            <div className="md:col-span-5">
              <Link href="/" className="inline-flex items-center gap-2.5">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={siteName}
                    className="h-8 w-auto max-w-[150px] object-contain"
                  />
                ) : (
                  <>
                    <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-[#ff3d77] via-[#ff7b00] to-[#6366f1] text-sm font-black text-white">
                      {siteName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-base font-extrabold text-slate-900">{siteName}</span>
                  </>
                )}
              </Link>
              <p className="mt-3 max-w-sm text-sm text-slate-600 leading-relaxed">
                {site?.description ||
                  `${siteName} — Creator-focused 24/7 automated SMM platform for fast, reliable social media growth.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {site?.telegram && (
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-rose-400 hover:text-rose-600"
                  >
                    <Send className="size-3.5" /> Telegram
                  </a>
                )}
                {site?.zalo && (
                  <a
                    href={site.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-rose-400 hover:text-rose-600"
                  >
                    <MessageCircle className="size-3.5" /> Zalo
                  </a>
                )}
                {site?.facebook && (
                  <a
                    href={site.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-rose-400 hover:text-rose-600"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Navigation
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link href="/services" className="hover:text-rose-600 transition">
                    Services &amp; Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-rose-600 transition">
                    Blog &amp; Guides
                  </Link>
                </li>
                <li>
                  <Link href="/docs-api-v2" className="hover:text-rose-600 transition">
                    API v2 Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/rule" className="hover:text-rose-600 transition">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Contact &amp; Support
              </h4>
              <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                {site?.email && <p>Email: {site.email}</p>}
                {site?.phone && <p>Phone: {site.phone}</p>}
                <p className="text-xs text-slate-400 pt-1">
                  24/7 creator support via Tickets, Telegram &amp; Live Chat.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
            <p>Creator-First Automated 24/7 SMM Panel</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
