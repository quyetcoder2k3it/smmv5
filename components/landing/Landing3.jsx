"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Code2,
  CreditCard,
  Globe,
  Headphones,
  Menu,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  X,
  Zap,
} from "lucide-react";

const PLATFORMS = [
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877f2",
    sampleService: "Facebook Likes & Page Followers",
    speed: "Fast • 1–5 mins",
    warranty: "30-day refill",
    items: ["Post Likes", "Profile Followers", "Live Stream Views", "Custom Comments"],
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#0f172a",
    sampleService: "TikTok Likes & Video Views",
    speed: "Automated • 1–3 mins",
    warranty: "High retention",
    items: ["TikTok Followers", "Video Likes", "For You Views", "Live Stream Views"],
  },
  {
    id: "instagram",
    name: "Instagram",
    color: "#e1306c",
    sampleService: "Instagram Followers & Reels Views",
    speed: "Fast • 2–10 mins",
    warranty: "60-day refill",
    items: ["Real Followers", "Post Likes", "Reels Views", "Saves & Shares"],
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#ff0000",
    sampleService: "YouTube Views & Subscribers",
    speed: "Steady • Natural pace",
    warranty: "90-day refill",
    items: ["Video Views", "Subscribers", "4000h Watch Time", "Shorts Views"],
  },
  {
    id: "telegram",
    name: "Telegram",
    color: "#2aabee",
    sampleService: "Telegram Channel & Group Members",
    speed: "Instant • 1–5 mins",
    warranty: "Non-drop",
    items: ["Channel Members", "Group Members", "Premium Members", "Post Views"],
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    color: "#0f172a",
    sampleService: "X Followers & Impressions",
    speed: "Fast • ~5 mins",
    warranty: "30-day refill",
    items: ["X Followers", "Likes & Retweets", "Tweet Views", "Impressions"],
  },
  {
    id: "discord",
    name: "Discord",
    color: "#5865f2",
    sampleService: "Discord Server Members & Boosts",
    speed: "Reliable • 5–15 mins",
    warranty: "30-day refill",
    items: ["Online Members", "Offline Members", "Server Boosts", "Reactions"],
  },
  {
    id: "shopee",
    name: "Shopee",
    color: "#ee4d2d",
    sampleService: "Shopee Followers & Live Views",
    speed: "Fast • 2–10 mins",
    warranty: "Safe delivery",
    items: ["Shop Followers", "Product Likes", "Shopee Live Views", "Video Views"],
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
    case "discord":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04A19.74 19.74 0 0 0 3.68 4.37a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01c.12.1.25.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.23 2a.08.08 0 0 0 .08.03 19.83 19.83 0 0 0 6-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
        </svg>
      );
    case "shopee":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 1.5a4.5 4.5 0 0 0-4.46 3.9H4.2c-.66 0-1.2.54-1.2 1.2l.85 13.75A2.4 2.4 0 0 0 6.24 22.5h11.52a2.4 2.4 0 0 0 2.39-2.15L21 6.6c0-.66-.54-1.2-1.2-1.2h-3.34A4.5 4.5 0 0 0 12 1.5Zm0 2a2.5 2.5 0 0 1 2.44 1.9H9.56A2.5 2.5 0 0 1 12 3.5Zm.16 5.65c1.82 0 3.16.84 3.4 2.25l-1.54.22c-.16-.75-.84-1.18-1.88-1.18-1.1 0-1.74.47-1.74 1.15 0 .64.48.96 1.95 1.24 2.24.42 3.45 1.12 3.45 2.66 0 1.66-1.42 2.86-3.68 2.86-2.18 0-3.65-1.02-3.92-2.62l1.56-.24c.21.95 1.03 1.54 2.38 1.54 1.26 0 2.02-.54 2.02-1.35 0-.74-.5-1.08-2.08-1.38-2.15-.4-3.32-1.1-3.32-2.55 0-1.52 1.36-2.6 3.4-2.6Z" />
        </svg>
      );
    default:
      return <Globe className={className} />;
  }
}

