"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import TShirtMockup, { PRINT_ZONES, exportGarmentComposite } from "./TShirtMockup";
import {
  DESIGN_CLIPARTS,
  AVAILABLE_FONTS,
  PRODUCTS,
  STUDIO_TEMPLATES,
  getBulkDiscountForQty
} from "@/data/products";
import { assetUrl } from "@/lib/assets";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import confetti from "canvas-confetti";
import {
  Type,
  Image as ImageIcon,
  Sparkles,
  Layers,
  Palette,
  LayoutTemplate,
  Undo2,
  Redo2,
  Trash2,
  Copy,
  Download,
  Eye,
  EyeOff,
  ShoppingBag,
  BookmarkCheck,
  Check,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  FlipHorizontal,
  FlipVertical,
  ArrowUp,
  ArrowDown,
  Wand2,
  Plus,
  Minus,
  UploadCloud,
  ZoomIn,
  ZoomOut,
  Magnet
} from "lucide-react";

const LOGICAL_W = 500;
const DPR = 2; // HiDPI 2x canvas backing store for sharp typography & export

let uidSeq = 1000;
function makeUid(prefix) {
  uidSeq += 1;
  return `${prefix}-${uidSeq}`;
}

let cachedMeasureCtx = null;
function getMeasureCtx() {
  if (!cachedMeasureCtx && typeof document !== "undefined") {
    cachedMeasureCtx = document.createElement("canvas").getContext("2d");
  }
  return cachedMeasureCtx;
}

const INK_PALETTE = [
  "#ffffff",
  "#090d16",
  "#00f0ff",
  "#0284c7",
  "#7c3aed",
  "#ff007a",
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#facc15",
  "#e2d9c8",
  "#94a3b8"
];

