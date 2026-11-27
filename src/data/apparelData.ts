import {
  TShirtCut,
  TShirtCutId,
  GarmentFitId,
  GarmentFitOption,
  GarmentDetails,
  FabricMaterial,
  GSMOption,
  ApparelColor,
  PrintTechnique,
} from '../types/apparel';

export const GARMENT_FITS: GarmentFitOption[] = [
  {
    id: 'regular',
    name: 'Regular Fit',
    tagline: 'Natural shoulder seam & balanced everyday torso space',
    chestEase: 0.018,
    waistTaper: 0.0,
    shoulderDrop: 0.0,
    lengthScale: 1.0,
    sleeveWidthScale: 1.0,
    sleeveLengthScale: 1.0,
    armholeDrop: 0.0,
  },
  {
    id: 'slim',
    name: 'Slim Fit',
    tagline: 'Closer-fitting chest, tailored waist & trimmer sleeves',
    chestEase: 0.010,
    waistTaper: -0.014,
    shoulderDrop: -0.008,
    lengthScale: 0.98,
    sleeveWidthScale: 0.90,
    sleeveLengthScale: 0.92,
    armholeDrop: -0.012,
  },
  {
    id: 'oversized',
    name: 'Oversized Fit',
    tagline: 'Dropped shoulders, wider sleeves & generous torso drape',
    chestEase: 0.044,
    waistTaper: 0.025,
    shoulderDrop: 0.042,
    lengthScale: 1.08,
    sleeveWidthScale: 1.24,
    sleeveLengthScale: 1.22,
    armholeDrop: 0.036,
  },
  {
    id: 'boxy',
    name: 'Boxy Fit',
    tagline: 'Wide structured chest with shorter straight architectural hem',
    chestEase: 0.040,
    waistTaper: 0.032,
    shoulderDrop: 0.032,
    lengthScale: 0.92,
    sleeveWidthScale: 1.20,
    sleeveLengthScale: 1.12,
    armholeDrop: 0.028,
  },
  {
    id: 'relaxed',
    name: 'Relaxed Fit',
    tagline: 'Easy effortless room through chest, waist & armholes',
    chestEase: 0.030,
    waistTaper: 0.016,
    shoulderDrop: 0.018,
    lengthScale: 1.03,
    sleeveWidthScale: 1.12,
    sleeveLengthScale: 1.08,
    armholeDrop: 0.018,
  },
  {
    id: 'athletic',
    name: 'Athletic Fit',
    tagline: 'Broad shoulder & upper-chest room with crisp V-tapered waist',
    chestEase: 0.022,
    waistTaper: -0.018,
    shoulderDrop: 0.004,
    lengthScale: 1.0,
    sleeveWidthScale: 0.96,
    sleeveLengthScale: 0.94,
    armholeDrop: -0.006,
  },
  {
    id: 'cropped',
    name: 'Cropped Fit',
    tagline: 'Shortened waist-skimming length with crisp horizontal hem',
    chestEase: 0.024,
    waistTaper: 0.012,
    shoulderDrop: 0.012,
    lengthScale: 0.72,
    sleeveWidthScale: 1.06,
    sleeveLengthScale: 0.96,
    armholeDrop: 0.008,
  },
];

export const DEFAULT_GARMENT_DETAILS: GarmentDetails = {
  fit: 'regular',
  collarStyle: 'standard-rib',
  sleeveFinish: 'double-needle',
  hemStyle: 'straight-double',
  stitchingContrast: 'tonal',
};

export function getDefaultFitForCut(cutId: TShirtCutId): GarmentFitId {
  switch (cutId) {
    case 'oversized-boxy':
      return 'boxy';
    case 'heavy-drop-shoulder':
      return 'oversized';
    case 'v-neck-modern':
    case 'raglan-athletic':
    case 'muscle-tank':
      return 'athletic';
    case 'ribbed-crop':
      return 'cropped';
    case 'long-sleeve-street':
      return 'relaxed';
    default:
      return 'regular';
  }
}

