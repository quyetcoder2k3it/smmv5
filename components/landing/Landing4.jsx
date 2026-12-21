"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  ChevronDown,
  Clock,
  Code2,
  CreditCard,
  Crown,
  Globe,
  Headphones,
  Lock,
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
    gradient: "from-[#f58529] via-[#dd2a7b] to-[#8134af]",
    eta: "1–5 mins",
    retention: "98.6%",
    warranty: "60-Day Refill",
    services: [
      "Instagram Real Followers",
      "Instagram Reels Views",
      "Instagram Post Likes",
      "Instagram Story Views",
      "Instagram Custom Comments",
      "Instagram Saves & Shares",
    ],
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#25f4ee",
    gradient: "from-[#06b6d4] via-[#111827] to-[#f43f5e]",
    eta: "1–3 mins",
    retention: "99.1%",
    warranty: "30-Day Refill",
    services: [
      "TikTok Followers",
      "TikTok Video Views",
      "TikTok Likes",
      "TikTok Live Stream Views",
      "TikTok Saves & Favorites",
      "TikTok Shares",
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#ff0000",
    gradient: "from-[#ef4444] to-[#b91c1c]",
    eta: "5–15 mins",
    retention: "99.4%",
    warranty: "90-Day Refill",
    services: [
      "YouTube High-Retention Views",
      "YouTube Subscribers",
      "YouTube 4000h Watch Time",
      "YouTube Shorts Views",
      "YouTube Video Likes",
      "YouTube Live Viewers",
    ],
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877f2",
    gradient: "from-[#2563eb] to-[#1d4ed8]",
    eta: "1–5 mins",
    retention: "98.8%",
    warranty: "30-Day Refill",
    services: [
      "Facebook Page Likes & Followers",
      "Facebook Profile Followers",
      "Facebook Post Likes & Reactions",
      "Facebook Live Stream Viewers",
      "Facebook Reels & Video Views",
      "Facebook Group Members",
    ],
  },
  {
    id: "telegram",
    name: "Telegram",
    color: "#2aabee",
    gradient: "from-[#38bdf8] to-[#0284c7]",
    eta: "Instant",
    retention: "99.2%",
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
    gradient: "from-[#334155] to-[#0f172a]",
    eta: "2–8 mins",
    retention: "97.9%",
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
    gradient: "from-[#22c55e] to-[#15803d]",
    eta: "10–30 mins",
    retention: "99.5%",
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
    gradient: "from-[#6366f1] to-[#4f46e5]",
    eta: "5–15 mins",
    retention: "98.4%",
    warranty: "30-Day Refill",
    services: [
      "Discord Online Members",
      "Discord Offline Members",
      "Discord Server Boosts",
      "Discord Message Reactions",
      "Discord Friend Requests",
      "Discord Community Growth",
    ],
  },
];

