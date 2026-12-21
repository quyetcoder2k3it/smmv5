"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Headphones,
  Lock,
  Menu,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
  X,
  Zap,
  Globe,
  RefreshCw,
  Clock,
  Layers,
  Award,
  MessageCircle,
  Send,
  TrendingUp,
  BadgeCheck,
  Code2,
  CreditCard,
} from "lucide-react";

const PLATFORMS = [
  {
    id: "instagram",
    name: "Instagram",
    color: "#e1306c",
    services: [
      "Instagram Followers",
      "Instagram Real Followers",
      "Instagram Likes",
      "Instagram Reels Views",
      "Instagram Video Views",
      "Instagram Comments",
      "Instagram Saves",
      "Instagram Shares",
      "Instagram Impressions",
      "Instagram Live Video Views",
      "Instagram Channel Members",
      "Instagram Story Views",
    ],
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877f2",
    services: [
      "Facebook Post Likes",
      "Facebook Profile Followers",
      "Facebook Page Likes & Followers",
      "Facebook Live Stream Views",
      "Facebook Comments",
      "Facebook Shares",
      "Facebook Video / Reels Views",
      "Facebook Group Members",
      "Facebook Emoji Reactions",
      "Facebook 5-Star Page Reviews",
    ],
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#25f4ee",
    services: [
      "TikTok Followers",
      "TikTok Likes",
      "TikTok Video Views",
      "TikTok Live Stream Views",
      "TikTok Live Stream Likes",
      "TikTok Comments",
      "TikTok Saves",
      "TikTok Shares",
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#ff0000",
    services: [
      "YouTube Video Views",
      "YouTube Subscribers",
      "YouTube Watch Time (4000h)",
      "YouTube Likes",
      "YouTube Comments",
      "YouTube Live Stream Views",
      "YouTube Shorts Views",
      "YouTube Shares",
    ],
  },
  {
    id: "telegram",
    name: "Telegram",
    color: "#2aabee",
    services: [
      "Telegram Channel Members",
      "Telegram Group Members",
      "Telegram Premium Members",
      "Telegram Post Views",
      "Telegram Emoji Reactions",
      "Telegram Channel Boost",
      "Telegram Comments",
      "Telegram Poll Votes",
    ],
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    color: "#1da1f2",
    services: [
      "X (Twitter) Followers",
      "X (Twitter) Likes",
      "X (Twitter) Retweets",
      "X (Twitter) Tweet Views",
      "X (Twitter) Video Views",
      "X (Twitter) Comments",
      "X (Twitter) Impressions",
      "X (Twitter) Space Listeners",
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    color: "#1db954",
    services: [
      "Spotify Plays",
      "Spotify Monthly Listeners",
      "Spotify Followers",
      "Spotify Playlist Plays",
      "Spotify Album Plays",
      "Spotify Podcast Plays",
    ],
  },
  {
    id: "discord",
    name: "Discord",
    color: "#5865f2",
    services: [
      "Discord Online Server Members",
      "Discord Offline Server Members",
      "Discord Server Boost",
      "Discord Message Reactions",
    ],
  },
  {
    id: "threads",
    name: "Threads",
    color: "#e6e6e6",
    services: [
      "Threads Followers",
      "Threads Likes",
      "Threads Reposts",
      "Threads Comments",
    ],
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    color: "#0a66c2",
    services: [
      "LinkedIn Followers",
      "LinkedIn Connections",
      "LinkedIn Likes",
      "LinkedIn Comments",
      "LinkedIn Reposts & Poll Votes",
    ],
  },
  {
    id: "shopee",
    name: "Shopee",
    color: "#ee4d2d",
    services: [
      "Shopee Shop Followers",
      "Shopee Product Likes",
      "Shopee Live Stream Views",
      "Shopee Video Views",
    ],
  },
  {
    id: "twitch",
    name: "Twitch",
    color: "#9146ff",
    services: [
      "Twitch Followers",
      "Twitch Live Stream Viewers",
      "Twitch Video / Clip Views",
    ],
  },
];

function PlatformBrandIcon({ id, className = "size-4" }) {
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
    case "threads":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.59 12c.025 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
        </svg>
      );
    case "shopee":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 1.5a4.5 4.5 0 0 0-4.46 3.9H4.2c-.66 0-1.2.54-1.2 1.2l.85 13.75A2.4 2.4 0 0 0 6.24 22.5h11.52a2.4 2.4 0 0 0 2.39-2.15L21 6.6c0-.66-.54-1.2-1.2-1.2h-3.34A4.5 4.5 0 0 0 12 1.5Zm0 2a2.5 2.5 0 0 1 2.44 1.9H9.56A2.5 2.5 0 0 1 12 3.5Zm.16 5.65c1.82 0 3.16.84 3.4 2.25l-1.54.22c-.16-.75-.84-1.18-1.88-1.18-1.1 0-1.74.47-1.74 1.15 0 .64.48.96 1.95 1.24 2.24.42 3.45 1.12 3.45 2.66 0 1.66-1.42 2.86-3.68 2.86-2.18 0-3.65-1.02-3.92-2.62l1.56-.24c.21.95 1.03 1.54 2.38 1.54 1.26 0 2.02-.54 2.02-1.35 0-.74-.5-1.08-2.08-1.38-2.15-.4-3.32-1.1-3.32-2.55 0-1.52 1.36-2.6 3.4-2.6Z" />
        </svg>
      );
    case "twitch":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M11.57 4.71h1.71v5.15h-1.71V4.71Zm4.72 0H18v5.15h-1.71V4.71ZM6 0 1.71 4.29v15.43h5.15V24l4.28-4.28h3.43L22.29 12V0H6Zm14.57 11.14-3.43 3.43h-3.43l-3 3v-3H6.86V1.71h13.71v9.43Z" />
        </svg>
      );
    default:
      return <Globe className={className} />;
  }
}

