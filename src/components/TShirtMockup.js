"use client";

import React, { useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";

/**
 * Calibrated printable zones (in % of the 800x800 garment plate)
 * verified visually against each silhouette cutout so prints sit
 * squarely inside seams, below necklines/drawstrings, and above hems/pockets.
 */
export const PRINT_ZONES = {
  oversized: {
    label: "Boxy Oversized",
    front: { left: 31, top: 29, width: 38, height: 46, label: '12" × 16"' },
    back: { left: 30, top: 25, width: 40, height: 49, label: '13" × 17"' },
    neckTagTop: 16.8
  },
  classic: {
    label: "Classic Crewneck",
    front: { left: 32, top: 28.5, width: 36, height: 46, label: '11.5" × 15"' },
    back: { left: 32, top: 24.5, width: 36, height: 49, label: '12" × 16"' },
    neckTagTop: 16.8
  },
  hoodie: {
    label: "Pullover Hoodie",
    front: { left: 33.5, top: 39.5, width: 33, height: 24, label: '10" × 8.5"' },
    back: { left: 32.5, top: 35, width: 35, height: 42, label: '12" × 15"' },
    neckTagTop: 26.8
  },
  sweatshirt: {
    label: "Crewneck Fleece",
    front: { left: 31.5, top: 29.5, width: 37, height: 43, label: '12" × 15"' },
    back: { left: 31.5, top: 22.5, width: 37, height: 49, label: '12" × 16"' },
    neckTagTop: 15.8
  },
  longsleeve: {
    label: "Cuffed Long Sleeve",
    front: { left: 34, top: 31.5, width: 32, height: 39, label: '11" × 14"' },
    back: { left: 32, top: 25, width: 36, height: 46, label: '12" × 16"' },
    neckTagTop: 21.4
  }
};

// Module-level caches so color/side switching stays instantaneous
const imagePromiseCache = new Map();
const imageDataCache = new Map();

function loadImageCached(url) {
  if (!url) return Promise.reject(new Error("Missing URL"));
  if (imagePromiseCache.has(url)) return imagePromiseCache.get(url);

  const p = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
  imagePromiseCache.set(url, p);
  return p;
}

async function getGarmentSourceData(url, targetSize = 800) {
  const key = `${url}@${targetSize}`;
  if (imageDataCache.has(key)) return imageDataCache.get(key);

  const img = await loadImageCached(url);
  const off = document.createElement("canvas");
  off.width = targetSize;
  off.height = targetSize;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, targetSize, targetSize);
  const imgData = ctx.getImageData(0, 0, targetSize, targetSize);
  imageDataCache.set(key, imgData);
  return imgData;
}