export const TSHIRT_CUTS: TShirtCut[] = [
  {
    id: 'crewneck-classic',
    name: 'Classic Crewneck',
    tagline: 'Timeless everyday silhouette with ribbed collar',
    silhouette: 'Standard proportional chest & sleeve length',
    fitType: 'Regular Fit',
    sleeveLength: 'Short',
    collarType: 'Crew Neck',
    basePrice: 18.00,
    popularFor: 'Band tees, everyday essentials, retail merch',
    threeDConfig: {
      torsoWidth: 1.0,
      torsoHeight: 1.3,
      sleeveLength: 0.65,
      sleeveRadius: 0.28,
      collarCut: 'crew',
    },
  },
  {
    id: 'oversized-boxy',
    name: 'Oversized Boxy Tee',
    tagline: 'Wide chest, structured shoulders, zero-drape drop',
    silhouette: 'Square torso with dropped shoulders & wider sleeves',
    fitType: 'Boxy Oversized',
    sleeveLength: 'Short',
    collarType: 'Crew Neck',
    basePrice: 22.50,
    popularFor: 'Streetwear brands, skate culture, bold graphics',
    threeDConfig: {
      torsoWidth: 1.25,
      torsoHeight: 1.25,
      sleeveLength: 0.78,
      sleeveRadius: 0.35,
      collarCut: 'crew',
    },
  },
  {
    id: 'heavy-drop-shoulder',
    name: 'Drop Shoulder Relaxed',
    tagline: 'Modern urban drape with extended arm line',
    silhouette: 'Low shoulder seam with relaxed tapered hem',
    fitType: 'Relaxed Drop',
    sleeveLength: 'Short',
    collarType: 'Crew Neck',
    basePrice: 23.00,
    popularFor: 'Minimalist luxury, hip-hop apparel, college drops',
    threeDConfig: {
      torsoWidth: 1.18,
      torsoHeight: 1.35,
      sleeveLength: 0.82,
      sleeveRadius: 0.32,
      collarCut: 'crew',
    },
  },
  {
    id: 'v-neck-modern',
    name: 'Modern V-Neck',
    tagline: 'Sharp angular collar with tailored torso profile',
    silhouette: 'Gentle torso taper and reinforced V placket',
    fitType: 'Slim Athletic',
    sleeveLength: 'Short',
    collarType: 'V-Neck',
    basePrice: 19.50,
    popularFor: 'Athletic wear, summer layering, upscale uniforms',
    threeDConfig: {
      torsoWidth: 0.95,
      torsoHeight: 1.28,
      sleeveLength: 0.6,
      sleeveRadius: 0.26,
      collarCut: 'v',
    },
  },
  {
    id: 'henley-button',
    name: 'Grandad Henley Button',
    tagline: 'Vintage 3-button placket with tactile edge ribbing',
    silhouette: 'Rugged aesthetic with functional unbuttonable neckline',
    fitType: 'Regular Fit',
    sleeveLength: 'Short',
    collarType: 'Henley',
    basePrice: 24.00,
    popularFor: 'Heritage workwear, outdoor adventure brands',
    threeDConfig: {
      torsoWidth: 1.02,
      torsoHeight: 1.32,
      sleeveLength: 0.68,
      sleeveRadius: 0.28,
      collarCut: 'henley',
    },
  },
  {
    id: 'raglan-athletic',
    name: 'Raglan Baseball Sleeve',
    tagline: 'Continuous shoulder seam for maximum motion',
    silhouette: 'Collegiate baseball aesthetic with diagonal seams',
    fitType: 'Slim Athletic',
    sleeveLength: 'Short',
    collarType: 'Crew Neck',
    basePrice: 21.00,
    popularFor: 'Sports leagues, vintage varsity, active streetwear',
    threeDConfig: {
      torsoWidth: 1.0,
      torsoHeight: 1.3,
      sleeveLength: 0.72,
      sleeveRadius: 0.27,
      collarCut: 'crew',
      isRaglan: true,
    },
  },
  {
    id: 'muscle-tank',
    name: 'Raw Cut Muscle Tank',
    tagline: 'Deep dropped armholes with clean shoulder line',
    silhouette: 'Sleeveless freedom with reinforced collar trim',
    fitType: 'Slim Athletic',
    sleeveLength: 'Sleeveless',
    collarType: 'Tank Scoop',
    basePrice: 17.50,
    popularFor: 'Gym fitness apparel, festival fashion, beachwear',
    threeDConfig: {
      torsoWidth: 0.98,
      torsoHeight: 1.28,
      sleeveLength: 0.05,
      sleeveRadius: 0.22,
      collarCut: 'tank',
      isSleeveless: true,
    },
  },
  {
    id: 'ribbed-crop',
    name: 'Boxy Baby Crop Tee',
    tagline: 'High waist cut with retro 90s baby-tee proportions',
    silhouette: 'Shortened torso hem resting comfortably at high waist',
    fitType: 'Cropped',
    sleeveLength: 'Short',
    collarType: 'Crew Neck',
    basePrice: 18.50,
    popularFor: 'Y2K aesthetics, dance crews, festival collections',
    threeDConfig: {
      torsoWidth: 0.96,
      torsoHeight: 0.88,
      sleeveLength: 0.52,
      sleeveRadius: 0.25,
      collarCut: 'crew',
      isCropped: true,
    },
  },
  {
    id: 'long-sleeve-street',
    name: 'Heavy Long Sleeve',
    tagline: 'Full forearm coverage with dense ribbed elastic cuffs',
    silhouette: 'Extended sleeve silhouette ready for arm sleeve prints',
    fitType: 'Relaxed Drop',
    sleeveLength: 'Long',
    collarType: 'Crew Neck',
    basePrice: 26.00,
    popularFor: 'Fall/Winter drops, sleeve graphics, motor clubs',
    threeDConfig: {
      torsoWidth: 1.08,
      torsoHeight: 1.32,
      sleeveLength: 1.45,
      sleeveRadius: 0.26,
      collarCut: 'crew',
      isLongSleeve: true,
    },
  },
  {
    id: 'polo-collar',
    name: 'Piqué Knit Polo',
    tagline: 'Ribbed flat-knit collar with smart 2-button placket',
    silhouette: 'Clean tailored line suitable for formal and smart casual',
    fitType: 'Smart Casual',
    sleeveLength: 'Short',
    collarType: 'Polo Collar',
    basePrice: 28.00,
    popularFor: 'Corporate gifting, golf clubs, smart luxury merchandise',
    threeDConfig: {
      torsoWidth: 1.04,
      torsoHeight: 1.3,
      sleeveLength: 0.65,
      sleeveRadius: 0.27,
      collarCut: 'polo',
    },
  },
];