const FEATURED_CARDS = [
  {
    id: "youtube",
    title: "Buy YouTube Views",
    platform: "YouTube",
    color: "#ff0000",
    desc: "Reach a wider audience and bring more attention to your YouTube videos with dedicated, stable view packages.",
  },
  {
    id: "instagram",
    title: "Buy Instagram Followers",
    platform: "Instagram",
    color: "#e1306c",
    desc: "Build your Instagram presence with follower and engagement packages designed for creators, brands, and growing profiles.",
  },
  {
    id: "facebook",
    title: "Buy Facebook Engagement",
    platform: "Facebook",
    color: "#1877f2",
    desc: "Grow your Facebook pages, posts, and live streams with reliable likes, followers, and real-time viewer packages.",
  },
  {
    id: "tiktok",
    title: "Buy TikTok Likes & Views",
    platform: "TikTok",
    color: "#25f4ee",
    desc: "Give your TikTok videos stronger visibility and momentum with fast delivery packages tailored to your goals.",
  },
  {
    id: "telegram",
    title: "Buy Telegram Members",
    platform: "Telegram",
    color: "#2aabee",
    desc: "Scale your Telegram channels and groups with regular members, premium members, post views, and reactions.",
  },
  {
    id: "discord",
    title: "Buy Discord Server Members",
    platform: "Discord",
    color: "#5865f2",
    desc: "Grow your Discord community with online/offline server members and boosts for gaming, Web3, and niche servers.",
  },
];

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    color: "#ccff00",
    title: "No Password Required",
    desc: "Your account security comes first. We only need your public profile, post, or video link to process orders — never your password.",
  },
  {
    icon: CreditCard,
    color: "#38bdf8",
    title: "Secure & Instant Payments",
    desc: "Top up your balance 24/7 through automated, encrypted payment gateways with instant balance crediting in seconds.",
  },
  {
    icon: RefreshCw,
    color: "#a78bfa",
    title: "Reliable SMM Services",
    desc: "Choose from a wide catalog of services backed by real-time order tracking, automatic refills, and transparent refunds.",
  },
  {
    icon: Code2,
    color: "#fb923c",
    title: "Built for Agencies & Resellers",
    desc: "Full API v2 support for seamless integration with child panels, wholesale tier pricing, and priority agency support.",
  },
];

const WHY_CHOOSE = [
  {
    icon: Award,
    accent: "#ccff00",
    title: "Refill Guarantee",
    desc: "Eligible servers include 30 to 365-day refill protection with one-click refill requests directly from your order history.",
  },
  {
    icon: Zap,
    accent: "#38bdf8",
    title: "Fast & Flexible Delivery",
    desc: "Orders start automatically within minutes, with flexible speed tiers to match organic growth or viral campaigns.",
  },
  {
    icon: Headphones,
    accent: "#a78bfa",
    title: "24/7 Dedicated Support",
    desc: "Our support team is available around the clock via tickets, Telegram, and live chat to assist with any order or inquiry.",
  },
  {
    icon: Layers,
    accent: "#fb923c",
    title: "Hundreds of Servers",
    desc: "Compare budget-friendly and premium high-retention options across every major social platform in one dashboard.",
  },
  {
    icon: Clock,
    accent: "#34d399",
    title: "100% Automated System",
    desc: "Deposits, order placement, progress tracking, and status synchronization run fully automatically 24 hours a day.",
  },
  {
    icon: Lock,
    accent: "#f472b6",
    title: "Privacy & 2FA Security",
    desc: "All orders and transactions are strictly confidential, with built-in Two-Factor Authentication to keep your account safe.",
  },
];

const REVIEWS = [
  {
    name: "Alex Morgan",
    role: "E-Commerce Founder",
    initials: "AM",
    color: "#1877f2",
    metric: "+450K Likes",
    quote:
      "I have been using this panel for over a year for our brand campaigns. Instant deposits, fast starts, and super consistent delivery every single time.",
  },
  {
    name: "Chloe Bennett",
    role: "TikTok Content Creator",
    initials: "CB",
    color: "#25f4ee",
    metric: "+2.8M Views",
    quote:
      "The dashboard is clean and easy to navigate. Clear server descriptions and refill tags make it effortless to boost new reels and videos.",
  },
  {
    name: "Daniel Carter",
    role: "Digital Agency Director",
    initials: "DC",
    color: "#a78bfa",
    metric: "+180K Followers",
    quote:
      "We connected our reseller platform via API v2 for 40+ agency clients. Competitive wholesale rates and responsive ticket support.",
  },
  {
    name: "Ryan Hayes",
    role: "YouTube Creator",
    initials: "RH",
    color: "#ff0000",
    metric: "+65K Subscribers",
    quote:
      "Ordered YouTube views and watch time with transparent real-time progress tracking. Very low drop rate and smooth refill handling.",
  },
  {
    name: "Sofia Alvarez",
    role: "Community Manager",
    initials: "SA",
    color: "#2aabee",
    metric: "+90K Members",
    quote:
      "Great variety of Telegram and Discord member packages. Automated balance top-up works smoothly even late at night.",
  },
  {
    name: "Liam Brooks",
    role: "Social Media Strategist",
    initials: "LB",
    color: "#ccff00",
    metric: "+12K Orders",
    quote:
      "Love that no passwords are ever needed — just paste the link and track everything in real time. Best all-in-one SMM panel we have tried.",
  },
];