function parseHexColor(hex = "#121214") {
  let clean = (hex || "#121214").replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 18, g: 18, b: 20 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

/**
 * Applies photographic fabric relighting from a neutral luminance cutout
 * onto any hex color, preserving folds, collar ribs, cuffs, pockets, and seams.
 */
function shadeGarmentPixels(srcData, targetCanvas, hexColor, acidWash = false) {
  const { width, height, data } = srcData;
  if (targetCanvas.width !== width || targetCanvas.height !== height) {
    targetCanvas.width = width;
    targetCanvas.height = height;
  }
  const ctx = targetCanvas.getContext("2d");
  const out = ctx.createImageData(width, height);
  const dst = out.data;

  const { r, g, b } = parseHexColor(hexColor);
  const rf = r / 255;
  const gf = g / 255;
  const bf = b / 255;
  const baseLum = 0.299 * rf + 0.587 * gf + 0.114 * bf;
  const sheenScale = 0.1 * (1.0 - baseLum);

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a === 0) {
      dst[i + 3] = 0;
      continue;
    }

    const L = data[i] / 255;
    let shadow = L / 0.96;
    if (shadow < 0.25) shadow = 0.25;
    else if (shadow > 1.04) shadow = 1.04;

    let deepShadow = L / 0.92;
    if (deepShadow > 1.0) deepShadow = 1.0;

    let sheen = 0;
    if (L > 0.82) {
      sheen = ((L - 0.82) / 0.18) * sheenScale;
    }

    let patina = 0;
    if (acidWash) {
      // Deterministic subtle washed mineral mottled micro-variation
      const px = (i >> 2) % width;
      const py = Math.floor((i >> 2) / width);
      const wave =
        Math.sin(px * 0.045 + py * 0.025) * Math.cos(py * 0.055 - px * 0.02) +
        Math.sin((px + py) * 0.11) * 0.4;
      patina = wave * 0.032;
    }

    const shadeMult = (0.36 + 0.64 * shadow) * (0.46 + 0.54 * deepShadow);
    const rr = (rf * shadeMult + sheen + patina) * 255;
    const gg = (gf * shadeMult + sheen + patina) * 255;
    const bb = (bf * shadeMult + sheen + patina) * 255;

    dst[i] = rr < 0 ? 0 : rr > 255 ? 255 : rr;
    dst[i + 1] = gg < 0 ? 0 : gg > 255 ? 255 : gg;
    dst[i + 2] = bb < 0 ? 0 : bb > 255 ? 255 : bb;
    dst[i + 3] = a;
  }

  ctx.putImageData(out, 0, 0);
}

/**
 * Exports a crisp 900x900 composite PNG DataURL for mockup download / cart thumbnails
 * using the exact photographic garment mockup and optional overlay canvas.
 */
export async function exportGarmentComposite({
  silhouette = "oversized",
  view = "front",
  color = "#121214",
  acidWash = false,
  overlayCanvas = null,
  bgColor = "#eef2f6"
}) {
  const safeSil = PRINT_ZONES[silhouette] ? silhouette : "oversized";
  const safeView = view === "back" ? "back" : "front";
  const plateUrl = assetUrl(`/images/mockups/${safeSil}_${safeView}.png`);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = 900;
  outCanvas.height = 900;
  const ctx = outCanvas.getContext("2d");

  // Clean subtle studio gradient backdrop
  const grad = ctx.createRadialGradient(450, 360, 80, 450, 450, 620);
  grad.addColorStop(0, bgColor);
  grad.addColorStop(1, "#dbe3ec");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 900);

  try {
    const srcData = await getGarmentSourceData(plateUrl, 800);
    const garmentCanvas = document.createElement("canvas");
    shadeGarmentPixels(srcData, garmentCanvas, color, acidWash);

    // Draw garment with soft studio shadow
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.24)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 14;
    ctx.drawImage(garmentCanvas, 50, 50, 800, 800);
    ctx.restore();

    // Draw woven neck label on front views
    if (safeView === "front") {
      const { r, g, b } = parseHexColor(color);
      const isLight = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.65;
      const embUrl = assetUrl(
        isLight ? "/images/tflex-emblem-dark.png" : "/images/tflex-emblem-light.png"
      );
      try {
        const embImg = await loadImageCached(embUrl);
        const tagW = 30;
        const tagH = 19;
        const tx = 450 - tagW / 2;
        const ty = 50 + (PRINT_ZONES[safeSil].neckTagTop / 100) * 800;
        ctx.fillStyle = isLight ? "rgba(248, 250, 252, 0.92)" : "rgba(15, 23, 42, 0.92)";
        ctx.beginPath();
        ctx.roundRect(tx, ty, tagW, tagH, 3);
        ctx.fill();
        ctx.drawImage(embImg, tx + 6, ty + 4, 18, 10);
      } catch (_) {}
    }

    // Composite custom artwork onto exact calibrated print zone
    if (overlayCanvas) {
      const zone = PRINT_ZONES[safeSil][safeView];
      const zx = 50 + (zone.left / 100) * 800;
      const zy = 50 + (zone.top / 100) * 800;
      const zw = (zone.width / 100) * 800;
      const zh = (zone.height / 100) * 800;
      ctx.save();
      ctx.globalAlpha = 0.96;
      ctx.drawImage(overlayCanvas, zx, zy, zw, zh);
      ctx.restore();
    }
  } catch (err) {
    console.warn("Composite export warning:", err);
  }

  return outCanvas.toDataURL("image/png");
}

