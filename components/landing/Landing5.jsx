"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Clock,
  Code2,
  CreditCard,
  Globe,
  Headphones,
  Layers,
  Menu,
  MessageCircle,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";

const PLATFORMS = [
  {
    id: "instagram",
    name: "Instagram",
    color: "#e1306c",
    ratePerK: 0.45,
    speed: "10K–50K / day",
    warranty: "60-Day Refill",
    services: [
      "Instagram Followers (High Retention)",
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
    ratePerK: 0.25,
    speed: "50K–200K / day",
    warranty: "30-Day Refill",
    services: [
      "TikTok Video Views",
      "TikTok Followers",
      "TikTok Video Likes",
      "TikTok Live Stream Viewers",
      "TikTok Saves",
      "TikTok Shares",
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#ff0000",
    ratePerK: 1.2,
    speed: "5K–25K / day",
    warranty: "90-Day Refill",
    services: [
      "YouTube High-Retention Views",
      "YouTube Subscribers",
      "YouTube Watch Time (4000h)",
      "YouTube Shorts Views",
      "YouTube Likes",
      "YouTube Live Stream Views",
    ],
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877f2",
    ratePerK: 0.6,
    speed: "10K–40K / day",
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
    ratePerK: 0.55,
    speed: "20K–100K / day",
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
    ratePerK: 0.8,
    speed: "5K–30K / day",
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
    ratePerK: 0.75,
    speed: "5K–20K / day",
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
    ratePerK: 1.5,
    speed: "2K–10K / day",
    warranty: "30-Day Refill",
    services: [
      "Discord Online Members",
      "Discord Offline Members",
      "Discord Server Boosts",
      "Discord Message Reactions",
      "Discord Community Members",
      "Discord Friend Requests",
    ],
  },
];

function PlatformSvg({ id, className = "size-5" }) {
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

function PaymentIconsBar({ dark = false }) {
  const pillClass = dark
    ? "inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.08] px-2.5 py-1.5 text-[11px] font-bold text-white"
    : "inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-stone-700 shadow-2xs";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Visa */}
      <span className={pillClass} title="Visa">
        <svg viewBox="0 0 36 12" className="h-3 w-auto" aria-hidden="true">
          <text x="0" y="10.5" fill={dark ? "#93c5fd" : "#1a1f71"} fontFamily="system-ui, sans-serif" fontWeight="900" fontStyle="italic" fontSize="12">
            VISA
          </text>
        </svg>
      </span>
      {/* Mastercard */}
      <span className={pillClass} title="Mastercard">
        <svg viewBox="0 0 28 18" className="h-3.5 w-auto" aria-hidden="true">
          <circle cx="10" cy="9" r="7" fill="#eb001b" />
          <circle cx="18" cy="9" r="7" fill="#f79e1b" fillOpacity="0.9" />
        </svg>
        <span>Mastercard</span>
      </span>
      {/* PayPal */}
      <span className={pillClass} title="PayPal">
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" aria-hidden="true">
          <path d="M7.5 20.5 9.2 9.2h4.9c2.5 0 4-1.3 4.4-3.7.4-2.1-.9-3.5-3.4-3.5H7.8L5 19.5h2.5Z" fill="#0070ba" />
          <path d="M10 21.5 11.4 12h4c2.1 0 3.4-1 3.8-3 .3-1.6-.6-2.8-2.6-2.8H10.3L8 21.5h2Z" fill="#003087" fillOpacity="0.75" />
        </svg>
        <span>PayPal</span>
      </span>
      {/* USDT */}
      <span className={pillClass} title="USDT (Tether)">
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#26a17b" />
          <path d="M7 7h10v2.2h-3.8v1.6c2.6.15 4.5.7 4.5 1.35s-1.9 1.2-4.5 1.35V18h-2.4v-4.5c-2.6-.15-4.5-.7-4.5-1.35s1.9-1.2 4.5-1.35V9.2H7V7Z" fill="#fff" />
        </svg>
        <span>USDT</span>
      </span>
      {/* Bitcoin */}
      <span className={pillClass} title="Bitcoin">
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#f7931a" />
          <path d="M15.4 10.6c.2-1.4-.9-2.2-2.4-2.7l.5-1.9-1.2-.3-.5 1.8-.9-.2.5-1.8-1.2-.3-.5 1.9-2.4-.6-.3 1.3s.9.2.9.2c.5.1.6.4.6.7l-1.4 5.5c-.1.2-.3.5-.8.4l-.9-.2-.6 1.4 2.3.6-.5 1.9 1.2.3.5-1.9.9.2-.5 1.9 1.2.3.5-1.9c2 .4 3.5.2 4.1-1.6.5-1.4 0-2.3-1-2.8.8-.2 1.3-.7 1.5-1.9Zm-2.7 3.7c-.4 1.4-2.8.7-3.6.5l.6-2.6c.8.2 3.4.6 3 2.1Zm.4-3.7c-.3 1.3-2.3.6-3 .5l.6-2.3c.7.2 2.8.5 2.4 1.8Z" fill="#fff" />
        </svg>
        <span>BTC</span>
      </span>
      {/* Binance Pay */}
      <span className={pillClass} title="Binance Pay">
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
          <path d="M12 2 6.5 7.5l2 2L12 6l3.5 3.5 2-2L12 2Zm-7.5 7.5L2.5 11.5l2 2 2-2-2-2Zm15 0-2 2 2 2 2-2-2-2ZM12 9.5 9.5 12 12 14.5 14.5 12 12 9.5Zm-3.5 5-2 2L12 22l5.5-5.5-2-2L12 18l-3.5-3.5Z" fill="#f0b90b" />
        </svg>
        <span>Binance</span>
      </span>
      {/* Bank / VietQR */}
      <span className={pillClass} title="Instant Bank / QR">
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke={dark ? "#6ee7b7" : "#064e3b"} strokeWidth="2" aria-hidden="true">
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

const STEPS = [
  {
    num: "01",
    title: "Create Your Account",
    desc: "Register free in 15 seconds to access wholesale pricing, live server metrics, and your personal dashboard.",
  },
  {
    num: "02",
    title: "Top Up Balance 24/7",
    desc: "Deposit securely with automated bank transfer, QR payments, cards, or crypto — credited within seconds.",
  },
  {
    num: "03",
    title: "Launch & Monitor Live",
    desc: "Choose any package, paste your public URL, and watch real-time order progress with refill protection.",
  },
];

const STORIES = [
  {
    name: "Hannah Lin",
    role: "DTC Brand Growth Lead",
    metric: "+320K Followers",
    quote:
      "The estimator and live speed tags save our team hours every week. Deposits clear instantly and delivery stays remarkably consistent.",
  },
  {
    name: "Owen Mitchell",
    role: "YouTube & Shorts Creator",
    metric: "+4.2M Views",
    quote:
      "Switched to this panel six months ago for our channel launches. Clean UI, transparent refill windows, and responsive 24/7 ticket support.",
  },
  {
    name: "Priya Kapoor",
    role: "Digital Agency Co-Founder",
    metric: "+28K API Orders",
    quote:
      "Connected our child site via API v2 in ten minutes. Automatic tier discounts and stable uptime make scaling client accounts effortless.",
  },
];

const FAQS = [
  {
    q: "How does the automated SMM panel work?",
    a: "Sign up for a free account, add funds to your wallet, pick a platform and server, paste your public link, and submit. Our system routes and fulfills your order automatically 24/7.",
  },
  {
    q: "Is my social account safe without giving a password?",
    a: "100%. We never ask for passwords or private credentials — only a public profile, post, channel, or video URL.",
  },
  {
    q: "How fast do deposits and orders process?",
    a: "Automated deposits credit within seconds, and most high-speed servers start delivering within 1 to 10 minutes of order submission.",
  },
  {
    q: "What if an order drops or gets partially completed?",
    a: "Refill-covered servers include one-click or automated replacement. If any order is canceled or partial, the remaining balance is refunded automatically.",
  },
  {
    q: "Do you offer reseller discounts and API v2 access?",
    a: "Yes. Resellers and agencies unlock automatic tier pricing along with full JSON API v2 documentation for child panels.",
  },
  {
    q: "How can I reach customer support?",
    a: "Open a support ticket directly inside your dashboard or message our 24/7 team on Telegram or live chat anytime.",
  },
];

function formatNumber(n) {
  const num = Number(n || 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-US");
}

export default function Landing5({ host = "", stats = {}, site = {}, isLoggedIn = false }) {
  const siteName = site?.name || site?.title || host || "SMM Panel";
  const logoUrl = site?.logo || "";
  const supportUrl =
    site?.telegram || site?.zalo || site?.facebook || (isLoggedIn ? "/tickets" : "/login");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedPlatformId, setSelectedPlatformId] = useState("instagram");
  const [quantity, setQuantity] = useState(5000);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const selectedPlatform = useMemo(
    () => PLATFORMS.find((p) => p.id === selectedPlatformId) || PLATFORMS[0],
    [selectedPlatformId]
  );

  const estimatedPrice = useMemo(() => {
    const val = (quantity / 1000) * selectedPlatform.ratePerK;
    return val.toFixed(2);
  }, [quantity, selectedPlatform]);

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#111827] antialiased selection:bg-[#064e3b] selection:text-white">
      <style jsx global>{`
        @keyframes l5-float-a {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-3deg); }
          50% { transform: translate3d(5px, -12px, 0) rotate(4deg); }
        }
        @keyframes l5-float-b {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(3deg); }
          50% { transform: translate3d(-6px, -10px, 0) rotate(-4deg); }
        }
        @keyframes l5-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .l5-fa { animation: l5-float-a 5.8s ease-in-out infinite; }
        .l5-fb { animation: l5-float-b 6.6s ease-in-out infinite; }
        .l5-marquee-track {
          display: flex;
          width: max-content;
          animation: l5-marquee 26s linear infinite;
        }
        .l5-marquee-track:hover { animation-play-state: paused; }
      `}</style>

      {/* TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#064e3b] px-4 py-2 text-center text-xs font-medium text-emerald-100">
        <span className="inline-flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
          24/7 Automated SMM Engine • Wholesale API v2 Ready • Instant Balance Top-Up
        </span>
      </div>

      {/* STICKY EDITORIAL NAVBAR */}
      <header
        className={`sticky top-0 z-50 transition-all duration-200 ${
          scrolled
            ? "border-b border-stone-200/90 bg-[#faf9f6]/92 backdrop-blur-md py-3 shadow-xs"
            : "bg-[#faf9f6]/80 backdrop-blur-sm py-4"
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
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#064e3b] text-sm font-black text-emerald-300 shadow-sm">
                  {siteName.slice(0, 1).toUpperCase()}
                </span>
                <span className="text-lg font-extrabold tracking-tight text-[#111827]">
                  {siteName}
                </span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
            <a href="#catalog" className="hover:text-[#064e3b] transition">
              Services
            </a>
            <a href="#bento" className="hover:text-[#064e3b] transition">
              Why Us
            </a>
            <a href="#process" className="hover:text-[#064e3b] transition">
              How It Works
            </a>
            <a href="#faq" className="hover:text-[#064e3b] transition">
              FAQ
            </a>
            <Link href="/services" className="hover:text-[#064e3b] transition">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {!isLoggedIn && (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-200/70 transition"
              >
                Sign in
              </Link>
            )}
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5a36] px-4 py-2 text-sm font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#e84a27]"
            >
              {isLoggedIn ? "Dashboard" : "Start Free"}
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex md:hidden size-9 items-center justify-center rounded-full border border-stone-300 text-stone-700"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-[#faf9f6] px-4 py-4 space-y-1">
            {[
              { label: "Services", href: "#catalog" },
              { label: "Why Us", href: "#bento" },
              { label: "How It Works", href: "#process" },
              { label: "FAQ", href: "#faq" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-200/60"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-200/60"
            >
              Full Price List
            </Link>
            {!isLoggedIn && (
              <div className="pt-3 mt-2 border-t border-stone-200 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="flex items-center justify-center rounded-xl border border-stone-300 py-2.5 text-sm font-semibold text-stone-800"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="flex items-center justify-center rounded-xl bg-[#064e3b] py-2.5 text-sm font-bold text-white"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main>
        {/* EDITORIAL HERO + INTERACTIVE GROWTH ESTIMATOR */}
        <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 right-0 h-[420px] w-[420px] rounded-full bg-emerald-200/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[300px] w-[360px] rounded-full bg-orange-200/30 blur-3xl"
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-[#064e3b]">
                  <Sparkles className="size-3.5 text-emerald-600" />
                  Next-Gen Social Growth Platform
                </div>

                <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#111827] leading-[1.08]">
                  Scale Every Channel With{" "}
                  <span className="text-[#064e3b] underline decoration-[#ff5a36] decoration-4 underline-offset-4">
                    Precision
                  </span>{" "}
                  &amp; Speed.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
                  Built like a modern fintech platform for creators, brands, and agencies. Order
                  high-retention followers, likes, views, and members across 25+ networks with
                  transparent rates and 24/7 automation.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href={isLoggedIn ? "/new" : "/register"}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-[#064e3b] px-7 text-sm font-bold text-white shadow-md shadow-emerald-900/15 transition hover:bg-[#043d2e]"
                  >
                    {isLoggedIn ? "Place New Order" : "Create Free Account"}
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/services"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-stone-300 bg-white px-6 text-sm font-semibold text-stone-800 transition hover:border-stone-400 hover:bg-stone-50"
                  >
                    Browse All Services
                  </Link>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-stone-200 pt-6 max-w-md">
                  <div>
                    <p className="text-2xl font-extrabold text-[#064e3b]">
                      {formatNumber(stats?.orders || 109168)}+
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">Orders Delivered</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[#111827]">
                      {formatNumber(stats?.users || 4339)}+
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">Active Clients</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[#ff5a36]">
                      {formatNumber(stats?.partners || 168)}+
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">API Resellers</p>
                  </div>
                </div>
              </div>

              {/* Right Interactive Instant Growth Estimator with Floating Platform Icons */}
              <div className="lg:col-span-6 relative">
                <button
                  type="button"
                  aria-label="Instagram"
                  onClick={() => setSelectedPlatformId("instagram")}
                  className="hidden sm:flex l5-fa absolute -top-5 -right-4 z-20 size-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-lg shadow-pink-500/25 ring-4 ring-[#faf9f6] hover:scale-110 transition cursor-pointer"
                >
                  <PlatformSvg id="instagram" className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label="YouTube"
                  onClick={() => setSelectedPlatformId("youtube")}
                  className="hidden sm:flex l5-fb absolute -bottom-4 -left-4 z-20 size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff0000] to-[#dc2626] text-white shadow-lg shadow-red-500/25 ring-4 ring-[#faf9f6] hover:scale-110 transition cursor-pointer"
                >
                  <PlatformSvg id="youtube" className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label="Telegram"
                  onClick={() => setSelectedPlatformId("telegram")}
                  className="hidden sm:flex l5-fb absolute -top-4 left-8 z-20 size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2aabee] to-[#0284c7] text-white shadow-lg shadow-sky-500/25 ring-4 ring-[#faf9f6] hover:scale-110 transition cursor-pointer"
                >
                  <PlatformSvg id="telegram" className="size-4.5" />
                </button>
                <button
                  type="button"
                  aria-label="TikTok"
                  onClick={() => setSelectedPlatformId("tiktok")}
                  className="hidden sm:flex l5-fa absolute -bottom-4 right-8 z-20 size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#111827] via-[#1e293b] to-[#06b6d4] text-white shadow-lg shadow-cyan-500/20 ring-4 ring-[#faf9f6] hover:scale-110 transition cursor-pointer"
                >
                  <PlatformSvg id="tiktok" className="size-4.5" />
                </button>

                <div className="relative z-10 rounded-3xl border border-stone-200/90 bg-white p-5 sm:p-7 shadow-[0_24px_60px_-15px_rgba(6,78,59,0.12)]">
                  <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-[#064e3b]">
                        <Sliders className="size-4" />
                      </span>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                          Instant Estimator
                        </p>
                        <h2 className="text-sm font-extrabold text-[#111827]">
                          Plan Your Next Campaign
                        </h2>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      Live Rates
                    </span>
                  </div>

                  {/* Platform pills */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {PLATFORMS.slice(0, 6).map((p) => {
                      const active = p.id === selectedPlatform.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedPlatformId(p.id)}
                          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? "border-[#064e3b] bg-[#064e3b] text-white"
                              : "border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300"
                          }`}
                        >
                          <span style={{ color: active ? "#6ee7b7" : p.color }}>
                            <PlatformSvg id={p.id} className="size-3.5" />
                          </span>
                          {p.name}
                        </button>
                      );
                    })}
                  </div>

                  {/* Quantity Slider */}
                  <div className="mt-5 rounded-2xl bg-[#faf9f6] border border-stone-200/80 p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-stone-600">
                      <span>Target Quantity</span>
                      <span className="text-base font-extrabold text-[#111827]">
                        {quantity.toLocaleString("en-US")}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={100000}
                      step={1000}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      aria-label="Campaign quantity"
                      className="mt-3 w-full accent-[#064e3b] cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-stone-400">
                      <span>1,000</span>
                      <span>25,000</span>
                      <span>50,000</span>
                      <span>100,000</span>
                    </div>
                  </div>

                  {/* Output Summary */}
                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    <div className="rounded-2xl border border-stone-200/70 bg-white p-3">
                      <p className="text-[11px] text-stone-400">Est. From</p>
                      <p className="mt-0.5 text-lg font-extrabold text-[#064e3b]">
                        ${estimatedPrice}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-stone-200/70 bg-white p-3">
                      <p className="text-[11px] text-stone-400">Speed</p>
                      <p className="mt-0.5 text-xs font-bold text-[#111827] leading-snug">
                        {selectedPlatform.speed}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-stone-200/70 bg-white p-3">
                      <p className="text-[11px] text-stone-400">Coverage</p>
                      <p className="mt-0.5 text-xs font-bold text-emerald-700 leading-snug">
                        {selectedPlatform.warranty}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={isLoggedIn ? "/new" : "/register"}
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#ff5a36] text-sm font-bold text-white shadow-sm transition hover:bg-[#e84a27]"
                  >
                    Launch {selectedPlatform.name} Campaign
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MOVING PLATFORM ICON STRIP */}
        <section className="border-t border-stone-200/80 bg-white py-4 overflow-hidden">
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent" />
            <div className="l5-marquee-track gap-3">
              {[...PLATFORMS, ...PLATFORMS].map((p, idx) => (
                <button
                  key={`${p.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedPlatformId(p.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-[#faf9f6] px-4 py-1.5 text-xs font-bold text-stone-700 hover:border-[#064e3b]/40 transition cursor-pointer"
                >
                  <span
                    className="flex size-5 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${p.color}18`, color: p.color }}
                  >
                    <PlatformSvg id={p.id} className="size-3.5" />
                  </span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* DARK EMERALD BENTO SHOWCASE */}
        <section id="bento" className="bg-[#042f24] py-20 sm:py-24 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
                Built Different
              </p>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight">
                Fintech-grade reliability for social media marketing.
              </h2>
              <p className="mt-3 text-base text-emerald-100/75">
                Designed from the ground up for speed, automated refills, and crystal-clear order
                tracking.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Wide Card 1 */}
              <div className="md:col-span-7 rounded-3xl border border-white/10 bg-white/[0.05] p-7">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                  <Zap className="size-5" />
                </span>
                <h3 className="mt-5 text-xl font-bold">Instant Automated Fulfillment</h3>
                <p className="mt-2 text-sm text-emerald-100/75 leading-relaxed max-w-lg">
                  Orders dispatch automatically in seconds with real-time start count, live progress
                  updates, and automatic partial refunds if any issue occurs.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 text-xs">
                  {["Sub-minute start", "Live order tracking", "Auto partial refund", "24/7 uptime"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-medium text-emerald-100"
                      >
                        <Check className="size-3.5 text-emerald-300" /> {tag}
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* Card 2 */}
              <div className="md:col-span-5 rounded-3xl border border-white/10 bg-white/[0.05] p-7">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-orange-400/15 text-[#ff7a5c]">
                  <ShieldCheck className="size-5" />
                </span>
                <h3 className="mt-5 text-xl font-bold">Zero-Password Privacy</h3>
                <p className="mt-2 text-sm text-emerald-100/75 leading-relaxed">
                  Never share your social password. Paste only public URLs while built-in 2FA
                  protects your wallet and order history.
                </p>
              </div>

              {/* Card 3 */}
              <div className="md:col-span-5 rounded-3xl border border-white/10 bg-white/[0.05] p-7 flex flex-col justify-between">
                <div>
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
                    <CreditCard className="size-5" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">Instant 24/7 Top-Ups</h3>
                  <p className="mt-2 text-sm text-emerald-100/75 leading-relaxed">
                    Fund your balance anytime via automated bank transfer, QR payments, cards, or
                    crypto with complete transaction logs.
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/10">
                  <PaymentIconsBar dark />
                </div>
              </div>

              {/* Wide Card 4 */}
              <div className="md:col-span-7 rounded-3xl border border-white/10 bg-white/[0.05] p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                      <Code2 className="size-5" />
                    </span>
                    <h3 className="mt-5 text-xl font-bold">API v2 for Agencies &amp; Resellers</h3>
                    <p className="mt-2 text-sm text-emerald-100/75 leading-relaxed max-w-md">
                      Connect your child panel in minutes with standardized API v2 endpoints and
                      automatic wholesale tier discounts.
                    </p>
                  </div>
                  <Link
                    href="/docs-api-v2"
                    className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition"
                  >
                    API Docs <ArrowRight className="size-3.5" />
                  </Link>
                </div>
                <div className="mt-5 rounded-2xl bg-[#021d16] border border-white/10 px-4 py-3 font-mono text-xs text-emerald-300 overflow-x-auto">
                  POST /api/v2 &nbsp;{`{"action":"add","service":104,"link":"https://...","quantity":5000}`}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE PLATFORM CATALOG */}
        <section id="catalog" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ff5a36]">
                  Platform Directory
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
                  Explore 25+ Social Media Platforms
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#064e3b] hover:underline"
              >
                View full pricing table <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PLATFORMS.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-stone-900/5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="flex size-11 items-center justify-center rounded-2xl"
                        style={{
                          backgroundColor: `${p.color}14`,
                          color: p.color,
                        }}
                      >
                        <PlatformSvg id={p.id} className="size-5" />
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-stone-600">
                        From ${p.ratePerK.toFixed(2)}/1K
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-[#111827]">{p.name}</h3>
                    <ul className="mt-3 space-y-1.5 text-xs text-stone-600">
                      {p.services.slice(0, 3).map((s) => (
                        <li key={s} className="flex items-center gap-1.5 truncate">
                          <Check className="size-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={isLoggedIn ? "/new" : "/services"}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#064e3b] hover:text-[#ff5a36] transition"
                  >
                    Browse {p.name} <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3-STEP EDITORIAL PROCESS */}
        <section id="process" className="border-y border-stone-200/80 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#064e3b]">
                Simple Workflow
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
                From Sign-Up to Delivery in Minutes
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((s) => (
                <div
                  key={s.num}
                  className="rounded-3xl border border-stone-200/80 bg-[#faf9f6] p-7"
                >
                  <span className="text-4xl font-black tracking-tighter text-[#064e3b]/20">
                    {s.num}
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold text-[#111827]">{s.title}</h3>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CUSTOMER STORIES */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
                Loved by Creators &amp; Agencies
              </h2>
              <p className="mt-3 text-base text-stone-600">
                Real results from teams scaling their reach every day on {siteName}.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              {STORIES.map((st) => (
                <article
                  key={st.name}
                  className="flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="size-4 fill-amber-400" />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#064e3b]">
                        <TrendingUp className="size-3" /> {st.metric}
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-stone-700 leading-relaxed">
                      &ldquo;{st.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-stone-100">
                    <p className="text-sm font-bold text-[#111827] flex items-center gap-1.5">
                      {st.name}
                      <BadgeCheck className="size-4 text-emerald-600" />
                    </p>
                    <p className="text-xs text-stone-500">{st.role}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 2-COLUMN FAQ */}
        <section id="faq" className="border-t border-stone-200/80 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-sm sm:text-base text-stone-600">
                Everything you need to know before launching your first campaign.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`rounded-2xl border transition ${
                      isOpen
                        ? "border-[#064e3b]/40 bg-[#faf9f6]"
                        : "border-stone-200 bg-white hover:border-stone-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm font-bold text-[#111827]">{item.q}</span>
                      <ChevronDown
                        className={`size-4 shrink-0 text-stone-400 transition-transform ${
                          isOpen ? "rotate-180 text-[#064e3b]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-stone-600 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* VIBRANT FINALE CTA */}
        <section className="py-16 sm:py-20 px-4 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-[32px] bg-gradient-to-br from-[#064e3b] via-[#053e2f] to-[#02241b] px-6 py-14 sm:px-12 sm:py-18 text-center text-white shadow-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-emerald-300">
              <Sparkles className="size-3.5" />
              Ready to Grow Faster?
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl sm:text-4xl font-extrabold tracking-tight">
              Launch Your First Campaign on {siteName} Today
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-emerald-100/80">
              Free account setup, wholesale rates, automated 24/7 fulfillment, and dedicated
              support whenever you need it.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={isLoggedIn ? "/home" : "/register"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a36] px-7 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-[#e84a27]"
              >
                {isLoggedIn ? "Go to Dashboard" : "Create Free Account"}
                <ArrowRight className="size-4" />
              </Link>
              <a
                href={supportUrl}
                target={supportUrl.startsWith("http") ? "_blank" : undefined}
                rel={supportUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Headphones className="size-4" />
                24/7 Support
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* CLEAN EDITORIAL FOOTER */}
      <footer className="border-t border-stone-200 bg-[#faf9f6] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-stone-200/80">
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
                    <span className="flex size-8 items-center justify-center rounded-xl bg-[#064e3b] text-sm font-black text-emerald-300">
                      {siteName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-base font-extrabold text-[#111827]">{siteName}</span>
                  </>
                )}
              </Link>
              <p className="mt-3 max-w-sm text-sm text-stone-600 leading-relaxed">
                {site?.description ||
                  `${siteName} — Modern 24/7 automated social media marketing platform built for speed, retention, and transparent pricing.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {site?.telegram && (
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:border-[#064e3b] hover:text-[#064e3b]"
                  >
                    <Send className="size-3.5" /> Telegram
                  </a>
                )}
                {site?.zalo && (
                  <a
                    href={site.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:border-[#064e3b] hover:text-[#064e3b]"
                  >
                    <MessageCircle className="size-3.5" /> Zalo
                  </a>
                )}
                {site?.facebook && (
                  <a
                    href={site.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:border-[#064e3b] hover:text-[#064e3b]"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                Navigation
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-stone-600">
                <li>
                  <Link href="/services" className="hover:text-[#064e3b] transition">
                    Services &amp; Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-[#064e3b] transition">
                    Blog &amp; Guides
                  </Link>
                </li>
                <li>
                  <Link href="/docs-api-v2" className="hover:text-[#064e3b] transition">
                    API v2 Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/rule" className="hover:text-[#064e3b] transition">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                Accepted Payments &amp; Support
              </h4>
              <div className="mt-3">
                <PaymentIconsBar />
              </div>
              <div className="mt-4 space-y-1 text-sm text-stone-600">
                {site?.email && <p>Email: {site.email}</p>}
                {site?.phone && <p>Phone: {site.phone}</p>}
                <p className="text-xs text-stone-400 pt-0.5">
                  24/7 customer support via Dashboard Tickets, Telegram &amp; Live Chat.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-400">
            <p>
              © {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
            <p>Automated 24/7 Social Media Marketing Panel</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