const FAQS = [
  {
    q: "What is an SMM Panel and how does it work?",
    a: "An SMM (Social Media Marketing) panel is an automated platform where you can purchase followers, likes, views, subscribers, and other engagement services across 25+ social networks. Simply sign up, add funds, choose a service, and paste your public link.",
  },
  {
    q: "Do I need to share my social media password?",
    a: "Never. We only require the public URL of the profile, post, channel, or video you want to promote. Your account credentials stay 100% private.",
  },
  {
    q: "How fast are deposits credited to my account?",
    a: "Our automated payment gateways credit your balance within seconds after confirmation, operating 24/7 so you can place orders anytime.",
  },
  {
    q: "How long does it take for an order to start?",
    a: "Most high-speed servers begin processing within 1 to 10 minutes after you submit an order. Exact start times and delivery speeds are listed on each server.",
  },
  {
    q: "What is your refill and refund policy?",
    a: "Services labeled with Refill include automatic or one-click replacement if drops occur within the guarantee period. If an order is canceled or partially completed, the remaining amount is automatically refunded to your account balance.",
  },
  {
    q: "Do you offer API access for resellers and agencies?",
    a: "Yes. We provide a standard API v2 endpoint with full documentation, allowing agencies and resellers to automate orders and unlock tiered wholesale discounts.",
  },
  {
    q: "How can I contact support if I need help with an order?",
    a: "You can open a support ticket directly inside your dashboard or reach our 24/7 support team via Telegram or live chat for quick assistance.",
  },
  {
    q: "Can I track the progress of my orders in real time?",
    a: "Yes. Your Order History displays every order ID, start count, delivered progress, remaining quantity, and live status updates.",
  },
];