/**
 * Multi-Silhouette Photorealistic Studio Garment Mockup Component.
 * Supports: 'oversized' | 'classic' | 'hoodie' | 'sweatshirt' | 'longsleeve'
 */
export default function TShirtMockup({
  silhouette = "oversized",
  view = "front",
  color = "#121214",
  acidWash = false,
  showNeckTag = true,
  children
}) {
  const safeSil = PRINT_ZONES[silhouette] ? silhouette : "oversized";
  const safeView = view === "back" ? "back" : "front";
  const plateUrl = assetUrl(`/images/mockups/${safeSil}_${safeView}.png`);
  const zone = PRINT_ZONES[safeSil][safeView];

  const canvasRef = useRef(null);
  const [renderedReady, setRenderedReady] = useState(false);

  const { r, g, b } = parseHexColor(color);
  const isLightGarment = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.65;

  useEffect(() => {
    let cancelled = false;

    async function paint() {
      try {
        const srcData = await getGarmentSourceData(plateUrl, 800);
        if (cancelled || !canvasRef.current) return;
        shadeGarmentPixels(srcData, canvasRef.current, color, acidWash);
        setRenderedReady(true);
      } catch (err) {
        if (!cancelled) {
          console.warn("Failed to render garment plate:", err);
        }
      }
    }

    paint();
    return () => {
      cancelled = true;
    };
  }, [plateUrl, color, acidWash]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        aspectRatio: "1 / 1",
        userSelect: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      {/* Clean fallback neutral plate visible only during first async image fetch */}
      {!renderedReady && (
        <img
          src={plateUrl}
          alt={`${safeSil} ${safeView}`}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            opacity: 0.7,
            filter: "drop-shadow(0 18px 28px rgba(15, 23, 42, 0.22))"
          }}
        />
      )}

      {/* Pixel-accurate relit photographic garment canvas */}
      <canvas
        ref={canvasRef}
        width={800}
        height={800}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
          opacity: renderedReady ? 1 : 0,
          transition: "opacity 0.18s ease",
          filter: "drop-shadow(0 20px 30px rgba(15, 23, 42, 0.24))"
        }}
      />

      {/* Subtle woven T-FLEX neck label inside front collar */}
      {showNeckTag && safeView === "front" && (
        <div
          style={{
            position: "absolute",
            top: `${PRINT_ZONES[safeSil].neckTagTop}%`,
            left: "50%",
            transform: "translateX(-50%)",
            width: "4.2%",
            minWidth: "22px",
            maxWidth: "34px",
            aspectRatio: "16 / 10",
            borderRadius: "3px",
            background: isLightGarment
              ? "rgba(248, 250, 252, 0.94)"
              : "rgba(15, 23, 42, 0.94)",
            border: isLightGarment
              ? "1px solid rgba(15, 23, 42, 0.14)"
              : "1px solid rgba(255, 255, 255, 0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2px 4px",
            pointerEvents: "none",
            boxShadow: "0 1px 3px rgba(0,0,0,0.18)"
          }}
        >
          <img
            src={assetUrl(
              isLightGarment
                ? "/images/tflex-emblem-dark.png"
                : "/images/tflex-emblem-light.png"
            )}
            alt="T-Flex Tag"
            style={{ width: "75%", height: "75%", objectFit: "contain" }}
          />
        </div>
      )}

      {/* Printable area overlay slot precisely anchored per silhouette */}
      <div
        style={{
          position: "absolute",
          top: `${zone.top}%`,
          left: `${zone.left}%`,
          width: `${zone.width}%`,
          height: `${zone.height}%`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "auto"
        }}
      >
        {children}
      </div>
    </div>
  );
}