export const FABRIC_MATERIALS: FabricMaterial[] = [
  {
    id: 'cotton-ringspun',
    name: '100% Combed Ringspun Cotton',
    composition: '100% Long-Staple Combed Cotton (30s Singles)',
    drapeDescription: 'Ultra-smooth surface created by spinning finer cotton fibers together, resulting in extraordinary ink absorption and softness.',
    softnessScore: 9,
    breathabilityScore: 9,
    durabilityScore: 8,
    stretchScore: 5,
    roughnessMapFactor: 0.35,
    sheenFactor: 0.1,
    priceModifier: 0.00,
    ecoFriendly: true,
    bestUse: 'High-detail DTG graphics, photorealistic prints, everyday comfort',
  },
  {
    id: 'cotton-supima',
    name: 'American Supima® Luxury Cotton',
    composition: '100% Extra-Long Staple (ELS) Pima Cotton',
    drapeDescription: 'The cashmere of cottons. 45% stronger than standard cotton, brilliant color vibrancy retention and virtually zero pilling.',
    softnessScore: 10,
    breathabilityScore: 10,
    durabilityScore: 10,
    stretchScore: 6,
    roughnessMapFactor: 0.22,
    sheenFactor: 0.22,
    priceModifier: 6.50,
    ecoFriendly: true,
    bestUse: 'Luxury streetwear capsules, designer drops, premium gifting',
  },
  {
    id: 'french-terry',
    name: 'French Terry Loopback Cotton',
    composition: '100% Cotton with unbrushed moisture-wicking loops inside',
    drapeDescription: 'Heavy knit fabric featuring smooth jersey on exterior and soft micro-loops on interior. Gives substantial weight and structure.',
    softnessScore: 8,
    breathabilityScore: 7,
    durabilityScore: 10,
    stretchScore: 4,
    roughnessMapFactor: 0.55,
    sheenFactor: 0.05,
    priceModifier: 4.80,
    ecoFriendly: true,
    bestUse: 'Architectural heavyweight boxy tees, streetwear hoodies & crewnecks',
  },
  {
    id: 'tri-blend',
    name: 'Vintage Tri-Blend Heather',
    composition: '50% Polyester, 25% Ring-Spun Cotton, 25% Rayon',
    drapeDescription: 'Silky, form-fitting fluid drape with a subtly textured heathered appearance. Highly resilient against wrinkles and shrinking.',
    softnessScore: 9,
    breathabilityScore: 8,
    durabilityScore: 8,
    stretchScore: 8,
    roughnessMapFactor: 0.42,
    sheenFactor: 0.18,
    priceModifier: 2.20,
    ecoFriendly: false,
    bestUse: 'Vintage rock tees, gym leisure, lightweight breathable comfort',
  },
  {
    id: 'moisture-wicking-poly',
    name: 'AeroDry Athletic Micro-Poly',
    composition: '92% Hydrophobic Polyester, 8% Spandex Elastane',
    drapeDescription: 'Engineered honeycomb micro-weave pulls perspiration away from skin instantly. High colorfastness and sublimated durability.',
    softnessScore: 7,
    breathabilityScore: 10,
    durabilityScore: 9,
    stretchScore: 10,
    roughnessMapFactor: 0.25,
    sheenFactor: 0.35,
    priceModifier: 1.80,
    ecoFriendly: false,
    bestUse: 'Athletic sports jerseys, marathon events, outdoor summer wear',
  },
  {
    id: 'vintage-acid-wash',
    name: 'Mineral Stone-Washed Cotton',
    composition: '100% Pre-Shrunk Heavy Cotton with Enzyme Mineral Wash',
    drapeDescription: 'Hand-treated distressed finish giving an authentic lived-in 90s grunge patina. Every garment has a unique marble wash pattern.',
    softnessScore: 8,
    breathabilityScore: 8,
    durabilityScore: 9,
    stretchScore: 4,
    roughnessMapFactor: 0.65,
    sheenFactor: 0.08,
    priceModifier: 5.20,
    ecoFriendly: true,
    bestUse: 'Acid aesthetic merchandise, Y2K rock apparel, streetwear statement tees',
  },
  {
    id: 'bamboo-spandex',
    name: 'Eco Bamboo Rayon & Spandex',
    composition: '95% Organic Bamboo Viscose, 5% Spandex',
    drapeDescription: 'Naturally antibacterial, hypoallergenic, with cool-to-touch temperature regulation. Butter-soft hand feel with luxurious fluid drape.',
    softnessScore: 10,
    breathabilityScore: 10,
    durabilityScore: 7,
    stretchScore: 9,
    roughnessMapFactor: 0.18,
    sheenFactor: 0.28,
    priceModifier: 5.80,
    ecoFriendly: true,
    bestUse: 'Eco-conscious merchandise, loungewear, sensitive-skin apparel',
  },
  {
    id: 'heavy-slub',
    name: 'Artisanal Slub Yarns Cotton',
    composition: '100% Ring-Spun Cotton with intentional slub texturing',
    drapeDescription: 'Spun with slight variations in fiber thickness to create a rich, natural, tactile ribbing across the face of the garment.',
    softnessScore: 8,
    breathabilityScore: 9,
    durabilityScore: 8,
    stretchScore: 4,
    roughnessMapFactor: 0.70,
    sheenFactor: 0.04,
    priceModifier: 3.50,
    ecoFriendly: true,
    bestUse: 'Boho aesthetics, boutique fashion brands, organic lifestyle drops',
  },
];

