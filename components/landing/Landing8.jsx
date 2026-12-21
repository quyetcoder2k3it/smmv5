"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  ChevronDown,
  Code2,
  CreditCard,
  Crown,
  Globe,
  Headphones,
  Layers,
  Menu,
  MessageCircle,
  Send,
  ShieldCheck,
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
    rate: "$0.38",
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
    color: "#25f4ee",
    rate: "$0.20",
    speed: "Instant",
    warranty: "30-Day Refill",
    services: [
      "TikTok High-Speed Views",
      "TikTok Followers",
      "TikTok Video Likes",
      "TikTok Live Stream Viewers",
      "TikTok Saves & Favorites",
      "TikTok Shares",
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#ff0000",
    rate: "$1.05",
    speed: "Steady",
    warranty: "90-Day Refill",
    services: [
      "YouTube High-Retention Views",
      "YouTube Subscribers",
      "YouTube 4000h Watch Time",
      "YouTube Shorts Views",
      "YouTube Likes & Comments",
      "YouTube Live Viewers",
    ],
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877f2",
    rate: "$0.52",
    speed: "1–5 mins",
    warranty: "30-Day Refill",
    services: [
      "Facebook Page Likes & Followers",
      "Facebook Profile Followers",
      "Facebook Post Likes & Reactions",
      "Facebook Live Stream Views",
      "Facebook Video / Reels Views",
      "Facebook Group Members",
    ],
  },
  {
    id: "telegram",
    name: "Telegram",
    color: "#2aabee",
    rate: "$0.48",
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
    color: "#e2e8f0",
    rate: "$0.72",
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
    rate: "$0.65",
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
    rate: "$1.35",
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

const TIERS = [
  {
    id: "member",
    name: "Member",
    discount: "0%",
    rateNote: "Standard direct rates",
    api: "API v2 Included",
    support: "24/7 Ticket Support",
    perks: ["Instant 24/7 deposits", "Access to 130+ servers", "Live order tracking"],
  },
  {
    id: "vip",
    name: "VIP",
    discount: "5% OFF",
    rateNote: "Automatic wholesale discount",
    api: "Priority API Queue",
    support: "Fast-Track Tickets",
    perks: ["5% off all services", "Priority refill processing", "Dedicated Telegram alerts"],
  },
  {
    id: "reseller",
    name: "Reseller",
    discount: "12% OFF",
    rateNote: "Built for child-panel owners",
    api: "High-Throughput API v2",
    support: "Priority Account Rep",
    perks: ["12% off all services", "Child-panel sync ready", "Custom server recommendations"],
  },
  {
    id: "agency",
    name: "Enterprise",
    discount: "20% OFF",
    rateNote: "Maximum agency margin",
    api: "Unlimited API Throughput",
    support: "24/7 Concierge Line",
    perks: ["Up to 20% volume discount", "Custom SLA & invoicing", "Direct server routing"],
  },
];

function BrandGlyph({ id, className = "size-5" }) {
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

function GoldPaymentBar() {
  const pill =
    "inline-flex items-center gap-1.5 rounded-xl border border-amber-400/20 bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-stone-200";
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <span className={pill}>
        <svg viewBox="0 0 36 12" className="h-3 w-auto" aria-hidden="true">
          <text x="0" y="10.5" fill="#93c5fd" fontFamily="system-ui, sans-serif" fontWeight="900" fontStyle="italic" fontSize="12">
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
          <path d="M7.5 20.5 9.2 9.2h4.9c2.5 0 4-1.3 4.4-3.7.4-2.1-.9-3.5-3.4-3.5H7.8L5 19.5h2.5Z" fill="#38bdf8" />
          <path d="M10 21.5 11.4 12h4c2.1 0 3.4-1 3.8-3 .3-1.6-.6-2.8-2.6-2.8H10.3L8 21.5h2Z" fill="#0284c7" />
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
        <span>Bitcoin</span>
      </span>
      <span className={pill}>
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
          <path d="M12 2 6.5 7.5l2 2L12 6l3.5 3.5 2-2L12 2Zm-7.5 7.5L2.5 11.5l2 2 2-2-2-2Zm15 0-2 2 2 2 2-2-2-2ZM12 9.5 9.5 12 12 14.5 14.5 12 12 9.5Zm-3.5 5-2 2L12 22l5.5-5.5-2-2L12 18l-3.5-3.5Z" fill="#f0b90b" />
        </svg>
        <span>Binance Pay</span>
      </span>
      <span className={pill}>
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="#f5c84c" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 19h2" />
        </svg>
        <span>Instant QR / Bank</span>
      </span>
    </div>
  );
}

const REVIEWS = [
  {
    name: "Sebastian Grant",
    role: "Managing Partner, Growth Agency",
    metric: "+140K Orders",
    quote:
      "The Reseller tier margins and API v2 reliability put this panel in a league of its own. Instant refills and zero downtime.",
  },
  {
    name: "Clara Jensen",
    role: "Luxury E-Commerce Director",
    metric: "+1.9M Reach",
    quote:
      "We run launches across Instagram, YouTube, and TikTok simultaneously. Clean reporting and rapid VIP ticket responses.",
  },
  {
    name: "Tariq Al-Mansoor",
    role: "Child Panel Founder",
    metric: "20% Tier Margin",
    quote:
      "Connected our reseller storefront in minutes. Automated crypto and bank deposits keep our operations running 24/7.",
  },
];

const FAQS = [
  {
    q: "How do automatic VIP & Reseller tier discounts work?",
    a: "Your account automatically upgrades to higher discount tiers as your cumulative deposits grow, unlocking up to 20% off wholesale rates.",
  },
  {
    q: "Can I connect my own child panel via API v2?",
    a: "Yes. Standard API v2 endpoints are ready out of the box with full documentation and high-throughput order routing.",
  },
  {
    q: "Are passwords ever needed to process orders?",
    a: "Never. We only require public profile, post, channel, or video URLs while optional 2FA secures your panel account.",
  },
  {
    q: "What payment rails are supported for instant top-ups?",
    a: "Visa, Mastercard, PayPal, USDT, Bitcoin, Binance Pay, and automated Instant QR / Bank transfers operate 24/7.",
  },
];

function formatNumber(n) {
  const num = Number(n || 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-US");
}

export default function Landing8({ host = "", stats = {}, site = {}, isLoggedIn = false }) {
  const siteName = site?.name || site?.title || host || "SMM Panel";
  const logoUrl = site?.logo || "";
  const supportUrl =
    site?.telegram || site?.zalo || site?.facebook || (isLoggedIn ? "/tickets" : "/login");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState("reseller");
  const [activePlatformId, setActivePlatformId] = useState("instagram");
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const selectedTier = useMemo(
    () => TIERS.find((t) => t.id === selectedTierId) || TIERS[2],
    [selectedTierId]
  );

  const activePlatform = useMemo(
    () => PLATFORMS.find((p) => p.id === activePlatformId) || PLATFORMS[0],
    [activePlatformId]
  );

  return (
    <div className="min-h-screen bg-[#0b0a09] text-stone-100 antialiased selection:bg-[#f5c84c] selection:text-[#0b0a09]">
      <style jsx global>{`
        @keyframes l8-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .l8-marquee-track {
          display: flex;
          width: max-content;
          animation: l8-marquee 28s linear infinite;
        }
        .l8-marquee-track:hover { animation-play-state: paused; }
      `}</style>

      {/* CARBON-GOLD STICKY HEADER */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-amber-400/15 bg-[#0b0a09]/92 backdrop-blur-xl py-3"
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
                <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#f5c84c] via-[#d4af37] to-[#9a7209] text-sm font-black text-[#0b0a09] shadow-lg shadow-amber-500/20">
                  {siteName.slice(0, 1).toUpperCase()}
                </span>
                <span className="text-base font-extrabold tracking-tight text-white">
                  {siteName}
                </span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-300">
            <a href="#catalog" className="hover:text-[#f5c84c] transition">
              Wholesale Catalog
            </a>
            <a href="#tiers" className="hover:text-[#f5c84c] transition">
              VIP Tiers
            </a>
            <a href="#faq" className="hover:text-[#f5c84c] transition">
              FAQ
            </a>
            <Link href="/docs-api-v2" className="hover:text-[#f5c84c] transition">
              API v2
            </Link>
            <Link href="/services" className="hover:text-[#f5c84c] transition">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {!isLoggedIn && (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-stone-300 hover:bg-white/10 hover:text-white transition"
              >
                Sign in
              </Link>
            )}
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f5c84c] via-[#e5b83b] to-[#d4af37] px-4 py-2 text-sm font-extrabold text-[#0b0a09] shadow-lg shadow-amber-500/20 transition hover:brightness-110"
            >
              {isLoggedIn ? "VIP Console" : "Join VIP Panel"}
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex md:hidden size-9 items-center justify-center rounded-full border border-amber-400/20 bg-white/5 text-white"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-amber-400/15 bg-[#12100d]/95 backdrop-blur-xl px-4 py-4 space-y-1">
            {[
              { label: "Wholesale Catalog", href: "#catalog" },
              { label: "VIP Tiers", href: "#tiers" },
              { label: "FAQ", href: "#faq" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-200 hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-200 hover:bg-white/10"
            >
              Full Price List
            </Link>
            {!isLoggedIn && (
              <div className="pt-3 mt-2 border-t border-white/10 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="flex items-center justify-center rounded-xl border border-white/15 py-2.5 text-sm font-semibold text-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="flex items-center justify-center rounded-xl bg-gradient-to-r from-[#f5c84c] to-[#d4af37] py-2.5 text-sm font-extrabold text-[#0b0a09]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main>
        {/* EXECUTIVE SPLIT HERO */}
        <section className="relative overflow-hidden pt-32 pb-20 sm:pt-36 sm:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 h-[420px] w-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,200,76,0.16),transparent_70%)] blur-3xl"
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-bold text-[#f5c84c]">
                  <Crown className="size-3.5" />
                  Executive Wholesale &amp; Reseller SMM Panel
                </div>

                <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.08]">
                  Wholesale SMM Infrastructure{" "}
                  <span className="bg-gradient-to-r from-[#fde68a] via-[#f5c84c] to-[#d4af37] bg-clip-text text-transparent">
                    Built for Scale.
                  </span>
                </h1>

                <p className="mt-5 text-base sm:text-lg text-stone-400 leading-relaxed max-w-xl">
                  Direct wholesale rates, automatic reseller tier discounts, high-throughput API v2,
                  and 24/7 concierge support on <strong className="text-white">{siteName}</strong>.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href={isLoggedIn ? "/home" : "/register"}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#f5c84c] via-[#e5b83b] to-[#d4af37] px-7 text-sm font-extrabold text-[#0b0a09] shadow-lg shadow-amber-500/20 transition hover:brightness-110"
                  >
                    {isLoggedIn ? "Open VIP Console" : "Create Free Account"}
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/services"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-amber-400/25 bg-white/[0.04] px-6 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Wholesale Price List
                  </Link>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 max-w-md">
                  <div>
                    <p className="text-2xl font-extrabold text-[#f5c84c]">
                      {formatNumber(stats?.orders || 109168)}+
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">Orders Delivered</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-white">
                      {formatNumber(stats?.users || 4339)}+
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">VIP Members</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-amber-200">
                      {formatNumber(stats?.partners || 168)}+
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">Child Panels</p>
                  </div>
                </div>
              </div>

              {/* Right Interactive VIP Tier Preview */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-amber-400/25 bg-gradient-to-b from-[#171511] to-[#0f0e0c] p-5 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-[#f5c84c]">
                        VIP Reseller Tiers
                      </p>
                      <h2 className="text-base font-extrabold text-white mt-0.5">
                        Compare Automatic Discount Levels
                      </h2>
                    </div>
                    <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-extrabold text-[#f5c84c]">
                      {selectedTier.discount}
                    </span>
                  </div>

                  {/* Tier Switcher */}
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {TIERS.map((tier) => {
                      const active = tier.id === selectedTier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setSelectedTierId(tier.id)}
                          className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                            active
                              ? "border-[#f5c84c] bg-[#f5c84c] text-[#0b0a09]"
                              : "border-white/10 bg-white/[0.03] text-stone-300 hover:border-amber-400/40"
                          }`}
                        >
                          {tier.name}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Tier Breakdown */}
                  <div className="mt-5 rounded-2xl border border-white/10 bg-[#0b0a09] p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-extrabold text-white">
                          {selectedTier.name} Tier
                        </p>
                        <p className="text-xs text-stone-400">{selectedTier.rateNote}</p>
                      </div>
                      <Award className="size-7 text-[#f5c84c]" />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-stone-500">API Access</p>
                        <p className="mt-0.5 font-bold text-white">{selectedTier.api}</p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-stone-500">Support SLA</p>
                        <p className="mt-0.5 font-bold text-amber-200">{selectedTier.support}</p>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs text-stone-300">
                      {selectedTier.perks.map((perk) => (
                        <li key={perk} className="flex items-center gap-2">
                          <Check className="size-3.5 text-[#f5c84c] shrink-0" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      href={isLoggedIn ? "/upgrade" : "/register"}
                      className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5c84c] to-[#d4af37] text-sm font-extrabold text-[#0b0a09] transition hover:brightness-110"
                    >
                      Unlock {selectedTier.name} Pricing
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* ACCEPTED PAYMENTS STRIP */}
            <div className="mt-14 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-stone-500 mb-3.5">
                Global Automated Payment Rails — 24/7 Instant Crediting
              </p>
              <GoldPaymentBar />
            </div>
          </div>
        </section>

        {/* MOVING PLATFORM MARQUEE */}
        <section className="border-y border-white/10 bg-[#12100d] py-5 overflow-hidden">
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#12100d] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#12100d] to-transparent" />
            <div className="l8-marquee-track gap-3.5">
              {[...PLATFORMS, ...PLATFORMS].map((p, idx) => (
                <button
                  key={`${p.id}-${idx}`}
                  type="button"
                  onClick={() => setActivePlatformId(p.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-bold text-stone-200 hover:border-amber-400/40 transition cursor-pointer"
                >
                  <span style={{ color: p.color }}>
                    <BrandGlyph id={p.id} className="size-4" />
                  </span>
                  <span>{p.name}</span>
                  <span className="text-amber-300/90 font-mono">{p.rate}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* WHOLESALE CATALOG */}
        <section id="catalog" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f5c84c]">
                Wholesale Service Directory
              </p>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Direct Rates Across 25+ Platforms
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
                        ? "border-[#f5c84c] bg-amber-400/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-stone-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <span style={{ color: p.color }}>
                      <BrandGlyph id={p.id} className="size-4" />
                    </span>
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 rounded-3xl border border-amber-400/20 bg-[#14120e] p-5 sm:p-7 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex items-center gap-3.5">
                  <span
                    className="flex size-12 items-center justify-center rounded-2xl"
                    style={{
                      backgroundColor: `${activePlatform.color}20`,
                      color: activePlatform.color,
                      border: `1px solid ${activePlatform.color}40`,
                    }}
                  >
                    <BrandGlyph id={activePlatform.id} className="size-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-extrabold text-white">
                      {activePlatform.name} Wholesale
                    </h3>
                    <p className="text-xs text-stone-400 mt-0.5">
                      From <strong className="text-[#f5c84c]">{activePlatform.rate}/1K</strong> •
                      Start: {activePlatform.speed} • {activePlatform.warranty}
                    </p>
                  </div>
                </div>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-4 py-2 text-xs font-bold text-[#f5c84c] hover:bg-[#f5c84c] hover:text-[#0b0a09] transition"
                >
                  All prices <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activePlatform.services.map((svc) => (
                  <Link
                    key={svc}
                    href={isLoggedIn ? "/new" : "/register"}
                    className="group flex items-center justify-between rounded-2xl border border-white/8 bg-[#0b0a09] px-4 py-3 text-sm font-medium text-stone-200 transition hover:border-amber-400/45 hover:text-white"
                  >
                    <span className="truncate pr-2">{svc}</span>
                    <ArrowRight className="size-4 shrink-0 text-stone-500 transition group-hover:translate-x-0.5 group-hover:text-[#f5c84c]" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* VIP TIER CARDS */}
        <section id="tiers" className="border-y border-white/10 bg-[#12100d] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f5c84c]">
                Built for Resellers &amp; Agencies
              </p>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Automatic Tier Upgrades as You Scale
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`flex flex-col justify-between rounded-3xl border p-6 transition ${
                    tier.id === "reseller"
                      ? "border-amber-400/60 bg-gradient-to-b from-amber-400/10 to-[#0f0e0c]"
                      : "border-white/10 bg-[#0b0a09]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-extrabold text-white">{tier.name}</h3>
                      <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-[#f5c84c]">
                        {tier.discount}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-stone-400">{tier.rateNote}</p>
                    <ul className="mt-5 space-y-2 text-xs text-stone-300">
                      {tier.perks.map((perk) => (
                        <li key={perk} className="flex items-center gap-2">
                          <Check className="size-3.5 text-[#f5c84c] shrink-0" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={isLoggedIn ? "/upgrade" : "/register"}
                    className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-xl border border-amber-400/30 text-xs font-bold text-[#f5c84c] hover:bg-[#f5c84c] hover:text-[#0b0a09] transition"
                  >
                    Get Started →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EXECUTIVE TESTIMONIALS */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Endorsed by Global Resellers
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              {REVIEWS.map((rv) => (
                <article
                  key={rv.name}
                  className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#14120e] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#f5c84c]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="size-4 fill-[#f5c84c]" />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-[#f5c84c]">
                        <TrendingUp className="size-3" /> {rv.metric}
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-stone-300 leading-relaxed">
                      &ldquo;{rv.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10">
                    <p className="text-sm font-bold text-white flex items-center gap-1.5">
                      {rv.name}
                      <BadgeCheck className="size-4 text-[#f5c84c]" />
                    </p>
                    <p className="text-xs text-stone-400">{rv.role}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-white/10 bg-[#12100d] py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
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
                        ? "border-amber-400/45 bg-[#181510]"
                        : "border-white/10 bg-[#0b0a09] hover:border-white/20"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-[15px] font-bold text-white">{item.q}</span>
                      <ChevronDown
                        className={`size-4 shrink-0 text-stone-400 transition-transform ${
                          isOpen ? "rotate-180 text-[#f5c84c]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-stone-400 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CARBON-GOLD FINALE CTA */}
        <section className="py-16 sm:py-24 px-4 sm:px-6">
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[32px] border border-amber-400/30 bg-gradient-to-br from-[#1d1911] via-[#12100c] to-[#0b0a09] px-6 py-14 sm:px-12 sm:py-18 text-center shadow-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-bold text-[#f5c84c]">
              <Sparkles className="size-3.5" />
              Executive Access
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              Unlock Wholesale SMM Rates on {siteName}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-stone-400">
              Free registration, instant 24/7 deposits, automatic reseller tiers, and full API v2
              access.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={isLoggedIn ? "/home" : "/register"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#f5c84c] via-[#e5b83b] to-[#d4af37] px-8 text-sm font-extrabold text-[#0b0a09] shadow-xl shadow-amber-500/20 transition hover:brightness-110"
              >
                {isLoggedIn ? "Open VIP Console" : "Create Free Account"}
                <ArrowRight className="size-4" />
              </Link>
              <a
                href={supportUrl}
                target={supportUrl.startsWith("http") ? "_blank" : undefined}
                rel={supportUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white transition hover:bg-white/12"
              >
                <Headphones className="size-4 text-[#f5c84c]" />
                Concierge Support
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#070605] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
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
                    <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#f5c84c] to-[#9a7209] text-sm font-black text-[#0b0a09]">
                      {siteName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-base font-extrabold text-white">{siteName}</span>
                  </>
                )}
              </Link>
              <p className="mt-3 max-w-sm text-sm text-stone-400 leading-relaxed">
                {site?.description ||
                  `${siteName} — Executive 24/7 wholesale SMM infrastructure built for agencies, creators, and global resellers.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {site?.telegram && (
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-semibold text-stone-200 hover:border-amber-400/50 hover:text-[#f5c84c] transition"
                  >
                    <Send className="size-3.5" /> Telegram
                  </a>
                )}
                {site?.zalo && (
                  <a
                    href={site.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-semibold text-stone-200 hover:border-amber-400/50 hover:text-[#f5c84c] transition"
                  >
                    <MessageCircle className="size-3.5" /> Zalo
                  </a>
                )}
                {site?.facebook && (
                  <a
                    href={site.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-semibold text-stone-200 hover:border-amber-400/50 hover:text-[#f5c84c] transition"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Navigation
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-stone-300">
                <li>
                  <Link href="/services" className="hover:text-[#f5c84c] transition">
                    Services &amp; Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-[#f5c84c] transition">
                    Blog &amp; Guides
                  </Link>
                </li>
                <li>
                  <Link href="/docs-api-v2" className="hover:text-[#f5c84c] transition">
                    API v2 Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/rule" className="hover:text-[#f5c84c] transition">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Concierge &amp; Contact
              </h4>
              <div className="mt-3 space-y-1.5 text-sm text-stone-300">
                {site?.email && <p>Email: {site.email}</p>}
                {site?.phone && <p>Phone: {site.phone}</p>}
                <p className="text-xs text-stone-500 pt-1">
                  24/7 VIP support via Dashboard Tickets, Telegram &amp; Live Chat.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <p>
              © {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
            <p>Executive Wholesale 24/7 SMM Panel</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
