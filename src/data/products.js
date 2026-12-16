import { assetUrl } from "@/lib/assets";

export const BULK_DISCOUNT_TIERS = [
  { minQty: 1, label: "Single / Sample (1–9)", discountPercent: 0 },
  { minQty: 10, label: "Drop Pack (10–24 pcs)", discountPercent: 12 },
  { minQty: 25, label: "Creator Batch (25–49 pcs)", discountPercent: 22 },
  { minQty: 50, label: "Brand Wholesale (50+ pcs)", discountPercent: 32 }
];

export function getBulkDiscountForQty(qty) {
  const n = Math.max(1, Number(qty) || 1);
  if (n >= 50) return 32;
  if (n >= 25) return 22;
  if (n >= 10) return 12;
  return 0;
}

const SIZE_CHARTS = {
  oversized: [
    { size: "S", chest: "42\"", length: "27.5\"", shoulder: "21.0\"", sleeve: "9.0\"" },
    { size: "M", chest: "44\"", length: "28.5\"", shoulder: "22.0\"", sleeve: "9.5\"" },
    { size: "L", chest: "46\"", length: "29.5\"", shoulder: "23.0\"", sleeve: "10.0\"" },
    { size: "XL", chest: "48\"", length: "30.5\"", shoulder: "24.0\"", sleeve: "10.5\"" },
    { size: "2XL", chest: "51\"", length: "31.5\"", shoulder: "25.0\"", sleeve: "11.0\"" }
  ],
  classic: [
    { size: "XS", chest: "36\"", length: "26.0\"", shoulder: "16.5\"", sleeve: "7.5\"" },
    { size: "S", chest: "38\"", length: "27.0\"", shoulder: "17.5\"", sleeve: "8.0\"" },
    { size: "M", chest: "40\"", length: "28.0\"", shoulder: "18.5\"", sleeve: "8.5\"" },
    { size: "L", chest: "42\"", length: "29.0\"", shoulder: "19.5\"", sleeve: "9.0\"" },
    { size: "XL", chest: "44\"", length: "30.0\"", shoulder: "20.5\"", sleeve: "9.5\"" },
    { size: "2XL", chest: "47\"", length: "31.0\"", shoulder: "21.5\"", sleeve: "10.0\"" }
  ],
  hoodie: [
    { size: "S", chest: "44\"", length: "26.5\"", shoulder: "21.5\"", sleeve: "23.5\"" },
    { size: "M", chest: "46\"", length: "27.5\"", shoulder: "22.5\"", sleeve: "24.0\"" },
    { size: "L", chest: "48\"", length: "28.5\"", shoulder: "23.5\"", sleeve: "24.5\"" },
    { size: "XL", chest: "51\"", length: "29.5\"", shoulder: "24.5\"", sleeve: "25.0\"" },
    { size: "2XL", chest: "54\"", length: "30.5\"", shoulder: "25.5\"", sleeve: "25.5\"" }
  ],
  sweatshirt: [
    { size: "S", chest: "43\"", length: "26.5\"", shoulder: "20.5\"", sleeve: "23.5\"" },
    { size: "M", chest: "45\"", length: "27.5\"", shoulder: "21.5\"", sleeve: "24.0\"" },
    { size: "L", chest: "47\"", length: "28.5\"", shoulder: "22.5\"", sleeve: "24.5\"" },
    { size: "XL", chest: "50\"", length: "29.5\"", shoulder: "23.5\"", sleeve: "25.0\"" },
    { size: "2XL", chest: "53\"", length: "30.5\"", shoulder: "24.5\"", sleeve: "25.5\"" }
  ],
  longsleeve: [
    { size: "S", chest: "40\"", length: "27.5\"", shoulder: "18.5\"", sleeve: "24.0\"" },
    { size: "M", chest: "42\"", length: "28.5\"", shoulder: "19.5\"", sleeve: "24.5\"" },
    { size: "L", chest: "44\"", length: "29.5\"", shoulder: "20.5\"", sleeve: "25.0\"" },
    { size: "XL", chest: "47\"", length: "30.5\"", shoulder: "21.5\"", sleeve: "25.5\"" },
    { size: "2XL", chest: "50\"", length: "31.5\"", shoulder: "22.5\"", sleeve: "26.0\"" }
  ]
};