export const GSM_OPTIONS: GSMOption[] = [
  {
    gsm: 160,
    title: '160 GSM - Featherweight Summer',
    subtitle: 'Ultra-breathable, light as air, perfect for hot weather & active days',
    thicknessMm: 0.28,
    opacityPercent: 82,
    stiffnessIndex: 'Feather-Soft',
    longevityRating: '★ ★ ★ ☆ ☆ (40+ Washes)',
    climateMatch: 'High Heat / Summer (28°C - 40°C)',
    priceDelta: -2.00,
    recommendedFor: 'Athletic wear, music festival tees, hot climates, layering',
  },
  {
    gsm: 180,
    title: '180 GSM - Standard Everyday Comfort',
    subtitle: 'The universal retail standard. Soft, balanced, and versatile',
    thicknessMm: 0.35,
    opacityPercent: 92,
    stiffnessIndex: 'Standard Medium',
    longevityRating: '★ ★ ★ ★ ☆ (60+ Washes)',
    climateMatch: 'Mild to Warm (20°C - 30°C)',
    priceDelta: 0.00,
    recommendedFor: 'Event merchandise, promotional tees, comfortable daily wear',
  },
  {
    gsm: 220,
    title: '220 GSM - Mid-Heavyweight Streetwear',
    subtitle: 'The gold standard for streetwear brands. Holds silhouette without cling',
    thicknessMm: 0.44,
    opacityPercent: 98,
    stiffnessIndex: 'Structured Street',
    longevityRating: '★ ★ ★ ★ ★ (90+ Washes)',
    climateMatch: 'Year-Round All Season (15°C - 26°C)',
    priceDelta: 3.20,
    recommendedFor: 'Skatewear, college merch drops, bold screenprinted graphics',
  },
  {
    gsm: 240,
    title: '240 GSM - Premium Heavyweight Boxy',
    subtitle: 'Zero drape cling. Thick collar ribbing, crisp square drape',
    thicknessMm: 0.52,
    opacityPercent: 100,
    stiffnessIndex: 'Heavy Boxy',
    longevityRating: '★ ★ ★ ★ ★ (120+ Washes)',
    climateMatch: 'Cool to Moderate (12°C - 22°C)',
    priceDelta: 5.50,
    recommendedFor: 'Designer streetwear capsules, high-ticket branded apparel',
  },
  {
    gsm: 280,
    title: '280 GSM - Ultra-Heavy French Knit',
    subtitle: 'Dense, substantial, luxury weight that maintains boxy posture forever',
    thicknessMm: 0.62,
    opacityPercent: 100,
    stiffnessIndex: 'Dense Luxury',
    longevityRating: '★ ★ ★ ★ ★ (150+ Washes)',
    climateMatch: 'Chilly to Cold (8°C - 18°C)',
    priceDelta: 8.00,
    recommendedFor: 'Luxury oversized tees, winter layering, high-end artist merch',
  },
  {
    gsm: 320,
    title: '320 GSM - Armor Heavyweight Dense',
    subtitle: 'Indestructible architectural cotton. Maximum structure and heft',
    thicknessMm: 0.75,
    opacityPercent: 100,
    stiffnessIndex: 'Armor Heavy',
    longevityRating: '★ ★ ★ ★ ★ (200+ Washes)',
    climateMatch: 'Cold Weather (0°C - 15°C)',
    priceDelta: 11.50,
    recommendedFor: 'Limited edition archival drops, statement collector garments',
  },
];

