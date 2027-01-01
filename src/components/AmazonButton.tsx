"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonLinkInput,
  type AmazonRegion,
} from "@/lib/amazon";
import { CHAT_ENDPOINT } from "@/lib/chat-constants";

interface AmazonButtonProps extends AmazonLinkInput {
  label?: string;
  className?: string;
  hrefOverride?: string | null;
  productName?: string;
  trackingCategory?: string;
}

function trackAffiliateClick(targetUrl: string, productName?: string, category = "amazon") {
  if (typeof window === "undefined") return;
  try {
    const visitorId = window.localStorage.getItem("miterrario_visitor_id") || "site-visitor";
    const sessionId = window.localStorage.getItem("miterrario_chat_session_id") || null;
    const payload = JSON.stringify({
      action: "track_click",
      visitor_id: visitorId,
      session_id: sessionId,
      article_title: productName || document.title,
      article_slug: window.location.pathname,
      category,
      target_url: targetUrl,
      page_url: window.location.href,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        CHAT_ENDPOINT,
        new Blob([payload], { type: "application/json" })
      );
    } else {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // ignore tracking failures
  }
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label = "Ver en Amazon",
  className = "",
  hrefOverride,
  productName,
  trackingCategory = "amazon",
}: AmazonButtonProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const href =
    region === "ES" && hrefOverride
      ? hrefOverride
      : buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, region);
  const storeTag = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      onClick={() => trackAffiliateClick(href, productName, trackingCategory)}
      className={
        className ||
        "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#c8101a] px-6 py-2.5 text-sm font-black tracking-tight text-white transition-all duration-300 hover:scale-[1.03] hover:bg-[#a90c15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8101a] focus-visible:ring-offset-2"
      }
    >
      <span>{label}</span>
      <span className="rounded-full bg-black/20 px-2 py-0.5 text-[11px] font-semibold">
        {storeTag}
      </span>
    </a>
  );
}