function isColorDark(hex = "#121214") {
  const clean = (hex || "#121214").replace("#", "");
  if (clean.length < 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.55;
}

function colorizeSvg(svgStr, hex) {
  return svgStr.replace(/currentColor/g, hex || "#00f0ff");
}

export default function CanvasStudio({
  initialProduct = null,
  initialColor = null,
  initialSize = null
}) {
  const { addToCart } = useCart();
  const { user } = useAuth();

  // Active apparel selection
  const [selectedProduct, setSelectedProduct] = useState(
    initialProduct || PRODUCTS[0]
  );
  const [shirtColor, setShirtColor] = useState(
    initialColor || initialProduct?.colors?.[0]?.hex || "#121214"
  );
  const [shirtSize, setShirtSize] = useState(
    initialSize || initialProduct?.sizes?.[2] || "L"
  );
  const [quantity, setQuantity] = useState(1);
  const [activeSide, setActiveSide] = useState("front"); // 'front' | 'back'
  const [showPrintGuide, setShowPrintGuide] = useState(true);
  const [stageZoom, setStageZoom] = useState(1);
  const [clipartCat, setClipartCat] = useState("All");

  // Active tool tab
  const [activeTab, setActiveTab] = useState("text"); // 'templates' | 'text' | 'graphics' | 'upload' | 'layers' | 'apparel'

  const silhouette = selectedProduct?.silhouette || "oversized";
  const currentZone = PRINT_ZONES[silhouette]?.[activeSide] || PRINT_ZONES.oversized.front;
  // Exact aspect-ratio-matched height so circles/text never stretch!
  const logicalH = useMemo(() => {
    const ratio = (currentZone.height || 47) / (currentZone.width || 38);
    return Math.max(240, Math.round(LOGICAL_W * ratio));
  }, [currentZone]);

  // Initial starter artwork centered cleanly inside the garment zone
  const [frontElements, setFrontElements] = useState([
    {
      id: "init-emblem",
      type: "clipart",
      clipartId: "tflex-wing",
      name: "T-Flex Wing Emblem",
      fill: "#00f0ff",
      x: LOGICAL_W / 2,
      y: 125,
      width: 118,
      height: 68,
      rotation: 0,
      opacity: 1,
      visible: true,
      flipX: false,
      flipY: false
    },
    {
      id: "init-text",
      type: "text",
      text: "T-FLEX STUDIO",
      fontFamily: "Anton, Impact, sans-serif",
      fontSize: 44,
      fill: "#ffffff",
      stroke: "#090d16",
      strokeWidth: 0,
      letterSpacing: 3,
      isBold: false,
      isItalic: false,
      align: "center",
      curved: 0,
      opacity: 1,
      x: LOGICAL_W / 2,
      y: 195,
      width: 280,
      height: 54,
      rotation: 0,
      visible: true
    },
    {
      id: "init-subtext",
      type: "text",
      text: "240 GSM • CUSTOM DROP",
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: 15,
      fill: "#94a3b8",
      stroke: "#000000",
      strokeWidth: 0,
      letterSpacing: 4,
      isBold: true,
      isItalic: false,
      align: "center",
      curved: 0,
      opacity: 0.95,
      x: LOGICAL_W / 2,
      y: 238,
      width: 260,
      height: 24,
      rotation: 0,
      visible: true
    }
  ]);

  const [backElements, setBackElements] = useState([]);
  const [selectedId, setSelectedId] = useState("init-text");
  const [snapGuide, setSnapGuide] = useState({ x: false, y: false });
  const [isDragOverUpload, setIsDragOverUpload] = useState(false);

  // Image cache for synchronous fast canvas redraws
  const loadedImagesRef = useRef(new Map());
  const [imageTick, setImageTick] = useState(0);

  // Undo/Redo stacks
  const [history, setHistory] = useState({
    front: [],
    back: [[]],
    index: { front: 0, back: 0 }
  });
  const historyInitialized = useRef(false);
  useEffect(() => {
    if (!historyInitialized.current) {
      historyInitialized.current = true;
      setHistory({
        front: [frontElements],
        back: [backElements],
        index: { front: 0, back: 0 }
      });
    }
  }, [frontElements, backElements]);

  // Notifications
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [canvasCursor, setCanvasCursor] = useState("default");

  const canvasRef = useRef(null);
  const dragRef = useRef({
    isDragging: false,
    isResizing: false,
    isRotating: false,
    handle: null,
    startX: 0,
    startY: 0,
    elemStartX: 0,
    elemStartY: 0,
    elemStartW: 0,
    elemStartH: 0,
    elemStartFontSize: 40,
    elemStartAngle: 0
  });

  const currentElements = activeSide === "front" ? frontElements : backElements;
  const activeElement = currentElements.find((e) => e.id === selectedId) || null;

  // Resolve and cache HTMLImageElement for SVG cliparts, PNG logos, or uploaded images
  const getOrLoadElementImage = useCallback((el) => {
    if (!el) return null;
    let cacheKey = null;
    let srcUrl = null;

    if (el.type === "clipart") {
      const clip = DESIGN_CLIPARTS.find((c) => c.id === el.clipartId);
      if (!clip) return null;
      cacheKey = `clip:${el.clipartId}:${el.fill || "#00f0ff"}`;
      const tintedSvg = colorizeSvg(clip.svg, el.fill || "#00f0ff");
      srcUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(tintedSvg)}`;
    } else if (el.type === "png") {
      const path = el.useLight ? el.srcLight : el.srcDark;
      srcUrl = assetUrl(path);
      cacheKey = `png:${srcUrl}`;
    } else if (el.type === "image") {
      srcUrl = el.processedSrc || el.src;
      cacheKey = `img:${el.id}:${srcUrl?.slice(0, 48)}:${el.knockoutWhite ? el.knockoutTolerance : 0}:${el.filterMode || "none"}`;
    } else {
      return null;
    }

    const cached = loadedImagesRef.current.get(cacheKey);
    if (cached && cached.complete) return cached;

    if (!cached && srcUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => setImageTick((t) => t + 1);
      img.src = srcUrl;
      loadedImagesRef.current.set(cacheKey, img);
    }
    return null;
  }, []);

  // History updater
  const updateElements = useCallback(
    (updaterOrArray, recordHistory = true) => {
      const computeNext = (prev) =>
        typeof updaterOrArray === "function" ? updaterOrArray(prev) : updaterOrArray;

      let nextSnapshot = [];
      if (activeSide === "front") {
        setFrontElements((prev) => {
          nextSnapshot = computeNext(prev);
          return nextSnapshot;
        });
      } else {
        setBackElements((prev) => {
          nextSnapshot = computeNext(prev);
          return nextSnapshot;
        });
      }

      if (recordHistory) {
        setTimeout(() => {
          setHistory((prev) => {
            const side = activeSide;
            const currentStack = (prev[side] || []).slice(0, prev.index[side] + 1);
            return {
              ...prev,
              [side]: [...currentStack, nextSnapshot],
              index: {
                ...prev.index,
                [side]: currentStack.length
              }
            };
          });
        }, 0);
      }
    },
    [activeSide]
  );

  // Re-generate white-knockout / grayscale processed data URL cleanly when toggles change
  const applyImageProcessing = useCallback(
    (el, knockoutWhite, tolerance, filterMode) => {
      if (!el?.src) return;
      if (!knockoutWhite && (!filterMode || filterMode === "normal")) {
        updateElements((curr) =>
          curr.map((item) =>
            item.id === el.id
              ? { ...item, knockoutWhite: false, filterMode: "normal", processedSrc: null }
              : item
          )
        );
        return;
      }

      const raw = new Image();
      raw.crossOrigin = "anonymous";
      raw.onload = () => {
        const off = document.createElement("canvas");
        off.width = raw.width;
        off.height = raw.height;
        const ctx = off.getContext("2d");
        ctx.drawImage(raw, 0, 0);
        const imgData = ctx.getImageData(0, 0, off.width, off.height);
        const d = imgData.data;
        const thresh = 255 - (tolerance ?? 32);

        for (let i = 0; i < d.length; i += 4) {
          const r = d[i],
            g = d[i + 1],
            b = d[i + 2];
          if (knockoutWhite && r >= thresh && g >= thresh && b >= thresh) {
            const minC = Math.min(r, g, b);
            const fade = Math.max(0, 1 - (minC - thresh + 10) / 14);
            d[i + 3] = Math.round(d[i + 3] * fade);
          }
          if (filterMode === "grayscale" || filterMode === "highcontrast") {
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            const v =
              filterMode === "highcontrast"
                ? lum > 135
                  ? 248
                  : lum < 95
                  ? 12
                  : lum
                : lum;
            d[i] = d[i + 1] = d[i + 2] = v;
          }
        }
        ctx.putImageData(imgData, 0, 0);
        const processedUrl = off.toDataURL("image/png");
        updateElements((curr) =>
          curr.map((item) =>
            item.id === el.id
              ? {
                  ...item,
                  knockoutWhite,
                  knockoutTolerance: tolerance ?? 32,
                  filterMode: filterMode || "normal",
                  processedSrc: processedUrl
                }
              : item
          )
        );
      };
      raw.src = el.src;
    },
    [updateElements]
  );

  const handleUndo = useCallback(() => {
    const side = activeSide;
    const currentIndex = history.index[side];
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      const targetState = history[side][prevIndex];
      if (side === "front") setFrontElements(targetState);
      else setBackElements(targetState);
      setHistory((prev) => ({
        ...prev,
        index: { ...prev.index, [side]: prevIndex }
      }));
    }
  }, [activeSide, history]);

  const handleRedo = useCallback(() => {
    const side = activeSide;
    const currentIndex = history.index[side];
    if (currentIndex < (history[side]?.length || 0) - 1) {
      const nextIndex = currentIndex + 1;
      const targetState = history[side][nextIndex];
      if (side === "front") setFrontElements(targetState);
      else setBackElements(targetState);
      setHistory((prev) => ({
        ...prev,
        index: { ...prev.index, [side]: nextIndex }
      }));
    }
  }, [activeSide, history]);

  // Measure real text width/height dynamically
  const measureTextBox = useCallback((ctx, el) => {
    const fontStr = `${el.isItalic ? "italic " : ""}${el.isBold ? "bold " : ""}${el.fontSize}px ${el.fontFamily}`;
    ctx.font = fontStr;
    const lines = (el.text || "TEXT").split("\n");
    const spacing = el.letterSpacing || 0;

    let maxW = 60;
    lines.forEach((line) => {
      const m = ctx.measureText(line).width + Math.max(0, line.length - 1) * spacing;
      if (m > maxW) maxW = m;
    });

    const lineHeight = el.fontSize * 1.18;
    let totalH = Math.max(el.fontSize * 1.1, lines.length * lineHeight);
    if (el.curved && Math.abs(el.curved) > 0) {
      // Expand bounding height slightly for curved arch
      totalH += Math.abs(el.curved) * 0.9;
      maxW = Math.max(maxW, el.fontSize * 3);
    }

    return {
      width: Math.round(maxW + 12),
      height: Math.round(totalH + 6)
    };
  }, []);

  const updateActiveElement = useCallback(
    (updates, recordHistory = true) => {
      if (!selectedId) return;
      const mCtx = getMeasureCtx();
      updateElements((prev) =>
        prev.map((el) => {
          if (el.id !== selectedId) return el;
          const merged = { ...el, ...updates };
          if (merged.type === "text" && mCtx) {
            const box = measureTextBox(mCtx, merged);
            merged.width = box.width;
            merged.height = box.height;
          }
          return merged;
        }),
        recordHistory
      );
    },
    [selectedId, updateElements, measureTextBox]
  );

  // Actions for tools
  const handleAddText = (preset = {}) => {
    const darkShirt = isColorDark(shirtColor);
    const newText = {
      id: makeUid("text"),
      type: "text",
      text: preset.text || "YOUR DESIGN",
      fontFamily: preset.fontFamily || "Montserrat, sans-serif",
      fontSize: preset.fontSize || 40,
      fill: preset.fill || (darkShirt ? "#ffffff" : "#090d16"),
      stroke: darkShirt ? "#090d16" : "#ffffff",
      strokeWidth: 0,
      letterSpacing: preset.letterSpacing ?? 2,
      isBold: preset.isBold ?? true,
      isItalic: false,
      align: "center",
      curved: preset.curved || 0,
      opacity: 1,
      x: LOGICAL_W / 2,
      y: Math.round(logicalH * 0.45),
      width: 240,
      height: 52,
      rotation: 0,
      visible: true
    };
    const mCtx = getMeasureCtx();
    if (mCtx) {
      const box = measureTextBox(mCtx, newText);
      newText.width = box.width;
      newText.height = box.height;
    }
    updateElements((prev) => [...prev, newText]);
    setSelectedId(newText.id);
    setActiveTab("text");
  };

  const handleAddClipart = (clipart) => {
    const darkShirt = isColorDark(shirtColor);
    const newClipart = {
      id: makeUid("clip"),
      type: "clipart",
      clipartId: clipart.id,
      name: clipart.name,
      fill: darkShirt ? "#00f0ff" : "#0284c7",
      x: LOGICAL_W / 2,
      y: Math.round(logicalH * 0.45),
      width: 135,
      height: 135,
      rotation: 0,
      opacity: 1,
      visible: true,
      flipX: false,
      flipY: false
    };
    updateElements((prev) => [...prev, newClipart]);
    setSelectedId(newClipart.id);
  };

  const handleAddBrandLogoPng = (variant = "auto") => {
    const darkShirt = isColorDark(shirtColor);
    const useLight = variant === "light" ? true : variant === "dark" ? false : darkShirt;
    const isEmblem = variant === "emblem";
    const newLogo = {
      id: makeUid("png"),
      type: "png",
      name: isEmblem ? "T-Flex Emblem PNG" : "T-Flex Brand Logo PNG",
      srcDark: isEmblem ? "/images/tflex-emblem-dark.png" : "/images/tflex-logo-dark.png",
      srcLight: isEmblem ? "/images/tflex-emblem-light.png" : "/images/tflex-logo-light.png",
      useLight,
      x: LOGICAL_W / 2,
      y: Math.round(logicalH * 0.44),
      width: isEmblem ? 120 : 170,
      height: isEmblem ? 65 : 158,
      rotation: 0,
      opacity: 1,
      visible: true,
      flipX: false,
      flipY: false
    };
    updateElements((prev) => [...prev, newLogo]);
    setSelectedId(newLogo.id);
  };

  const processUploadedFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      const img = new Image();
      img.onload = () => {
        const maxDim = 210;
        let w = img.naturalWidth || 200;
        let h = img.naturalHeight || 200;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = (h / w) * maxDim;
            w = maxDim;
          } else {
            w = (w / h) * maxDim;
            h = maxDim;
          }
        }
        const newImg = {
          id: makeUid("upload"),
          type: "image",
          name: file.name,
          src: dataUrl,
          naturalWidth: img.naturalWidth || 1000,
          naturalHeight: img.naturalHeight || 1000,
          x: LOGICAL_W / 2,
          y: Math.round(logicalH * 0.45),
          width: Math.round(w),
          height: Math.round(h),
          rotation: 0,
          opacity: 1,
          visible: true,
          flipX: false,
          flipY: false,
          knockoutWhite: false,
          knockoutTolerance: 32,
          filterMode: "normal"
        };
        updateElements((prev) => [...prev, newImg]);
        setSelectedId(newImg.id);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) processUploadedFile(file);
    e.target.value = "";
  };

  const handleApplyTemplate = (tpl) => {
    const darkBg = isColorDark(tpl.suggestedColor || shirtColor);
    const side = tpl.side || "front";
    setActiveSide(side);
    if (tpl.suggestedColor) {
      setShirtColor(tpl.suggestedColor);
    }

    const mCtx = getMeasureCtx();
    const built = tpl.elements.map((item) => {
      const base = {
        ...item,
        id: makeUid(`tpl-${tpl.id}`),
        visible: true,
        flipX: false,
        flipY: false
      };
      if (base.type === "text" && mCtx) {
        const box = measureTextBox(mCtx, base);
        base.width = box.width;
        base.height = box.height;
      }
      if (base.type === "png") {
        base.useLight = darkBg;
      }
      return base;
    });

    if (side === "front") {
      setFrontElements(built);
    } else {
      setBackElements(built);
    }
    setSelectedId(built[0]?.id || null);
  };

  const handleDuplicate = useCallback(
    (targetId = selectedId) => {
      const target = currentElements.find((e) => e.id === targetId);
      if (!target) return;
      const clone = {
        ...target,
        id: makeUid(target.type),
        x: target.x + 18,
        y: target.y + 18
      };
      updateElements((prev) => [...prev, clone]);
      setSelectedId(clone.id);
    },
    [currentElements, selectedId, updateElements]
  );

  const handleDelete = useCallback(
    (targetId = selectedId) => {
      if (!targetId) return;
      const remaining = currentElements.filter((el) => el.id !== targetId);
      updateElements(remaining);
      if (targetId === selectedId) {
        setSelectedId(remaining.length ? remaining[remaining.length - 1].id : null);
      }
    },
    [currentElements, selectedId, updateElements]
  );

  const handleToggleVisible = (targetId) => {
    updateElements((prev) =>
      prev.map((el) =>
        el.id === targetId ? { ...el, visible: el.visible === false ? true : false } : el
      )
    );
  };

  const handleMoveLayer = (direction, targetId = selectedId) => {
    const index = currentElements.findIndex((e) => e.id === targetId);
    if (index === -1) return;
    const items = [...currentElements];
    if (direction === "up" && index < items.length - 1) {
      [items[index], items[index + 1]] = [items[index + 1], items[index]];
    } else if (direction === "down" && index > 0) {
      [items[index], items[index - 1]] = [items[index - 1], items[index]];
    }
    updateElements(items);
  };

  const handleQuickPlacement = (preset) => {
    if (!activeElement) return;
    if (preset === "center") {
      updateActiveElement({ x: LOGICAL_W / 2, y: Math.round(logicalH * 0.44) });
    } else if (preset === "center-h") {
      updateActiveElement({ x: LOGICAL_W / 2 });
    } else if (preset === "center-v") {
      updateActiveElement({ y: Math.round(logicalH * 0.5) });
    } else if (preset === "left-chest") {
      // Viewer's right = wearer's left chest pocket position
      const targetW = activeElement.type === "text" ? activeElement.width : 90;
      const scale = activeElement.type !== "text" ? targetW / activeElement.width : 1;
      updateActiveElement({
        x: Math.round(LOGICAL_W * 0.72),
        y: Math.round(logicalH * 0.22),
        ...(activeElement.type !== "text"
          ? { width: Math.round(activeElement.width * scale), height: Math.round(activeElement.height * scale) }
          : { fontSize: Math.min(26, activeElement.fontSize) })
      });
    }
  };

  const handleClear = () => {
    if (window.confirm("Clear all artwork on this side?")) {
      updateElements([]);
      setSelectedId(null);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        handleDuplicate();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedId) {
          e.preventDefault();
          handleDelete();
        }
      } else if (selectedId && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        if (!activeElement) return;
        const delta =
          e.key === "ArrowUp"
            ? { y: activeElement.y - step }
            : e.key === "ArrowDown"
            ? { y: activeElement.y + step }
            : e.key === "ArrowLeft"
            ? { x: activeElement.x - step }
            : { x: activeElement.x + step };
        updateActiveElement(delta);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, activeElement, handleUndo, handleRedo, handleDuplicate, handleDelete, updateActiveElement]);

  // ----------------------------------------------------
  // SHARED PRO RENDERER (Used onscreen AND offscreen export)
  // ----------------------------------------------------
  const drawElementsOnContext = useCallback(
    (ctx, elements, lW, lH, opts = {}) => {
      const {
        showGuide = false,
        activeId = null,
        guideText = '12" × 16"',
        snapX = false,
        snapY = false,
        darkShirt = true
      } = opts;

      ctx.clearRect(0, 0, lW, lH);

      // Print Boundary Guide
      if (showGuide) {
        ctx.save();
        ctx.strokeStyle = darkShirt ? "rgba(0, 240, 255, 0.45)" : "rgba(2, 132, 199, 0.5)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(4, 4, lW - 8, lH - 8);
        ctx.setLineDash([]);

        ctx.font = "600 11px 'JetBrains Mono', monospace";
        ctx.fillStyle = darkShirt ? "rgba(0, 240, 255, 0.72)" : "rgba(2, 132, 199, 0.85)";
        ctx.textAlign = "center";
        ctx.fillText(`PRINT SAFE ZONE • ${guideText}`, lW / 2, 18);

        // Smart alignment guides while snapping
        if (snapX) {
          ctx.strokeStyle = "#ec4899";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(lW / 2, 0);
          ctx.lineTo(lW / 2, lH);
          ctx.stroke();
        }
        if (snapY) {
          ctx.strokeStyle = "#ec4899";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(0, lH / 2);
          ctx.lineTo(lW, lH / 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Render Visible Elements
      elements.forEach((el) => {
        if (el.visible === false) return;
        ctx.save();
        ctx.translate(el.x, el.y);
        ctx.rotate(((el.rotation || 0) * Math.PI) / 180);
        ctx.globalAlpha = el.opacity ?? 1;

        if (el.type === "text") {
          drawTextElement(ctx, el);
        } else {
          const img = getOrLoadElementImage(el);
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.save();
            ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
            ctx.drawImage(img, -el.width / 2, -el.height / 2, el.width, el.height);
            ctx.restore();
          }
        }
        ctx.restore();

        if (el.id === activeId) {
          drawSelectionOverlay(ctx, el);
        }
      });
    },
    [getOrLoadElementImage]
  );

  // Trigger onscreen render directly inside effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawElementsOnContext(ctx, currentElements, LOGICAL_W, logicalH, {
      showGuide: showPrintGuide,
      activeId: selectedId,
      guideText: currentZone.label,
      snapX: snapGuide.x,
      snapY: snapGuide.y,
      darkShirt: isColorDark(shirtColor),
      tick: imageTick
    });
    ctx.restore();
  }, [
    currentElements,
    logicalH,
    showPrintGuide,
    selectedId,
    currentZone.label,
    snapGuide.x,
    snapGuide.y,
    shirtColor,
    drawElementsOnContext,
    imageTick
  ]);

  // Re-render once custom Google Fonts finish loading so canvas never sticks on fallback font
  useEffect(() => {
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        setImageTick((t) => t + 1);
      });
    }
  }, []);

  // ----------------------------------------------------
  // POINTER / TOUCH DRAG, DIRECTIONAL RESIZE, ROTATE
  // ----------------------------------------------------
  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((clientY - rect.top) / rect.height) * logicalH
    };
  };

  const handlePointerDown = (e) => {
    const coords = getCanvasCoords(e);

    if (activeElement && activeElement.visible !== false) {
      const rad = ((activeElement.rotation || 0) * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const halfW = activeElement.width / 2 + 8;
      const halfH = activeElement.height / 2 + 8;

      // Top Rotation Handle
      const rotRelY = -halfH - 24;
      const rotHandleX = activeElement.x + -rotRelY * sin;
      const rotHandleY = activeElement.y + rotRelY * cos;

      if (Math.hypot(coords.x - rotHandleX, coords.y - rotHandleY) <= 15) {
        dragRef.current = {
          isRotating: true,
          startX: coords.x,
          startY: coords.y,
          elemStartX: activeElement.x,
          elemStartY: activeElement.y,
          elemStartAngle: activeElement.rotation || 0
        };
        setCanvasCursor("crosshair");
        return;
      }

      // 4 Corner Resize Handles
      const cornerHandles = [
        { handle: "nw", x: -halfW, y: -halfH },
        { handle: "ne", x: halfW, y: -halfH },
        { handle: "se", x: halfW, y: halfH },
        { handle: "sw", x: -halfW, y: halfH }
      ];

      for (const c of cornerHandles) {
        const hX = activeElement.x + (c.x * cos - c.y * sin);
        const hY = activeElement.y + (c.x * sin + c.y * cos);
        if (Math.hypot(coords.x - hX, coords.y - hY) <= 14) {
          dragRef.current = {
            isResizing: true,
            handle: c.handle,
            startX: coords.x,
            startY: coords.y,
            elemStartW: activeElement.width,
            elemStartH: activeElement.height,
            elemStartFontSize: activeElement.fontSize || 40,
            elemStartX: activeElement.x,
            elemStartY: activeElement.y,
            elemStartAngle: activeElement.rotation || 0
          };
          setCanvasCursor("nwse-resize");
          return;
        }
      }
    }

    // Hit-test topmost visible element
    const reversed = [...currentElements].reverse();
    const hit = reversed.find((el) => {
      if (el.visible === false) return false;
      const dx = coords.x - el.x;
      const dy = coords.y - el.y;
      const rad = (-(el.rotation || 0) * Math.PI) / 180;
      const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
      const localY = dx * Math.sin(rad) + dy * Math.cos(rad);
      return (
        localX >= -(el.width / 2 + 12) &&
        localX <= el.width / 2 + 12 &&
        localY >= -(el.height / 2 + 12) &&
        localY <= el.height / 2 + 12
      );
    });

    if (hit) {
      setSelectedId(hit.id);
      setCanvasCursor("grabbing");
      dragRef.current = {
        isDragging: true,
        startX: coords.x,
        startY: coords.y,
        elemStartX: hit.x,
        elemStartY: hit.y
      };
    } else {
      setSelectedId(null);
      setCanvasCursor("default");
    }
  };

  const handlePointerMove = (e) => {
    const coords = getCanvasCoords(e);

    if (dragRef.current.isRotating && activeElement) {
      const dx = coords.x - activeElement.x;
      const dy = coords.y - activeElement.y;
      let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
      if (angle < 0) angle += 360;
      // Snap cleanly near 0/90/180/270 deg within 3 deg
      const snappedAngles = [0, 90, 180, 270, 360];
      for (const s of snappedAngles) {
        if (Math.abs(angle - s) < 3) angle = s % 360;
      }
      updateActiveElement({ rotation: Math.round(angle) }, false);
      return;
    }

    if (dragRef.current.isResizing && activeElement) {
      // Compute proportional radial distance scaling from element center!
      // Eliminates weird directional sign glitches across nw/ne/sw/se corners & rotations!
      const startDist = Math.max(
        20,
        Math.hypot(dragRef.current.startX - activeElement.x, dragRef.current.startY - activeElement.y)
      );
      const currDist = Math.max(
        16,
        Math.hypot(coords.x - activeElement.x, coords.y - activeElement.y)
      );
      const scale = Math.min(4, Math.max(0.25, currDist / startDist));

      if (activeElement.type === "text") {
        const nextFontSize = Math.min(
          115,
          Math.max(12, Math.round(dragRef.current.elemStartFontSize * scale))
        );
        updateActiveElement({ fontSize: nextFontSize }, false);
      } else {
        const nextW = Math.max(32, Math.round(dragRef.current.elemStartW * scale));
        const nextH = Math.max(24, Math.round(dragRef.current.elemStartH * scale));
        updateActiveElement({ width: nextW, height: nextH }, false);
      }
      return;
    }

    if (dragRef.current.isDragging && activeElement) {
      const dx = coords.x - dragRef.current.startX;
      const dy = coords.y - dragRef.current.startY;
      let nextX = Math.round(dragRef.current.elemStartX + dx);
      let nextY = Math.round(dragRef.current.elemStartY + dy);

      // Smart center snapping within 8px
      const centerX = LOGICAL_W / 2;
      const centerY = Math.round(logicalH / 2);
      const nearX = Math.abs(nextX - centerX) <= 8;
      const nearY = Math.abs(nextY - centerY) <= 8;
      if (nearX) nextX = centerX;
      if (nearY) nextY = centerY;
      setSnapGuide({ x: nearX, y: nearY });

      updateActiveElement({ x: nextX, y: nextY }, false);
    }
  };

  const handlePointerUp = () => {
    setSnapGuide({ x: false, y: false });
    setCanvasCursor("default");
    if (
      dragRef.current.isDragging ||
      dragRef.current.isResizing ||
      dragRef.current.isRotating
    ) {
      updateElements((curr) => [...curr], true);
    }
    dragRef.current = {
      isDragging: false,
      isResizing: false,
      isRotating: false,
      handle: null
    };
  };

  // ----------------------------------------------------
  // CLEAN COMPOSITE MOCKUP EXPORTS (NO SELECTION BOXES!)
  // ----------------------------------------------------
  const buildCleanSideOverlay = useCallback(
    (side) => {
      const elems = side === "front" ? frontElements : backElements;
      const zone = PRINT_ZONES[silhouette]?.[side] || PRINT_ZONES.oversized.front;
      const lH = Math.max(240, Math.round(LOGICAL_W * (zone.height / zone.width)));

      const off = document.createElement("canvas");
      off.width = LOGICAL_W * 2;
      off.height = lH * 2;
      const ctx = off.getContext("2d");
      ctx.scale(2, 2);
      drawElementsOnContext(ctx, elems, LOGICAL_W, lH, {
        showGuide: false,
        activeId: null,
        darkShirt: isColorDark(shirtColor)
      });
      return off;
    },
    [frontElements, backElements, silhouette, shirtColor, drawElementsOnContext]
  );

  const handleDownloadMockup = async () => {
    setIsExporting(true);
    try {
      const overlay = buildCleanSideOverlay(activeSide);
      const dataUrl = await exportGarmentComposite({
        silhouette,
        view: activeSide,
        color: shirtColor,
        acidWash: !!selectedProduct.acidWash,
        overlayCanvas: overlay
      });
      const link = document.createElement("a");
      link.download = `tflex-${selectedProduct.id}-${activeSide}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveToCloud = async () => {
    setIsSaving(true);
    try {
      const overlay = buildCleanSideOverlay(activeSide);
      const previewUrl = await exportGarmentComposite({
        silhouette,
        view: activeSide,
        color: shirtColor,
        acidWash: !!selectedProduct.acidWash,
        overlayCanvas: overlay
      });
      const designPayload = {
        userId: user ? user.uid : "guest",
        product: selectedProduct.name,
        productId: selectedProduct.id,
        silhouette,
        shirtColor,
        frontElements,
        backElements,
        previewThumbnail: previewUrl,
        createdAt: new Date().toISOString()
      };

      if (user) {
        await addDoc(collection(db, "designs"), {
          ...designPayload,
          serverTime: serverTimestamp()
        });
      } else {
        const saved = JSON.parse(localStorage.getItem("tflex_saved_designs") || "[]");
        saved.unshift(designPayload);
        localStorage.setItem("tflex_saved_designs", JSON.stringify(saved.slice(0, 12)));
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Save error:", err);
      alert("Saved locally in your browser. Sign in to sync designs across devices.");
    } finally {
      setIsSaving(false);
    }
  };

  // Transparent print pricing + quantity volume savings
  const activeFrontCount = frontElements.filter((e) => e.visible !== false).length;
  const activeBackCount = backElements.filter((e) => e.visible !== false).length;
  const printAddonFee = (activeFrontCount > 0 ? 149 : 0) + (activeBackCount > 0 ? 149 : 0);
  const baseUnitWithPrint = selectedProduct.price + printAddonFee;
  const bulkDiscountPct = getBulkDiscountForQty(quantity);
  const finalUnitPrice = Math.round(baseUnitWithPrint * (1 - bulkDiscountPct / 100));

  const handleAddToCart = async () => {
    setIsExporting(true);
    try {
      const primarySide = activeFrontCount > 0 ? "front" : "back";
      const overlay = buildCleanSideOverlay(primarySide);
      const frontPreviewUrl = await exportGarmentComposite({
        silhouette,
        view: primarySide,
        color: shirtColor,
        acidWash: !!selectedProduct.acidWash,
        overlayCanvas: overlay
      });

      let backPreviewUrl = null;
      if (activeFrontCount > 0 && activeBackCount > 0) {
        backPreviewUrl = await exportGarmentComposite({
          silhouette,
          view: "back",
          color: shirtColor,
          acidWash: !!selectedProduct.acidWash,
          overlayCanvas: buildCleanSideOverlay("back")
        });
      }

      addToCart({
        id: selectedProduct.id,
        name: `Custom ${selectedProduct.name}`,
        price: finalUnitPrice,
        quantity,
        color: selectedProduct.colors.find((c) => c.hex === shirtColor) || {
          name: shirtColor,
          hex: shirtColor
        },
        size: shirtSize,
        image: frontPreviewUrl,
        isCustom: true,
        customDetails: {
          silhouette,
          frontItemsCount: activeFrontCount,
          backItemsCount: activeBackCount,
          previewThumbnail: frontPreviewUrl,
          backPreviewThumbnail: backPreviewUrl,
          frontElements,
          backElements
        }
      });

      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.7 }
      });

      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 3500);
    } finally {
      setIsExporting(false);
    }
  };

  // Clipart categories filter
  const clipartCategories = ["All", "Brand", "Streetwear", "Icons", "Emblems", "Vintage", "Tech", "Shapes"];
  const visibleCliparts =
    clipartCat === "All"
      ? DESIGN_CLIPARTS
      : DESIGN_CLIPARTS.filter((c) => c.category === clipartCat);

  // DPI Quality computation for selected uploaded image
  const uploadDpiStatus = useMemo(() => {
    if (!activeElement || activeElement.type !== "image") return null;
    const natW = activeElement.naturalWidth || 1000;
    // Full print width 500px corresponds ~12 inches
    const inchesWide = Math.max(0.5, (activeElement.width / LOGICAL_W) * 12);
    const dpi = Math.round(natW / inchesWide);
    return {
      dpi,
      inches: inchesWide.toFixed(1),
      quality: dpi >= 240 ? "UltraHD Print Ready" : dpi >= 140 ? "Good Print Quality" : "Low Res — Scale Smaller"
    };
  }, [activeElement]);

  return (
    <div style={{ minHeight: "100vh", padding: "24px 16px 80px" }}>
      <div className="container">
        {/* Top Studio Toolbar Header */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            marginBottom: "22px",
            padding: "16px 22px",
            background: "var(--bg-secondary)",
            borderRadius: "var(--radius-xl)",
            border: "1px solid var(--border-subtle)",
            boxShadow: "var(--shadow-subtle)"
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span className="badge badge-cyan">Pro Studio 2.0</span>
              <h1 style={{ fontSize: "1.4rem", fontWeight: 900, color: "var(--text-main)" }}>
                Custom Print <span className="text-gradient">Atelier</span>
              </h1>
              <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
                • {selectedProduct.name}
              </span>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.82rem", marginTop: "3px" }}>
              Drag, resize corners, curve typography, remove white backgrounds, &amp; preview real cotton drape.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <button
              onClick={handleUndo}
              disabled={history.index[activeSide] <= 0}
              className="btn-secondary"
              style={{ padding: "8px 12px", opacity: history.index[activeSide] <= 0 ? 0.4 : 1 }}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 size={15} />
              <span style={{ fontSize: "0.82rem" }}>Undo</span>
            </button>

            <button
              onClick={handleRedo}
              disabled={history.index[activeSide] >= (history[activeSide]?.length || 0) - 1}
              className="btn-secondary"
              style={{
                padding: "8px 12px",
                opacity: history.index[activeSide] >= (history[activeSide]?.length || 0) - 1 ? 0.4 : 1
              }}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 size={15} />
              <span style={{ fontSize: "0.82rem" }}>Redo</span>
            </button>

            <button
              onClick={handleDownloadMockup}
              disabled={isExporting}
              className="btn-secondary"
              style={{ padding: "8px 13px" }}
              title="Download high-res PNG mockup"
            >
              <Download size={15} />
              <span style={{ fontSize: "0.82rem" }}>Export PNG</span>
            </button>

            <button
              onClick={handleSaveToCloud}
              disabled={isSaving}
              className="btn-secondary"
              style={{ padding: "8px 13px" }}
              title="Save design"
            >
              {saveSuccess ? (
                <>
                  <Check size={15} color="var(--accent-emerald)" />
                  <span style={{ fontSize: "0.82rem", color: "var(--accent-emerald)" }}>Saved</span>
                </>
              ) : (
                <>
                  <BookmarkCheck size={15} />
                  <span style={{ fontSize: "0.82rem" }}>Save</span>
                </>
              )}
            </button>

            <button
              onClick={handleAddToCart}
              disabled={isExporting}
              className="btn-primary"
              style={{ padding: "10px 20px", fontSize: "0.88rem" }}
            >
              <ShoppingBag size={17} />
              <span>
                {isExporting
                  ? "Rendering..."
                  : `Add ${quantity > 1 ? `${quantity} pcs` : ""} • ₹${(
                      finalUnitPrice * quantity
                    ).toLocaleString("en-IN")}`}
              </span>
            </button>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="studio-layout">
          {/* LEFT TOOL SIDEBAR */}
          <div
            style={{
              background: "var(--bg-secondary)",
              borderRadius: "var(--radius-xl)",
              border: "1px solid var(--border-subtle)",
              padding: "18px",
              boxShadow: "var(--shadow-subtle)",
              display: "flex",
              flexDirection: "column",
              gap: "16px"
            }}
          >
            {/* 6 Studio Navigation Tabs */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(6, 1fr)",
                gap: "4px",
                padding: "4px",
                background: "var(--bg-tertiary)",
                borderRadius: "var(--radius-md)"
              }}
            >
              {[
                { id: "templates", label: "Presets", icon: LayoutTemplate },
                { id: "text", label: "Text", icon: Type },
                { id: "graphics", label: "Art", icon: Sparkles },
                { id: "upload", label: "Upload", icon: ImageIcon },
                { id: "layers", label: "Layers", icon: Layers },
                { id: "apparel", label: "Blank", icon: Palette }
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "4px",
                      padding: "8px 2px",
                      borderRadius: "var(--radius-sm)",
                      background: isActive ? "var(--bg-secondary)" : "transparent",
                      color: isActive ? "var(--accent-cyan)" : "var(--text-secondary)",
                      border: isActive ? "1px solid var(--accent-cyan)" : "1px solid transparent",
                      boxShadow: isActive ? "var(--shadow-subtle)" : "none",
                      fontSize: "0.68rem",
                      fontWeight: isActive ? 800 : 600,
                      transition: "all 0.15s"
                    }}
                  >
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 0: 1-CLICK TEMPLATES */}
            {activeTab === "templates" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: "1.45" }}>
                  Apply a curated layout in 1 click, then customize typography, ink colors, or add your logo:
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  {STUDIO_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => handleApplyTemplate(tpl)}
                      style={{
                        padding: "14px 12px",
                        borderRadius: "var(--radius-md)",
                        background: "var(--bg-tertiary)",
                        border: "1px solid var(--border-subtle)",
                        textAlign: "left",
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        transition: "border-color 0.2s"
                      }}
                    >
                      <span className="badge badge-cyan" style={{ alignSelf: "flex-start", fontSize: "0.62rem" }}>
                        {tpl.tag}
                      </span>
                      <div style={{ fontSize: "0.86rem", fontWeight: 800, color: "var(--text-main)" }}>
                        {tpl.name}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                        {tpl.side.toUpperCase()} • {tpl.elements.length} layers
                      </div>
                    </button>
                  ))}
                </div>

                {/* Official T-Flex Logo Stamps */}
                <div
                  style={{
                    marginTop: "6px",
                    padding: "14px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--bg-tertiary)",
                    border: "1px solid var(--border-subtle)"
                  }}
                >
                  <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--text-main)", marginBottom: "8px" }}>
                    OFFICIAL T-FLEX BRAND STAMPS (PNG)
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                    <button
                      onClick={() => handleAddBrandLogoPng("dark")}
                      style={{
                        padding: "10px 6px",
                        borderRadius: "var(--radius-sm)",
                        background: "#ffffff",
                        border: "1px solid var(--border-highlight)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px"
                      }}
                    >
                      <img src={assetUrl("/images/tflex-logo-dark.png")} alt="Dark Stamp" style={{ height: "30px", objectFit: "contain" }} />
                      <span style={{ fontSize: "0.66rem", fontWeight: 700, color: "#090d16" }}>Black Ink</span>
                    </button>
                    <button
                      onClick={() => handleAddBrandLogoPng("light")}
                      style={{
                        padding: "10px 6px",
                        borderRadius: "var(--radius-sm)",
                        background: "#0f172a",
                        border: "1px solid var(--border-highlight)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px"
                      }}
                    >
                      <img src={assetUrl("/images/tflex-logo-light.png")} alt="Light Stamp" style={{ height: "30px", objectFit: "contain" }} />
                      <span style={{ fontSize: "0.66rem", fontWeight: 700, color: "#f8fafc" }}>White Ink</span>
                    </button>
                    <button
                      onClick={() => handleAddBrandLogoPng("emblem")}
                      style={{
                        padding: "10px 6px",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border-highlight)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px"
                      }}
                    >
                      <img
                        src={assetUrl(isColorDark(shirtColor) ? "/images/tflex-emblem-light.png" : "/images/tflex-emblem-dark.png")}
                        alt="Emblem"
                        style={{ height: "24px", objectFit: "contain", background: isColorDark(shirtColor) ? "#0f172a" : "transparent", padding: "3px", borderRadius: "4px" }}
                      />
                      <span style={{ fontSize: "0.66rem", fontWeight: 700, color: "var(--text-main)" }}>Emblem</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 1: TEXT TOOLS */}
            {activeTab === "text" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <button
                    onClick={() => handleAddText({ text: "STREETWEAR", fontSize: 44, fontFamily: "Anton, Impact, sans-serif" })}
                    className="btn-primary"
                    style={{ borderRadius: "var(--radius-md)", padding: "11px 10px", fontSize: "0.82rem" }}
                  >
                    <Type size={15} /> Add Heading
                  </button>
                  <button
                    onClick={() => handleAddText({ text: "EST. 2026 • MUMBAI", fontSize: 18, letterSpacing: 4, curved: 36 })}
                    className="btn-secondary"
                    style={{ borderRadius: "var(--radius-md)", padding: "11px 10px", fontSize: "0.82rem" }}
                  >
                    + Curved Text
                  </button>
                </div>

                {activeElement && activeElement.type === "text" ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                      background: "var(--bg-tertiary)",
                      padding: "14px",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-subtle)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--accent-cyan)" }}>
                        EDIT SELECTED TEXT
                      </span>
                      <button
                        onClick={() => handleDelete(activeElement.id)}
                        style={{ color: "var(--accent-magenta)", fontSize: "0.74rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "3px" }}
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>

                    {/* Multi-line Textarea */}
                    <div>
                      <label style={{ fontSize: "0.72rem", color: "var(--text-secondary)", display: "block", marginBottom: "5px", fontWeight: 600 }}>
                        Text Content (Enter for multi-line)
                      </label>
                      <textarea
                        rows={2}
                        value={activeElement.text}
                        onChange={(e) => updateActiveElement({ text: e.target.value })}
                        className="input-field"
                        style={{ padding: "8px 12px", resize: "vertical" }}
                      />
                    </div>

                    {/* Font Family */}
                    <div>
                      <label style={{ fontSize: "0.72rem", color: "var(--text-secondary)", display: "block", marginBottom: "5px", fontWeight: 600 }}>
                        Typography Font
                      </label>
                      <select
                        value={activeElement.fontFamily}
                        onChange={(e) => updateActiveElement({ fontFamily: e.target.value })}
                        className="input-field"
                        style={{ cursor: "pointer", padding: "9px 12px" }}
                      >
                        {AVAILABLE_FONTS.map((font) => (
                          <option key={font.name} value={font.value} style={{ fontFamily: font.value }}>
                            {font.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Font Size Slider */}
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                        <span>Font Size</span>
                        <strong>{activeElement.fontSize}px</strong>
                      </div>
                      <input
                        type="range"
                        min="12"
                        max="110"
                        value={activeElement.fontSize}
                        onChange={(e) => updateActiveElement({ fontSize: Number(e.target.value) })}
                        style={{ width: "100%", accentColor: "var(--accent-cyan)", marginTop: "4px" }}
                      />
                    </div>

                    {/* Letter Spacing & Curve */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                          <span>Tracking</span>
                          <strong>{activeElement.letterSpacing || 0}px</strong>
                        </div>
                        <input
                          type="range"
                          min="-2"
                          max="16"
                          value={activeElement.letterSpacing || 0}
                          onChange={(e) => updateActiveElement({ letterSpacing: Number(e.target.value) })}
                          style={{ width: "100%", accentColor: "var(--accent-cyan)", marginTop: "4px" }}
                        />
                      </div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                          <span>Curve Arch</span>
                          <strong>{activeElement.curved || 0}°</strong>
                        </div>
                        <input
                          type="range"
                          min="-60"
                          max="60"
                          value={activeElement.curved || 0}
                          onChange={(e) => updateActiveElement({ curved: Number(e.target.value) })}
                          style={{ width: "100%", accentColor: "var(--accent-purple)", marginTop: "4px" }}
                        />
                      </div>
                    </div>

                    {/* Formatting Toggles */}
                    <div style={{ display: "flex", gap: "6px" }}>
                      {[
                        { active: activeElement.isBold, onClick: () => updateActiveElement({ isBold: !activeElement.isBold }), icon: Bold },
                        { active: activeElement.isItalic, onClick: () => updateActiveElement({ isItalic: !activeElement.isItalic }), icon: Italic },
                        { active: activeElement.align === "left", onClick: () => updateActiveElement({ align: "left" }), icon: AlignLeft },
                        { active: activeElement.align === "center", onClick: () => updateActiveElement({ align: "center" }), icon: AlignCenter },
                        { active: activeElement.align === "right", onClick: () => updateActiveElement({ align: "right" }), icon: AlignRight }
                      ].map((btn, i) => {
                        const Icon = btn.icon;
                        return (
                          <button
                            key={i}
                            onClick={btn.onClick}
                            style={{
                              flex: 1,
                              padding: "7px",
                              borderRadius: "var(--radius-sm)",
                              background: btn.active ? "rgba(2, 132, 199, 0.14)" : "var(--bg-secondary)",
                              color: btn.active ? "var(--accent-cyan)" : "var(--text-main)",
                              border: btn.active ? "1px solid var(--accent-cyan)" : "1px solid var(--border-subtle)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center"
                            }}
                          >
                            <Icon size={15} />
                          </button>
                        );
                      })}
                    </div>

                    {/* Ink Fill Color + Custom Picker */}
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-secondary)", fontWeight: 600 }}>Ink Color</span>
                        <label style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.7rem", color: "var(--accent-cyan)", cursor: "pointer" }}>
                          Custom
                          <input
                            type="color"
                            value={activeElement.fill || "#ffffff"}
                            onChange={(e) => updateActiveElement({ fill: e.target.value })}
                            style={{ width: "20px", height: "20px", border: "none", padding: 0, cursor: "pointer", background: "transparent" }}
                          />
                        </label>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                        {INK_PALETTE.map((hex) => (
                          <button
                            key={hex}
                            onClick={() => updateActiveElement({ fill: hex })}
                            style={{
                              width: "24px",
                              height: "24px",
                              borderRadius: "50%",
                              backgroundColor: hex,
                              border: activeElement.fill === hex ? "2px solid var(--accent-cyan)" : "1px solid var(--border-highlight)",
                              boxShadow: activeElement.fill === hex ? "0 0 0 2px rgba(2, 132, 199, 0.25)" : "none"
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Outline / Stroke Width */}
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                        <span>Text Outline Width</span>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <input
                            type="color"
                            value={activeElement.stroke || "#000000"}
                            onChange={(e) => updateActiveElement({ stroke: e.target.value })}
                            style={{ width: "18px", height: "18px", border: "none", padding: 0, cursor: "pointer" }}
                            title="Outline color"
                          />
                          <strong>{activeElement.strokeWidth || 0}px</strong>
                        </div>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="8"
                        step="0.5"
                        value={activeElement.strokeWidth || 0}
                        onChange={(e) => updateActiveElement({ strokeWidth: Number(e.target.value) })}
                        style={{ width: "100%", accentColor: "var(--accent-purple)", marginTop: "4px" }}
                      />
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "24px 16px",
                      background: "var(--bg-tertiary)",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-subtle)",
                      color: "var(--text-muted)",
                      fontSize: "0.84rem"
                    }}
                  >
                    Click any text element on the garment or add new typography above to edit style &amp; curves.
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: GRAPHICS & RECOLORABLE VECTOR CLIPART */}
            {activeTab === "graphics" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {/* Live Color Switcher if a Clipart is selected */}
                {activeElement && activeElement.type === "clipart" && (
                  <div
                    style={{
                      padding: "12px",
                      borderRadius: "var(--radius-md)",
                      background: "var(--bg-tertiary)",
                      border: "1px solid var(--accent-cyan)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--accent-cyan)" }}>
                        CLIPART INK COLOR
                      </span>
                      <input
                        type="color"
                        value={activeElement.fill || "#00f0ff"}
                        onChange={(e) => updateActiveElement({ fill: e.target.value })}
                        style={{ width: "22px", height: "22px", border: "none", cursor: "pointer" }}
                      />
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                      {INK_PALETTE.map((hex) => (
                        <button
                          key={hex}
                          onClick={() => updateActiveElement({ fill: hex })}
                          style={{
                            width: "22px",
                            height: "22px",
                            borderRadius: "50%",
                            backgroundColor: hex,
                            border: activeElement.fill === hex ? "2px solid var(--accent-cyan)" : "1px solid var(--border-highlight)"
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Category Filter */}
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {clipartCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setClipartCat(cat)}
                      style={{
                        padding: "4px 9px",
                        borderRadius: "var(--radius-full)",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        background: clipartCat === cat ? "var(--accent-cyan)" : "var(--bg-tertiary)",
                        color: clipartCat === cat ? "#ffffff" : "var(--text-secondary)",
                        border: "1px solid var(--border-subtle)"
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Graphics Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px", maxHeight: "380px", overflowY: "auto", paddingRight: "4px" }}>
                  {visibleCliparts.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleAddClipart(item)}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "8px",
                        padding: "14px 10px",
                        background: "var(--bg-tertiary)",
                        borderRadius: "var(--radius-md)",
                        border: "1px solid var(--border-subtle)",
                        color: "var(--text-main)",
                        transition: "border-color 0.2s"
                      }}
                    >
                      <div
                        style={{ width: "42px", height: "42px", color: "var(--accent-cyan)" }}
                        dangerouslySetInnerHTML={{ __html: item.svg }}
                      />
                      <span style={{ fontSize: "0.72rem", fontWeight: 700 }}>{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: UPLOAD STUDIO WITH WHITE KNOCKOUT & DPI CHECKER */}
            {activeTab === "upload" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOverUpload(true);
                  }}
                  onDragLeave={() => setIsDragOverUpload(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragOverUpload(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) processUploadedFile(file);
                  }}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    padding: "30px 16px",
                    border: `2px dashed ${isDragOverUpload ? "var(--accent-cyan)" : "var(--border-highlight)"}`,
                    borderRadius: "var(--radius-lg)",
                    background: isDragOverUpload ? "rgba(2, 132, 199, 0.08)" : "var(--bg-tertiary)",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  <UploadCloud size={34} color="var(--accent-cyan)" />
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontWeight: 800, fontSize: "0.92rem", color: "var(--text-main)" }}>
                      Drop Artwork or Click to Upload
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                      PNG, JPG, SVG, WebP • Best at 300 DPI
                    </div>
                  </div>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: "none" }} />
                  <div className="btn-secondary" style={{ padding: "6px 14px", fontSize: "0.78rem", pointerEvents: "none" }}>
                    Select File
                  </div>
                </label>

                {activeElement && activeElement.type === "image" && (
                  <div
                    style={{
                      padding: "14px",
                      borderRadius: "var(--radius-md)",
                      background: "var(--bg-tertiary)",
                      border: "1px solid var(--border-subtle)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--accent-cyan)" }}>
                        IMAGE ENHANCEMENT
                      </span>
                      {uploadDpiStatus && (
                        <span
                          className={`badge ${
                            uploadDpiStatus.dpi >= 240
                              ? "badge-emerald"
                              : uploadDpiStatus.dpi >= 140
                              ? "badge-cyan"
                              : "badge-amber"
                          }`}
                          style={{ fontSize: "0.62rem" }}
                        >
                          {uploadDpiStatus.dpi} DPI • {uploadDpiStatus.inches}&quot;W
                        </span>
                      )}
                    </div>

                    {/* One-Click White Background Knockout */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "10px 12px",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border-subtle)"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Wand2 size={15} color="var(--accent-purple)" />
                        <div>
                          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-main)" }}>
                            Remove White Background
                          </div>
                          <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                            Makes white JPG boxes transparent
                          </div>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={!!activeElement.knockoutWhite}
                        onChange={(e) =>
                          applyImageProcessing(
                            activeElement,
                            e.target.checked,
                            activeElement.knockoutTolerance || 32,
                            activeElement.filterMode || "normal"
                          )
                        }
                        style={{ width: "18px", height: "18px", accentColor: "var(--accent-cyan)", cursor: "pointer" }}
                      />
                    </div>

                    {activeElement.knockoutWhite && (
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                          <span>Knockout Tolerance</span>
                          <strong>{activeElement.knockoutTolerance || 32}</strong>
                        </div>
                        <input
                          type="range"
                          min="8"
                          max="90"
                          value={activeElement.knockoutTolerance || 32}
                          onChange={(e) =>
                            applyImageProcessing(
                              activeElement,
                              true,
                              Number(e.target.value),
                              activeElement.filterMode || "normal"
                            )
                          }
                          style={{ width: "100%", accentColor: "var(--accent-cyan)", marginTop: "4px" }}
                        />
                      </div>
                    )}

                    {/* Filter Presets & Flip */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px" }}>
                      {[
                        { id: "normal", label: "Original" },
                        { id: "grayscale", label: "Mono" },
                        { id: "highcontrast", label: "Street Ink" }
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() =>
                            applyImageProcessing(
                              activeElement,
                              !!activeElement.knockoutWhite,
                              activeElement.knockoutTolerance || 32,
                              f.id
                            )
                          }
                          style={{
                            padding: "6px",
                            borderRadius: "var(--radius-sm)",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            background:
                              (activeElement.filterMode || "normal") === f.id
                                ? "var(--accent-cyan)"
                                : "var(--bg-secondary)",
                            color:
                              (activeElement.filterMode || "normal") === f.id
                                ? "#ffffff"
                                : "var(--text-main)",
                            border: "1px solid var(--border-subtle)"
                          }}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-secondary)",
                    padding: "12px",
                    background: "var(--bg-tertiary)",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-subtle)",
                    lineHeight: "1.5"
                  }}
                >
                  <strong>Print Prep Tip:</strong> Transparent PNGs or high-res JPEGs work great. Use the{" "}
                  <em>Remove White Background</em> magic wand if your logo has a white box around it.
                </div>
              </div>
            )}

            {/* TAB 4: LAYERS, FLIP & QUICK PLACEMENT */}
            {activeTab === "layers" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--text-main)" }}>
                    {activeSide.toUpperCase()} LAYERS ({currentElements.length})
                  </span>
                  {currentElements.length > 0 && (
                    <button
                      onClick={handleClear}
                      style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--accent-magenta)", display: "flex", alignItems: "center", gap: "4px" }}
                    >
                      <Trash2 size={12} /> Clear Side
                    </button>
                  )}
                </div>

                {currentElements.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "28px 16px",
                      background: "var(--bg-tertiary)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--text-muted)",
                      fontSize: "0.84rem"
                    }}
                  >
                    No artwork on {activeSide} side yet. Pick a preset or add text/graphics!
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "7px", maxHeight: "230px", overflowY: "auto" }}>
                    {[...currentElements].reverse().map((item) => {
                      const isSelected = item.id === selectedId;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedId(item.id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "9px 12px",
                            borderRadius: "var(--radius-md)",
                            background: isSelected ? "rgba(2, 132, 199, 0.1)" : "var(--bg-tertiary)",
                            border: isSelected ? "1px solid var(--accent-cyan)" : "1px solid var(--border-subtle)",
                            cursor: "pointer"
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                            {item.type === "text" ? (
                              <Type size={14} color="var(--accent-cyan)" />
                            ) : (
                              <ImageIcon size={14} color="var(--accent-purple)" />
                            )}
                            <span
                              style={{
                                fontSize: "0.82rem",
                                fontWeight: isSelected ? 700 : 500,
                                color: item.visible === false ? "var(--text-muted)" : "var(--text-main)",
                                textDecoration: item.visible === false ? "line-through" : "none",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                maxWidth: "135px"
                              }}
                            >
                              {item.type === "text" ? item.text : item.name || "Layer"}
                            </span>
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleVisible(item.id);
                              }}
                              style={{ color: "var(--text-secondary)", padding: "2px" }}
                              title="Toggle Visibility"
                            >
                              {item.visible === false ? <EyeOff size={13} /> : <Eye size={13} />}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDuplicate(item.id);
                              }}
                              style={{ color: "var(--text-secondary)", padding: "2px" }}
                              title="Duplicate"
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(item.id);
                              }}
                              style={{ color: "var(--accent-magenta)", padding: "2px" }}
                              title="Delete"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeElement && (
                  <div
                    style={{
                      padding: "14px",
                      background: "var(--bg-tertiary)",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-subtle)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px"
                    }}
                  >
                    <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)", fontWeight: 800 }}>
                      PLACEMENT &amp; TRANSFORM
                    </div>

                    {/* Smart Placement Presets */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px" }}>
                      <button onClick={() => handleQuickPlacement("center")} className="btn-secondary" style={{ padding: "7px", fontSize: "0.74rem" }}>
                        Center All
                      </button>
                      <button onClick={() => handleQuickPlacement("left-chest")} className="btn-secondary" style={{ padding: "7px", fontSize: "0.74rem" }}>
                        Left Chest Pocket
                      </button>
                      <button onClick={() => handleMoveLayer("up", activeElement.id)} className="btn-secondary" style={{ padding: "7px", fontSize: "0.74rem" }}>
                        <ArrowUp size={12} /> Bring Up
                      </button>
                      <button onClick={() => handleMoveLayer("down", activeElement.id)} className="btn-secondary" style={{ padding: "7px", fontSize: "0.74rem" }}>
                        <ArrowDown size={12} /> Send Down
                      </button>
                    </div>

                    {activeElement.type !== "text" && (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px" }}>
                        <button
                          onClick={() => updateActiveElement({ flipX: !activeElement.flipX })}
                          className="btn-secondary"
                          style={{ padding: "7px", fontSize: "0.74rem" }}
                        >
                          <FlipHorizontal size={13} /> Flip Horiz
                        </button>
                        <button
                          onClick={() => updateActiveElement({ flipY: !activeElement.flipY })}
                          className="btn-secondary"
                          style={{ padding: "7px", fontSize: "0.74rem" }}
                        >
                          <FlipVertical size={13} /> Flip Vert
                        </button>
                      </div>
                    )}

                    {/* Rotation & Opacity */}
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                        <span>Opacity</span>
                        <strong>{Math.round((activeElement.opacity ?? 1) * 100)}%</strong>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.05"
                        value={activeElement.opacity ?? 1}
                        onChange={(e) => updateActiveElement({ opacity: parseFloat(e.target.value) })}
                        style={{ width: "100%", accentColor: "var(--accent-cyan)", marginTop: "4px" }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: APPAREL BLANK, COLOR, SIZE & BULK QUANTITY */}
            {activeTab === "apparel" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Garment Selector */}
                <div>
                  <label style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text-secondary)", display: "block", marginBottom: "8px" }}>
                    Garment Blank Silhouette
                  </label>
                  <div style={{ display: "flex", flexDirection: "column", gap: "7px", maxHeight: "230px", overflowY: "auto", paddingRight: "4px" }}>
                    {PRODUCTS.map((prod) => {
                      const active = selectedProduct.id === prod.id;
                      return (
                        <button
                          key={prod.id}
                          onClick={() => {
                            setSelectedProduct(prod);
                            setShirtColor(prod.colors[0].hex);
                            if (!prod.sizes.includes(shirtSize)) {
                              setShirtSize(prod.sizes[1] || prod.sizes[0]);
                            }
                            const z = PRINT_ZONES[prod.silhouette]?.front || PRINT_ZONES.oversized.front;
                            const nextLH = Math.max(240, Math.round(LOGICAL_W * (z.height / z.width)));
                            setFrontElements((prev) =>
                              prev.map((el) =>
                                el.y > nextLH - 35
                                  ? { ...el, y: Math.max(45, Math.round(nextLH * 0.55)) }
                                  : el
                              )
                            );
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "9px 12px",
                            borderRadius: "var(--radius-md)",
                            background: active ? "rgba(2, 132, 199, 0.1)" : "var(--bg-tertiary)",
                            border: active ? "1px solid var(--accent-cyan)" : "1px solid var(--border-subtle)",
                            textAlign: "left",
                            gap: "8px"
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {prod.name}
                            </div>
                            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                              {PRINT_ZONES[prod.silhouette]?.label} • {prod.specs.weight}
                            </div>
                          </div>
                          <span style={{ fontSize: "0.85rem", fontWeight: 900, color: "var(--accent-cyan)", flexShrink: 0 }}>
                            ₹{prod.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fabric Swatches */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text-secondary)" }}>
                      Fabric Color
                    </span>
                    <label style={{ fontSize: "0.7rem", color: "var(--accent-cyan)", display: "inline-flex", alignItems: "center", gap: "5px", cursor: "pointer" }}>
                      Custom Hex
                      <input
                        type="color"
                        value={shirtColor}
                        onChange={(e) => setShirtColor(e.target.value)}
                        style={{ width: "20px", height: "20px", border: "none", padding: 0, cursor: "pointer" }}
                      />
                    </label>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "9px" }}>
                    {selectedProduct.colors.map((c) => {
                      const active = shirtColor === c.hex;
                      return (
                        <button
                          key={c.name}
                          onClick={() => setShirtColor(c.hex)}
                          title={c.name}
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            backgroundColor: c.hex,
                            border: active ? "3px solid var(--accent-cyan)" : "1px solid var(--border-highlight)",
                            boxShadow: active ? "0 0 0 2px rgba(2, 132, 199, 0.25)" : "none"
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Size & Quantity */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "end" }}>
                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text-secondary)", display: "block", marginBottom: "6px" }}>
                      Size
                    </label>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {selectedProduct.sizes.map((s) => {
                        const active = shirtSize === s;
                        return (
                          <button
                            key={s}
                            onClick={() => setShirtSize(s)}
                            style={{
                              padding: "7px 12px",
                              borderRadius: "var(--radius-sm)",
                              background: active ? "var(--accent-cyan)" : "var(--bg-tertiary)",
                              color: active ? "#ffffff" : "var(--text-main)",
                              fontWeight: 700,
                              fontSize: "0.82rem",
                              border: active ? "1px solid var(--accent-cyan)" : "1px solid var(--border-subtle)"
                            }}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text-secondary)", display: "block", marginBottom: "6px" }}>
                      Qty
                    </label>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        background: "var(--bg-tertiary)",
                        border: "1px solid var(--border-subtle)",
                        borderRadius: "var(--radius-sm)"
                      }}
                    >
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        style={{ padding: "7px 9px", color: "var(--text-main)" }}
                      >
                        <Minus size={13} />
                      </button>
                      <span style={{ minWidth: "28px", textAlign: "center", fontWeight: 800, fontSize: "0.88rem" }}>
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        style={{ padding: "7px 9px", color: "var(--text-main)" }}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Cost Breakdown */}
                <div
                  style={{
                    padding: "12px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--bg-tertiary)",
                    border: "1px solid var(--border-subtle)",
                    fontSize: "0.78rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-secondary)" }}>
                    <span>Blank ({selectedProduct.specs.gsm} GSM)</span>
                    <span>₹{selectedProduct.price}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-secondary)" }}>
                    <span>
                      Custom DTG Print (
                      {[activeFrontCount > 0 && "Front", activeBackCount > 0 && "Back"]
                        .filter(Boolean)
                        .join(" + ") || "None"}
                      )
                    </span>
                    <span>+₹{printAddonFee}</span>
                  </div>
                  {bulkDiscountPct > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", color: "var(--accent-emerald)", fontWeight: 700 }}>
                      <span>Bulk Volume Discount ({quantity} pcs)</span>
                      <span>-{bulkDiscountPct}%</span>
                    </div>
                  )}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      paddingTop: "6px",
                      borderTop: "1px solid var(--border-subtle)",
                      fontWeight: 900,
                      color: "var(--text-main)",
                      fontSize: "0.9rem"
                    }}
                  >
                    <span>Unit Total</span>
                    <span style={{ color: "var(--accent-cyan)" }}>₹{finalUnitPrice}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDE: STICKY STUDIO PREVIEW & CANVAS STAGE */}
          <div className="studio-stage-col">
            {/* Top Controls Pill: Front/Back + Zoom + Print Bounds */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                maxWidth: "600px",
                padding: "8px 14px",
                background: "var(--bg-secondary)",
                borderRadius: "var(--radius-full)",
                border: "1px solid var(--border-subtle)",
                boxShadow: "var(--shadow-subtle)",
                flexWrap: "wrap",
                gap: "8px"
              }}
            >
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  onClick={() => {
                    setActiveSide("front");
                    setSelectedId(frontElements[0]?.id || null);
                  }}
                  style={{
                    padding: "7px 18px",
                    borderRadius: "var(--radius-full)",
                    background: activeSide === "front" ? "var(--gradient-brand)" : "transparent",
                    color: activeSide === "front" ? "#ffffff" : "var(--text-secondary)",
                    fontWeight: 700,
                    fontSize: "0.82rem"
                  }}
                >
                  Front ({activeFrontCount})
                </button>
                <button
                  onClick={() => {
                    setActiveSide("back");
                    setSelectedId(backElements[0]?.id || null);
                  }}
                  style={{
                    padding: "7px 18px",
                    borderRadius: "var(--radius-full)",
                    background: activeSide === "back" ? "var(--gradient-brand)" : "transparent",
                    color: activeSide === "back" ? "#ffffff" : "var(--text-secondary)",
                    fontWeight: 700,
                    fontSize: "0.82rem"
                  }}
                >
                  Back ({activeBackCount})
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  onClick={() => setStageZoom((z) => (z === 1 ? 1.18 : 1))}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: stageZoom > 1 ? "var(--accent-cyan)" : "var(--text-secondary)",
                    padding: "5px 10px",
                    borderRadius: "var(--radius-full)",
                    background: "var(--bg-tertiary)"
                  }}
                  title="Toggle Preview Zoom"
                >
                  {stageZoom > 1 ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                  <span>{stageZoom > 1 ? "118%" : "Fit"}</span>
                </button>

                <button
                  onClick={() => setShowPrintGuide(!showPrintGuide)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: showPrintGuide ? "var(--accent-cyan)" : "var(--text-muted)",
                    padding: "5px 10px",
                    borderRadius: "var(--radius-full)",
                    background: "var(--bg-tertiary)"
                  }}
                >
                  {showPrintGuide ? <Eye size={14} /> : <EyeOff size={14} />}
                  <span>Guides</span>
                </button>
              </div>
            </div>

            {/* Garment Stage Container */}
            <div
              id="tshirt-studio-preview"
              style={{
                position: "relative",
                width: "100%",
                maxWidth: "600px",
                aspectRatio: "1 / 1",
                background: "var(--shirt-stage-bg)",
                borderRadius: "var(--radius-xl)",
                border: "1px solid var(--border-subtle)",
                boxShadow: "var(--shadow-elevated)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden"
              }}
            >
              {/* Scale container cleanly on zoom */}
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  transform: `scale(${stageZoom})`,
                  transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)"
                }}
              >
                <TShirtMockup
                  silhouette={silhouette}
                  view={activeSide}
                  color={shirtColor}
                  acidWash={!!selectedProduct.acidWash}
                >
                  <canvas
                    ref={canvasRef}
                    width={LOGICAL_W * DPR}
                    height={logicalH * DPR}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    style={{
                      width: "100%",
                      height: "100%",
                      cursor: canvasCursor,
                      touchAction: "none"
                    }}
                  />
                </TShirtMockup>
              </div>

              {/* Quick Inline Color & Shortcut Hint Overlay */}
              <div
                style={{
                  position: "absolute",
                  bottom: "12px",
                  left: "12px",
                  right: "12px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  pointerEvents: "none"
                }}
              >
                <div
                  className="glass-panel"
                  style={{
                    padding: "5px 12px",
                    borderRadius: "var(--radius-full)",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    color: "var(--text-secondary)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    pointerEvents: "auto"
                  }}
                >
                  <Magnet size={13} color="var(--accent-cyan)" />
                  <span>{PRINT_ZONES[silhouette]?.label} • {currentZone.label}</span>
                </div>

                {/* Quick Garment Color Pills directly on Stage */}
                <div
                  className="glass-panel"
                  style={{
                    padding: "5px 10px",
                    borderRadius: "var(--radius-full)",
                    display: "flex",
                    gap: "6px",
                    pointerEvents: "auto"
                  }}
                >
                  {selectedProduct.colors.slice(0, 6).map((c) => (
                    <button
                      key={c.hex}
                      onClick={() => setShirtColor(c.hex)}
                      title={c.name}
                      style={{
                        width: "17px",
                        height: "17px",
                        borderRadius: "50%",
                        backgroundColor: c.hex,
                        border:
                          shirtColor === c.hex
                            ? "2px solid var(--accent-cyan)"
                            : "1px solid var(--border-highlight)"
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {addedNotice && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 24px",
                  background: "rgba(5, 150, 105, 0.14)",
                  border: "1px solid rgba(5, 150, 105, 0.4)",
                  borderRadius: "var(--radius-full)",
                  color: "var(--accent-emerald)",
                  fontSize: "0.9rem",
                  fontWeight: 700
                }}
              >
                <Check size={18} />
                <span>Custom apparel added to your shopping bag!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .studio-layout {
          display: grid;
          grid-template-columns: 380px 1fr;
          gap: 26px;
          align-items: start;
        }
        .studio-stage-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          position: sticky;
          top: 96px;
        }
        @media (max-width: 980px) {
          .studio-layout {
            grid-template-columns: 1fr;
          }
          .studio-stage-col {
            position: static;
            order: -1;
          }
        }
      `}</style>
    </div>
  );
}

// ----------------------------------------------------
// HELPER CANVAS DRAWING ROUTINES
// ----------------------------------------------------
function drawTextElement(ctx, el) {
  const fontStr = `${el.isItalic ? "italic " : ""}${el.isBold ? "bold " : ""}${el.fontSize}px ${el.fontFamily}`;
  ctx.font = fontStr;
  ctx.textAlign = el.align || "center";
  ctx.textBaseline = "middle";

  if (el.curved && el.curved !== 0) {
    drawCurvedTextLine(ctx, el);
    return;
  }

  const lines = (el.text || "").split("\n");
  const spacing = el.letterSpacing || 0;
  const lineHeight = el.fontSize * 1.18;
  const startY = -((lines.length - 1) * lineHeight) / 2;

  lines.forEach((line, lIdx) => {
    const y = startY + lIdx * lineHeight;
    if (spacing > 0 && line.length > 1) {
      drawSpacedLine(ctx, line, y, el, spacing);
    } else {
      if (el.strokeWidth > 0 && el.stroke) {
        ctx.strokeStyle = el.stroke;
        ctx.lineWidth = el.strokeWidth;
        ctx.lineJoin = "round";
        ctx.strokeText(line, 0, y);
      }
      ctx.fillStyle = el.fill || "#ffffff";
      ctx.fillText(line, 0, y);
    }
  });
}

function drawSpacedLine(ctx, line, y, el, spacing) {
  const chars = Array.from(line);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalWidth = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);

  let cursorX =
    el.align === "left" ? -totalWidth / 2 : el.align === "right" ? -totalWidth / 2 : -totalWidth / 2;
  ctx.save();
  ctx.textAlign = "left";
  chars.forEach((ch, idx) => {
    if (el.strokeWidth > 0 && el.stroke) {
      ctx.strokeStyle = el.stroke;
      ctx.lineWidth = el.strokeWidth;
      ctx.lineJoin = "round";
      ctx.strokeText(ch, cursorX, y);
    }
    ctx.fillStyle = el.fill || "#ffffff";
    ctx.fillText(ch, cursorX, y);
    cursorX += widths[idx] + spacing;
  });
  ctx.restore();
}

function drawCurvedTextLine(ctx, el) {
  const chars = Array.from((el.text || "").replace(/\n/g, " "));
  if (!chars.length) return;

  // Higher |curved| = tighter bend radius
  const radius = Math.max(55, 290 - Math.abs(el.curved) * 3.2);
  const direction = el.curved > 0 ? 1 : -1;
  const stepSpacing = el.letterSpacing || 2;
  const totalArcPx =
    chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
    stepSpacing * (chars.length - 1);
  const totalAngle = Math.min(Math.PI * 1.45, totalArcPx / radius);
  const startAngle = -totalAngle / 2;

  ctx.save();
  ctx.textAlign = "center";
  let accPx = 0;
  chars.forEach((char) => {
    const chW = ctx.measureText(char).width;
    const midFrac = totalArcPx > 0 ? (accPx + chW / 2) / totalArcPx : 0.5;
    const angle = startAngle + midFrac * totalAngle;
    accPx += chW + stepSpacing;

    ctx.save();
    ctx.rotate(angle * direction);
    ctx.translate(0, direction > 0 ? -radius : radius);
    if (direction < 0) ctx.rotate(Math.PI);

    if (el.strokeWidth > 0 && el.stroke) {
      ctx.strokeStyle = el.stroke;
      ctx.lineWidth = el.strokeWidth;
      ctx.lineJoin = "round";
      ctx.strokeText(char, 0, 0);
    }
    ctx.fillStyle = el.fill || "#ffffff";
    ctx.fillText(char, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

function drawSelectionOverlay(ctx, el) {
  ctx.save();
  ctx.translate(el.x, el.y);
  ctx.rotate(((el.rotation || 0) * Math.PI) / 180);

  const halfW = el.width / 2 + 8;
  const halfH = el.height / 2 + 8;

  ctx.strokeStyle = "#00f0ff";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(-halfW, -halfH, halfW * 2, halfH * 2);
  ctx.setLineDash([]);

  const handleSize = 9;
  const corners = [
    { x: -halfW, y: -halfH },
    { x: halfW, y: -halfH },
    { x: halfW, y: halfH },
    { x: -halfW, y: halfH }
  ];

  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 2;

  corners.forEach((c) => {
    ctx.fillRect(c.x - handleSize / 2, c.y - handleSize / 2, handleSize, handleSize);
    ctx.strokeRect(c.x - handleSize / 2, c.y - handleSize / 2, handleSize, handleSize);
  });

  // Top Rotation Handle
  const rotY = -halfH - 24;
  ctx.beginPath();
  ctx.moveTo(0, -halfH);
  ctx.lineTo(0, rotY);
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, rotY, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#0284c7";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}