// Curated 112+ distinct fabric colors across 7 curated aesthetic themes
export const APPAREL_COLORS: ApparelColor[] = [
  // 1. Monochrome & Grayscale (16)
  { name: 'Onyx Midnight', hex: '#0a0a0c', category: 'Monochrome' },
  { name: 'Carbon Jet Black', hex: '#16161a', category: 'Monochrome' },
  { name: 'Dark Charcoal', hex: '#26262b', category: 'Monochrome' },
  { name: 'Graphite Shadow', hex: '#373a40', category: 'Monochrome' },
  { name: 'Gunmetal Gray', hex: '#4b5563', category: 'Monochrome' },
  { name: 'Concrete Gray', hex: '#64748b', category: 'Monochrome' },
  { name: 'Heather Smoke', hex: '#78716c', category: 'Monochrome' },
  { name: 'Cool Slate', hex: '#94a3b8', category: 'Monochrome' },
  { name: 'Silver Ash', hex: '#cbd5e1', category: 'Monochrome' },
  { name: 'Pewter Mist', hex: '#d1d5db', category: 'Monochrome' },
  { name: 'Heather Gray', hex: '#e2e8f0', category: 'Monochrome' },
  { name: 'Bone Ivory', hex: '#f1f5f9', category: 'Monochrome' },
  { name: 'Chalk White', hex: '#f8fafc', category: 'Monochrome' },
  { name: 'Pure Snow White', hex: '#ffffff', category: 'Monochrome' },
  { name: 'Eggshell Warm', hex: '#fefce8', category: 'Monochrome' },
  { name: 'Oatmeal Natural', hex: '#f5f5f4', category: 'Monochrome' },

  // 2. Earth & Streetwear (16)
  { name: 'Military Olive', hex: '#3f4e3f', category: 'Earth & Street' },
  { name: 'Forest Evergreen', hex: '#1e3a2b', category: 'Earth & Street' },
  { name: 'Deep Moss', hex: '#2d4739', category: 'Earth & Street' },
  { name: 'Dark Sage', hex: '#52665a', category: 'Earth & Street' },
  { name: 'Dusty Clay', hex: '#8c594d', category: 'Earth & Street' },
  { name: 'Terracotta Rust', hex: '#b45309', category: 'Earth & Street' },
  { name: 'Desert Camel', hex: '#b48a5c', category: 'Earth & Street' },
  { name: 'Warm Khaki', hex: '#a3845b', category: 'Earth & Street' },
  { name: 'Dune Sand', hex: '#d4b996', category: 'Earth & Street' },
  { name: 'Espresso Roast', hex: '#2b1d14', category: 'Earth & Street' },
  { name: 'Mocha Brown', hex: '#4a3525', category: 'Earth & Street' },
  { name: 'Chestnut Leather', hex: '#633b1e', category: 'Earth & Street' },
  { name: 'Walnut Bark', hex: '#50382e', category: 'Earth & Street' },
  { name: 'Burnt Ochre', hex: '#9a3412', category: 'Earth & Street' },
  { name: 'Raw Umber', hex: '#713f12', category: 'Earth & Street' },
  { name: 'Sedona Adobe', hex: '#c2410c', category: 'Earth & Street' },

  // 3. Pastel & Gentle (16)
  { name: 'Matcha Cream', hex: '#c5d8a4', category: 'Pastel & Gentle' },
  { name: 'Pistachio Milk', hex: '#d9f0c2', category: 'Pastel & Gentle' },
  { name: 'Mint Sorbet', hex: '#a7f3d0', category: 'Pastel & Gentle' },
  { name: 'Seafoam Whisper', hex: '#99f6e4', category: 'Pastel & Gentle' },
  { name: 'Powder Sky Blue', hex: '#bae6fd', category: 'Pastel & Gentle' },
  { name: 'Cloud Periwinkle', hex: '#c7d2fe', category: 'Pastel & Gentle' },
  { name: 'Lavender Mist', hex: '#ddd6fe', category: 'Pastel & Gentle' },
  { name: 'Lilac Blossom', hex: '#e9d5ff', category: 'Pastel & Gentle' },
  { name: 'Cotton Candy Pink', hex: '#fbcfe8', category: 'Pastel & Gentle' },
  { name: 'Blush Rose', hex: '#fecdd3', category: 'Pastel & Gentle' },
  { name: 'Peach Melba', hex: '#fed7aa', category: 'Pastel & Gentle' },
  { name: 'Apricot Dream', hex: '#ffedd5', category: 'Pastel & Gentle' },
  { name: 'Butter Vanilla', hex: '#fef08a', category: 'Pastel & Gentle' },
  { name: 'Banana Cream', hex: '#fef9c3', category: 'Pastel & Gentle' },
  { name: 'Soft Almond', hex: '#fae8c8', category: 'Pastel & Gentle' },
  { name: 'Mauve Whisper', hex: '#e2d4de', category: 'Pastel & Gentle' },

  // 4. Cyber & Neon (16)
  { name: 'Cyberpunk Acid Lime', hex: '#a3e635', category: 'Cyber & Neon' },
  { name: 'Electric Volt Green', hex: '#22c55e', category: 'Cyber & Neon' },
  { name: 'Hyper Matrix Green', hex: '#10b981', category: 'Cyber & Neon' },
  { name: 'Radioactive Neon Cyan', hex: '#06b6d4', category: 'Cyber & Neon' },
  { name: 'Vaporwave Aqua', hex: '#0ea5e9', category: 'Cyber & Neon' },
  { name: 'Laser Beam Blue', hex: '#3b82f6', category: 'Cyber & Neon' },
  { name: 'Tokyo Neon Violet', hex: '#8b5cf6', category: 'Cyber & Neon' },
  { name: 'Electric Purple', hex: '#a855f7', category: 'Cyber & Neon' },
  { name: 'Acid Magenta Flash', hex: '#d946ef', category: 'Cyber & Neon' },
  { name: 'Cyberpunk Hot Pink', hex: '#ec4899', category: 'Cyber & Neon' },
  { name: 'Ultra Neon Coral', hex: '#f43f5e', category: 'Cyber & Neon' },
  { name: 'Solar Flare Orange', hex: '#f97316', category: 'Cyber & Neon' },
  { name: 'Atomic Tangerine', hex: '#fb923c', category: 'Cyber & Neon' },
  { name: 'Cyber Gold Rush', hex: '#eab308', category: 'Cyber & Neon' },
  { name: 'Neon Warning Yellow', hex: '#facc15', category: 'Cyber & Neon' },
  { name: 'Synthwave Sunset', hex: '#f87171', category: 'Cyber & Neon' },

  // 5. Vintage Washed & Faded (16)
  { name: 'Washed Plum', hex: '#583648', category: 'Vintage Washed' },
  { name: 'Sun-Bleached Navy', hex: '#2e3a4d', category: 'Vintage Washed' },
  { name: 'Faded Indigo', hex: '#3b4c68', category: 'Vintage Washed' },
  { name: 'Dusted Denim', hex: '#526e8a', category: 'Vintage Washed' },
  { name: 'Retro Surf Teal', hex: '#487b80', category: 'Vintage Washed' },
  { name: 'Washed Spruce', hex: '#3e6259', category: 'Vintage Washed' },
  { name: 'Weathered Olive', hex: '#576856', category: 'Vintage Washed' },
  { name: 'Antique Khaki', hex: '#8f836f', category: 'Vintage Washed' },
  { name: 'Vintage Mustard', hex: '#b59349', category: 'Vintage Washed' },
  { name: 'Faded Terracotta', hex: '#a35d4d', category: 'Vintage Washed' },
  { name: 'Sun-Drenched Coral', hex: '#c47367', category: 'Vintage Washed' },
  { name: 'Dusty Crimson', hex: '#883e44', category: 'Vintage Washed' },
  { name: 'Washed Burgundy', hex: '#5c2d3b', category: 'Vintage Washed' },
  { name: 'Smoked Lavender', hex: '#776579', category: 'Vintage Washed' },
  { name: 'Faded Coal', hex: '#3a3a3e', category: 'Vintage Washed' },
  { name: 'Parchment Tan', hex: '#cfc4b0', category: 'Vintage Washed' },

  // 6. Royals & Jewels (16)
  { name: 'Midnight Royal Blue', hex: '#1e3a8a', category: 'Royals & Jewels' },
  { name: 'Cobalt Deep Sea', hex: '#1d4ed8', category: 'Royals & Jewels' },
  { name: 'Aegean Marine', hex: '#0369a1', category: 'Royals & Jewels' },
  { name: 'Lapis Lazuli', hex: '#1e40af', category: 'Royals & Jewels' },
  { name: 'Emerald Gemstone', hex: '#065f46', category: 'Royals & Jewels' },
  { name: 'Imperial Jade', hex: '#047857', category: 'Royals & Jewels' },
  { name: 'Deep Peacock Teal', hex: '#0f766e', category: 'Royals & Jewels' },
  { name: 'Bordeaux Wine', hex: '#4c0519', category: 'Royals & Jewels' },
  { name: 'Cabernet Red', hex: '#831843', category: 'Royals & Jewels' },
  { name: 'Ruby Radiance', hex: '#9f1239', category: 'Royals & Jewels' },
  { name: 'Imperial Tyrian Purple', hex: '#581c87', category: 'Royals & Jewels' },
  { name: 'Deep Violet Gem', hex: '#6b21a8', category: 'Royals & Jewels' },
  { name: 'Amethyst Crystal', hex: '#7e22ce', category: 'Royals & Jewels' },
  { name: 'Obsidian Sapphire', hex: '#0f172a', category: 'Royals & Jewels' },
  { name: 'Gilded Bronze', hex: '#78350f', category: 'Royals & Jewels' },
  { name: 'Deep Amber Jewel', hex: '#92400e', category: 'Royals & Jewels' },

  // 7. Varsity & Bright (16)
  { name: 'Crimson Varsity Red', hex: '#dc2626', category: 'Varsity & Bright' },
  { name: 'Scarlet Stadium', hex: '#ef4444', category: 'Varsity & Bright' },
  { name: 'Trophy Athletic Gold', hex: '#f59e0b', category: 'Varsity & Bright' },
  { name: 'Varsity Orange', hex: '#ea580c', category: 'Varsity & Bright' },
  { name: 'Collegiate Royal', hex: '#2563eb', category: 'Varsity & Bright' },
  { name: 'Championship Navy', hex: '#172554', category: 'Varsity & Bright' },
  { name: 'Pitch Racing Green', hex: '#15803d', category: 'Varsity & Bright' },
  { name: 'Irish Kelly Green', hex: '#16a34a', category: 'Varsity & Bright' },
  { name: 'University Yellow', hex: '#eab308', category: 'Varsity & Bright' },
  { name: 'Track & Field Violet', hex: '#9333ea', category: 'Varsity & Bright' },
  { name: 'Pennant Cardinal', hex: '#b91c1c', category: 'Varsity & Bright' },
  { name: 'Oxford Deep Blue', hex: '#1e293b', category: 'Varsity & Bright' },
  { name: 'Regatta Teal', hex: '#0d9488', category: 'Varsity & Bright' },
  { name: 'Varsity Coral', hex: '#fb7185', category: 'Varsity & Bright' },
  { name: 'Stadium Sunburst', hex: '#f97316', category: 'Varsity & Bright' },
  { name: 'Maroon Letterman', hex: '#7f1d1d', category: 'Varsity & Bright' },
];

