"use client";

import React, { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PRODUCTS, CATEGORIES } from "@/data/products";
import { useCart } from "@/context/CartContext";
import TShirtMockup from "@/components/TShirtMockup";
import {
  Sparkles,
  ShoppingBag,
  Star,
  Search,
  Layers,
  Tag,
  SlidersHorizontal
} from "lucide-react";

function StoreCatalogContent() {
  const searchParams = useSearchParams();
  const rawCat = searchParams.get("category") || "all";
  const urlCategory = CATEGORIES.some((c) => c.id === rawCat) ? rawCat : "all";

  const { addToCart } = useCart();
  const [pickedCategory, setPickedCategory] = useState({
    base: urlCategory,
    value: urlCategory
  });
  const selectedCategory =
    pickedCategory.base === urlCategory ? pickedCategory.value : urlCategory;
  const setSelectedCategory = (catId) =>
    setPickedCategory({ base: urlCategory, value: catId });

  const [weightFilter, setWeightFilter] = useState("all"); // 'all' | 'light' | 'heavy' | 'fleece'
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [selectedColors, setSelectedColors] = useState({});

  const categoryCounts = useMemo(() => {
    const map = { all: PRODUCTS.length };
    PRODUCTS.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, []);

  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    const gsm = product.specs?.gsm || 200;
    const matchesWeight =
      weightFilter === "all" ||
      (weightFilter === "light" && gsm <= 200) ||
      (weightFilter === "heavy" && gsm > 200 && gsm < 320) ||
      (weightFilter === "fleece" && gsm >= 320);

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.tagline.toLowerCase().includes(q) ||
      product.specs.weight.toLowerCase().includes(q);

    return matchesCategory && matchesWeight && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "gsm-high") return (b.specs?.gsm || 0) - (a.specs?.gsm || 0);
    return 0;
  });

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

  return (
    <div style={{ minHeight: "100vh", padding: "40px 0 90px" }}>
      <div className="container">
        {/* Catalog Header */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "20px",
            marginBottom: "32px"
          }}
        >
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: "10px" }}>
              {PRODUCTS.length} Architectural Blank Silhouettes
            </span>
            <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.7rem)", fontWeight: 900, color: "var(--text-main)" }}>
              Studio <span className="text-gradient">Apparel Catalog</span>
            </h1>
            <p style={{ color: "var(--text-secondary)", marginTop: "8px", maxWidth: "620px", lineHeight: "1.6" }}>
              Shop ultra-combed Indian cotton & French Terry blanks ready for immediate wear or launch
              any silhouette straight into our 1200 DPI Customizer Studio. Bulk discounts up to 32% off.
            </p>
          </div>

          <Link href="/customize" className="btn-primary" style={{ padding: "12px 24px" }}>
            <Sparkles size={17} />
            <span>Open Custom Studio</span>
          </Link>
        </div>

        {/* Filter & Search Toolbar */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            padding: "20px",
            background: "var(--bg-secondary)",
            borderRadius: "var(--radius-xl)",
            border: "1px solid var(--border-subtle)",
            boxShadow: "var(--shadow-subtle)",
            marginBottom: "36px"
          }}
        >
          {/* Row 1: Category Chips */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "var(--radius-full)",
                    background: active ? "var(--gradient-brand)" : "var(--bg-tertiary)",
                    color: active ? "#ffffff" : "var(--text-secondary)",
                    fontWeight: 700,
                    fontSize: "0.84rem",
                    border: active ? "1px solid transparent" : "1px solid var(--border-subtle)",
                    transition: "all 0.2s",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  <span>{cat.name}</span>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      opacity: active ? 0.9 : 0.7,
                      padding: "1px 6px",
                      borderRadius: "99px",
                      background: active ? "rgba(255,255,255,0.22)" : "var(--border-subtle)"
                    }}
                  >
                    {categoryCounts[cat.id] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Search, Weight Filter & Sort */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "14px",
              borderTop: "1px solid var(--border-subtle)"
            }}
          >
            {/* Fabric Weight Filter */}
            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  marginRight: "4px"
                }}
              >
                <Layers size={14} /> Weight:
              </span>
              {[
                { id: "all", label: "All GSM" },
                { id: "light", label: "180–200 GSM" },
                { id: "heavy", label: "210–280 GSM" },
                { id: "fleece", label: "350+ GSM Fleece" }
              ].map((wf) => {
                const active = weightFilter === wf.id;
                return (
                  <button
                    key={wf.id}
                    onClick={() => setWeightFilter(wf.id)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "var(--radius-md)",
                      background: active ? "rgba(2, 132, 199, 0.12)" : "var(--bg-tertiary)",
                      color: active ? "var(--accent-cyan)" : "var(--text-secondary)",
                      border: active
                        ? "1px solid var(--accent-cyan)"
                        : "1px solid var(--border-subtle)",
                      fontSize: "0.78rem",
                      fontWeight: 700
                    }}
                  >
                    {wf.label}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Controls */}
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ position: "relative", minWidth: "230px" }}>
                <input
                  type="text"
                  placeholder="Search styles or GSM..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field"
                  style={{ padding: "9px 12px 9px 36px", fontSize: "0.85rem" }}
                />
                <Search
                  size={15}
                  style={{ position: "absolute", left: "12px", top: "12px", color: "var(--text-muted)" }}
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-field"
                style={{ width: "auto", padding: "9px 14px", fontSize: "0.85rem", cursor: "pointer" }}
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="gsm-high">Fabric Weight: Heaviest</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px 20px",
              background: "var(--bg-card)",
              borderRadius: "var(--radius-xl)",
              border: "1px solid var(--border-subtle)"
            }}
          >
            <SlidersHorizontal size={40} color="var(--text-muted)" style={{ margin: "0 auto 14px" }} />
            <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-main)" }}>
              No matching garments found
            </h3>
            <p style={{ color: "var(--text-secondary)", marginTop: "6px" }}>
              Try clearing your weight filter or searching a different keyword.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setWeightFilter("all");
                setSearchQuery("");
              }}
              className="btn-secondary"
              style={{ marginTop: "20px" }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
              gap: "26px"
            }}
          >
            {filteredProducts.map((prod) => {
              const selectedHex = selectedColors[prod.id];
              const activeColor = selectedHex || prod.colors[0].hex;
              const isSwatchedPreview =
                Boolean(selectedHex) && selectedHex !== prod.colors[0].hex;

              const discountPct = prod.originalPrice
                ? Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)
                : 0;

              return (
                <div key={prod.id} className="glow-card" style={{ display: "flex", flexDirection: "column" }}>
                  {/* Studio Image / Live Swatch Mockup Container */}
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
                      {isSwatchedPreview ? (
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
                            transition: "transform 0.45s ease"
                          }}
                          className="store-prod-img"
                        />
                      )}
                    </Link>

                    {/* Top Left Badges */}
                    <div
                      style={{
                        position: "absolute",
                        top: "12px",
                        left: "12px",
                        zIndex: 2,
                        display: "flex",
                        gap: "6px"
                      }}
                    >
                      {prod.badge && <span className="badge badge-cyan">{prod.badge}</span>}
                      {discountPct > 0 && (
                        <span className="badge badge-emerald">-{discountPct}%</span>
                      )}
                    </div>

                    {/* Top Right Rating Pill (Theme Safe) */}
                    <div
                      style={{
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        background: "var(--bg-glass)",
                        backdropFilter: "blur(8px)",
                        border: "1px solid var(--border-subtle)",
                        padding: "4px 9px",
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
                      <Star size={12} fill="#f59e0b" color="#f59e0b" />
                      <span>{prod.rating}</span>
                      <span style={{ color: "var(--text-muted)" }}>({prod.reviewCount})</span>
                    </div>

                    {/* Swatch Active Tag Indicator */}
                    {isSwatchedPreview && (
                      <button
                        onClick={() =>
                          setSelectedColors((prev) => {
                            const next = { ...prev };
                            delete next[prod.id];
                            return next;
                          })
                        }
                        style={{
                          position: "absolute",
                          bottom: "10px",
                          right: "10px",
                          background: "var(--bg-glass)",
                          backdropFilter: "blur(6px)",
                          border: "1px solid var(--border-subtle)",
                          padding: "4px 10px",
                          borderRadius: "var(--radius-full)",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          color: "var(--text-main)",
                          zIndex: 3
                        }}
                      >
                        Reset Photo
                      </button>
                    )}
                  </div>

                  {/* Body Content */}
                  <div style={{ padding: "20px", display: "flex", flexDirection: "column", flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "0.72rem", color: "var(--accent-cyan)", fontWeight: 800, textTransform: "uppercase" }}>
                        {prod.specs.weight}
                      </span>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600 }}>
                        {prod.specs.printArea.split(" ")[0]} Print
                      </span>
                    </div>

                    <h3 style={{ fontSize: "1.08rem", fontWeight: 800, margin: "6px 0", color: "var(--text-main)", lineHeight: "1.35" }}>
                      <Link href={`/products/${prod.id}`}>{prod.name}</Link>
                    </h3>

                    <p style={{ color: "var(--text-secondary)", fontSize: "0.84rem", lineHeight: "1.5", marginBottom: "14px", flex: 1 }}>
                      {prod.tagline}
                    </p>

                    {/* Interactive Color Swatches */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "7px", flexWrap: "wrap" }}>
                        {prod.colors.map((c) => {
                          const selected = activeColor === c.hex;
                          return (
                            <button
                              key={c.name}
                              onClick={() =>
                                setSelectedColors((prev) => ({ ...prev, [prod.id]: c.hex }))
                              }
                              title={`Preview ${c.name}`}
                              style={{
                                width: "21px",
                                height: "21px",
                                borderRadius: "50%",
                                backgroundColor: c.hex,
                                border: selected
                                  ? "2px solid var(--accent-cyan)"
                                  : "1px solid var(--border-highlight)",
                                boxShadow: selected ? "0 0 0 2px rgba(2,132,199,0.22)" : "none",
                                transition: "transform 0.15s",
                                transform: selected ? "scale(1.1)" : "scale(1)"
                              }}
                            />
                          );
                        })}
                      </div>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600 }}>
                        Bulk -32%
                      </span>
                    </div>

                    {/* Price & Actions */}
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
                        <div style={{ fontSize: "1.25rem", fontWeight: 900, color: "var(--text-main)" }}>
                          ₹{prod.price.toFixed(0)}
                        </div>
                        {prod.originalPrice && (
                          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", textDecoration: "line-through" }}>
                            ₹{prod.originalPrice.toFixed(0)}
                          </div>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "8px" }}>
                        <Link
                          href={`/customize?product=${prod.id}&color=${encodeURIComponent(activeColor)}`}
                          className="btn-primary"
                          style={{ padding: "8px 14px", fontSize: "0.82rem" }}
                          title="Open in Custom Studio"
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
        )}
      </div>

      <style jsx>{`
        .glow-card:hover .store-prod-img {
          transform: scale(1.04);
        }
      `}</style>
    </div>
  );
}

export default function StorePage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ color: "var(--accent-cyan)", fontSize: "1rem", fontWeight: 700 }}>
            Loading Apparel Catalog...
          </div>
        </div>
      }
    >
      <StoreCatalogContent />
    </Suspense>
  );
}
