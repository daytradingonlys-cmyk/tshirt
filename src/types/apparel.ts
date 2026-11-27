export type TShirtCutId =
  | 'crewneck-classic'
  | 'oversized-boxy'
  | 'heavy-drop-shoulder'
  | 'v-neck-modern'
  | 'henley-button'
  | 'raglan-athletic'
  | 'muscle-tank'
  | 'ribbed-crop'
  | 'long-sleeve-street'
  | 'polo-collar';

export type GarmentFitId =
  | 'regular'
  | 'slim'
  | 'oversized'
  | 'boxy'
  | 'relaxed'
  | 'athletic'
  | 'cropped';

export interface GarmentFitOption {
  id: GarmentFitId;
  name: string;
  tagline: string;
  chestEase: number;
  waistTaper: number;
  shoulderDrop: number;
  lengthScale: number;
  sleeveWidthScale: number;
  sleeveLengthScale: number;
  armholeDrop: number;
}

export interface GarmentDetails {
  fit: GarmentFitId;
  collarStyle: 'standard-rib' | 'heavy-rib' | 'raw-edge' | 'bound-trim';
  sleeveFinish: 'double-needle' | 'rolled-cuff' | 'ribbed-cuff' | 'raw-hem';
  hemStyle: 'straight-double' | 'drop-tail' | 'split-vent';
  stitchingContrast: 'tonal' | 'contrast-light' | 'contrast-dark';
}

export interface TShirtCut {
  id: TShirtCutId;
  name: string;
  tagline: string;
  silhouette: string;
  fitType: 'Regular Fit' | 'Boxy Oversized' | 'Relaxed Drop' | 'Slim Athletic' | 'Cropped' | 'Smart Casual';
  sleeveLength: 'Short' | 'Long' | 'Sleeveless';
  collarType: 'Crew Neck' | 'V-Neck' | 'Henley' | 'Polo Collar' | 'Tank Scoop';
  basePrice: number;
  popularFor: string;
  threeDConfig: {
    torsoWidth: number;
    torsoHeight: number;
    sleeveLength: number;
    sleeveRadius: number;
    collarCut: 'crew' | 'v' | 'henley' | 'polo' | 'tank';
    isCropped?: boolean;
    isLongSleeve?: boolean;
    isSleeveless?: boolean;
    isRaglan?: boolean;
  };
}

export type FabricMaterialId =
  | 'cotton-ringspun'
  | 'cotton-supima'
  | 'french-terry'
  | 'tri-blend'
  | 'moisture-wicking-poly'
  | 'vintage-acid-wash'
  | 'bamboo-spandex'
  | 'heavy-slub';

export interface FabricMaterial {
  id: FabricMaterialId;
  name: string;
  composition: string;
  drapeDescription: string;
  softnessScore: number; // 1-10
  breathabilityScore: number; // 1-10
  durabilityScore: number; // 1-10
  stretchScore: number; // 1-10
  roughnessMapFactor: number;
  sheenFactor: number;
  priceModifier: number;
  ecoFriendly: boolean;
  bestUse: string;
}

export type GSMTier = 160 | 180 | 220 | 240 | 280 | 320;

export interface GSMOption {
  gsm: GSMTier;
  title: string;
  subtitle: string;
  thicknessMm: number;
  opacityPercent: number;
  stiffnessIndex: 'Feather-Soft' | 'Standard Medium' | 'Structured Street' | 'Heavy Boxy' | 'Dense Luxury' | 'Armor Heavy';
  longevityRating: string;
  climateMatch: string;
  priceDelta: number;
  recommendedFor: string;
}

export interface ApparelColor {
  name: string;
  hex: string;
  category: 'Monochrome' | 'Earth & Street' | 'Pastel & Gentle' | 'Cyber & Neon' | 'Vintage Washed' | 'Royals & Jewels' | 'Varsity & Bright';
}

export type PlacementLocation =
  | 'chest-center'
  | 'left-chest'
  | 'large-front'
  | 'full-back'
  | 'back-neck'
  | 'left-sleeve'
  | 'right-sleeve';

export type PrintTechnique = 'DTG-Soft' | 'DTF-HighVibrancy' | 'Puff-3D' | 'Screenprint-Distressed';

export interface PlacedSticker {
  id: string;
  url: string; // SVG data URL or image URL
  name: string;
  placement: PlacementLocation;
  posX: number; // -100 to 100
  posY: number; // -100 to 100
  scale: number; // 0.2 to 2.5
  rotation: number; // -180 to 180 deg
  printTechnique: PrintTechnique;
  hasDieCutBorder: boolean;
  borderWidth: number;
  opacity: number;
}

export interface CustomApparelDesign {
  cut: TShirtCutId;
  fit: GarmentFitId;
  material: FabricMaterialId;
  gsm: GSMTier;
  colorHex: string;
  colorName: string;
  stickers: PlacedSticker[];
  quantity: number;
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | '2XL' | '3XL';
}
