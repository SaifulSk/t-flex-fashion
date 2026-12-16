"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { BULK_DISCOUNT_TIERS, getBulkDiscountForQty } from "@/data/products";
import TShirtMockup from "@/components/TShirtMockup";
import {
  Sparkles,
  ShoppingBag,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Ruler,
  X,
  Plus,
  Minus,
  Layers,
  Eye
} from "lucide-react";

export default function ProductDetailClient({ product }) {
  const { addToCart } = useCart();

  const [viewMode, setViewMode] = useState("gallery"); // 'gallery' | 'interactive'
  const [selectedImage, setSelectedImage] = useState(
    product?.gallery?.[0] || product?.image
  );
  const [mockupSide, setMockupSide] = useState("front");
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0]);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[2] || "L");
  const [quantity, setQuantity] = useState(1);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [unitMetric, setUnitMetric] = useState("in"); // 'in' | 'cm'
  const [activeTab, setActiveTab] = useState("specs");

  if (!product) {
    return (
      <div className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <h2>Product not found</h2>
        <Link href="/store" className="btn-primary" style={{ marginTop: "16px" }}>
          Back to Store
        </Link>
      </div>
    );
  }

  const bulkDiscount = getBulkDiscountForQty(quantity);
  const effectiveUnitPrice = Math.round(product.price * (1 - bulkDiscount / 100));

  const formatMeasurement = (valStr) => {
    if (unitMetric === "in") return valStr;
    const inches = parseFloat(valStr);
    if (Number.isNaN(inches)) return valStr;
    return `${(inches * 2.54).toFixed(1)} cm`;
  };

  const handleColorPick = (colorObj) => {
    setSelectedColor(colorObj);
    // Switch seamlessly to interactive live garment view so buyer immediately sees exact colorway!
    setViewMode("interactive");
  };

  const handleAddPlainToBag = () => {
    addToCart({
      id: product.id,
      name: bulkDiscount > 0 ? `${product.name} (-${bulkDiscount}% Bulk)` : product.name,
      price: effectiveUnitPrice,
      color: selectedColor,
      size: selectedSize,
      quantity: quantity,
      image: product.image,
      isCustom: false
    });
  };

  return (
    <div style={{ minHeight: "100vh", padding: "40px 0 90px" }}>
      <div className="container">
        {/* Breadcrumb */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "0.85rem",
            color: "var(--text-secondary)",
            marginBottom: "28px",
            flexWrap: "wrap"
          }}
        >
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/store">Catalog</Link>
          <span>/</span>
          <span style={{ color: "var(--text-main)", fontWeight: 600 }}>{product.name}</span>
        </div>

        {/* Main Details Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.08fr 1fr",
            gap: "48px",
            alignItems: "start"
          }}
          className="product-detail-grid"
        >
          {/* Left: Dual Showcase (Studio Photos + Live Interactive Color/Front/Back Mockup) */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div
              style={{
                position: "relative",
                aspectRatio: "1/1",
                borderRadius: "var(--radius-xl)",
                overflow: "hidden",
                background: "var(--shirt-stage-bg)",
                border: "1px solid var(--border-subtle)",
                boxShadow: "var(--shadow-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {/* Mode Toggle Bar */}
              <div
                style={{
                  position: "absolute",
                  top: "14px",
                  right: "14px",
                  zIndex: 10,
                  display: "flex",
                  gap: "6px",
                  background: "var(--bg-glass)",
                  backdropFilter: "blur(10px)",
                  padding: "5px",
                  borderRadius: "var(--radius-full)",
                  border: "1px solid var(--border-subtle)"
                }}
              >
                <button
                  onClick={() => setViewMode("gallery")}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "var(--radius-full)",
                    background: viewMode === "gallery" ? "var(--gradient-brand)" : "transparent",
                    color: viewMode === "gallery" ? "#ffffff" : "var(--text-secondary)",
                    fontSize: "0.75rem",
                    fontWeight: 700
                  }}
                >
                  Studio Photos
                </button>
                <button
                  onClick={() => setViewMode("interactive")}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "var(--radius-full)",
                    background: viewMode === "interactive" ? "var(--gradient-brand)" : "transparent",
                    color: viewMode === "interactive" ? "#ffffff" : "var(--text-secondary)",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px"
                  }}
                >
                  <Eye size={13} />
                  <span>Live Color Mockup</span>
                </button>
              </div>

              {viewMode === "gallery" ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div style={{ width: "92%", height: "92%", position: "relative" }}>
                  <TShirtMockup
                    silhouette={product.silhouette}
                    view={mockupSide}
                    color={selectedColor.hex}
                    acidWash={product.acidWash}
                  />
                  {/* Front / Back Switcher for Interactive Mockup */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: "12px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      display: "flex",
                      gap: "6px",
                      background: "var(--bg-glass)",
                      backdropFilter: "blur(8px)",
                      padding: "4px",
                      borderRadius: "var(--radius-full)",
                      border: "1px solid var(--border-subtle)"
                    }}
                  >
                    <button
                      onClick={() => setMockupSide("front")}
                      style={{
                        padding: "5px 14px",
                        borderRadius: "var(--radius-full)",
                        background: mockupSide === "front" ? "var(--text-main)" : "transparent",
                        color: mockupSide === "front" ? "var(--bg-primary)" : "var(--text-secondary)",
                        fontSize: "0.74rem",
                        fontWeight: 700
                      }}
                    >
                      Front View
                    </button>
                    <button
                      onClick={() => setMockupSide("back")}
                      style={{
                        padding: "5px 14px",
                        borderRadius: "var(--radius-full)",
                        background: mockupSide === "back" ? "var(--text-main)" : "transparent",
                        color: mockupSide === "back" ? "var(--bg-primary)" : "var(--text-secondary)",
                        fontSize: "0.74rem",
                        fontWeight: 700
                      }}
                    >
                      Back View
                    </button>
                  </div>
                </div>
              )}

              {product.badge && (
                <div style={{ position: "absolute", top: "16px", left: "16px", zIndex: 5 }}>
                  <span className="badge badge-cyan">{product.badge}</span>
                </div>
              )}
            </div>

            {/* Gallery Thumbnails */}
            {product.gallery && product.gallery.length > 0 && (
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {product.gallery.map((imgUrl, i) => {
                  const active = viewMode === "gallery" && selectedImage === imgUrl;
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        setSelectedImage(imgUrl);
                        setViewMode("gallery");
                      }}
                      style={{
                        width: "82px",
                        height: "82px",
                        borderRadius: "var(--radius-md)",
                        overflow: "hidden",
                        border: active
                          ? "2px solid var(--accent-cyan)"
                          : "1px solid var(--border-subtle)",
                        background: "var(--bg-tertiary)",
                        padding: 0,
                        boxShadow: active ? "var(--shadow-glow-cyan)" : "none"
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt={`View ${i + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Purchase & Customize Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "0.82rem",
                  color: "var(--accent-cyan)",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  marginBottom: "8px",
                  flexWrap: "wrap"
                }}
              >
                <span>{product.specs.weight}</span>
                <span>•</span>
                <span>{product.specs.fit}</span>
              </div>

              <h1 style={{ fontSize: "clamp(1.7rem, 3vw, 2.25rem)", fontWeight: 900, lineHeight: "1.2", color: "var(--text-main)" }}>
                {product.name}
              </h1>

              {/* Rating */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" }}>
                <div style={{ display: "flex", gap: "2px" }}>
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      fill={i < Math.floor(product.rating) ? "#f59e0b" : "none"}
                      color="#f59e0b"
                    />
                  ))}
                </div>
                <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-main)" }}>{product.rating}</span>
                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  ({product.reviewCount} verified reviews)
                </span>
              </div>
            </div>

            {/* Dynamic Price Display */}
            <div style={{ display: "flex", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "2.1rem", fontWeight: 900, color: "var(--text-main)" }}>
                ₹{effectiveUnitPrice}
              </span>
              {bulkDiscount > 0 ? (
                <span style={{ fontSize: "1.05rem", color: "var(--text-muted)", textDecoration: "line-through" }}>
                  ₹{product.price}
                </span>
              ) : (
                product.originalPrice && (
                  <span style={{ fontSize: "1.05rem", color: "var(--text-muted)", textDecoration: "line-through" }}>
                    ₹{product.originalPrice}
                  </span>
                )
              )}
              <span className="badge badge-emerald">
                {bulkDiscount > 0 ? `${bulkDiscount}% Bulk Discount Active` : "In Stock & Ready"}
              </span>
            </div>

            <p style={{ color: "var(--text-secondary)", lineHeight: "1.65", fontSize: "0.95rem" }}>
              {product.description}
            </p>

            {/* Compatible Print Methods */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {product.specs.printMethods?.map((pm) => (
                <span
                  key={pm}
                  style={{
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    padding: "4px 10px",
                    borderRadius: "var(--radius-full)",
                    background: "var(--bg-tertiary)",
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-secondary)"
                  }}
                >
                  ✓ {pm}
                </span>
              ))}
            </div>

            <div style={{ height: "1px", background: "var(--border-subtle)" }} />

            {/* Color Selector */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-main)" }}>
                  Fabric Shade: <strong style={{ color: "var(--accent-cyan)" }}>{selectedColor.name}</strong>
                </span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Click shade to preview live mockup
                </span>
              </div>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {product.colors.map((c) => {
                  const active = selectedColor.name === c.name;
                  return (
                    <button
                      key={c.name}
                      onClick={() => handleColorPick(c)}
                      title={c.name}
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        backgroundColor: c.hex,
                        border: active
                          ? "3px solid var(--accent-cyan)"
                          : "1px solid var(--border-highlight)",
                        boxShadow: active ? "0 0 0 3px rgba(2, 132, 199, 0.2)" : "none",
                        transition: "all 0.15s"
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector + Quantity Stepper */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "16px", alignItems: "end" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-main)" }}>
                    Size: <strong>{selectedSize}</strong>
                  </span>
                  <button
                    onClick={() => setSizeChartOpen(true)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      fontSize: "0.8rem",
                      color: "var(--accent-cyan)",
                      fontWeight: 700
                    }}
                  >
                    <Ruler size={14} /> Size Chart
                  </button>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {product.sizes.map((s) => {
                    const active = selectedSize === s;
                    return (
                      <button
                        key={s}
                        onClick={() => setSelectedSize(s)}
                        style={{
                          minWidth: "48px",
                          padding: "10px 14px",
                          borderRadius: "var(--radius-md)",
                          background: active ? "var(--accent-cyan)" : "var(--bg-tertiary)",
                          color: active ? "#ffffff" : "var(--text-main)",
                          fontWeight: 700,
                          fontSize: "0.88rem",
                          border: active ? "1px solid var(--accent-cyan)" : "1px solid var(--border-subtle)",
                          transition: "all 0.15s"
                        }}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Qty Stepper */}
              <div>
                <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "10px" }}>
                  Quantity
                </div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    background: "var(--bg-tertiary)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-md)",
                    padding: "4px"
                  }}
                >
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{ padding: "6px 10px", color: "var(--text-main)" }}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    style={{
                      width: "44px",
                      textAlign: "center",
                      border: "none",
                      background: "transparent",
                      fontWeight: 800,
                      color: "var(--text-main)",
                      outline: "none",
                      fontSize: "0.95rem"
                    }}
                  />
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    style={{ padding: "6px 10px", color: "var(--text-main)" }}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Bulk Volume Tier Box */}
            <div
              style={{
                padding: "14px 16px",
                borderRadius: "var(--radius-md)",
                background: "var(--bg-tertiary)",
                border: "1px solid var(--border-subtle)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", fontWeight: 800, color: "var(--text-main)", marginBottom: "8px" }}>
                <Layers size={14} color="var(--accent-cyan)" />
                <span>VOLUME PRINT & MERCH PRICING</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
                {BULK_DISCOUNT_TIERS.map((tier) => {
                  const isCurrentTier = bulkDiscount === tier.discountPercent;
                  const tierUnit = Math.round(product.price * (1 - tier.discountPercent / 100));
                  return (
                    <button
                      key={tier.minQty}
                      type="button"
                      onClick={() => setQuantity(tier.minQty === 1 ? 1 : tier.minQty)}
                      style={{
                        padding: "8px 6px",
                        borderRadius: "var(--radius-sm)",
                        background: isCurrentTier ? "rgba(2, 132, 199, 0.12)" : "var(--bg-secondary)",
                        border: isCurrentTier ? "1px solid var(--accent-cyan)" : "1px solid var(--border-subtle)",
                        textAlign: "center"
                      }}
                    >
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-secondary)" }}>
                        {tier.minQty}+ pcs
                      </div>
                      <div style={{ fontSize: "0.86rem", fontWeight: 900, color: isCurrentTier ? "var(--accent-cyan)" : "var(--text-main)" }}>
                        ₹{tierUnit}
                      </div>
                      <div style={{ fontSize: "0.66rem", color: tier.discountPercent ? "var(--accent-emerald)" : "var(--text-muted)", fontWeight: 700 }}>
                        {tier.discountPercent ? `Save ${tier.discountPercent}%` : "Base"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA Buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "4px" }}>
              <Link
                href={`/customize?product=${product.id}&color=${encodeURIComponent(selectedColor.hex)}&size=${selectedSize}`}
                className="btn-primary"
                style={{
                  padding: "16px",
                  fontSize: "1.02rem",
                  borderRadius: "var(--radius-lg)"
                }}
              >
                <Sparkles size={19} />
                <span>Customize This Apparel in Studio (+₹149/side)</span>
              </Link>

              <button
                onClick={handleAddPlainToBag}
                className="btn-secondary"
                style={{
                  padding: "14px",
                  fontSize: "0.95rem",
                  borderRadius: "var(--radius-lg)"
                }}
              >
                <ShoppingBag size={18} />
                <span>
                  Add {quantity} Plain Blank{quantity > 1 ? "s" : ""} to Bag • ₹
                  {(effectiveUnitPrice * quantity).toLocaleString("en-IN")}
                </span>
              </button>
            </div>

            {/* Value Guarantees */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                padding: "16px",
                background: "var(--bg-tertiary)",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-subtle)",
                fontSize: "0.8rem",
                color: "var(--text-secondary)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Truck size={16} color="var(--accent-cyan)" />
                <span>Free delivery over ₹999</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={16} color="var(--accent-emerald)" />
                <span>50+ wash test certified</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Sparkles size={16} color="var(--accent-purple)" />
                <span>1200 DPI UltraHD DTG</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <RotateCcw size={16} color="var(--accent-amber)" />
                <span>30-Day quality guarantee</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Information Tabs */}
        <div style={{ marginTop: "70px" }}>
          <div
            style={{
              display: "flex",
              gap: "28px",
              borderBottom: "1px solid var(--border-subtle)",
              marginBottom: "30px"
            }}
          >
            {[
              { id: "specs", label: "Garment Specifications" },
              { id: "reviews", label: `Reviews (${product.reviewCount})` },
              { id: "care", label: "Wash Care & Print Guide" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: "12px 4px",
                  fontSize: "1rem",
                  fontWeight: activeTab === tab.id ? 800 : 600,
                  color: activeTab === tab.id ? "var(--accent-cyan)" : "var(--text-secondary)",
                  borderBottom: activeTab === tab.id ? "2px solid var(--accent-cyan)" : "none",
                  marginBottom: "-1px"
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "specs" && (
            <div
              className="glow-card"
              style={{
                padding: "32px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "24px"
              }}
            >
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700 }}>FABRIC COMPOSITION</span>
                <div style={{ fontSize: "1.02rem", fontWeight: 700, marginTop: "4px", color: "var(--text-main)" }}>
                  {product.specs.fabric}
                </div>
              </div>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700 }}>GARMENT WEIGHT</span>
                <div style={{ fontSize: "1.02rem", fontWeight: 700, marginTop: "4px", color: "var(--text-main)" }}>
                  {product.specs.weight}
                </div>
              </div>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700 }}>FIT & NECKLINE</span>
                <div style={{ fontSize: "1.02rem", fontWeight: 700, marginTop: "4px", color: "var(--text-main)" }}>
                  {product.specs.fit} ({product.specs.collar})
                </div>
              </div>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700 }}>MAX PRINT ZONE</span>
                <div style={{ fontSize: "1.02rem", fontWeight: 700, marginTop: "4px", color: "var(--text-main)" }}>
                  {product.specs.printArea}
                </div>
              </div>
            </div>
          )}

          {activeTab === "care" && (
            <div className="glow-card" style={{ padding: "32px", maxWidth: "740px" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "14px", color: "var(--text-main)" }}>
                Print Preservation & Garment Care
              </h3>
              <ul style={{ listStyle: "disc", paddingLeft: "20px", color: "var(--text-secondary)", lineHeight: "1.9" }}>
                <li>Turn printed garments inside-out before machine washing.</li>
                <li>Use cold water (max 30°C) on delicate cycle with mild liquid detergent.</li>
                <li>Never apply bleach or dry-clean water-based UltraHD pigment inks.</li>
                <li>Shade-dry flat or hang dry for minimum shrinkage and crisp drape.</li>
                <li>Never iron directly over print ink; steam or press from the inside reverse side.</li>
              </ul>
            </div>
          )}

          {activeTab === "reviews" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
              {[
                {
                  author: "Rohan Mehta • Bengaluru",
                  rating: 5,
                  date: "3 days ago",
                  comment:
                    "Ordered 25 customized pieces for our studio hackathon. Zero shrinkage after washing, the ribbed collar sits flat, and the back graphics look razor sharp."
                },
                {
                  author: "Ananya Verma • Mumbai",
                  rating: 5,
                  date: "1 week ago",
                  comment:
                    "The fabric weight genuinely competes with imported luxury streetwear blanks. Used the custom canvas background knockout tool for our club logo and it printed seamlessly!"
                },
                {
                  author: "Kabir Singhania • New Delhi",
                  rating: 5,
                  date: "2 weeks ago",
                  comment:
                    "Fast turnaround and awesome packaging. Both oversized tees and fleece hoodies hold their boxy shape well."
                }
              ].map((rev, i) => (
                <div
                  key={i}
                  className="glow-card"
                  style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: "10px" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--text-main)" }}>
                      {rev.author}
                    </span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{rev.date}</span>
                  </div>
                  <div style={{ display: "flex", gap: "2px" }}>
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} size={14} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", lineHeight: "1.6" }}>
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Silhouette-Specific Size Chart Modal */}
      {sizeChartOpen && (
        <div className="modal-backdrop" onClick={() => setSizeChartOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "580px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--text-main)" }}>
                  Garment Size Guide
                </h3>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                  {product.specs.fit} • Tolerance ±0.5&quot;
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    display: "inline-flex",
                    background: "var(--bg-tertiary)",
                    padding: "3px",
                    borderRadius: "var(--radius-full)",
                    border: "1px solid var(--border-subtle)"
                  }}
                >
                  {["in", "cm"].map((u) => (
                    <button
                      key={u}
                      onClick={() => setUnitMetric(u)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: "var(--radius-full)",
                        background: unitMetric === u ? "var(--accent-cyan)" : "transparent",
                        color: unitMetric === u ? "#ffffff" : "var(--text-secondary)",
                        fontSize: "0.72rem",
                        fontWeight: 700
                      }}
                    >
                      {u.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button onClick={() => setSizeChartOpen(false)} style={{ color: "var(--text-muted)" }}>
                  <X size={20} />
                </button>
              </div>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-highlight)", color: "var(--accent-cyan)" }}>
                  <th style={{ padding: "10px 8px" }}>Size</th>
                  <th style={{ padding: "10px 8px" }}>Chest</th>
                  <th style={{ padding: "10px 8px" }}>Length</th>
                  <th style={{ padding: "10px 8px" }}>Shoulder</th>
                  <th style={{ padding: "10px 8px" }}>Sleeve</th>
                </tr>
              </thead>
              <tbody style={{ color: "var(--text-secondary)" }}>
                {product.sizeChart.map((row) => (
                  <tr key={row.size} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td style={{ padding: "10px 8px", fontWeight: 800, color: "var(--text-main)" }}>
                      {row.size}
                    </td>
                    <td style={{ padding: "10px 8px" }}>{formatMeasurement(row.chest)}</td>
                    <td style={{ padding: "10px 8px" }}>{formatMeasurement(row.length)}</td>
                    <td style={{ padding: "10px 8px" }}>{formatMeasurement(row.shoulder)}</td>
                    <td style={{ padding: "10px 8px" }}>{formatMeasurement(row.sleeve)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style jsx>{`
        @media (max-width: 860px) {
          .product-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