export interface PresetSticker {
  id: string;
  name: string;
  category: 'Streetwear' | 'Anime/Cyber' | 'Retro & Pop' | 'Minimalist Badge' | 'Nature & Wild';
  svg: string;
}

export const PRESET_STICKERS: PresetSticker[] = [
  {
    id: 'dead-inside-caffeinated',
    name: 'Still Caffeinated Skeleton',
    category: 'Retro & Pop',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 450" width="450" height="450">
      <text x="225" y="65" font-family="'Space Grotesk', Impact, sans-serif" font-weight="900" font-size="24" fill="#0f172a" text-anchor="middle" letter-spacing="1">DEAD INSIDE, BUT</text>
      <text x="225" y="98" font-family="'Space Grotesk', Impact, sans-serif" font-weight="900" font-size="24" fill="#0f172a" text-anchor="middle" letter-spacing="1">STILL CAFFEINATED</text>
      <line x1="60" y1="340" x2="390" y2="340" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="230" cy="180" rx="42" ry="46" fill="#ffffff" stroke="#0f172a" stroke-width="6"/>
      <ellipse cx="214" cy="175" rx="12" ry="15" fill="#0f172a"/>
      <ellipse cx="248" cy="175" rx="12" ry="15" fill="#0f172a"/>
      <polygon points="230,195 224,206 236,206" fill="#0f172a"/>
      <path d="M 215 215 Q 230 220 245 215" fill="none" stroke="#0f172a" stroke-width="4"/>
      <line x1="222" y1="212" x2="222" y2="218" stroke="#0f172a" stroke-width="3"/>
      <line x1="230" y1="213" x2="230" y2="220" stroke="#0f172a" stroke-width="3"/>
      <line x1="238" y1="212" x2="238" y2="218" stroke="#0f172a" stroke-width="3"/>
      <line x1="230" y1="228" x2="230" y2="335" stroke="#0f172a" stroke-width="7"/>
      <path d="M 205 235 Q 230 248 255 235 L 260 255 Q 230 270 200 255 Z" fill="#334155"/>
      <path d="M 205 270 Q 230 282 255 270" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
      <path d="M 208 290 Q 230 302 252 290" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
      <path d="M 212 310 Q 230 320 248 310" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
      <path d="M 205 255 L 170 300 L 155 330" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
      <rect x="135" y="295" width="34" height="44" rx="6" fill="#475569" stroke="#0f172a" stroke-width="4"/>
      <path d="M 135 305 Q 120 317 135 329" fill="none" stroke="#0f172a" stroke-width="4"/>
      <path d="M 148 285 Q 142 275 148 265" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
      <path d="M 158 288 Q 164 278 158 268" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
      <path d="M 255 255 L 285 300 L 260 338" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
      <path d="M 285 158 C 285 150 275 144 268 152 C 261 144 251 150 251 158 C 251 172 268 182 268 182 C 268 182 285 172 285 158 Z" fill="#ef4444" transform="translate(30, -5) scale(0.9)"/>
    </svg>`,
  },
  {
    id: 'err-just-like-that',
    name: '404 Design Unavailable',
    category: 'Minimalist Badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <path d="M 140 70 L 230 70 L 270 110 L 270 220 L 140 220 Z" fill="none" stroke="#ffffff" stroke-width="14" stroke-linejoin="miter"/>
      <path d="M 230 70 L 230 110 L 270 110" fill="none" stroke="#ffffff" stroke-width="14"/>
      <rect x="170" y="125" width="14" height="14" fill="#ffffff"/>
      <rect x="225" y="125" width="14" height="14" fill="#ffffff"/>
      <path d="M 175 185 Q 205 160 235 185" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>
      <text x="200" y="275" font-family="'Space Grotesk', sans-serif" font-weight="800" font-size="20" fill="#ffffff" text-anchor="middle">This design is not available</text>
      <text x="200" y="310" font-family="monospace" font-weight="600" font-size="13" fill="#cbd5e1" text-anchor="middle" letter-spacing="2">ERR_JUST_LIKE_THAT</text>
    </svg>`,
  },
  {
    id: 'wear-your-art-insignia',
    name: 'WearYourArt Founder Emblem',
    category: 'Streetwear',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <circle cx="200" cy="200" r="180" fill="#ffffff" stroke="#6366f1" stroke-width="8"/>
      <circle cx="200" cy="200" r="160" fill="#0f172a"/>
      <path d="M 120 200 L 200 110 L 280 200 L 200 290 Z" fill="none" stroke="#ec4899" stroke-width="12"/>
      <circle cx="200" cy="200" r="32" fill="#3b82f6"/>
      <text x="200" y="340" font-family="'Space Grotesk', Impact, sans-serif" font-weight="900" font-size="20" fill="#ffffff" text-anchor="middle" letter-spacing="4">WEAR YOUR ART</text>
    </svg>`,
  },
  {
    id: 'cyber-samurai-mask',
    name: 'Cyber Oni Samurai Mask',
    category: 'Anime/Cyber',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <path d="M 200 40 C 290 40 340 100 340 210 C 340 310 270 360 200 370 C 130 360 60 310 60 210 C 60 100 110 40 200 40 Z" fill="#ffffff" stroke="#000" stroke-width="8"/>
      <path d="M 200 55 C 275 55 325 110 325 210 C 325 300 260 345 200 355 C 140 345 75 300 75 210 C 75 110 125 55 200 55 Z" fill="#18181b"/>
      <polygon points="120,130 180,180 120,200" fill="#ef4444"/>
      <polygon points="280,130 220,180 280,200" fill="#ef4444"/>
      <path d="M 140 270 Q 200 320 260 270" fill="none" stroke="#38bdf8" stroke-width="14" stroke-linecap="round"/>
      <circle cx="200" cy="230" r="14" fill="#fbbf24"/>
    </svg>`,
  },
  {
    id: 'neo-tokyo-glitch',
    name: 'Neo Tokyo Glitch Kanji',
    category: 'Anime/Cyber',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <rect x="30" y="30" width="340" height="340" rx="36" fill="#ffffff"/>
      <rect x="42" y="42" width="316" height="316" rx="28" fill="#09090b"/>
      <circle cx="200" cy="200" r="110" fill="#ec4899" opacity="0.3"/>
      <text x="200" y="235" font-family="sans-serif" font-weight="900" font-size="120" fill="#38bdf8" text-anchor="middle">東京</text>
      <text x="205" y="238" font-family="sans-serif" font-weight="900" font-size="120" fill="#f43f5e" text-anchor="middle" opacity="0.7">東京</text>
      <text x="200" y="315" font-family="'Space Grotesk', sans-serif" font-weight="800" font-size="16" fill="#fbbf24" text-anchor="middle" letter-spacing="6">NEO-METROPOLIS 2077</text>
    </svg>`,
  },
  {
    id: 'acid-smiley-distort',
    name: 'Acid Melting 90s Smile',
    category: 'Retro & Pop',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <ellipse cx="200" cy="190" rx="160" ry="150" fill="#ffffff" stroke="#000" stroke-width="10"/>
      <ellipse cx="200" cy="190" rx="146" ry="136" fill="#facc15"/>
      <circle cx="150" cy="150" r="18" fill="#000"/>
      <circle cx="250" cy="150" r="18" fill="#000"/>
      <path d="M 130 220 Q 200 310 270 210 Q 220 280 180 340 Q 150 260 130 220 Z" fill="#000"/>
      <circle cx="180" cy="355" r="12" fill="#000"/>
      <circle cx="180" cy="378" r="7" fill="#000"/>
    </svg>`,
  },
  {
    id: 'astral-butterfly-moth',
    name: "Astral Death's Head Moth",
    category: 'Nature & Wild',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <rect x="20" y="20" width="360" height="360" rx="40" fill="#ffffff"/>
      <rect x="32" y="32" width="336" height="336" rx="30" fill="#1e1b4b"/>
      <!-- Wings -->
      <path d="M 200 200 C 120 70 40 100 80 230 C 110 270 170 250 200 210 Z" fill="#a855f7"/>
      <path d="M 200 200 C 280 70 360 100 320 230 C 290 270 230 250 200 210 Z" fill="#a855f7"/>
      <circle cx="140" cy="180" r="18" fill="#fbbf24"/>
      <circle cx="260" cy="180" r="18" fill="#fbbf24"/>
      <ellipse cx="200" cy="205" rx="14" ry="50" fill="#fbbf24"/>
      <circle cx="200" cy="145" r="12" fill="#f8fafc"/>
      <line x1="200" y1="140" x2="170" y2="100" stroke="#f8fafc" stroke-width="4"/>
      <line x1="200" y1="140" x2="230" y2="100" stroke="#f8fafc" stroke-width="4"/>
    </svg>`,
  },
  {
    id: 'street-graffiti-skull',
    name: 'Dope Urban Skull Tag',
    category: 'Streetwear',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <path d="M 200 60 C 290 60 330 130 330 220 C 330 270 290 270 270 320 L 230 320 L 230 350 L 170 350 L 170 320 L 130 320 C 110 270 70 270 70 220 C 70 130 110 60 200 60 Z" fill="#ffffff" stroke="#18181b" stroke-width="12"/>
      <circle cx="150" cy="190" r="38" fill="#18181b"/>
      <circle cx="250" cy="190" r="38" fill="#18181b"/>
      <polygon points="200,225 185,255 215,255" fill="#18181b"/>
      <line x1="180" y1="310" x2="180" y2="340" stroke="#18181b" stroke-width="8"/>
      <line x1="200" y1="310" x2="200" y2="340" stroke="#18181b" stroke-width="8"/>
      <line x1="220" y1="310" x2="220" y2="340" stroke="#18181b" stroke-width="8"/>
      <!-- Lightning bolt mark -->
      <polygon points="200,80 185,120 205,120 195,150 220,110 202,110" fill="#e11d48"/>
    </svg>`,
  },
  {
    id: 'bauhaus-geo-stamp',
    name: 'Bauhaus Modernist Stamp',
    category: 'Minimalist Badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <rect x="25" y="25" width="350" height="350" rx="40" fill="#ffffff"/>
      <rect x="36" y="36" width="328" height="328" rx="30" fill="#f8fafc"/>
      <circle cx="160" cy="160" r="75" fill="#ef4444"/>
      <polygon points="200,100 320,260 160,260" fill="#3b82f6" opacity="0.85"/>
      <rect x="140" y="210" width="130" height="90" fill="#eab308" opacity="0.85"/>
      <circle cx="270" cy="150" r="30" fill="#0f172a"/>
      <text x="200" y="340" font-family="'Space Grotesk', sans-serif" font-weight="900" font-size="15" fill="#0f172a" text-anchor="middle" letter-spacing="4">DESIGN ARCHIVE N° 04</text>
    </svg>`,
  },
  {
    id: 'golden-ouroboros-dragon',
    name: 'Mythic Gilded Dragon Crest',
    category: 'Nature & Wild',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <circle cx="200" cy="200" r="175" fill="#ffffff" stroke="#b45309" stroke-width="8"/>
      <circle cx="200" cy="200" r="158" fill="#1c1917"/>
      <circle cx="200" cy="200" r="120" fill="none" stroke="#f59e0b" stroke-width="16" stroke-dasharray="16 8"/>
      <polygon points="200,90 230,150 200,140 170,150" fill="#f59e0b"/>
      <circle cx="200" cy="200" r="45" fill="#ea580c"/>
      <text x="200" y="206" font-family="'Space Grotesk', sans-serif" font-weight="900" font-size="22" fill="#ffffff" text-anchor="middle">龍</text>
      <text x="200" y="315" font-family="'Space Grotesk', sans-serif" font-weight="800" font-size="14" fill="#fbbf24" text-anchor="middle" letter-spacing="5">CHRONICLES OF ASH</text>
    </svg>`,
  },
];

