"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTheme } from "@/context/ThemeContext";
import { assetUrl } from "@/lib/assets";
import { Shirt, ShieldCheck, Truck, Sparkles, Check } from "lucide-react";

export default function Footer() {
  const { theme, mounted } = useTheme();
  const isDark = mounted && theme === "dark";

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleJoin = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer
      style={{
        background: "var(--bg-secondary)",
        borderTop: "1px solid var(--border-subtle)",
        marginTop: "auto"
      }}
    >
      {/* Brand value pillars */}
      <div
        style={{
          borderBottom: "1px solid var(--border-subtle)",
          padding: "36px 0"
        }}
      >
        <div
          className="container"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "24px"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "rgba(2, 132, 199, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-cyan)",
                flexShrink: 0
              }}
            >
              <Sparkles size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--text-main)" }}>
                UltraHD DTG Printing
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                1200 DPI razor-sharp garment bond
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "rgba(124, 58, 237, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-purple)",
                flexShrink: 0
              }}
            >
              <Shirt size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--text-main)" }}>
                240–420 GSM Heavy Cottons
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                100% Super-combed ring-spun cotton
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "rgba(5, 150, 105, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-emerald)",
                flexShrink: 0
              }}
            >
              <Truck size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--text-main)" }}>
                48-Hour Pan-India Dispatch
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                Free shipping on orders above ₹999
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "rgba(217, 119, 6, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent-amber)",
                flexShrink: 0
              }}
            >
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--text-main)" }}>
                50+ Wash Fastness
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                Zero peeling, cracking, or fade
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer navigation */}
      <div className="container" style={{ padding: "56px 24px 36px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "40px"
          }}
        >
          {/* Official Brand Lockup Column */}
          <div style={{ maxWidth: "300px" }}>
            <Link href="/" style={{ display: "inline-block", marginBottom: "14px" }}>
              <img
                src={assetUrl(
                  isDark ? "/images/tflex-logo-light.png" : "/images/tflex-logo-dark.png"
                )}
                alt="T-Flex Fashion"
                style={{ height: "68px", width: "auto", objectFit: "contain" }}
              />
            </Link>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: "1.65" }}>
              India&apos;s precision custom apparel print house and luxury streetwear blank atelier.
              No minimum order quantity — design 1 tee or 500 merch pieces.
            </p>
          </div>

          {/* Catalog Links */}
          <div>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 800, marginBottom: "18px", color: "var(--text-main)" }}>
              Store Catalog
            </h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.86rem" }}>
              <li><Link href="/store" style={{ color: "var(--text-secondary)" }}>All 12 Apparel Styles</Link></li>
              <li><Link href="/store?category=oversized" style={{ color: "var(--text-secondary)" }}>240–280 GSM Oversized</Link></li>
              <li><Link href="/store?category=vintage" style={{ color: "var(--text-secondary)" }}>Acid Wash &amp; Vintage</Link></li>
              <li><Link href="/store?category=hoodies" style={{ color: "var(--text-secondary)" }}>French Terry Hoodies &amp; Fleece</Link></li>
              <li><Link href="/store?category=longsleeve" style={{ color: "var(--text-secondary)" }}>Cuffed Long Sleeves</Link></li>
            </ul>
          </div>

          {/* Custom Studio Links */}
          <div>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 800, marginBottom: "18px", color: "var(--text-main)" }}>
              Custom Print Studio
            </h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.86rem" }}>
              <li><Link href="/customize" style={{ color: "var(--text-secondary)" }}>Online 2D Canvas Studio</Link></li>
              <li><Link href="/about" style={{ color: "var(--text-secondary)" }}>1200 DPI Print Specs</Link></li>
              <li><Link href="/profile#designs" style={{ color: "var(--text-secondary)" }}>My Saved Cloud Designs</Link></li>
              <li><Link href="/about#bulk" style={{ color: "var(--text-secondary)" }}>Bulk &amp; Brand Merch</Link></li>
            </ul>
          </div>

          {/* Newsletter & Coupon Unlock */}
          <div>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 800, marginBottom: "14px", color: "var(--text-main)" }}>
              Get 20% Off Your First Drop
            </h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.84rem", marginBottom: "12px", lineHeight: "1.5" }}>
              Enter your email to unlock code <strong style={{ color: "var(--accent-cyan)" }}>TFLEX20</strong> &amp; studio release alerts.
            </p>
            {subscribed ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 14px",
                  borderRadius: "var(--radius-md)",
                  background: "rgba(5, 150, 105, 0.12)",
                  border: "1px solid rgba(5, 150, 105, 0.3)",
                  color: "var(--accent-emerald)",
                  fontSize: "0.82rem",
                  fontWeight: 700
                }}
              >
                <Check size={16} />
                <span>Unlocked! Use code TFLEX20 at checkout.</span>
              </div>
            ) : (
              <form onSubmit={handleJoin} style={{ display: "flex", gap: "8px" }}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="input-field"
                  style={{ fontSize: "0.85rem", padding: "10px 14px" }}
                />
                <button type="submit" className="btn-primary" style={{ padding: "10px 18px", fontSize: "0.85rem" }}>
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div
          style={{
            marginTop: "46px",
            paddingTop: "22px",
            borderTop: "1px solid var(--border-subtle)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            fontSize: "0.8rem",
            color: "var(--text-muted)"
          }}
        >
          <div>© {new Date().getFullYear()} T-Flex Fashion &amp; Prints. Crafted in India.</div>
          <div style={{ display: "flex", gap: "20px" }}>
            <Link href="/about">Print Specs</Link>
            <Link href="/store">Catalog</Link>
            <Link href="/customize">Studio</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