const STEPS = [
  {
    num: "01",
    title: "Create a free account",
    desc: "Sign up in 15 seconds with your username and email to unlock full service lists and live pricing.",
  },
  {
    num: "02",
    title: "Add funds instantly",
    desc: "Top up 24/7 via automated bank transfer, cards, or crypto with instant balance crediting.",
  },
  {
    num: "03",
    title: "Paste link & grow",
    desc: "Choose your service, enter the quantity, and watch live delivery progress in your dashboard.",
  },
];

const TESTIMONIALS = [
  {
    name: "Alex Morgan",
    role: "E-Commerce Founder",
    quote:
      "Clean interface and effortless workflow. Instant deposits and rock-solid delivery for all our product launch campaigns.",
  },
  {
    name: "Chloe Bennett",
    role: "Content Creator",
    quote:
      "Everything is transparent — delivery speed, refill guarantee, and live order progress are all clear right from mobile.",
  },
  {
    name: "Daniel Carter",
    role: "Marketing Agency Director",
    quote:
      "API v2 integration was seamless. Wholesale reseller discounts and fast ticket support make this our go-to panel.",
  },
];

const FAQS = [
  {
    q: "Do I need to share my social media password?",
    a: "Never. We only need the public link to the profile, post, channel, or video you want to grow. Your credentials stay 100% private.",
  },
  {
    q: "How quickly are deposits added to my balance?",
    a: "Our automated payment system operates 24/7. Once confirmed, funds are credited to your account within seconds.",
  },
  {
    q: "What happens if an order drops or cannot be completed?",
    a: "Canceled or partial orders are automatically refunded for the undelivered portion. Refill-enabled servers support one-click refills directly in Order History.",
  },
  {
    q: "Can I connect via API or resell services?",
    a: "Yes. We offer a full API v2 endpoint with documentation and automatic tier upgrades for resellers and agencies.",
  },
];