const ESTIMATOR_PLATFORMS = [
  {
    id: "instagram",
    name: "Instagram",
    color: "#e1306c",
    services: [
      { label: "Instagram Followers (Refill 30D)", ratePer1k: 0.85, speed: "Starts in 2 mins" },
      { label: "Instagram Likes (Real & Fast)", ratePer1k: 0.35, speed: "Instant start" },
      { label: "Instagram Reels Views", ratePer1k: 0.14, speed: "Instant start" },
    ],
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#25f4ee",
    services: [
      { label: "TikTok Video Views (Viral)", ratePer1k: 0.08, speed: "Instant start" },
      { label: "TikTok Followers (High Retention)", ratePer1k: 1.45, speed: "Starts in 5 mins" },
      { label: "TikTok Likes (Fast)", ratePer1k: 0.42, speed: "Instant start" },
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#ff0000",
    services: [
      { label: "YouTube Views (Non-Drop)", ratePer1k: 1.25, speed: "Starts in 10 mins" },
      { label: "YouTube Subscribers (Refill)", ratePer1k: 4.5, speed: "Starts in 15 mins" },
      { label: "YouTube Likes", ratePer1k: 0.75, speed: "Starts in 5 mins" },
    ],
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877f2",
    services: [
      { label: "Facebook Page Likes & Followers", ratePer1k: 1.1, speed: "Starts in 5 mins" },
      { label: "Facebook Post Reactions", ratePer1k: 0.48, speed: "Instant start" },
      { label: "Facebook Reels & Video Views", ratePer1k: 0.18, speed: "Instant start" },
    ],
  },
  {
    id: "telegram",
    name: "Telegram",
    color: "#2aabee",
    services: [
      { label: "Telegram Channel Members", ratePer1k: 0.95, speed: "Instant start" },
      { label: "Telegram Post Views", ratePer1k: 0.06, speed: "Instant start" },
      { label: "Telegram Premium Members", ratePer1k: 3.2, speed: "Starts in 5 mins" },
    ],
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    color: "#1da1f2",
    services: [
      { label: "X (Twitter) Followers", ratePer1k: 2.4, speed: "Starts in 10 mins" },
      { label: "X (Twitter) Likes & Reposts", ratePer1k: 0.9, speed: "Starts in 3 mins" },
      { label: "X (Twitter) Tweet Views", ratePer1k: 0.12, speed: "Instant start" },
    ],
  },
];

const QUANTITY_PRESETS = [1000, 5000, 10000, 25000, 50000];

function formatNumber(n) {
  const num = Number(n || 0);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-US");
}

export default function Landing2({ host = "", stats = {}, site = {}, isLoggedIn = false }) {
  const siteName = site?.name || site?.title || host || "SMM Panel";
  const logoUrl = site?.logo || "";
  const supportUrl =
    site?.telegram || site?.zalo || site?.facebook || (isLoggedIn ? "/tickets" : "/login");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activePlatformId, setActivePlatformId] = useState("instagram");
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [reviewPage, setReviewPage] = useState(0);

  // Quick Price Estimator state
  const [estPlatformId, setEstPlatformId] = useState("instagram");
  const [estServiceIdx, setEstServiceIdx] = useState(0);
  const [estQuantity, setEstQuantity] = useState(5000);

  const estPlatform = useMemo(
    () => ESTIMATOR_PLATFORMS.find((p) => p.id === estPlatformId) || ESTIMATOR_PLATFORMS[0],
    [estPlatformId]
  );
  const estService = estPlatform.services[estServiceIdx] || estPlatform.services[0];
  const estTotalUsd = useMemo(() => {
    const qty = Math.max(100, Number(estQuantity) || 0);
    return (qty / 1000) * estService.ratePer1k;
  }, [estQuantity, estService]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activePlatform = useMemo(
    () => PLATFORMS.find((p) => p.id === activePlatformId) || PLATFORMS[0],
    [activePlatformId]
  );

  const visibleReviews = useMemo(() => {
    const perPage = 3;
    const totalPages = Math.ceil(REVIEWS.length / perPage);
    const safePage = ((reviewPage % totalPages) + totalPages) % totalPages;
    return REVIEWS.slice(safePage * perPage, safePage * perPage + perPage);
  }, [reviewPage]);

  return (
    <div className="s-landing2 min-h-screen bg-[#07080d] text-[#f4f6fb] antialiased selection:bg-[#ccff00] selection:text-[#07080d]">
      <style jsx global>{`
        @keyframes s2-marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .s2-marquee-track {
          display: flex;
          width: max-content;
          animation: s2-marquee 30s linear infinite;
        }
        .s2-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* STICKY HEADER */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-white/10 bg-[#07080d]/85 backdrop-blur-xl py-3"
            : "bg-transparent py-4"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={siteName}
                className="h-9 w-auto max-w-[170px] object-contain"
              />
            ) : (
              <>
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#ccff00] text-[#07080d] font-black text-base shadow-[0_0_24px_rgba(204,255,0,0.35)]">
                  {siteName.slice(0, 1).toUpperCase()}
                </span>
                <span className="text-lg font-extrabold tracking-tight text-white">
                  {siteName}
                </span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1.5">
            <a
              href="#services"
              className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              Services
            </a>
            <a
              href="#how"
              className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              How it works
            </a>
            <a
              href="#why"
              className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              Why us
            </a>
            <a
              href="#faq"
              className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              FAQ
            </a>
            <Link
              href="/blog"
              className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              Blog
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={supportUrl}
              target={supportUrl.startsWith("http") ? "_blank" : undefined}
              rel={supportUrl.startsWith("http") ? "noopener noreferrer" : undefined}
              className="hidden sm:inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-left transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              <span className="relative flex size-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <Headphones className="size-4" />
                <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-400 ring-2 ring-[#07080d]" />
              </span>
              <span className="leading-tight">
                <span className="block text-xs font-semibold text-white">Live chat</span>
                <span className="block text-[11px] text-emerald-400">Online now</span>
              </span>
            </a>

            {isLoggedIn ? (
              <Link
                href="/home"
                className="inline-flex items-center gap-2 rounded-full bg-[#ccff00] px-4 py-2 text-sm font-bold text-[#07080d] shadow-[0_0_24px_rgba(204,255,0,0.28)] transition hover:bg-[#d8ff3b] active:scale-[0.98]"
              >
                Dashboard
                <span className="flex size-5 items-center justify-center rounded-full bg-[#07080d]/15">
                  <ArrowRight className="size-3.5" />
                </span>
              </Link>
            ) : (
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-[#ccff00] px-4 py-2 text-sm font-bold text-[#07080d] shadow-[0_0_24px_rgba(204,255,0,0.28)] transition hover:bg-[#d8ff3b] active:scale-[0.98]"
              >
                Sign up
                <span className="flex size-5 items-center justify-center rounded-full bg-[#07080d]/15">
                  <ArrowRight className="size-3.5" />
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex md:hidden size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white transition hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* MOBILE SHEET */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0c0e16]/95 backdrop-blur-xl px-4 py-4">
            <div className="flex flex-col gap-1">
              <a
                href="#services"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                Services
              </a>
              <a
                href="#how"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                How it works
              </a>
              <a
                href="#why"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                Why us
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                FAQ
              </a>
              <Link
                href="/blog"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                Blog
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10">
              <Link
                href={isLoggedIn ? "/home" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white"
              >
                {isLoggedIn ? "Dashboard" : "Sign in"}
              </Link>
              <Link
                href={isLoggedIn ? "/new" : "/register"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center rounded-xl bg-[#ccff00] px-4 py-2.5 text-sm font-bold text-[#07080d]"
              >
                {isLoggedIn ? "New Order" : "Sign up free"}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(204,255,0,0.14),rgba(99,102,241,0.10)_45%,transparent_72%)] blur-3xl"
          />

          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 mb-6">
              <span className="size-2 rounded-full bg-[#ccff00] animate-pulse" />
              <span>Automated 24/7 SMM Panel — 130+ Services Across 25+ Platforms</span>
            </div>

            <h1 className="mx-auto max-w-4xl text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              The Best{" "}
              <span className="inline-flex items-center gap-1.5 rounded-2xl bg-[#ccff00] px-3.5 py-0.5 text-[#07080d] shadow-[0_0_32px_rgba(204,255,0,0.3)] align-baseline">
                <Sparkles className="size-6 sm:size-8 shrink-0" />
                SMM Panel
              </span>{" "}
              for Social Media Growth
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed">
              Make social media growth simple with the best SMM panel for followers, likes, and
              views from <strong className="text-white">{siteName}</strong>. Pick a platform,
              choose a package, and paste your link to get started across Instagram, YouTube,
              TikTok, Facebook, Telegram, X (Twitter), and more.
            </p>

            {/* QUICK LIVE PRICE ESTIMATOR */}
            <div className="mx-auto mt-9 max-w-4xl rounded-3xl border border-white/12 bg-[#10121b]/90 p-4 sm:p-5 text-left shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl">
              {/* Top Platform Pills + Live Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-white/8">
                <div className="flex flex-wrap items-center gap-1.5">
                  {ESTIMATOR_PLATFORMS.map((p) => {
                    const active = p.id === estPlatform.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setEstPlatformId(p.id);
                          setEstServiceIdx(0);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-[#ccff00] text-[#07080d] shadow-[0_0_20px_rgba(204,255,0,0.28)]"
                            : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                        }`}
                      >
                        <span style={{ color: active ? "#07080d" : p.color }}>
                          <PlatformBrandIcon id={p.id} className="size-3.5" />
                        </span>
                        <span>{p.name}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                  <Zap className="size-3" />
                  {estService.speed}
                </span>
              </div>

              {/* Controls Row */}
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end">
                {/* Service Select */}
                <div className="lg:col-span-5">
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Select Service
                  </label>
                  <div className="relative">
                    <select
                      value={estServiceIdx}
                      onChange={(e) => setEstServiceIdx(Number(e.target.value))}
                      className="h-12 w-full appearance-none rounded-2xl border border-white/10 bg-[#07080d] pl-4 pr-10 text-sm font-medium text-white outline-none transition focus:border-[#ccff00]/70 cursor-pointer"
                    >
                      {estPlatform.services.map((srv, idx) => (
                        <option key={srv.label} value={idx} className="bg-[#0e1018] text-white">
                          {srv.label} — ${srv.ratePer1k.toFixed(2)}/1K
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  </div>
                </div>

                {/* Quantity Input + Presets */}
                <div className="lg:col-span-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Quantity
                    </label>
                    <span className="font-mono text-[11px] text-slate-400">
                      ${estService.ratePer1k.toFixed(2)} / 1,000
                    </span>
                  </div>
                  <div className="flex h-12 items-center rounded-2xl border border-white/10 bg-[#07080d] px-3.5 focus-within:border-[#ccff00]/70 transition">
                    <input
                      type="number"
                      min={100}
                      max={1000000}
                      step={100}
                      value={estQuantity}
                      onChange={(e) => {
                        const raw = Number(e.target.value);
                        setEstQuantity(Number.isFinite(raw) ? Math.max(0, Math.min(1000000, raw)) : 0);
                      }}
                      className="w-full bg-transparent font-mono text-sm font-bold text-white outline-none"
                    />
                    <span className="text-[11px] font-semibold text-slate-500">QTY</span>
                  </div>
                </div>

                {/* Estimated Price + CTA */}
                <div className="lg:col-span-3 flex items-center justify-between lg:flex-col lg:items-stretch gap-2">
                  <Link
                    href={isLoggedIn ? "/new" : "/register"}
                    className="inline-flex h-12 w-full items-center justify-between gap-2 rounded-2xl bg-[#ccff00] px-4 text-sm font-extrabold text-[#07080d] shadow-[0_0_26px_rgba(204,255,0,0.28)] transition hover:bg-[#d8ff3b] active:scale-[0.99]"
                  >
                    <span className="flex flex-col leading-tight text-left">
                      <span className="text-[10px] font-bold uppercase opacity-70">Est. Total</span>
                      <span className="font-mono text-base font-black">
                        ${estTotalUsd < 0.01 ? estTotalUsd.toFixed(4) : estTotalUsd.toFixed(2)}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#07080d] px-3 py-1.5 text-xs font-bold text-[#ccff00]">
                      Order
                      <ArrowRight className="size-3.5" />
                    </span>
                  </Link>
                </div>
              </div>

              {/* Slider & Quick Quantity Chips */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/8">
                <div className="flex flex-1 min-w-[200px] items-center gap-3">
                  <input
                    type="range"
                    min={1000}
                    max={100000}
                    step={1000}
                    value={Math.min(100000, Math.max(1000, Number(estQuantity) || 1000))}
                    onChange={(e) => setEstQuantity(Number(e.target.value))}
                    aria-label="Adjust quantity"
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#ccff00]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {QUANTITY_PRESETS.map((preset) => {
                    const active = Number(estQuantity) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setEstQuantity(preset)}
                        className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold transition cursor-pointer ${
                          active
                            ? "bg-[#ccff00]/20 text-[#ccff00] ring-1 ring-[#ccff00]/50"
                            : "bg-white/[0.04] text-slate-400 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {preset >= 1000 ? `${preset / 1000}K` : preset}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* SECONDARY HERO CTA */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#services"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-6 text-sm font-semibold text-white border border-white/10 transition hover:bg-white/15"
              >
                Our Services
                <ArrowRight className="size-4 text-[#ccff00]" />
              </a>
              <Link
                href="/services"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/12 bg-[#11131d] px-6 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:text-white"
              >
                <Globe className="size-4 text-sky-400" />
                View All Prices
              </Link>
            </div>

            {/* TRUSTBAR */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2">
                <div className="flex -space-x-2">
                  {["AM", "CB", "DC"].map((av, idx) => (
                    <span
                      key={av}
                      className="flex size-7 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-[#07080d]"
                      style={{
                        background:
                          idx === 0
                            ? "linear-gradient(135deg,#3b82f6,#6366f1)"
                            : idx === 1
                            ? "linear-gradient(135deg,#ec4899,#f43f5e)"
                            : "linear-gradient(135deg,#10b981,#059669)",
                      }}
                    >
                      {av}
                    </span>
                  ))}
                </div>
                <div className="text-left leading-tight">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="size-3.5 fill-[#00b67a] text-[#00b67a]"
                      />
                    ))}
                    <span className="ml-1 text-xs font-bold text-white">4.9/5</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Trusted by{" "}
                    <strong className="text-slate-200">
                      {formatNumber(stats?.users || 4339)}+
                    </strong>{" "}
                    users
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-4 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-xs">
                <div>
                  <span className="font-extrabold text-[#ccff00]">
                    {formatNumber(stats?.orders || 109168)}+
                  </span>{" "}
                  <span className="text-slate-400">Orders Completed</span>
                </div>
                <span className="h-3.5 w-px bg-white/15" />
                <div>
                  <span className="font-extrabold text-sky-400">
                    {formatNumber(stats?.partners || 168)}+
                  </span>{" "}
                  <span className="text-slate-400">Agency Partners</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TRUSTED MARQUEE */}
        <section className="border-y border-white/8 bg-[#0b0d14]/70 py-7 overflow-hidden">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-5">
            Trusted by Businesses, Creators &amp; Agencies Worldwide
          </p>
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#0b0d14] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#0b0d14] to-transparent" />
            <div className="s2-marquee-track gap-4">
              {[...PLATFORMS, ...PLATFORMS].map((platform, idx) => (
                <div
                  key={`${platform.id}-${idx}`}
                  className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-semibold text-slate-300"
                >
                  <span style={{ color: platform.color }}>
                    <PlatformBrandIcon id={platform.id} className="size-4" />
                  </span>
                  {platform.name}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE PLATFORM & SERVICES DIRECTORY */}
        <section id="services" className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white">
                Our{" "}
                <span className="inline-block rounded-xl bg-[#ccff00] px-3 py-0.5 text-[#07080d]">
                  Services
                </span>
              </h2>
              <p className="mt-4 text-slate-400 text-base leading-relaxed">
                Explore our SMM services for followers, likes, views, subscribers, and more across
                25+ social media platforms. Select a platform below to browse available packages.
              </p>
            </div>

            {/* Platform Pills */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
              {PLATFORMS.map((platform) => {
                const isSelected = platform.id === activePlatform.id;
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => setActivePlatformId(platform.id)}
                    className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                      isSelected
                        ? "border-white/30 bg-white/12 text-white shadow-lg"
                        : "border-white/10 bg-[#10121c] text-slate-300 hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                    }`}
                  >
                    <span
                      className="flex size-6 items-center justify-center rounded-full"
                      style={{ color: platform.color }}
                    >
                      <PlatformBrandIcon id={platform.id} className="size-[18px]" />
                    </span>
                    <span>{platform.name}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-slate-300">
                      {platform.services.length}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Platform Service Panel */}
            <div
              className="mt-7 rounded-3xl border border-white/12 bg-[#0e1019] p-5 sm:p-7 shadow-2xl transition-all"
              style={{
                boxShadow: `0 0 0 1px ${activePlatform.color}22, 0 24px 60px rgba(0,0,0,0.45)`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex items-center gap-3.5">
                  <span
                    className="flex size-12 items-center justify-center rounded-2xl shadow-lg"
                    style={{
                      backgroundColor: `${activePlatform.color}20`,
                      color: activePlatform.color,
                      border: `1px solid ${activePlatform.color}40`,
                    }}
                  >
                    <PlatformBrandIcon id={activePlatform.id} className="size-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-extrabold text-white">{activePlatform.name}</h3>
                    <p className="text-xs text-slate-400">
                      {activePlatform.services.length} services available
                    </p>
                  </div>
                </div>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#ccff00] hover:text-[#07080d] hover:border-[#ccff00]"
                >
                  All prices
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {activePlatform.services.map((svcName) => (
                  <Link
                    key={svcName}
                    href={isLoggedIn ? "/new" : "/register"}
                    className="group flex items-center justify-between rounded-2xl border border-white/8 bg-[#08090f] px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                  >
                    <span className="truncate pr-2">{svcName}</span>
                    <ArrowRight className="size-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-[#ccff00]" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED 6 SERVICES GRID */}
        <section className="border-y border-white/8 bg-[#0b0d14] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white">
                One SMM Panel for{" "}
                <span className="inline-block rounded-xl bg-violet-500 px-3 py-0.5 text-white">
                  25+ Social Media
                </span>{" "}
                Platforms
              </h2>
              <p className="mt-4 text-slate-400 text-base">
                Manage social media services across 25+ platforms from a single dashboard with fast
                delivery and wholesale pricing.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURED_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#10121c] p-6 transition hover:-translate-y-1 hover:border-white/20"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-16 size-36 rounded-full opacity-15 blur-2xl transition group-hover:opacity-30"
                    style={{ backgroundColor: card.color }}
                  />
                  <span
                    className="inline-flex size-12 items-center justify-center rounded-2xl shadow-md"
                    style={{
                      backgroundColor: `${card.color}20`,
                      color: card.color,
                      border: `1px solid ${card.color}40`,
                    }}
                  >
                    <PlatformBrandIcon id={card.id} className="size-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-white">{card.title}</h3>
                  <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">{card.desc}</p>
                  <Link
                    href={isLoggedIn ? "/new" : "/services"}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white transition group-hover:text-[#ccff00]"
                  >
                    View Service
                    <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TRUST PILLARS */}
        <section id="why" className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white">
                Trusted and Proven{" "}
                <span className="inline-block rounded-xl bg-sky-500 px-3 py-0.5 text-white">
                  SMM Services
                </span>
              </h2>
              <p className="mt-4 text-slate-400 text-base leading-relaxed">
                {siteName} delivers social media marketing services tailored for individuals,
                content creators, brands, and agencies worldwide.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TRUST_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-white/10 bg-[#0e1019] p-6 transition hover:border-white/20"
                  >
                    <span
                      className="inline-flex size-12 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: `${item.color}18`,
                        color: item.color,
                      }}
                    >
                      <Icon className="size-6" />
                    </span>
                    <h3 className="mt-5 text-base font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3-STEP HOW IT WORKS */}
        <section id="how" className="border-y border-white/8 bg-[#0b0d14] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white">
                Get Started in{" "}
                <span className="inline-block rounded-xl bg-[#ccff00] px-3 py-0.5 text-[#07080d]">
                  3 Simple Steps
                </span>
              </h2>
              <p className="mt-4 text-slate-400 text-base">
                No technical setup required — place your first order in under 2 minutes.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Step 1 */}
              <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#10121c] p-6">
                <div>
                  <span className="inline-flex items-center rounded-full bg-[#ccff00]/15 px-3 py-1 text-xs font-bold text-[#ccff00]">
                    Step 01
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-white">Create a Free Account</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    Sign up in seconds with your username and email to unlock full service lists
                    and instant dashboard access.
                  </p>
                </div>
                <div className="mt-6 rounded-2xl border border-white/10 bg-[#08090f] p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="size-4 text-[#ccff00]" />
                    <span>Free registration &amp; live price list</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="size-4 text-[#ccff00]" />
                    <span>Optional 2FA protection for your account</span>
                  </div>
                  <div className="pt-2">
                    <Link
                      href="/register"
                      className="inline-flex w-full items-center justify-center rounded-xl bg-white/10 py-2 text-xs font-bold text-white hover:bg-[#ccff00] hover:text-[#07080d] transition"
                    >
                      Sign up now →
                    </Link>
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#10121c] p-6">
                <div>
                  <span className="inline-flex items-center rounded-full bg-sky-500/15 px-3 py-1 text-xs font-bold text-sky-400">
                    Step 02
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-white">Add Funds Instantly</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    Deposit using our automated payment methods. Your balance is credited
                    automatically within seconds.
                  </p>
                </div>
                <div className="mt-6 rounded-2xl border border-white/10 bg-[#08090f] p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Wallet className="size-4 text-sky-400" />
                      Available Balance
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                      Auto 24/7
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-white">$250.00</p>
                  <div className="mt-3 flex gap-2 text-[11px] text-slate-400">
                    <span className="rounded-lg bg-white/5 px-2.5 py-1">Bank Transfer</span>
                    <span className="rounded-lg bg-white/5 px-2.5 py-1">Cards</span>
                    <span className="rounded-lg bg-white/5 px-2.5 py-1">Crypto</span>
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#10121c] p-6">
                <div>
                  <span className="inline-flex items-center rounded-full bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-400">
                    Step 03
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-white">Place Order &amp; Grow</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    Pick your service, paste the target link, and enter your desired quantity. Track
                    live delivery directly from your dashboard.
                  </p>
                </div>
                <div className="mt-6 rounded-2xl border border-white/10 bg-[#08090f] p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Order #84920 • TikTok Views</span>
                    <span className="font-bold text-[#ccff00]">Completed</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-full rounded-full bg-gradient-to-r from-violet-500 to-[#ccff00]" />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Delivered: 10,000 / 10,000</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                      <TrendingUp className="size-3.5" /> +100%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6-CARD WHY CHOOSE US */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white">
                Why Choose{" "}
                <span className="inline-block rounded-xl bg-orange-500 px-3 py-0.5 text-white">
                  {siteName}?
                </span>
              </h2>
              <p className="mt-4 text-slate-400 text-base">
                Engineered for speed, reliability, transparent pricing, and responsive 24/7 support.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {WHY_CHOOSE.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-white/10 bg-[#0e1019] p-6 transition hover:border-white/20"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="flex size-11 shrink-0 items-center justify-center rounded-2xl"
                        style={{
                          backgroundColor: `${item.accent}18`,
                          color: item.accent,
                        }}
                      >
                        <Icon className="size-5" />
                      </span>
                      <h3 className="text-base font-bold text-white">{item.title}</h3>
                    </div>
                    <p className="mt-3.5 text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CUSTOMER REVIEWS CAROUSEL */}
        <section className="border-y border-white/8 bg-[#0b0d14] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  Feedback From{" "}
                  <span className="inline-block rounded-xl bg-orange-500 px-3 py-0.5 text-white">
                    Our Customers
                  </span>
                </h2>
                <p className="mt-3 text-slate-400 text-base">
                  Creators, brands, and agencies growing every day with {siteName}.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewPage((p) => p - 1)}
                  aria-label="Previous reviews"
                  className="flex size-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white transition hover:bg-white/12 cursor-pointer"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setReviewPage((p) => p + 1)}
                  aria-label="Next reviews"
                  className="flex size-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white transition hover:bg-white/12 cursor-pointer"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
              {visibleReviews.map((rv) => (
                <article
                  key={rv.name}
                  className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#10121c] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="size-4 fill-[#00b67a] text-[#00b67a]"
                          />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ccff00]/12 px-2.5 py-1 text-xs font-bold text-[#ccff00]">
                        ↗ {rv.metric}
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                      &ldquo;{rv.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-3 pt-4 border-t border-white/8">
                    <span
                      className="flex size-10 items-center justify-center rounded-full text-xs font-black"
                      style={{
                        backgroundColor: `${rv.color}25`,
                        color: rv.color === "#25f4ee" ? "#25f4ee" : rv.color,
                        border: `1px solid ${rv.color}45`,
                      }}
                    >
                      {rv.initials}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                        <span>{rv.name}</span>
                        <BadgeCheck className="size-4 text-sky-400" />
                      </div>
                      <p className="text-xs text-slate-400">{rv.role}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ 2-COLUMN ACCORDION */}
        <section id="faq" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white">
                Frequently Asked{" "}
                <span className="inline-block rounded-xl bg-violet-500 px-3 py-0.5 text-white">
                  Questions
                </span>
              </h2>
              <p className="mt-4 text-slate-400 text-base">
                Quick answers to the most common questions before you get started.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.q}
                    className={`rounded-2xl border transition ${
                      isOpen
                        ? "border-[#ccff00]/40 bg-[#11131e]"
                        : "border-white/10 bg-[#0d0f18] hover:border-white/20"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-[15px] font-bold text-white">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#ccff00]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-400 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FINALE GLOW CTA BANNER */}
        <section className="pb-20 sm:pb-24 px-4 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] border border-white/12 bg-gradient-to-br from-[#121626] via-[#0e1019] to-[#11191a] px-6 py-14 sm:px-12 sm:py-20 text-center shadow-2xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-64 w-[520px] rounded-full bg-[#ccff00]/20 blur-3xl"
            />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ccff00]/30 bg-[#ccff00]/10 px-3.5 py-1 text-xs font-bold text-[#ccff00]">
                <Sparkles className="size-3.5" />
                Ready to grow faster
              </span>
              <h2 className="mx-auto mt-5 max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                Growth Made Easy — Every Platform, One Panel.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-slate-400">
                Create your free account today and experience automated SMM delivery, competitive
                pricing, and 24/7 customer support.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href={isLoggedIn ? "/home" : "/register"}
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#ccff00] px-7 text-sm font-extrabold text-[#07080d] shadow-[0_0_32px_rgba(204,255,0,0.35)] transition hover:bg-[#d8ff3b]"
                >
                  {isLoggedIn ? "Go to Dashboard" : "Create Free Account"}
                  <ArrowRight className="size-4" />
                </Link>
                <a
                  href={supportUrl}
                  target={supportUrl.startsWith("http") ? "_blank" : undefined}
                  rel={supportUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 text-sm font-semibold text-white transition hover:bg-white/12"
                >
                  <MessageCircle className="size-4 text-sky-400" />
                  Contact Support
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* RICH FOOTER */}
      <footer className="border-t border-white/10 bg-[#05060a] pt-14 pb-10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Quick platform pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pb-10 border-b border-white/8">
            {PLATFORMS.slice(0, 8).map((p) => (
              <a
                key={p.id}
                href="#services"
                onClick={() => setActivePlatformId(p.id)}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/25 hover:text-white"
              >
                <span style={{ color: p.color }}>
                  <PlatformBrandIcon id={p.id} className="size-3.5" />
                </span>
                {p.name}
              </a>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 py-12">
            <div className="md:col-span-5">
              <Link href="/" className="inline-flex items-center gap-2.5">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={siteName}
                    className="h-9 w-auto max-w-[160px] object-contain"
                  />
                ) : (
                  <>
                    <span className="flex size-9 items-center justify-center rounded-xl bg-[#ccff00] text-[#07080d] font-black">
                      {siteName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-lg font-extrabold text-white">{siteName}</span>
                  </>
                )}
              </Link>
              <p className="mt-4 max-w-sm text-sm text-slate-400 leading-relaxed">
                {site?.description ||
                  `${siteName} — Trusted 24/7 automated SMM panel providing fast, reliable social media growth services for creators, brands, and agencies.`}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {site?.telegram && (
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-sky-400/50 hover:text-sky-300 transition"
                  >
                    <Send className="size-3.5" /> Telegram
                  </a>
                )}
                {site?.zalo && (
                  <a
                    href={site.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-blue-400/50 hover:text-blue-300 transition"
                  >
                    <MessageCircle className="size-3.5" /> Zalo
                  </a>
                )}
                {site?.facebook && (
                  <a
                    href={site.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-blue-500/50 hover:text-blue-400 transition"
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
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href="/services" className="hover:text-[#ccff00] transition">
                    Services &amp; Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-[#ccff00] transition">
                    Blog &amp; Guides
                  </Link>
                </li>
                <li>
                  <Link href="/docs-api-v2" className="hover:text-[#ccff00] transition">
                    API v2 Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/rule" className="hover:text-[#ccff00] transition">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Payments &amp; Support
              </h4>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Instant Bank / QR", "Cards", "Crypto / USDT", "Reseller API"].map((m) => (
                  <span
                    key={m}
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300"
                  >
                    {m}
                  </span>
                ))}
              </div>
              {(site?.email || site?.phone) && (
                <div className="mt-4 space-y-1 text-xs text-slate-400">
                  {site?.email && <p>Email: {site.email}</p>}
                  {site?.phone && <p>Phone: {site.phone}</p>}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-6 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
            <p>Automated 24/7 Social Media Marketing Panel</p>
          </div>

          {/* Giant subtle watermark wordmark */}
          <div
            aria-hidden="true"
            className="mt-8 select-none text-center text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-white/[0.03] uppercase truncate"
          >
            {siteName}
          </div>
        </div>
      </footer>
    </div>
  );
}