export const PRODUCTS = [
  {
    id: "heavyweight-oversized-tee",
    name: "Heavyweight Boxy Oversized Tee (240 GSM)",
    slug: "heavyweight-oversized-tee",
    tagline: "Ultra-combed luxury cotton with structured drop-shoulder streetwear drape",
    price: 999,
    originalPrice: 1499,
    rating: 4.9,
    reviewCount: 186,
    badge: "Bestseller",
    category: "oversized",
    silhouette: "oversized",
    acidWash: false,
    image: assetUrl("/images/catalog/oversized_black_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/oversized_black_front.jpg"),
      assetUrl("/images/catalog/oversized_black_back.jpg"),
      assetUrl("/images/catalog/oversized_white_front.jpg"),
      assetUrl("/images/catalog/oversized_sage_front.jpg")
    ],
    description:
      "Our flagship 240 GSM French-milled combed ring-spun cotton blank. Engineered with true dropped shoulders, a chunky 1.25-inch Lycra-reinforced ribbed crewneck that never bacon-necks, and a boxy silhouette built for UltraHD 1200 DPI DTG artwork.",
    specs: {
      fabric: "100% Super-Combed Ring-Spun Cotton",
      weight: "240 GSM (Heavyweight)",
      gsm: 240,
      fit: "Boxy Drop-Shoulder Oversized",
      collar: "1.25\" High-Density Lycra Rib",
      printArea: "12\" × 16\" (Front & Full Back)",
      printMethods: ["1200 DPI DTG", "Puff Screen", "HD Transfer"],
      washCare: "Machine wash cold inside-out, dry in shade"
    },
    sizeChart: SIZE_CHARTS.oversized,
    colors: [
      { name: "Pitch Black", hex: "#121214" },
      { name: "Cloud White", hex: "#f8f9fa" },
      { name: "Forest Sage", hex: "#3b5244" },
      { name: "Charcoal Slate", hex: "#2b2d35" },
      { name: "Vintage Navy", hex: "#1b2838" },
      { name: "Crimson Red", hex: "#881d22" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "ultra-heavy-drop-shoulder-tee",
    name: "Atelier Drop Shoulder Tee (280 GSM)",
    slug: "ultra-heavy-drop-shoulder-tee",
    tagline: "Armor-grade 280 GSM interlock cotton with crisp architectural silhouette",
    price: 1199,
    originalPrice: 1699,
    rating: 4.95,
    reviewCount: 94,
    badge: "Studio Flagship",
    category: "oversized",
    silhouette: "oversized",
    acidWash: false,
    image: assetUrl("/images/catalog/oversized_sage_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/oversized_sage_front.jpg"),
      assetUrl("/images/catalog/oversized_sage_back.jpg"),
      assetUrl("/images/catalog/oversized_black_front.jpg")
    ],
    description:
      "Knitted at an extraordinary 280 GSM density for clothing brands seeking luxury high-street heft. Enzyme bio-washed for zero shrinkage (<1.5%) and velvety handfeel while holding structured square sleeve proportions.",
    specs: {
      fabric: "100% Enzyme Bio-Washed Heavy Interlock Cotton",
      weight: "280 GSM (Ultra Heavy)",
      gsm: 280,
      fit: "Architectural Square Boxy Fit",
      collar: "1.35\" Mock-Rib Collar",
      printArea: "12\" × 16\" (Front & Full Back)",
      printMethods: ["1200 DPI DTG", "Puff Ink", "Embroidery"],
      washCare: "Cold gentle cycle inside-out, flat dry"
    },
    sizeChart: SIZE_CHARTS.oversized,
    colors: [
      { name: "Forest Sage", hex: "#475e4d" },
      { name: "Pitch Black", hex: "#121214" },
      { name: "Oatmeal Cream", hex: "#e5e0d8" },
      { name: "Slate Navy", hex: "#1e293b" },
      { name: "Rust Oxide", hex: "#7c3225" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "pure-cloud-boxy-tee",
    name: "Pure Cloud Optic-White Boxy Tee (240 GSM)",
    slug: "pure-cloud-boxy-tee",
    tagline: "Optic-bleached smooth canvas optimized for photo-realistic pastel & CMYK prints",
    price: 949,
    originalPrice: 1399,
    rating: 4.85,
    reviewCount: 112,
    badge: "DTG Optimized",
    category: "oversized",
    silhouette: "oversized",
    acidWash: false,
    image: assetUrl("/images/catalog/oversized_white_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/oversized_white_front.jpg"),
      assetUrl("/images/catalog/oversized_white_back.jpg"),
      assetUrl("/images/catalog/classic_sand_front.jpg")
    ],
    description:
      "Zero-pretreatment feel on our pure optic white finish so water-based pigments soak directly into the cotton yarn for zero-hand-feel breathability even on massive full-back graphics.",
    specs: {
      fabric: "100% Double-Combed Cotton",
      weight: "240 GSM (Heavyweight)",
      gsm: 240,
      fit: "Relaxed Boxy Drop Shoulder",
      collar: "1.2\" Thick Rib Crew",
      printArea: "12\" × 16\" (Front & Back)",
      printMethods: ["Zero-Feel DTG", "CMYK Sub-Surface", "Heat Press"],
      washCare: "Machine wash cold with whites"
    },
    sizeChart: SIZE_CHARTS.oversized,
    colors: [
      { name: "Cloud White", hex: "#f8f9fa" },
      { name: "Warm Sand", hex: "#d9cdb8" },
      { name: "Lavender Mist", hex: "#c4b5fd" },
      { name: "Glacier Blue", hex: "#bae6fd" },
      { name: "Pitch Black", hex: "#121214" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "classic-daily-crewneck-tee",
    name: "Classic Ring-Spun Daily Tee (180 GSM)",
    slug: "classic-daily-crewneck-tee",
    tagline: "Soft, breathable, and pre-shrunk for everyday wear & merch drops",
    price: 699,
    originalPrice: 999,
    rating: 4.8,
    reviewCount: 215,
    badge: "Essential",
    category: "classic",
    silhouette: "classic",
    acidWash: false,
    image: assetUrl("/images/catalog/classic_crimson_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/classic_crimson_front.jpg"),
      assetUrl("/images/catalog/classic_crimson_back.jpg"),
      assetUrl("/images/catalog/oversized_white_front.jpg")
    ],
    description:
      "The dependable foundation of any collection. Fine 30-singles 180 GSM single jersey cotton with reinforced shoulder-to-shoulder taping and smooth surface weave for razor-sharp typographic prints.",
    specs: {
      fabric: "100% Bio-Washed Combed Cotton (30s)",
      weight: "180 GSM (Medium-weight)",
      gsm: 180,
      fit: "Tailored True-to-Size Regular",
      collar: "0.9\" Taped Crewneck",
      printArea: "11.5\" × 15\" (Front & Back)",
      printMethods: ["1200 DPI DTG", "Screen Print", "Vinyl"],
      washCare: "Machine wash cold, iron on reverse side"
    },
    sizeChart: SIZE_CHARTS.classic,
    colors: [
      { name: "Crimson Red", hex: "#881d22" },
      { name: "Clean White", hex: "#ffffff" },
      { name: "Pitch Black", hex: "#121214" },
      { name: "Vintage Navy", hex: "#1b2838" },
      { name: "Heather Ash", hex: "#9ca3af" },
      { name: "Butter Yellow", hex: "#facc15" }
    ],
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "supima-atelier-essential-tee",
    name: "Supima Combed Atelier Tee (200 GSM)",
    slug: "supima-atelier-essential-tee",
    tagline: "Silky extra-long-staple weave with natural luster and subtle stretch",
    price: 849,
    originalPrice: 1199,
    rating: 4.9,
    reviewCount: 76,
    badge: "Luxury Weave",
    category: "classic",
    silhouette: "classic",
    acidWash: false,
    image: assetUrl("/images/catalog/classic_sand_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/classic_sand_front.jpg"),
      assetUrl("/images/catalog/classic_sand_back.jpg"),
      assetUrl("/images/catalog/classic_cobalt_front.jpg")
    ],
    description:
      "Woven from long-staple combed yarns finished with a triple silicone bio-polish. Resists pilling wash after wash while providing an ultra-flat surface for fine linework art and subtle left-chest logos.",
    specs: {
      fabric: "100% Extra-Long-Staple Combed Cotton",
      weight: "200 GSM (Mid-Heavy)",
      gsm: 200,
      fit: "Modern Structured Regular",
      collar: "Double-Needle 1\" Rib",
      printArea: "11.5\" × 15\" (Front & Back)",
      printMethods: ["1200 DPI DTG", "Chest Embroidery"],
      washCare: "Cold wash inside-out, tumble dry low"
    },
    sizeChart: SIZE_CHARTS.classic,
    colors: [
      { name: "Desert Sand", hex: "#d9cdb8" },
      { name: "Midnight Navy", hex: "#172030" },
      { name: "Clean White", hex: "#f8f9fa" },
      { name: "Obsidian Black", hex: "#121214" },
      { name: "Forest Sage", hex: "#475e4d" }
    ],
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "athletic-performance-tee",
    name: "Bio-Wash Crewneck Club Tee (190 GSM)",
    slug: "athletic-performance-tee",
    tagline: "Crisp event & teamwear favorite in vibrant pigment-fast colorways",
    price: 799,
    originalPrice: 1099,
    rating: 4.75,
    reviewCount: 63,
    badge: "Bulk Value",
    category: "classic",
    silhouette: "classic",
    acidWash: false,
    image: assetUrl("/images/catalog/classic_cobalt_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/classic_cobalt_front.jpg"),
      assetUrl("/images/catalog/classic_cobalt_back.jpg"),
      assetUrl("/images/catalog/classic_crimson_front.jpg")
    ],
    description:
      "Designed for startups, college clubs, hackathons, and fitness drops. Pre-shrunk reactive-dyed jersey holds intense royal & cobalt tones cleanly with side-seamed construction that keeps graphics centered.",
    specs: {
      fabric: "100% Reactive-Dyed Combed Cotton",
      weight: "190 GSM",
      gsm: 190,
      fit: "Athletic Regular Cut",
      collar: "Reinforced Shape-Lock Rib",
      printArea: "11.5\" × 15\" (Front & Back)",
      printMethods: ["1200 DPI DTG", "DTF Bulk", "Screen Print"],
      washCare: "Machine wash cold with similar colors"
    },
    sizeChart: SIZE_CHARTS.classic,
    colors: [
      { name: "Cobalt Blue", hex: "#263b73" },
      { name: "Pitch Black", hex: "#121214" },
      { name: "Crimson Red", hex: "#881d22" },
      { name: "Clean White", hex: "#f8f9fa" },
      { name: "Heather Ash", hex: "#9ca3af" }
    ],
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "vintage-acid-wash-tee",
    name: "Mineral Acid-Wash Distressed Tee (220 GSM)",
    slug: "vintage-acid-wash-tee",
    tagline: "Authentic 90s stone-washed mineral patina with broken-in softness",
    price: 1149,
    originalPrice: 1599,
    rating: 4.95,
    reviewCount: 238,
    badge: "Trending",
    category: "vintage",
    silhouette: "oversized",
    acidWash: true,
    image: assetUrl("/images/catalog/acid_charcoal_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/acid_charcoal_front.jpg"),
      assetUrl("/images/catalog/acid_charcoal_back.jpg"),
      assetUrl("/images/catalog/acid_indigo_front.jpg")
    ],
    description:
      "Each tee goes through an artisanal mineral pebble bath for subtle weathered seam highs & lows. Gives heavy graphic artwork an authentic vintage tour-merch aesthetic right out of the box.",
    specs: {
      fabric: "100% Mineral-Washed Combed Cotton",
      weight: "220 GSM (Mid-Heavy)",
      gsm: 220,
      fit: "Vintage Boxy Streetwear",
      collar: "1.2\" Sun-Faded Rib",
      printArea: "12\" × 16\" (Front & Back)",
      printMethods: ["Distressed DTG", "Discharge Ink", "Puff"],
      washCare: "Gentle cold wash inside-out, do not bleach"
    },
    sizeChart: SIZE_CHARTS.oversized,
    colors: [
      { name: "Acid Charcoal", hex: "#363940" },
      { name: "Washed Indigo", hex: "#334663" },
      { name: "Washed Olive", hex: "#434c3d" },
      { name: "Stone Terracotta", hex: "#763e34" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "sun-faded-indigo-vintage-tee",
    name: "Sun-Faded Enzyme Indigo Tee (230 GSM)",
    slug: "sun-faded-indigo-vintage-tee",
    tagline: "Garment-dyed dusty slate indigo finish made for retro streetwear",
    price: 1199,
    originalPrice: 1699,
    rating: 4.9,
    reviewCount: 129,
    badge: "Limited Wash",
    category: "vintage",
    silhouette: "oversized",
    acidWash: true,
    image: assetUrl("/images/catalog/acid_indigo_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/acid_indigo_front.jpg"),
      assetUrl("/images/catalog/acid_indigo_back.jpg"),
      assetUrl("/images/catalog/acid_charcoal_front.jpg")
    ],
    description:
      "Cut from 230 GSM boxy jersey and enzyme-tumbled for sun-baked slate-indigo tones. High-contrast off-white cream or neon typography pops dramatically against the aged knit texture.",
    specs: {
      fabric: "100% Garment-Dyed Heavy Cotton",
      weight: "230 GSM",
      gsm: 230,
      fit: "Relaxed Boxy Drop Shoulder",
      collar: "1.25\" Enzyme-Washed Rib",
      printArea: "12\" × 16\" (Front & Back)",
      printMethods: ["1200 DPI DTG", "Vintage Soft-Hand Ink"],
      washCare: "Cold delicate wash separately"
    },
    sizeChart: SIZE_CHARTS.oversized,
    colors: [
      { name: "Washed Indigo", hex: "#334663" },
      { name: "Acid Charcoal", hex: "#363940" },
      { name: "Aged Olive", hex: "#464f40" },
      { name: "Faded Plum", hex: "#5a3d4c" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "french-terry-pullover-hoodie",
    name: "French Terry Streetwear Hoodie (380 GSM)",
    slug: "french-terry-pullover-hoodie",
    tagline: "Heavyweight loopback fleece with structured double-panel hood & kangaroo pocket",
    price: 1899,
    originalPrice: 2599,
    rating: 5.0,
    reviewCount: 118,
    badge: "Winter Favorite",
    category: "hoodies",
    silhouette: "hoodie",
    acidWash: false,
    image: assetUrl("/images/catalog/hoodie_black_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/hoodie_black_front.jpg"),
      assetUrl("/images/catalog/hoodie_black_back.jpg"),
      assetUrl("/images/catalog/hoodie_forest_front.jpg"),
      assetUrl("/images/catalog/hoodie_folded_detail.jpg")
    ],
    description:
      "A heavyweight winter & studio essential. Constructed from 380 GSM unbrushed French Terry loopback fleece so it breathes year-round while standing tall with a double-layered hood, flat tonal cords, and bar-tacked pouch.",
    specs: {
      fabric: "100% Combed Cotton French Terry Loopback",
      weight: "380 GSM (Heavyweight Fleece)",
      gsm: 380,
      fit: "Boxy Structured Streetwear",
      collar: "Double-Layer Self-Lined Hood",
      printArea: "10\" × 8.5\" (Chest) & 12\" × 15\" (Back)",
      printMethods: ["1200 DPI DTG", "DTF Fleece Press", "Puff Print"],
      washCare: "Cold gentle wash, flat dry recommended"
    },
    sizeChart: SIZE_CHARTS.hoodie,
    colors: [
      { name: "Pitch Black", hex: "#141518" },
      { name: "Forest Pine", hex: "#1a3a2a" },
      { name: "Oatmeal Cream", hex: "#e5e0d8" },
      { name: "Charcoal", hex: "#2e3038" },
      { name: "Burgundy", hex: "#611c24" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "heavyweight-oatmeal-boxy-hoodie",
    name: "Ultra-Heavy Oatmeal Loopback Hoodie (420 GSM)",
    slug: "heavyweight-oatmeal-boxy-hoodie",
    tagline: "Architectural 420 GSM heritage fleece with ultra-wide boxy rib hem",
    price: 2199,
    originalPrice: 2999,
    rating: 4.95,
    reviewCount: 82,
    badge: "420 GSM Pro",
    category: "hoodies",
    silhouette: "hoodie",
    acidWash: false,
    image: assetUrl("/images/catalog/hoodie_oatmeal_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/hoodie_oatmeal_front.jpg"),
      assetUrl("/images/catalog/hoodie_oatmeal_back.jpg"),
      assetUrl("/images/catalog/hoodie_forest_front.jpg")
    ],
    description:
      "Built for standalone luxury streetwear labels. Dense 420 GSM three-end cotton fleece offers unmatched warmth and crisp shoulder projection, paired with 480 GSM 2×2 ribbed cuffs and waist hem.",
    specs: {
      fabric: "100% Organic Three-End Heavy Fleece",
      weight: "420 GSM (Pro Heavy)",
      gsm: 420,
      fit: "Drop-Shoulder Cropped-Boxy Fit",
      collar: "Structured 2-Panel Hood",
      printArea: "10\" × 8.5\" (Chest) & 12\" × 15\" (Back)",
      printMethods: ["1200 DPI DTG", "High-Build Puff", "Embroidery"],
      washCare: "Cold hand or delicate wash, flat dry"
    },
    sizeChart: SIZE_CHARTS.hoodie,
    colors: [
      { name: "Oatmeal Cream", hex: "#e5e0d8" },
      { name: "Forest Pine", hex: "#1a3a2a" },
      { name: "Espresso Brown", hex: "#3e2c24" },
      { name: "Pitch Black", hex: "#141518" },
      { name: "Slate Grey", hex: "#4b5563" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "heavyweight-fleece-crewneck",
    name: "French Terry Crewneck Sweatshirt (350 GSM)",
    slug: "heavyweight-fleece-crewneck",
    tagline: "Heritage V-stitch collar crewneck in dense loopback French Terry cotton",
    price: 1599,
    originalPrice: 2199,
    rating: 4.9,
    reviewCount: 74,
    badge: "Heritage Cut",
    category: "hoodies",
    silhouette: "sweatshirt",
    acidWash: false,
    image: assetUrl("/images/catalog/sweatshirt_navy_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/sweatshirt_navy_front.jpg"),
      assetUrl("/images/catalog/sweatshirt_navy_back.jpg"),
      assetUrl("/images/catalog/sweatshirt_oatmeal_front.jpg")
    ],
    description:
      "Classic collegiate V-gusset collar detail meets modern oversized drop-shoulder sizing. Full uninterrupted front & back printing canvas free of drawstrings or pocket seams.",
    specs: {
      fabric: "100% Combed French Terry Fleece",
      weight: "350 GSM",
      gsm: 350,
      fit: "Relaxed Collegiate Drop",
      collar: "V-Insert Ribbed Crewneck",
      printArea: "12\" × 15\" (Full Chest & Back)",
      printMethods: ["1200 DPI DTG", "Varsity Chenille Look", "DTF"],
      washCare: "Machine wash cold inside-out"
    },
    sizeChart: SIZE_CHARTS.sweatshirt,
    colors: [
      { name: "Slate Navy", hex: "#1e293b" },
      { name: "Oatmeal Cream", hex: "#e5e0d8" },
      { name: "Forest Pine", hex: "#1d3b2b" },
      { name: "Pitch Black", hex: "#121214" },
      { name: "Burgundy", hex: "#6b1d24" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  },
  {
    id: "cuffed-streetwear-longsleeve",
    name: "Cuffed Heavy Streetwear Long Sleeve (210 GSM)",
    slug: "cuffed-streetwear-longsleeve",
    tagline: "Crisp 210 GSM jersey long-sleeve with snug ribbed wrist cuffs",
    price: 1149,
    originalPrice: 1549,
    rating: 4.85,
    reviewCount: 67,
    badge: "All-Season",
    category: "longsleeve",
    silhouette: "longsleeve",
    acidWash: false,
    image: assetUrl("/images/catalog/longsleeve_graphite_front.jpg"),
    gallery: [
      assetUrl("/images/catalog/longsleeve_graphite_front.jpg"),
      assetUrl("/images/catalog/longsleeve_graphite_back.jpg"),
      assetUrl("/images/catalog/longsleeve_white_front.jpg")
    ],
    description:
      "Substantial 210 GSM combed jersey bridges the gap between tee and sweatshirt. Snug ribbed cuffs hold sleeves cleanly in place with generous front & back canvas real estate for layered looks.",
    specs: {
      fabric: "100% Super-Combed Ring-Spun Jersey",
      weight: "210 GSM (Mid-Heavy)",
      gsm: 210,
      fit: "Streetwear Regular-Relaxed",
      collar: "1\" Crew Rib + Cuffed Wrists",
      printArea: "11\" × 14\" (Front) & 12\" × 16\" (Back)",
      printMethods: ["1200 DPI DTG", "High-Contrast Screen"],
      washCare: "Machine wash cold inside-out"
    },
    sizeChart: SIZE_CHARTS.longsleeve,
    colors: [
      { name: "Graphite Slate", hex: "#2d3037" },
      { name: "Clean White", hex: "#f5f6f8" },
      { name: "Pitch Black", hex: "#121214" },
      { name: "Forest Sage", hex: "#3b5244" },
      { name: "Crimson Red", hex: "#881d22" }
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    isCustomizable: true
  }
];

export const CATEGORIES = [
  { id: "all", name: "All Styles" },
  { id: "oversized", name: "Oversized Tees" },
  { id: "classic", name: "Classic Essentials" },
  { id: "vintage", name: "Acid Wash & Vintage" },
  { id: "hoodies", name: "Hoodies & Fleece" },
  { id: "longsleeve", name: "Long Sleeves" }
];

// Curated vector cliparts & shapes (use currentColor cleanly — replaced dynamically in CanvasStudio!)
export const DESIGN_CLIPARTS = [
  {
    id: "tflex-wing",
    name: "T-Flex Wing Emblem",
    category: "Brand",
    svg: `<svg viewBox="0 0 120 70" fill="currentColor"><polygon points="6,6 54,6 54,64 40,50 40,18 16,18"/><polygon points="18,26 36,26 36,38 28,38"/><polygon points="114,6 66,6 66,64 80,50 80,18 104,18"/><polygon points="102,26 84,26 84,38 92,38"/></svg>`
  },
  {
    id: "lightning-bold",
    name: "Electric Bolt",
    category: "Icons",
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><polygon points="56,6 18,54 46,54 40,94 82,44 52,44"/></svg>`
  },
  {
    id: "skull-cyber",
    name: "Cyberpunk Skull",
    category: "Streetwear",
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 8C30.7 8 15 23.7 15 43c0 10.9 5 20.6 12.8 27v11c0 2.8 2.2 5 5 5h34.4c2.8 0 5-2.2 5-5V70c7.8-6.4 12.8-16.1 12.8-27C85 23.7 69.3 8 50 8zm-16 46c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm32 0c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm-22 17h12v6H44v-6zm-7 9h6v4h-6v-4zm13 0h6v4h-6v-4zm13 0h6v4h-6v-4z"/></svg>`
  },
  {
    id: "retro-sun-wave",
    name: "Kanagawa Wave",
    category: "Vintage",
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="5"/><path d="M20 62c8-12 18-8 26-18 6 12 16 10 24 0 6 8 14 6 18 18H20zm0 10h60v4H20v-4zm6-35a12 12 0 1 0 24 0 12 12 0 1 0-24 0z"/></svg>`
  },
  {
    id: "tokyo-stamp",
    name: "Cyber Tokyo Seal",
    category: "Streetwear",
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><rect x="10" y="10" width="80" height="80" rx="8" fill="none" stroke="currentColor" stroke-width="5"/><text x="50" y="45" font-size="16" font-weight="900" text-anchor="middle" font-family="sans-serif">TOKYO</text><text x="50" y="66" font-size="11" font-weight="700" text-anchor="middle" font-family="sans-serif">ATELIER // 26</text><line x1="20" y1="74" x2="80" y2="74" stroke="currentColor" stroke-width="3"/></svg>`
  },
  {
    id: "flame-heart",
    name: "Sacred Flame",
    category: "Icons",
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 10c-3 12-14 18-12 30 2 10 10 14 12 25 3-10 11-16 12-25 2-12-9-18-12-30zm0 45c-15-18-35 2-25 25 8 18 25 20 25 20s17-2 25-20c10-23-10-43-25-25z"/></svg>`
  },
  {
    id: "star-cluster",
    name: "Y2K Sparkles",
    category: "Icons",
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 15 L56 38 L78 44 L56 50 L50 73 L44 50 L22 44 L44 38 Z"/><path d="M78 68 L81 78 L91 81 L81 84 L78 94 L75 84 L65 81 L75 78 Z"/><path d="M22 68 L25 78 L35 81 L25 84 L22 94 L19 84 L9 81 L19 78 Z"/></svg>`
  },
  {
    id: "wings-emblem",
    name: "Aero Wings",
    category: "Emblems",
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 35c-15-20-42-12-46 5 15 2 28 10 36 20-10 0-22 4-28 12 12 0 24 4 30 12-8 3-18 8-22 16 18-2 30-10 38-20 8 10 20 18 38 20-4-8-14-13-22-16 6-8 18-12 30-12-6-8-18-12-28-12 8-10 21-18 36-20-4-17-31-25-46-5z"/></svg>`
  },
  {
    id: "barcode-custom",
    name: "Tech Barcode",
    category: "Streetwear",
    svg: `<svg viewBox="0 0 100 60" fill="currentColor"><rect x="10" y="10" width="4" height="40"/><rect x="18" y="10" width="8" height="40"/><rect x="30" y="10" width="3" height="40"/><rect x="37" y="10" width="6" height="40"/><rect x="47" y="10" width="2" height="40"/><rect x="53" y="10" width="9" height="40"/><rect x="66" y="10" width="5" height="40"/><rect x="75" y="10" width="3" height="40"/><rect x="82" y="10" width="8" height="40"/></svg>`
  },
  {
    id: "globe-wireframe",
    name: "Cyber Globe",
    category: "Tech",
    svg: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4"><circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="18" ry="40"/><line x1="10" y1="50" x2="90" y2="50"/><line x1="16" y1="30" x2="84" y2="30"/><line x1="16" y1="70" x2="84" y2="70"/></svg>`
  },
  {
    id: "crest-shield",
    name: "Atelier Crest",
    category: "Emblems",
    svg: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5"><path d="M18 18 H82 V50 C82 72 50 88 50 88 C50 88 18 72 18 50 Z"/><line x1="50" y1="18" x2="50" y2="88"/><line x1="18" y1="45" x2="82" y2="45"/></svg>`
  },
  {
    id: "shape-circle-frame",
    name: "Badge Circle Frame",
    category: "Shapes",
    svg: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="34" stroke-width="2" stroke-dasharray="6,4"/></svg>`
  },
  {
    id: "shape-box-frame",
    name: "Editorial Frame",
    category: "Shapes",
    svg: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5"><rect x="10" y="16" width="80" height="68" rx="4"/></svg>`
  },
  {
    id: "shape-pill",
    name: "Solid Tag Pill",
    category: "Shapes",
    svg: `<svg viewBox="0 0 140 50" fill="currentColor"><rect x="4" y="4" width="132" height="42" rx="21"/></svg>`
  }
];

export const AVAILABLE_FONTS = [
  { name: "Montserrat Black", value: "Montserrat, sans-serif" },
  { name: "Anton Impact", value: "Anton, Impact, sans-serif" },
  { name: "Bebas Neue Tall", value: "'Bebas Neue', sans-serif" },
  { name: "Oswald Condensed", value: "Oswald, sans-serif" },
  { name: "Playfair Luxury Serif", value: "'Playfair Display', serif" },
  { name: "Orbitron Futuristic", value: "Orbitron, sans-serif" },
  { name: "Permanent Marker", value: "'Permanent Marker', cursive" },
  { name: "Pacifico Retro Script", value: "Pacifico, cursive" },
  { name: "JetBrains Technical", value: "'JetBrains Mono', monospace" }
];

// One-click studio design starter templates
export const STUDIO_TEMPLATES = [
  {
    id: "tflex-signature",
    name: "T-Flex Signature",
    tag: "Brand Drop",
    side: "front",
    suggestedColor: "#121214",
    elements: [
      {
        type: "png",
        name: "T-Flex Brand Logo",
        srcDark: "/images/tflex-logo-dark.png",
        srcLight: "/images/tflex-logo-light.png",
        useLight: true,
        x: 250,
        y: 230,
        width: 190,
        height: 176,
        rotation: 0,
        opacity: 1
      },
      {
        type: "text",
        text: "ATELIER STUDIO // 2026",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 15,
        fill: "#00f0ff",
        stroke: "#000000",
        strokeWidth: 0,
        letterSpacing: 3,
        isBold: true,
        isItalic: false,
        align: "center",
        curved: 0,
        opacity: 0.92,
        x: 250,
        y: 350,
        rotation: 0
      }
    ]
  },
  {
    id: "minimal-chest",
    name: "Minimal Left Crest",
    tag: "Clean",
    side: "front",
    suggestedColor: "#f8f9fa",
    elements: [
      {
        type: "png",
        name: "T-Flex Emblem",
        srcDark: "/images/tflex-emblem-dark.png",
        srcLight: "/images/tflex-emblem-light.png",
        useLight: false,
        x: 345,
        y: 120,
        width: 72,
        height: 39,
        rotation: 0,
        opacity: 1
      },
      {
        type: "text",
        text: "ATELIER",
        fontFamily: "Montserrat, sans-serif",
        fontSize: 13,
        fill: "#0f172a",
        stroke: "#000000",
        strokeWidth: 0,
        letterSpacing: 4,
        isBold: true,
        isItalic: false,
        align: "center",
        curved: 0,
        opacity: 0.85,
        x: 345,
        y: 156,
        rotation: 0
      }
    ]
  },
  {
    id: "varsity-arch",
    name: "Collegiate Arch",
    tag: "Sports",
    side: "front",
    suggestedColor: "#1e293b",
    elements: [
      {
        type: "text",
        text: "ATHLETIC DEPT.",
        fontFamily: "Anton, Impact, sans-serif",
        fontSize: 44,
        fill: "#f8fafc",
        stroke: "#000000",
        strokeWidth: 0,
        letterSpacing: 2,
        isBold: false,
        isItalic: false,
        align: "center",
        curved: 32,
        opacity: 1,
        x: 250,
        y: 195,
        rotation: 0
      },
      {
        type: "text",
        text: "BENGALURU • EST. 2026",
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: 22,
        fill: "#f59e0b",
        stroke: "#000000",
        strokeWidth: 0,
        letterSpacing: 4,
        isBold: false,
        isItalic: false,
        align: "center",
        curved: 0,
        opacity: 1,
        x: 250,
        y: 255,
        rotation: 0
      }
    ]
  },
  {
    id: "back-manifesto",
    name: "Streetwear Back Drop",
    tag: "Back Print",
    side: "back",
    suggestedColor: "#121214",
    elements: [
      {
        type: "clipart",
        clipartId: "globe-wireframe",
        name: "Cyber Globe",
        fill: "#00f0ff",
        x: 250,
        y: 215,
        width: 145,
        height: 145,
        rotation: 0,
        opacity: 0.9
      },
      {
        type: "text",
        text: "FUTURE HEAVYWEIGHT",
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: 48,
        fill: "#ffffff",
        stroke: "#000000",
        strokeWidth: 0,
        letterSpacing: 3,
        isBold: false,
        isItalic: false,
        align: "center",
        curved: 0,
        opacity: 1,
        x: 250,
        y: 335,
        rotation: 0
      },
      {
        type: "text",
        text: "CRAFTED IN INDIA • 240 GSM EDITION",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 13,
        fill: "#94a3b8",
        stroke: "#000000",
        strokeWidth: 0,
        letterSpacing: 2,
        isBold: true,
        isItalic: false,
        align: "center",
        curved: 0,
        opacity: 1,
        x: 250,
        y: 380,
        rotation: 0
      }
    ]
  }
];