function BrandIcon({ id, className = "size-5" }) {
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

const CAPABILITIES = [
  {
    icon: Award,
    accent: "#f59e0b",
    title: "High-Retention Quality",
    desc: "Curated servers engineered for natural delivery curves, strong retention, and transparent refill warranties.",
  },
  {
    icon: Zap,
    accent: "#c084fc",
    title: "Sub-Minute Dispatch",
    desc: "Automated routing sends your order to the optimal server within seconds so campaigns never lose momentum.",
  },
  {
    icon: ShieldCheck,
    accent: "#34d399",
    title: "Zero-Password Privacy",
    desc: "We never ask for account credentials. Provide only a public URL while optional 2FA secures your panel wallet.",
  },
  {
    icon: CreditCard,
    accent: "#38bdf8",
    title: "Instant 24/7 Deposits",
    desc: "Automated payment gateways credit your balance in seconds around the clock with complete ledger transparency.",
  },
  {
    icon: Code2,
    accent: "#f472b6",
    title: "Reseller API v2 Suite",
    desc: "Standardized JSON endpoints, wholesale tier discounts, and seamless child-panel connectivity for agencies.",
  },
  {
    icon: Headphones,
    accent: "#fbbf24",
    title: "24/7 Concierge Support",
    desc: "Dedicated specialists available day and night via tickets, Telegram, and live chat to resolve any request fast.",
  },
];

const WORKFLOW = [
  {
    step: "01",
    title: "Join in Seconds",
    desc: "Create your complimentary account to explore all live servers, pricing tiers, and API documentation.",
  },
  {
    step: "02",
    title: "Fund Your Wallet",
    desc: "Add balance seamlessly through automated payment rails with zero waiting time.",
  },
  {
    step: "03",
    title: "Scale Effortlessly",
    desc: "Select a service, paste your public link, and watch real-time growth unfold in your dashboard.",
  },
];

const TESTIMONIALS = [
  {
    name: "Victoria Reed",
    role: "Luxury Brand Strategist",
    metric: "+1.4M Reach",
    quote:
      "The dashboard feels like an enterprise SaaS product. Reliable servers, clean reporting, and rapid support whenever we launch a campaign.",
  },
  {
    name: "Marcus Vance",
    role: "Music Label Manager",
    metric: "+620K Plays",
    quote:
      "We rely on this panel for Spotify, YouTube, and Instagram rollouts. Consistent delivery and zero headaches across every release.",
  },
  {
    name: "Elena Rostova",
    role: "Reseller Agency Owner",
    metric: "+45K Orders",
    quote:
      "API v2 uptime has been rock solid. Our clients love the speed and we love the automated tier pricing and instant refills.",
  },
];

const FAQS = [
  {
    q: "Is my social media account safe when using this panel?",
    a: "Yes. We never request passwords or private access tokens. Only a public URL is needed to deliver likes, views, followers, or members.",
  },
  {
    q: "How fast do orders start after submission?",
    a: "Most services start automatically within 1 to 10 minutes. Exact start speed and refill coverage are clearly displayed on every server.",
  },
  {
    q: "How do refills and refunds work?",
    a: "Refill-enabled services include one-click or automated replacement within the guarantee window. Undelivered or canceled orders are refunded automatically to your balance.",
  },
  {
    q: "Do you support wholesale pricing and API v2?",
    a: "Yes. Resellers and agencies receive automatic tier discounts based on volume along with full API v2 integration docs.",
  },
];

function formatNumber(n) {
  const num = Number(n || 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-US");
}

export default function Landing4({ host = "", stats = {}, site = {}, isLoggedIn = false }) {
  const siteName = site?.name || site?.title || host || "SMM Panel";
  const logoUrl = site?.logo || "";
  const supportUrl =
    site?.telegram || site?.zalo || site?.facebook || (isLoggedIn ? "/tickets" : "/login");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activePlatformId, setActivePlatformId] = useState("instagram");
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activePlatform = useMemo(
    () => PLATFORMS.find((p) => p.id === activePlatformId) || PLATFORMS[0],
    [activePlatformId]
  );

  return (
    <div className="min-h-screen bg-[#080612] text-[#f5f3ff] antialiased selection:bg-purple-500 selection:text-white">
      <style jsx global>{`
        @keyframes l4-float-a {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(-3deg);
          }
          50% {
            transform: translate3d(6px, -14px, 0) rotate(4deg);
          }
        }
        @keyframes l4-float-b {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(3deg);
          }
          50% {
            transform: translate3d(-8px, -12px, 0) rotate(-4deg);
          }
        }
        .l4-fa {
          animation: l4-float-a 6s ease-in-out infinite;
        }
        .l4-fb {
          animation: l4-float-b 7s ease-in-out infinite;
        }
      `}</style>

      {/* FLOATING GLASS HEADER */}
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:pt-4">
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border px-4 sm:px-6 py-2.5 transition-all duration-300 ${
            scrolled
              ? "border-white/15 bg-[#0e0a1f]/90 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
              : "border-white/10 bg-white/[0.03] backdrop-blur-xl"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={siteName}
                className="h-8 w-auto max-w-[160px] object-contain"
              />
            ) : (
              <>
                <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 via-fuchsia-500 to-amber-400 text-sm font-black text-white shadow-lg shadow-purple-500/30">
                  {siteName.slice(0, 1).toUpperCase()}
                </span>
                <span className="text-base font-extrabold tracking-tight text-white">
                  {siteName}
                </span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-purple-100/75">
            <a href="#services" className="hover:text-white transition">
              Services
            </a>
            <a href="#capabilities" className="hover:text-white transition">
              Capabilities
            </a>
            <a href="#workflow" className="hover:text-white transition">
              Workflow
            </a>
            <a href="#faq" className="hover:text-white transition">
              FAQ
            </a>
            <Link href="/services" className="hover:text-white transition">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {!isLoggedIn && (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium text-purple-100/85 hover:bg-white/10 hover:text-white transition"
              >
                Sign in
              </Link>
            )}
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-purple-600/30 transition hover:brightness-110"
            >
              {isLoggedIn ? "Dashboard" : "Get Started"}
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex md:hidden size-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div className="md:hidden mx-auto mt-2 max-w-6xl rounded-3xl border border-white/12 bg-[#110c24]/95 backdrop-blur-2xl p-4 space-y-1 shadow-2xl">
            {[
              { label: "Services", href: "#services" },
              { label: "Capabilities", href: "#capabilities" },
              { label: "Workflow", href: "#workflow" },
              { label: "FAQ", href: "#faq" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-purple-100 hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-purple-100 hover:bg-white/10"
            >
              Pricing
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
                  className="flex items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 py-2.5 text-sm font-bold text-white"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main>
        {/* LUXURY AURORA HERO */}
        <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
          {/* Ambient Aurora Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-[480px] w-[860px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(147,51,234,0.28),rgba(236,72,153,0.14)_45%,transparent_72%)] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-40 right-1/4 h-[280px] w-[360px] rounded-full bg-amber-400/12 blur-3xl"
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold text-amber-200">
              <Crown className="size-3.5 text-amber-300" />
              <span>Premium Automated SMM Infrastructure</span>
            </div>

            <h1 className="mx-auto mt-6 max-w-4xl text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              Elevate Your Social Presence With{" "}
              <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
                Luxury-Grade
              </span>{" "}
              SMM Automation
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-purple-100/70 leading-relaxed">
              Experience effortless social media scaling on{" "}
              <strong className="text-white">{siteName}</strong>. High-retention followers, likes,
              views, and members across 25+ platforms — delivered automatically with 24/7 concierge
              support.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={isLoggedIn ? "/home" : "/register"}
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-500 px-7 text-sm font-bold text-white shadow-[0_0_36px_rgba(168,85,247,0.4)] transition hover:brightness-110"
              >
                {isLoggedIn ? "Open Dashboard" : "Create Free Account"}
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-7 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/10"
              >
                Explore All Prices
              </Link>
            </div>

            {/* FLOATING GLASS SHOWCASE CONSOLE */}
            <div className="relative mx-auto mt-14 max-w-4xl">
              {/* Floating Colorful Platform Orbs */}
              <button
                type="button"
                aria-label="Instagram"
                onClick={() => setActivePlatformId("instagram")}
                className="hidden sm:flex l4-fa absolute -top-6 -left-5 z-20 size-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-xl shadow-pink-500/30 ring-2 ring-white/25 cursor-pointer hover:scale-110 transition"
              >
                <BrandIcon id="instagram" className="size-6" />
              </button>
              <button
                type="button"
                aria-label="YouTube"
                onClick={() => setActivePlatformId("youtube")}
                className="hidden sm:flex l4-fb absolute -top-5 -right-5 z-20 size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff0000] to-[#dc2626] text-white shadow-xl shadow-red-500/30 ring-2 ring-white/25 cursor-pointer hover:scale-110 transition"
              >
                <BrandIcon id="youtube" className="size-6" />
              </button>
              <button
                type="button"
                aria-label="Telegram"
                onClick={() => setActivePlatformId("telegram")}
                className="hidden sm:flex l4-fb absolute -bottom-5 left-10 z-20 size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2aabee] to-[#0284c7] text-white shadow-xl shadow-sky-500/30 ring-2 ring-white/25 cursor-pointer hover:scale-110 transition"
              >
                <BrandIcon id="telegram" className="size-5" />
              </button>
              <button
                type="button"
                aria-label="TikTok"
                onClick={() => setActivePlatformId("tiktok")}
                className="hidden sm:flex l4-fa absolute -bottom-5 right-10 z-20 size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#06b6d4] via-[#111827] to-[#f43f5e] text-white shadow-xl shadow-cyan-500/30 ring-2 ring-white/25 cursor-pointer hover:scale-110 transition"
              >
                <BrandIcon id="tiktok" className="size-5" />
              </button>

              <div className="relative z-10 rounded-[28px] border border-white/15 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-5 sm:p-7 backdrop-blur-2xl shadow-[0_32px_90px_rgba(0,0,0,0.6)] text-left">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br ${activePlatform.gradient} text-white shadow-lg`}
                    >
                      <BrandIcon id={activePlatform.id} className="size-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-300/90">
                        Live Service Console
                      </p>
                      <h2 className="text-lg font-bold text-white">
                        {activePlatform.name} Growth Suite
                      </h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-300">
                      Start: {activePlatform.eta}
                    </span>
                    <span className="rounded-full border border-amber-400/25 bg-amber-500/15 px-3 py-1 font-semibold text-amber-200">
                      {activePlatform.warranty}
                    </span>
                  </div>
                </div>

                {/* Interactive platform pills */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => {
                    const selected = p.id === activePlatform.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActivePlatformId(p.id)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          selected
                            ? "border-purple-400/60 bg-white/15 text-white shadow-md"
                            : "border-white/10 bg-white/[0.03] text-purple-100/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span style={{ color: p.color }}>
                          <BrandIcon id={p.id} className="size-3.5" />
                        </span>
                        {p.name}
                      </button>
                    );
                  })}
                </div>

                {/* Live Service Preview Grid */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {activePlatform.services.map((svc) => (
                    <Link
                      key={svc}
                      href={isLoggedIn ? "/new" : "/register"}
                      className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0b0818]/80 px-4 py-3 text-sm font-medium text-purple-50 transition hover:border-purple-400/50 hover:bg-white/[0.07]"
                    >
                      <span className="truncate pr-2">{svc}</span>
                      <ArrowRight className="size-4 shrink-0 text-purple-300/60 transition group-hover:translate-x-0.5 group-hover:text-amber-300" />
                    </Link>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs text-purple-200/70">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="size-3.5 text-emerald-400" /> Retention {activePlatform.retention}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="size-3.5 text-amber-300" /> No Password Needed
                    </span>
                  </div>
                  <Link
                    href={isLoggedIn ? "/new" : "/register"}
                    className="inline-flex items-center gap-1.5 font-bold text-amber-300 hover:text-amber-200"
                  >
                    Launch Campaign
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LUXURY METRICS BAR */}
        <section className="border-y border-white/10 bg-white/[0.02] py-10">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                {formatNumber(stats?.orders || 109168)}+
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-purple-200/60">
                Orders Delivered
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-white to-fuchsia-200 bg-clip-text text-transparent">
                {formatNumber(stats?.users || 4339)}+
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-purple-200/60">
                Global Clients
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-white to-amber-200 bg-clip-text text-transparent">
                {formatNumber(stats?.partners || 168)}+
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-purple-200/60">
                Agency Partners
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
                99.9%
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-purple-200/60">
                Automated Uptime
              </p>
            </div>
          </div>
        </section>

        {/* CAPABILITIES BENTO */}
        <section id="capabilities" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                Engineered for Excellence
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Built for Creators, Brands &amp; Agencies
              </h2>
              <p className="mt-3 text-base text-purple-100/65">
                Every detail is refined to deliver speed, stability, and effortless scale.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="group rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition hover:-translate-y-1 hover:border-purple-400/40 hover:bg-white/[0.05]"
                  >
                    <span
                      className="inline-flex size-12 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: `${cap.accent}1a`,
                        color: cap.accent,
                        border: `1px solid ${cap.accent}35`,
                      }}
                    >
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-5 text-lg font-bold text-white">{cap.title}</h3>
                    <p className="mt-2 text-sm text-purple-100/65 leading-relaxed">{cap.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3-STEP EXECUTIVE WORKFLOW */}
        <section id="workflow" className="border-y border-white/10 bg-white/[0.02] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-400">
                Seamless Onboarding
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Start Growing in Three Steps
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {WORKFLOW.map((item) => (
                <div
                  key={item.step}
                  className="rounded-3xl border border-white/10 bg-[#0d091c] p-7 relative overflow-hidden"
                >
                  <span className="inline-flex items-center rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-200">
                    Step {item.step}
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-purple-100/65 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CLIENT TESTIMONIALS */}
        <section id="services" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Trusted by Leading Creators &amp; Agencies
              </h2>
              <p className="mt-3 text-base text-purple-100/65">
                Verified feedback from clients scaling their social presence every day.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              {TESTIMONIALS.map((t) => (
                <article
                  key={t.name}
                  className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="size-4 fill-amber-400" />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/20 px-2.5 py-1 text-xs font-bold text-purple-200">
                        <TrendingUp className="size-3" /> {t.metric}
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-purple-50/85 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-white flex items-center gap-1.5">
                        {t.name}
                        <BadgeCheck className="size-4 text-amber-300" />
                      </p>
                      <p className="text-xs text-purple-200/60">{t.role}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section id="faq" className="border-t border-white/10 bg-white/[0.02] py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-sm sm:text-base text-purple-100/65">
                Clear answers to help you launch with confidence.
              </p>
            </div>

            <div className="mt-10 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`rounded-2xl border transition ${
                      isOpen
                        ? "border-purple-400/50 bg-white/[0.06]"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-[15px] font-bold text-white">{item.q}</span>
                      <ChevronDown
                        className={`size-4 shrink-0 text-purple-300 transition-transform ${
                          isOpen ? "rotate-180 text-amber-300" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-purple-100/70 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* LUXURY AURORA CTA */}
        <section className="py-16 sm:py-24 px-4 sm:px-6">
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[34px] border border-purple-400/25 bg-gradient-to-br from-[#1b1038] via-[#120b27] to-[#231135] px-6 py-14 sm:px-12 sm:py-20 text-center shadow-2xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-[480px] rounded-full bg-gradient-to-r from-purple-500/35 via-fuchsia-500/30 to-amber-400/25 blur-3xl"
            />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-200">
                <Sparkles className="size-3.5" />
                Begin Your Growth Journey
              </span>
              <h2 className="mx-auto mt-5 max-w-2xl text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                Ready to Scale Without Limits?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-purple-100/75">
                Join {formatNumber(stats?.users || 4339)}+ creators and agencies automating their
                social media growth on {siteName}.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href={isLoggedIn ? "/home" : "/register"}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-500 px-8 text-sm font-bold text-white shadow-xl shadow-purple-600/35 transition hover:brightness-110"
                >
                  {isLoggedIn ? "Go to Dashboard" : "Create Free Account"}
                  <ArrowRight className="size-4" />
                </Link>
                <a
                  href={supportUrl}
                  target={supportUrl.startsWith("http") ? "_blank" : undefined}
                  rel={supportUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white transition hover:bg-white/12"
                >
                  <Headphones className="size-4 text-amber-300" />
                  Contact Support
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* LUXURY FOOTER */}
      <footer className="border-t border-white/10 bg-[#05040d] py-12">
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
                    <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 via-fuchsia-500 to-amber-400 text-sm font-black text-white">
                      {siteName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-base font-extrabold text-white">{siteName}</span>
                  </>
                )}
              </Link>
              <p className="mt-3 max-w-sm text-sm text-purple-100/60 leading-relaxed">
                {site?.description ||
                  `${siteName} — Premium 24/7 automated social media marketing platform engineered for speed, retention, and global scale.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {site?.telegram && (
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-semibold text-purple-100 hover:border-sky-400/50 hover:text-sky-300 transition"
                  >
                    <Send className="size-3.5" /> Telegram
                  </a>
                )}
                {site?.zalo && (
                  <a
                    href={site.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-semibold text-purple-100 hover:border-blue-400/50 hover:text-blue-300 transition"
                  >
                    <MessageCircle className="size-3.5" /> Zalo
                  </a>
                )}
                {site?.facebook && (
                  <a
                    href={site.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-semibold text-purple-100 hover:border-blue-500/50 hover:text-blue-400 transition"
                  >
                    Facebook
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-200/50">
                Navigation
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-purple-100/75">
                <li>
                  <Link href="/services" className="hover:text-amber-300 transition">
                    Services &amp; Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-amber-300 transition">
                    Blog &amp; Guides
                  </Link>
                </li>
                <li>
                  <Link href="/docs-api-v2" className="hover:text-amber-300 transition">
                    API v2 Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/rule" className="hover:text-amber-300 transition">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-200/50">
                Support &amp; Contact
              </h4>
              <div className="mt-3 space-y-1.5 text-sm text-purple-100/75">
                {site?.email && <p>Email: {site.email}</p>}
                {site?.phone && <p>Phone: {site.phone}</p>}
                <p className="text-xs text-purple-200/50 pt-1">
                  24/7 concierge support via Tickets, Telegram &amp; Live Chat.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-purple-200/45">
            <p>
              © {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
            <p>Premium Automated 24/7 SMM Panel</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