export const PRINT_TECHNIQUES: {
  id: PrintTechnique;
  name: string;
  badge: string;
  tagline: string;
  durability: string;
  finish: string;
  unitCost: number;
}[] = [
  {
    id: 'DTG-Soft',
    name: 'DTG Ultra-Soft Waterbase',
    badge: 'Zero Hand-Feel',
    tagline: 'Water-based pigment penetrates directly into cotton fibers with zero rubbery plastic handfeel',
    durability: 'High (80+ gentle washes)',
    finish: 'Matte, breathable, velvety soft',
    unitCost: 3.50,
  },
  {
    id: 'DTF-HighVibrancy',
    name: 'DTF Ultra-Gloss Film Transfer',
    badge: '100% Color Pop',
    tagline: 'Direct-to-Film transfer delivers hyper-saturated neon vibrancy that stays razor sharp on any fabric color',
    durability: 'Extreme (120+ washes)',
    finish: 'Satin gloss, flexible, razor-sharp edges',
    unitCost: 4.20,
  },
  {
    id: 'Puff-3D',
    name: '3D Puff Raised Screenprint',
    badge: 'Dimensional Pop',
    tagline: 'Special expanding heat foaming ink creates an elevated tactile 3D relief graphic off the shirt surface',
    durability: 'Very High (70+ washes)',
    finish: 'Raised embossed 3D tactile velvet',
    unitCost: 5.50,
  },
  {
    id: 'Screenprint-Distressed',
    name: 'Vintage Distressed Halftone',
    badge: 'Archive Heritage',
    tagline: 'Fine micro-halftone screen matrix with intentional vintage weathering for authentic archive band aesthetic',
    durability: 'Maximum (150+ washes)',
    finish: 'Soft washed vintage cracked texture',
    unitCost: 3.80,
  },
];
