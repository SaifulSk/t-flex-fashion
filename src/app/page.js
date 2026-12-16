"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { assetUrl } from "@/lib/assets";
import TShirtMockup from "@/components/TShirtMockup";
import {
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Star,
  Layers,
  ShieldCheck,
  Sliders,
  Truck
} from "lucide-react";

export default function HomePage() {
  const { addToCart } = useCart();
  const [selectedColors, setSelectedColors] = useState({});
  const [heroSilhouette, setHeroSilhouette] = useState("oversized"); // 'oversized' | 'hoodie' | 'longsleeve'
  const [heroShirtColor, setHeroShirtColor] = useState("#121214");
  const [heroShirtView, setHeroShirtView] = useState("front");

  const handleColorChange = (productId, colorHex) => {
    setSelectedColors((prev) => ({ ...prev, [productId]: colorHex }));
  };

  const handleQuickAdd = (product) => {
    const chosenColor =
      product.colors.find((c) => c.hex === selectedColors[product.id]) ||
      product.colors[0];

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      color: chosenColor,
      size: "L",
      image: product.image,
      isCustom: false
    });
  };

  const HERO_SWATCHES = [
    { name: "Pitch Black", hex: "#121214" },
    { name: "Cloud White", hex: "#f8f9fa" },
    { name: "Forest Sage", hex: "#3b5244" },
    { name: "Slate Navy", hex: "#1e293b" },
    { name: "Crimson Red", hex: "#881d22" },
    { name: "Oatmeal Cream", hex: "#e5e0d8" }
  ];

  const isHeroLightFabric =
    heroShirtColor === "#f8f9fa" || heroShirtColor === "#e5e0d8";

  // Show 8 signature silhouettes spanning all categories on the homepage
  const featuredIds = [
    "heavyweight-oversized-tee",
    "ultra-heavy-drop-shoulder-tee",
    "pure-cloud-boxy-tee",
    "classic-daily-crewneck-tee",
    "vintage-acid-wash-tee",
    "french-terry-pullover-hoodie",
    "heavyweight-oatmeal-boxy-hoodie",
    "cuffed-streetwear-longsleeve"
  ];
  const featuredProducts = featuredIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* 1. HERO SECTION - Zero Humans, Photorealistic Apparel & Live Stage */}
      <section
        style={{
          position: "relative",
          padding: "56px 0 84px",
          overflow: "hidden",
          background:
            "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(2, 132, 199, 0.1), transparent 70%)"
        }}
      >
        <div className="container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.02fr 0.98fr",
              gap: "48px",
              alignItems: "center"
            }}
            className="hero-grid"
          >
            {/* Left Copy & Metrics */}
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 14px",
                  borderRadius: "var(--radius-full)",
                  background: "rgba(2, 132, 199, 0.08)",
                  border: "1px solid rgba(2, 132, 199, 0.22)",
                  color: "var(--accent-cyan)",
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  marginBottom: "20px"
                }}
              >
                <Sparkles size={15} />
                <span>Next-Gen Custom Apparel Print Atelier</span>
              </div>

              <h1
                style={{
                  fontSize: "clamp(2.4rem, 4.8vw, 4rem)",
                  fontWeight: 900,
                  lineHeight: "1.08",
                  letterSpacing: "-1.2px",
                  marginBottom: "20px",
                  color: "var(--text-main)"
                }}
              >
                Wear Your <span className="text-gradient">Vision.</span>
                <br />
                Studio Custom Prints.
              </h1>

              <p
                style={{
                  fontSize: "1.08rem",
                  lineHeight: "1.65",
                  color: "var(--text-secondary)",
                  marginBottom: "32px",
                  maxWidth: "540px"
                }}
              >
                Design museum-grade graphic tees, oversized hoodies, and fleece crewnecks on our
                live interactive 2D studio. Printed on 240–420 GSM super-combed cotton with
                1200 DPI Japanese pigment ink. Zero minimum order.
              </p>

              {/* CTA Row */}
              <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", marginBottom: "38px" }}>
                <Link
                  href={`/customize?product=${
                    heroSilhouette === "hoodie"
                      ? "french-terry-pullover-hoodie"
                      : heroSilhouette === "longsleeve"
                      ? "cuffed-streetwear-longsleeve"
                      : "heavyweight-oversized-tee"
                  }&color=${encodeURIComponent(heroShirtColor)}`}
                  className="btn-primary"
                  style={{ padding: "15px 32px", fontSize: "1.02rem" }}
                >
                  <Sparkles size={18} />
                  <span>Open Custom Studio</span>
                </Link>

                <Link
                  href="/store"
                  className="btn-secondary"
                  style={{ padding: "15px 28px", fontSize: "1.02rem" }}
                >
                  <span>Browse 12 Blanks</span>
                  <ArrowRight size={17} />
                </Link>
              </div>

              {/* Trust Metric Pillars */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "26px",
                  paddingTop: "24px",
                  borderTop: "1px solid var(--border-subtle)",
                  flexWrap: "wrap"
                }}
              >
                <div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 900, color: "var(--text-main)" }}>
                    240–420 GSM
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    Luxury Heavyweight Cotton
                  </div>
                </div>

                <div style={{ width: "1px", height: "30px", background: "var(--border-subtle)" }} />

                <div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 900, color: "var(--accent-cyan)" }}>
                    1200 DPI
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    UltraHD DTG Print Clarity
                  </div>
                </div>

                <div style={{ width: "1px", height: "30px", background: "var(--border-subtle)" }} />

                <div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 900, color: "var(--text-main)" }}>
                    Starts ₹699
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    48h Dispatch Across India
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Interactive Multi-Silhouette Garment Showcase */}
            <div style={{ position: "relative" }}>
              <div
                style={{
                  position: "relative",
                  borderRadius: "var(--radius-xl)",
                  overflow: "hidden",
                  border: "1px solid var(--border-highlight)",
                  boxShadow: "var(--shadow-elevated)",
                  background: "var(--shirt-stage-bg)",
                  aspectRatio: "1 / 1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "18px"
                }}
              >
                {/* Floating Top Bar: Silhouette + View + Color Swatches */}
                <div
                  style={{
                    position: "absolute",
                    top: "14px",
                    left: "14px",
                    right: "14px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    zIndex: 10,
                    background: "var(--bg-glass)",
                    backdropFilter: "blur(12px)",
                    padding: "7px 14px",
                    borderRadius: "var(--radius-full)",
                    border: "1px solid var(--border-subtle)",
                    flexWrap: "wrap",
                    gap: "8px"
                  }}
                >
                  {/* Silhouette Switcher */}
                  <div style={{ display: "flex", gap: "4px" }}>
                    {[
                      { id: "oversized", label: "Tee" },
                      { id: "hoodie", label: "Hoodie" },
                      { id: "longsleeve", label: "Long Sleeve" }
                    ].map((sil) => (
                      <button
                        key={sil.id}
                        onClick={() => setHeroSilhouette(sil.id)}
                        style={{
                          padding: "5px 11px",
                          borderRadius: "var(--radius-full)",
                          background:
                            heroSilhouette === sil.id ? "var(--gradient-brand)" : "transparent",
                          color: heroSilhouette === sil.id ? "#ffffff" : "var(--text-secondary)",
                          fontSize: "0.74rem",
                          fontWeight: 700
                        }}
                      >
                        {sil.label}
                      </button>
                    ))}
                  </div>

                  {/* Swatches */}
                  <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    {HERO_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.hex}
                        onClick={() => setHeroShirtColor(swatch.hex)}
                        title={swatch.name}
                        style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "50%",
                          backgroundColor: swatch.hex,
                          border:
                            heroShirtColor === swatch.hex
                              ? "2px solid var(--accent-cyan)"
                              : "1px solid var(--border-highlight)",
                          boxShadow:
                            heroShirtColor === swatch.hex
                              ? "0 0 0 2px rgba(2,132,199,0.25)"
                              : "none"
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Photorealistic Garment Stage with Custom Printed Artwork */}
                <div style={{ width: "92%", height: "92%", position: "relative" }}>
                  <TShirtMockup
                    silhouette={heroSilhouette}
                    view={heroShirtView}
                    color={heroShirtColor}
                  >
                    {heroShirtView === "front" ? (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          textAlign: "center",
                          userSelect: "none",
                          padding: "4px",
                          marginTop: heroSilhouette === "hoodie" ? "6px" : "-10px"
                        }}
                      >
                        <img
                          src={assetUrl(
                            isHeroLightFabric
                              ? "/images/tflex-logo-dark.png"
                              : "/images/tflex-logo-light.png"
                          )}
                          alt="T-Flex Signature Print"
                          style={{
                            width: heroSilhouette === "hoodie" ? "92px" : "128px",
                            height: "auto",
                            objectFit: "contain",
                            opacity: 0.94
                          }}
                        />
                        <div
                          style={{
                            marginTop: "8px",
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: heroSilhouette === "hoodie" ? "0.62rem" : "0.72rem",
                            letterSpacing: "2.5px",
                            color: isHeroLightFabric ? "#0284c7" : "#00f0ff",
                            fontWeight: 800
                          }}
                        >
                          CUSTOM PRINT ATELIER • 2026
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          textAlign: "center",
                          userSelect: "none"
                        }}
                      >
                        <div
                          style={{
                            fontFamily: "Anton, Impact, sans-serif",
                            fontSize: heroSilhouette === "hoodie" ? "1.65rem" : "2.1rem",
                            letterSpacing: "2px",
                            color: isHeroLightFabric ? "#090d16" : "#ffffff",
                            lineHeight: "1.05"
                          }}
                        >
                          WEAR YOUR VISION
                        </div>
                        <div
                          style={{
                            marginTop: "6px",
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: "0.7rem",
                            letterSpacing: "3px",
                            color: isHeroLightFabric ? "#475569" : "#94a3b8",
                            fontWeight: 700
                          }}
                        >
                          T-FLEX HEAVYWEIGHT // 1200 DPI
                        </div>
                      </div>
                    )}
                  </TShirtMockup>
                </div>

                {/* Floating Bottom Bar: Front/Back + Open in Studio */}
                <div
                  className="glass-panel"
                  style={{
                    position: "absolute",
                    bottom: "14px",
                    left: "14px",
                    right: "14px",
                    padding: "10px 16px",
                    borderRadius: "var(--radius-lg)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    boxShadow: "var(--shadow-subtle)"
                  }}
                >
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      onClick={() => setHeroShirtView("front")}
                      style={{
                        padding: "6px 14px",
                        borderRadius: "var(--radius-full)",
                        background:
                          heroShirtView === "front" ? "var(--text-main)" : "var(--bg-tertiary)",
                        color:
                          heroShirtView === "front" ? "var(--bg-primary)" : "var(--text-secondary)",
                        fontSize: "0.76rem",
                        fontWeight: 700
                      }}
                    >
                      Front
                    </button>
                    <button
                      onClick={() => setHeroShirtView("back")}
                      style={{
                        padding: "6px 14px",
                        borderRadius: "var(--radius-full)",
                        background:
                          heroShirtView === "back" ? "var(--text-main)" : "var(--bg-tertiary)",
                        color:
                          heroShirtView === "back" ? "var(--bg-primary)" : "var(--text-secondary)",
                        fontSize: "0.76rem",
                        fontWeight: 700
                      }}
                    >
                      Back
                    </button>
                  </div>

                  <Link
                    href={`/customize?product=${
                      heroSilhouette === "hoodie"
                        ? "french-terry-pullover-hoodie"
                        : heroSilhouette === "longsleeve"
                        ? "cuffed-streetwear-longsleeve"
                        : "heavyweight-oversized-tee"
                    }&color=${encodeURIComponent(heroShirtColor)}`}
                    className="btn-primary"
                    style={{ padding: "8px 16px", fontSize: "0.8rem" }}
                  >
                    <Sparkles size={14} />
                    <span>Edit This Design</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PRODUCTS CATALOG (8 Curated Styles with Live Swatch Mockups) */}
      <section
        className="section"
        style={{
          background: "var(--bg-secondary)",
          borderTop: "1px solid var(--border-subtle)",
          borderBottom: "1px solid var(--border-subtle)"
        }}
      >
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: "38px",
              flexWrap: "wrap",
              gap: "20px"
            }}
          >
            <div>
              <span className="badge badge-purple" style={{ marginBottom: "8px" }}>
                Architectural Blanks
              </span>
              <h2 style={{ fontSize: "2.2rem", fontWeight: 900, color: "var(--text-main)" }}>
                Curated <span className="text-gradient">Apparel Collection</span>
              </h2>
              <p style={{ color: "var(--text-secondary)", marginTop: "6px" }}>
                Click any fabric swatch to preview live colorway, order plain blanks, or launch the studio
              </p>
            </div>

            <Link href="/store" className="btn-secondary">
              <span>View All {PRODUCTS.length} Styles</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "24px"
            }}
          >
            {featuredProducts.map((prod) => {
              const selectedHex = selectedColors[prod.id];
              const activeColor = selectedHex || prod.colors[0].hex;
              const isSwatched = Boolean(selectedHex) && selectedHex !== prod.colors[0].hex;

              return (
                <div key={prod.id} className="glow-card" style={{ display: "flex", flexDirection: "column" }}>
                  <div
                    style={{
                      position: "relative",
                      aspectRatio: "1/1",
                      background: "var(--shirt-stage-bg)",
                      overflow: "hidden"
                    }}
                  >
                    <Link
                      href={`/products/${prod.id}`}
                      style={{ display: "block", width: "100%", height: "100%" }}
                    >
                      {isSwatched ? (
                        <div style={{ width: "100%", height: "100%", padding: "12px" }}>
                          <TShirtMockup
                            silhouette={prod.silhouette}
                            view="front"
                            color={activeColor}
                            acidWash={prod.acidWash}
                          />
                        </div>
                      ) : (
                        <img
                          src={prod.image}
                          alt={prod.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            transition: "transform 0.4s ease"
                          }}
                          className="product-img"
                        />
                      )}
                    </Link>

                    {prod.badge && (
                      <div style={{ position: "absolute", top: "12px", left: "12px", zIndex: 2 }}>
                        <span className="badge badge-cyan">{prod.badge}</span>
                      </div>
                    )}

                    <div
                      style={{
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        background: "var(--bg-glass)",
                        backdropFilter: "blur(8px)",
                        border: "1px solid var(--border-subtle)",
                        padding: "4px 8px",
                        borderRadius: "var(--radius-full)",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: "var(--text-main)",
                        zIndex: 2
                      }}
                    >
                      <Star size={12} fill="#d97706" color="#d97706" />
                      <span>{prod.rating}</span>
                      <span style={{ color: "var(--text-muted)" }}>({prod.reviewCount})</span>
                    </div>
                  </div>

                  <div style={{ padding: "20px", display: "flex", flexDirection: "column", flex: 1 }}>
                    <div style={{ fontSize: "0.72rem", color: "var(--accent-cyan)", fontWeight: 800, textTransform: "uppercase" }}>
                      {prod.specs.weight}
                    </div>

                    <h3 style={{ fontSize: "1.06rem", fontWeight: 800, margin: "6px 0", color: "var(--text-main)" }}>
                      <Link href={`/products/${prod.id}`}>{prod.name}</Link>
                    </h3>

                    <p style={{ color: "var(--text-secondary)", fontSize: "0.84rem", lineHeight: "1.5", marginBottom: "14px", flex: 1 }}>
                      {prod.tagline}
                    </p>

                    <div style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "16px", flexWrap: "wrap" }}>
                      {prod.colors.map((c) => (
                        <button
                          key={c.name}
                          onClick={() => handleColorChange(prod.id, c.hex)}
                          title={`Preview ${c.name}`}
                          style={{
                            width: "21px",
                            height: "21px",
                            borderRadius: "50%",
                            backgroundColor: c.hex,
                            border:
                              activeColor === c.hex
                                ? "2px solid var(--accent-cyan)"
                                : "1px solid var(--border-highlight)",
                            boxShadow:
                              activeColor === c.hex ? "0 0 0 2px rgba(2,132,199,0.22)" : "none"
                          }}
                        />
                      ))}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: "14px",
                        borderTop: "1px solid var(--border-subtle)"
                      }}
                    >
                      <div>
                        <div style={{ fontSize: "1.22rem", fontWeight: 900, color: "var(--text-main)" }}>
                          ₹{prod.price}
                        </div>
                        {prod.originalPrice && (
                          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", textDecoration: "line-through" }}>
                            ₹{prod.originalPrice}
                          </div>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "8px" }}>
                        <Link
                          href={`/customize?product=${prod.id}&color=${encodeURIComponent(activeColor)}`}
                          className="btn-primary"
                          style={{ padding: "8px 14px", fontSize: "0.82rem" }}
                        >
                          <Sparkles size={14} />
                          <span>Customize</span>
                        </Link>

                        <button
                          onClick={() => handleQuickAdd(prod)}
                          className="btn-secondary"
                          style={{ padding: "8px 12px" }}
                          title="Add plain blank to bag"
                        >
                          <ShoppingBag size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HOW CUSTOM PRINTING WORKS */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 54px" }}>
            <span className="badge badge-cyan" style={{ marginBottom: "10px" }}>
              Studio Workflow
            </span>
            <h2 style={{ fontSize: "2.3rem", fontWeight: 900, color: "var(--text-main)" }}>
              From Digital Canvas to Heavy Cotton
            </h2>
            <p style={{ color: "var(--text-secondary)", marginTop: "10px", fontSize: "1.02rem" }}>
              Professional custom apparel in 3 simple steps — built for individual creators and brands alike.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "28px"
            }}
          >
            <div className="glow-card" style={{ padding: "32px 26px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "14px",
                  background: "rgba(2, 132, 199, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--accent-cyan)"
                }}
              >
                <Layers size={24} />
              </div>
              <h3 style={{ fontSize: "1.22rem", fontWeight: 800, color: "var(--text-main)" }}>
                1. Pick Architectural Blanks
              </h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: "1.6", fontSize: "0.94rem" }}>
                Choose from 12 bespoke cuts — 240–280 GSM boxy oversized tees, mineral acid-wash shirts,
                380–420 GSM hoodies, crewneck sweatshirts, and cuffed long sleeves.
              </p>
            </div>

            <div
              className="glow-card"
              style={{
                padding: "32px 26px",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                borderColor: "rgba(2, 132, 199, 0.3)"
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "14px",
                  background: "var(--gradient-brand)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff"
                }}
              >
                <Sliders size={22} />
              </div>
              <h3 style={{ fontSize: "1.22rem", fontWeight: 800, color: "var(--text-main)" }}>
                2. Compose on Pro 2D Studio
              </h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: "1.6", fontSize: "0.94rem" }}>
                Apply starter presets, curve typography, remove white backgrounds from uploaded logos,
                snap designs to chest/back print bounds, and preview real cotton shading live.
              </p>
            </div>

            <div className="glow-card" style={{ padding: "32px 26px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "14px",
                  background: "rgba(5, 150, 105, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--accent-emerald)"
                }}
              >
                <Truck size={24} />
              </div>
              <h3 style={{ fontSize: "1.22rem", fontWeight: 800, color: "var(--text-main)" }}>
                3. 1200 DPI Print &amp; Dispatch
              </h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: "1.6", fontSize: "0.94rem" }}>
                Water-based OEKO-TEX pigments bond deeply into combed cotton fibers, heat-cured for
                50+ washes, and shipped anywhere in India within 48 hours.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BULK & CTA BANNER */}
      <section
        style={{
          padding: "76px 0",
          background: "linear-gradient(135deg, rgba(2, 132, 199, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%)",
          borderTop: "1px solid var(--border-subtle)"
        }}
      >
        <div className="container" style={{ textAlign: "center", maxWidth: "740px" }}>
          <span className="badge badge-emerald" style={{ marginBottom: "12px" }}>
            <ShieldCheck size={13} style={{ marginRight: "4px" }} /> Up to 32% Off Bulk Volume Drops
          </span>
          <h2 style={{ fontSize: "clamp(1.9rem, 4vw, 2.5rem)", fontWeight: 900, marginBottom: "14px", color: "var(--text-main)" }}>
            Ready to Launch Your <span className="text-gradient">Custom Collection?</span>
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem", marginBottom: "30px", lineHeight: "1.65" }}>
            Whether you need 1 custom piece crafted for yourself or 50+ branded hoodies for your
            company, creator label, or college fest, start designing directly on our live studio canvas.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
            <Link href="/customize" className="btn-primary" style={{ padding: "15px 34px", fontSize: "1.02rem" }}>
              <Sparkles size={18} />
              <span>Launch Custom Studio</span>
            </Link>
            <Link href="/store" className="btn-secondary" style={{ padding: "15px 30px", fontSize: "1.02rem" }}>
              <span>Explore All 12 Blanks</span>
            </Link>
          </div>
        </div>
      </section>

      <style jsx>{`
        @media (max-width: 900px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
          }
        }
        .glow-card:hover .product-img {
          transform: scale(1.04);
        }
      `}</style>
    </div>
  );
}