function formatNumber(n) {
  const num = Number(n || 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-US");
}

export default function Landing3({ host = "", stats = {}, site = {}, isLoggedIn = false }) {
  const siteName = site?.name || site?.title || host || "SMM Panel";
  const logoUrl = site?.logo || "";
  const supportUrl =
    site?.telegram || site?.zalo || site?.facebook || (isLoggedIn ? "/tickets" : "/login");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(PLATFORMS[0]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
      <style jsx global>{`
        @keyframes l3-float-1 {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(-3deg);
          }
          50% {
            transform: translate3d(6px, -14px, 0) rotate(4deg);
          }
        }
        @keyframes l3-float-2 {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(3deg);
          }
          50% {
            transform: translate3d(-8px, -12px, 0) rotate(-4deg);
          }
        }
        @keyframes l3-float-3 {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          33% {
            transform: translate3d(8px, -10px, 0) rotate(5deg);
          }
          66% {
            transform: translate3d(-6px, -16px, 0) rotate(-4deg);
          }
        }
        @keyframes l3-marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .l3-f1 {
          animation: l3-float-1 5.6s ease-in-out infinite;
        }
        .l3-f2 {
          animation: l3-float-2 6.4s ease-in-out infinite;
        }
        .l3-f3 {
          animation: l3-float-3 7.2s ease-in-out infinite;
        }
        .l3-marquee-track {
          display: flex;
          width: max-content;
          animation: l3-marquee 26s linear infinite;
        }
        .l3-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* CLEAN MINIMAL HEADER */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
          scrolled
            ? "border-b border-slate-200/80 bg-white/85 backdrop-blur-md py-3"
            : "bg-white/60 backdrop-blur-sm py-4"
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
                <span className="flex size-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
                  {siteName.slice(0, 1).toUpperCase()}
                </span>
                <span className="text-base font-bold tracking-tight text-slate-900">
                  {siteName}
                </span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#platforms" className="hover:text-slate-900 transition">
              Platforms
            </a>
            <a href="#features" className="hover:text-slate-900 transition">
              Features
            </a>
            <a href="#steps" className="hover:text-slate-900 transition">
              How it works
            </a>
            <a href="#faq" className="hover:text-slate-900 transition">
              FAQ
            </a>
            <Link href="/services" className="hover:text-slate-900 transition">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {!isLoggedIn && (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
              >
                Sign in
              </Link>
            )}
            <Link
              href={isLoggedIn ? "/home" : "/register"}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600"
            >
              {isLoggedIn ? "Dashboard" : "Get started free"}
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex md:hidden size-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
            {[
              { label: "Platforms", href: "#platforms" },
              { label: "Features", href: "#features" },
              { label: "How it works", href: "#steps" },
              { label: "FAQ", href: "#faq" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Services &amp; Pricing
            </Link>
            {!isLoggedIn && (
              <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="flex items-center justify-center rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-800"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="flex items-center justify-center rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main>
        {/* SPLIT MINIMALIST HERO */}
        <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
          {/* Colorful pastel ambient mesh */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/4 h-[380px] w-[380px] rounded-full bg-blue-400/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 right-1/4 h-[340px] w-[340px] rounded-full bg-pink-400/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 h-[280px] w-[480px] rounded-full bg-violet-400/12 blur-3xl"
          />

          {/* Subtle drifting peripheral platform icons on wide screens */}
          <button
            type="button"
            aria-label="Select Facebook"
            onClick={() => setSelectedPlatform(PLATFORMS[0])}
            className="hidden xl:flex l3-f2 absolute top-28 left-8 z-10 size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1877f2] to-[#3b82f6] text-white shadow-lg shadow-blue-500/25 ring-4 ring-white/80 hover:scale-110 transition cursor-pointer"
          >
            <PlatformIcon id="facebook" className="size-6" />
          </button>
          <button
            type="button"
            aria-label="Select Discord"
            onClick={() => setSelectedPlatform(PLATFORMS[6])}
            className="hidden xl:flex l3-f3 absolute bottom-20 left-12 z-10 size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5865f2] to-[#818cf8] text-white shadow-lg shadow-indigo-500/25 ring-4 ring-white/80 hover:scale-110 transition cursor-pointer"
          >
            <PlatformIcon id="discord" className="size-5" />
          </button>

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-gradient-to-r from-blue-50 to-violet-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
                  <span className="size-1.5 rounded-full bg-blue-600 animate-pulse" />
                  Automated 24/7 SMM Panel
                </div>

                <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                  Social media growth made{" "}
                  <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 bg-clip-text text-transparent">
                    simple, transparent
                  </span>{" "}
                  and automated.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Manage engagement campaigns across Facebook, TikTok, Instagram, YouTube, and
                  Telegram from one clean dashboard — instant deposits, fast delivery, and no
                  password required.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href={isLoggedIn ? "/new" : "/register"}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-slate-900 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600"
                  >
                    {isLoggedIn ? "Place New Order" : "Create Free Account"}
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/services"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    View Pricing
                  </Link>
                </div>

                {/* Clean Inline Metrics */}
                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-6 max-w-md">
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                      {formatNumber(stats?.orders || 109168)}+
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Orders Completed</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                      {formatNumber(stats?.users || 4339)}+
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Active Users</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                      {formatNumber(stats?.partners || 168)}+
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">API Partners</p>
                  </div>
                </div>
              </div>

              {/* Right Interactive Preview Card with Floating Colorful Icons */}
              <div className="lg:col-span-6 relative">
                {/* Floating Colorful Platform Badges */}
                <button
                  type="button"
                  aria-label="Select Instagram"
                  onClick={() => setSelectedPlatform(PLATFORMS[2])}
                  className="l3-f1 absolute -top-5 -right-2 sm:-right-5 z-20 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-xl shadow-pink-500/30 ring-4 ring-white hover:scale-110 transition cursor-pointer"
                >
                  <PlatformIcon id="instagram" className="size-6" />
                </button>
                <button
                  type="button"
                  aria-label="Select Telegram"
                  onClick={() => setSelectedPlatform(PLATFORMS[4])}
                  className="l3-f2 absolute -top-4 left-6 sm:-left-4 z-20 flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2aabee] to-[#0ea5e9] text-white shadow-xl shadow-sky-500/30 ring-4 ring-white hover:scale-110 transition cursor-pointer"
                >
                  <PlatformIcon id="telegram" className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label="Select YouTube"
                  onClick={() => setSelectedPlatform(PLATFORMS[3])}
                  className="l3-f3 absolute -bottom-5 left-8 sm:-left-5 z-20 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff0000] to-[#f43f5e] text-white shadow-xl shadow-red-500/30 ring-4 ring-white hover:scale-110 transition cursor-pointer"
                >
                  <PlatformIcon id="youtube" className="size-6" />
                </button>
                <button
                  type="button"
                  aria-label="Select TikTok"
                  onClick={() => setSelectedPlatform(PLATFORMS[1])}
                  className="l3-f1 absolute -bottom-4 right-6 sm:-right-4 z-20 flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#06b6d4] text-white shadow-xl shadow-cyan-500/25 ring-4 ring-white hover:scale-110 transition cursor-pointer"
                  style={{ animationDelay: "1.2s" }}
                >
                  <PlatformIcon id="tiktok" className="size-5" />
                </button>

                <div className="relative z-10 rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-sm p-5 sm:p-6 shadow-[0_24px_60px_-15px_rgba(37,99,235,0.12)]">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Quick Preview
                      </p>
                      <h2 className="text-base font-bold text-slate-900 mt-0.5">
                        Pick a platform to explore services
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                      Online 24/7
                    </span>
                  </div>

                  {/* Platform selector icons */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {PLATFORMS.slice(0, 6).map((p) => {
                      const active = p.id === selectedPlatform.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedPlatform(p)}
                          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                          }`}
                        >
                          <span style={{ color: active ? "#ffffff" : p.color }}>
                            <PlatformIcon id={p.id} className="size-3.5" />
                          </span>
                          {p.name}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Platform Detail Card */}
                  <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex size-10 items-center justify-center rounded-xl bg-white shadow-sm border border-slate-200/70"
                          style={{ color: selectedPlatform.color }}
                        >
                          <PlatformIcon id={selectedPlatform.id} className="size-5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {selectedPlatform.sampleService}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {selectedPlatform.speed} • {selectedPlatform.warranty}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {selectedPlatform.items.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200/60"
                        >
                          <Check className="size-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-slate-200/70">
                      <span className="text-xs text-slate-500">
                        Instant automated deposits • 24/7 processing
                      </span>
                      <Link
                        href={isLoggedIn ? "/new" : "/register"}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                      >
                        Order now
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MOVING COLORFUL PLATFORM MARQUEE */}
        <section className="border-t border-slate-200/70 bg-gradient-to-r from-blue-50/40 via-white to-pink-50/40 py-5 overflow-hidden">
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent" />
            <div className="l3-marquee-track gap-3.5">
              {[...PLATFORMS, ...PLATFORMS].map((p, idx) => (
                <button
                  key={`${p.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedPlatform(p)}
                  className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 cursor-pointer"
                >
                  <span
                    className="flex size-6 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: `${p.color}18`,
                      color: p.color,
                    }}
                  >
                    <PlatformIcon id={p.id} className="size-3.5" />
                  </span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CLEAN PLATFORM STRIP */}
        <section id="platforms" className="border-y border-slate-200/70 bg-slate-50/60 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Every major platform in one place
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Hundreds of reliable servers built for creators, brands, and resellers.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View all prices
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {PLATFORMS.map((p) => (
                <Link
                  key={p.id}
                  href={isLoggedIn ? "/new" : "/services"}
                  className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-blue-300 hover:shadow-md hover:shadow-slate-900/5"
                >
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-110"
                    style={{
                      backgroundColor: `${p.color}16`,
                      color: p.color,
                    }}
                  >
                    <PlatformIcon id={p.id} className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                    <p className="text-xs text-slate-500 truncate">{p.items[0]}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* MINIMALIST BENTO FEATURES */}
        <section id="features" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Why {siteName}
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Minimalist design built for maximum speed
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Deposits, order fulfillment, refills, and balance tracking are completely automated.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Bento 1 */}
              <div className="rounded-3xl border border-slate-200/80 bg-slate-50/50 p-7 transition hover:bg-white hover:shadow-lg hover:shadow-slate-900/5">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600">
                  <Zap className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  Instant processing &amp; live tracking
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Orders are dispatched automatically the moment you submit. Monitor start count,
                  delivered progress, and remaining quantity in real time.
                </p>
              </div>

              {/* Bento 2 */}
              <div className="rounded-3xl border border-slate-200/80 bg-slate-50/50 p-7 transition hover:bg-white hover:shadow-lg hover:shadow-slate-900/5">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-emerald-600/10 text-emerald-600">
                  <ShieldCheck className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  Privacy-first — No password needed
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Simply paste your public profile or post URL. Protect your panel account with
                  built-in Two-Factor Authentication via Telegram or Google Authenticator.
                </p>
              </div>

              {/* Bento 3 */}
              <div className="rounded-3xl border border-slate-200/80 bg-slate-50/50 p-7 transition hover:bg-white hover:shadow-lg hover:shadow-slate-900/5">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
                  <CreditCard className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  Automated 24/7 deposits
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Top up anytime using instant bank transfer, QR payments, or cards with transparent
                  transaction logs and automatic balance updates.
                </p>
              </div>

              {/* Bento 4 */}
              <div className="rounded-3xl border border-slate-200/80 bg-slate-50/50 p-7 transition hover:bg-white hover:shadow-lg hover:shadow-slate-900/5">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-violet-600/10 text-violet-600">
                  <Code2 className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  API v2 &amp; Reseller tier pricing
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Connect your child panel effortlessly with standard API v2 endpoints, automatic
                  tier discounts, and dedicated 24/7 agency support.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3-STEP TIMELINE */}
        <section id="steps" className="border-y border-slate-200/70 bg-slate-50/60 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Quick Start
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Grow in just 3 simple steps
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((step) => (
                <div
                  key={step.num}
                  className="rounded-3xl border border-slate-200/80 bg-white p-7"
                >
                  <span className="inline-flex items-center justify-center rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                    {step.num}
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MINIMALIST TESTIMONIALS */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Trusted by thousands of customers
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Real feedback from creators, store owners, and marketing agencies.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="size-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm text-slate-700 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <p className="text-sm font-bold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CLEAN FAQ */}
        <section id="faq" className="border-t border-slate-200/70 bg-slate-50/50 py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Frequently asked questions
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                Everything you need to know before placing your first order.
              </p>
            </div>

            <div className="mt-10 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden"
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
                          isOpen ? "rotate-180 text-blue-600" : ""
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

        {/* HIGH-CONTRAST MINIMAL CTA */}
        <section className="py-16 sm:py-20 px-4 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-[32px] bg-slate-900 px-6 py-14 sm:px-12 sm:py-16 text-center text-white shadow-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-300">
              <Sparkles className="size-3.5" />
              Ready to get started
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl sm:text-4xl font-extrabold tracking-tight">
              Experience a modern SMM panel today
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-slate-300">
              Sign up for free to explore all servers, wholesale pricing, and launch your first
              campaign in minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={isLoggedIn ? "/home" : "/register"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-slate-900 transition hover:bg-blue-50"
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

      {/* MINIMALIST FOOTER */}
      <footer className="border-t border-slate-200/80 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-100">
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
                    <span className="flex size-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
                      {siteName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-base font-bold text-slate-900">{siteName}</span>
                  </>
                )}
              </Link>
              <p className="mt-3 max-w-sm text-sm text-slate-500 leading-relaxed">
                {site?.description ||
                  `${siteName} — Automated 24/7 social media marketing panel built for simplicity, speed, and reliability.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {site?.telegram && (
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  >
                    <Send className="size-3.5" /> Telegram
                  </a>
                )}
                {site?.zalo && (
                  <a
                    href={site.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  >
                    <MessageCircle className="size-3.5" /> Zalo
                  </a>
                )}
                {site?.facebook && (
                  <a
                    href={site.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900"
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
                  <Link href="/services" className="hover:text-slate-900 transition">
                    Services &amp; Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-slate-900 transition">
                    Blog &amp; Guides
                  </Link>
                </li>
                <li>
                  <Link href="/docs-api-v2" className="hover:text-slate-900 transition">
                    API v2 Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/rule" className="hover:text-slate-900 transition">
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
                  24/7 live customer support via Tickets, Telegram &amp; Live Chat.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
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
