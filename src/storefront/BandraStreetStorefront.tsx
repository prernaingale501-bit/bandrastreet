import IMG_HERO from './images/editorial-hero.jpg';
import IMG_SHOP_LOOK from './images/shop-the-look.jpg';
import IMG_W_COAT from './images/cashmere-coat.jpg';
import IMG_W_DRESS from './images/silk-dress.jpg';
import IMG_W_SUIT from './images/wool-suit.jpg';
import IMG_W_KNIT from './images/cashmere-cardigan.jpg';
import IMG_M_TRENCH from './images/gabardine-trench.jpg';
import IMG_M_KNIT from './images/merino-knitwear.jpg';
import IMG_M_SUIT from './images/espresso-blazer.jpg';
import IMG_ACC_BAG from './images/calfskin-bag.jpg';
import IMG_ACC_LOAFER from './images/horsebit-loafers.jpg';
import IMG_ACC_SCARF from './images/silk-scarf.jpg';
import { navigate } from '../routes';
import { SignIn, SignOut, VendorRegistration } from '../api/AccountForms';
import { Session } from '../api/useSession';
import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Heart,
  User,
  ShoppingBag,
  X,
  Plus,
  Minus,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  SlidersHorizontal,
  Grid3X3,
  LayoutGrid,
  ZoomIn,
  Ruler,
  Truck,
  ShieldCheck,
  RotateCcw,
  Menu,
  Star,
  Home,
  Sparkles,
} from 'lucide-react';

// ============================================================================
// TYPES & DATA MODELS
// ============================================================================

type Category = 'Women' | 'Men' | 'Accessories';
type SizeOption = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'One Size';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating';

interface ColorVariant {
  name: string;
  hex: string;
  images: string[];
}

interface ReviewItem {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  verifiedSize?: string;
}

interface Product {
  id: string;
  brand: string;
  title: string;
  subtitle: string;
  category: Category;
  subcategory: string;
  price: number;
  originalPrice?: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  rating: number;
  reviewCount: number;
  sizes: SizeOption[];
  colors: ColorVariant[];
  description: string;
  fabricAndCare: string[];
  fitAndSizing: string[];
  shippingAndReturns: string;
  tags: string[];
  reviews: ReviewItem[];
}

interface CartItem {
  key: string;
  productId: string;
  brand: string;
  title: string;
  price: number;
  image: string;
  size: SizeOption;
  colorName: string;
  colorHex: string;
  quantity: number;
}

interface Hotspot {
  id: string;
  productId: string;
  xPercent: number;
  yPercent: number;
  label: string;
}

interface ToastMessage {
  id: number;
  text: string;
}

// ============================================================================
// EDITORIAL COLLECTIONS
// ============================================================================

// ============================================================================
// BRANDS, CATEGORIES & 12 LUXURY PRODUCTS
// ============================================================================

const BRANDS = [
  'FAUIEX TECHNOLOGIES PRIVATE LIMITED',
  'ATELIER VÉRON',
  'SÉVÉRIN',
  'STUDIO KOTO',
  'MILANO LAB',
  'COMO SILK',
];

const CATEGORY_CARDS = [
  { title: 'Women', subtitle: 'Coats, Silk & Tailoring', filter: 'Women', img: IMG_W_COAT },
  { title: 'Men', subtitle: 'Trench, Merino & Suiting', filter: 'Men', img: IMG_M_TRENCH },
  { title: 'Outerwear', subtitle: 'Cashmere & Gabardine', filter: 'Outerwear', img: IMG_W_KNIT },
  { title: 'Accessories', subtitle: 'Leather Bags & Footwear', filter: 'Accessories', img: IMG_ACC_BAG },
];

const PRODUCTS: Product[] = [
  {
    id: 'mm-01',
    brand: 'FAUIEX TECHNOLOGIES PRIVATE LIMITED',
    title: 'Double-Breasted Cashmere Overcoat',
    subtitle: 'Architectural Tailoring — AW26',
    category: 'Women',
    subcategory: 'Outerwear',
    price: 78500,
    originalPrice: 92000,
    isNew: true,
    isBestSeller: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 42,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Charcoal', hex: '#434341', images: [IMG_W_COAT, IMG_HERO, IMG_W_KNIT] },
      { name: 'Camel', hex: '#B8956A', images: [IMG_HERO, IMG_W_COAT] },
    ],
    description:
      'Cut from heavyweight double-faced Mongolian cashmere in our Milanese atelier, this elongated silhouette features sharp peak lapels, horn buttons, and an unlined hand-finished interior for effortless drape.',
    fabricAndCare: [
      '100% Grade-A Mongolian Cashmere (680 gsm)',
      'Genuine horn buttons from sustainably managed herds',
      'Specialist dry clean only; steam lightly on reverse',
    ],
    fitAndSizing: [
      'Relaxed architectural fit; designed for layering over knitwear',
      'Model is 178 cm / 5\'10" and wears size S',
      'Back length: 122 cm (Size S)',
    ],
    shippingAndReturns:
      'Complimentary express courier delivery on orders above ₹25,000. Returns accepted within 14 days with original garment tags intact.',
    tags: ['cashmere', 'coat', 'outerwear', 'winter'],
    reviews: [
      {
        id: 'r1',
        author: 'Ananya K.',
        city: 'Mumbai',
        rating: 5,
        date: 'Nov 2026',
        verifiedSize: 'S',
        comment: 'The drape of the unlined double-faced cashmere is extraordinary. Worth every rupee.',
      },
      {
        id: 'r2',
        author: 'Rhea S.',
        city: 'New Delhi',
        rating: 5,
        date: 'Oct 2026',
        verifiedSize: 'M',
        comment: 'Tailored shoulders without feeling stiff. Delivered in a canvas garment bag.',
      },
    ],
  },
  {
    id: 'mm-02',
    brand: 'ATELIER VÉRON',
    title: 'Draped Bias-Cut Silk Midi Dress',
    subtitle: 'Evening & Atelier',
    category: 'Women',
    subcategory: 'Dresses',
    price: 42000,
    originalPrice: 52000,
    isNew: false,
    isBestSeller: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 29,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Espresso', hex: '#4A3428', images: [IMG_W_DRESS, IMG_W_SUIT] },
      { name: 'Carbon', hex: '#171717', images: [IMG_W_DRESS, IMG_SHOP_LOOK] },
    ],
    description:
      'Fluidly cut on the bias from heavy mulberry silk satin, skimming the body with an asymmetric draped neckline and clean, raw-edged hem.',
    fabricAndCare: [
      '100% 30-Momme Mulberry Silk Satin',
      'French seams throughout for skin-soft comfort',
      'Cool hand wash or specialist silk dry clean',
    ],
    fitAndSizing: [
      'Fluid bias cut adapts naturally to the silhouette',
      'Model is 176 cm / 5\'9" and wears size XS',
    ],
    shippingAndReturns:
      'Complimentary express courier delivery on orders above ₹25,000. 14-day complimentary return pickup.',
    tags: ['silk', 'dress', 'evening', 'espresso'],
    reviews: [
      {
        id: 'r3',
        author: 'Meera V.',
        city: 'Bengaluru',
        rating: 5,
        date: 'Nov 2026',
        verifiedSize: 'S',
        comment: 'Heavyweight 30-momme silk feels substantial and never clings.',
      },
    ],
  },
  {
    id: 'mm-03',
    brand: 'ATELIER VÉRON',
    title: 'Virgin Wool Sculpted Suit',
    subtitle: 'Atelier Signature',
    category: 'Women',
    subcategory: 'Tailoring',
    price: 64000,
    isNew: true,
    isBestSeller: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 36,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory', hex: '#EFECE4', images: [IMG_W_SUIT, IMG_SHOP_LOOK] },
      { name: 'Carbon', hex: '#171717', images: [IMG_SHOP_LOOK, IMG_W_SUIT] },
    ],
    description:
      'A two-piece study in proportion: single-breasted virgin wool blazer with subtle waist suppression paired with high-waisted wide-leg pleated trousers.',
    fabricAndCare: [
      '100% Super 130s Virgin Wool; 100% Cupro Bemberg lining',
      'Canvas-reinforced shoulder structure',
      'Dry clean only; store on wide cedar hanger',
    ],
    fitAndSizing: [
      'True to size with a full-length wide-leg trouser drape',
      'Model is 177 cm / 5\'9.5" and wears size S',
    ],
    shippingAndReturns:
      'Delivered in a breathable cotton FAUIEX TECHNOLOGIES PRIVATE LIMITED garment bag. 14-day return policy.',
    tags: ['suit', 'blazer', 'trousers', 'ivory', 'tailoring'],
    reviews: [
      {
        id: 'r4',
        author: 'Kavya D.',
        city: 'Mumbai',
        rating: 5,
        date: 'Nov 2026',
        verifiedSize: 'S',
        comment: 'Sharpest ivory tailoring I own. Zero creasing even after a flight.',
      },
    ],
  },
  {
    id: 'mm-04',
    brand: 'STUDIO KOTO',
    title: 'Ribbed Cashmere Belted Cardigan',
    subtitle: 'Knitwear Capsule',
    category: 'Women',
    subcategory: 'Knitwear',
    price: 34500,
    originalPrice: 41000,
    isNew: true,
    isBestSeller: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 18,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Oatmeal', hex: '#D6CCBE', images: [IMG_W_KNIT, IMG_W_COAT] },
      { name: 'Charcoal', hex: '#434341', images: [IMG_W_COAT, IMG_W_KNIT] },
    ],
    description:
      'Knitted in a tactile 5-gauge fisherman rib from brushed Scottish cashmere. Features generous patch pockets, horn buttons, and an optional waist-cinching leather belt.',
    fabricAndCare: [
      '100% Brushed Scottish Cashmere',
      'Detachable vegetable-tanned calfskin belt included',
      'Hand wash cold; dry flat on towel',
    ],
    fitAndSizing: [
      'Intentionally oversized, boxy silhouette',
      'Size down for a closer shoulder fit',
    ],
    shippingAndReturns:
      'Complimentary express courier delivery on orders above ₹25,000.',
    tags: ['cardigan', 'cashmere', 'knitwear', 'oatmeal'],
    reviews: [
      {
        id: 'r5',
        author: 'Tara N.',
        city: 'Pune',
        rating: 5,
        date: 'Oct 2026',
        verifiedSize: 'XS',
        comment: 'Cloud-soft and warm. Love styling it belted over wool skirts.',
      },
    ],
  },
  {
    id: 'mm-05',
    brand: 'MILANO LAB',
    title: 'Technical Gabardine Trench Coat',
    subtitle: 'Men — AW26 Outerwear',
    category: 'Men',
    subcategory: 'Outerwear',
    price: 69000,
    isNew: true,
    isBestSeller: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 51,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Stone', hex: '#CFC6B8', images: [IMG_M_TRENCH, IMG_M_KNIT] },
      { name: 'Espresso', hex: '#4A3428', images: [IMG_M_SUIT, IMG_M_TRENCH] },
    ],
    description:
      'Water-repellent Italian cotton gabardine tailored into a minimalist single-breasted trench with raglan sleeves, concealed placket, and removable self-tie belt.',
    fabricAndCare: [
      '72% Organic Cotton, 28% Technical Polyamide Gabardine',
      'PFC-free water-repellent finish',
      'Dry clean only',
    ],
    fitAndSizing: [
      'Relaxed A-line cut designed to fit over suiting',
      'Model is 186 cm / 6\'1" and wears size M',
    ],
    shippingAndReturns:
      'Complimentary express courier delivery on orders above ₹25,000.',
    tags: ['trench', 'coat', 'men', 'stone'],
    reviews: [
      {
        id: 'r6',
        author: 'Vikram R.',
        city: 'Mumbai',
        rating: 5,
        date: 'Nov 2026',
        verifiedSize: 'M',
        comment: 'Clean raglan sleeve construction and genuinely water-repellent.',
      },
    ],
  },
  {
    id: 'mm-06',
    brand: 'STUDIO KOTO',
    title: 'Boxy Merino Crewneck & Trouser Set',
    subtitle: 'Men — Essentials',
    category: 'Men',
    subcategory: 'Knitwear',
    price: 28500,
    originalPrice: 34000,
    isNew: false,
    isBestSeller: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 33,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Charcoal', hex: '#434341', images: [IMG_M_KNIT, IMG_M_TRENCH] },
      { name: 'Carbon', hex: '#171717', images: [IMG_M_KNIT, IMG_M_SUIT] },
    ],
    description:
      'Lofty extra-fine Australian merino wool crewneck knitted with saddle shoulders and dense ribbed trims, engineered for clean structure without bulk.',
    fabricAndCare: [
      '100% Extra-Fine Australian Merino Wool (19.5 micron)',
      'Linked seams for zero shoulder bulk',
      'Hand wash cold or dry clean',
    ],
    fitAndSizing: [
      'Slightly cropped, boxy torso with dropped shoulder',
      'Model is 185 cm / 6\'1" and wears size L',
    ],
    shippingAndReturns:
      'Complimentary express courier delivery on orders above ₹25,000.',
    tags: ['merino', 'sweater', 'knitwear', 'men'],
    reviews: [
      {
        id: 'r7',
        author: 'Kabir M.',
        city: 'New Delhi',
        rating: 5,
        date: 'Oct 2026',
        verifiedSize: 'L',
        comment: 'Zero pilling after multiple wears. Great boxy proportion.',
      },
    ],
  },
  {
    id: 'mm-07',
    brand: 'MILANO LAB',
    title: 'Unstructured Espresso Wool Blazer',
    subtitle: 'Men — Atelier Tailoring',
    category: 'Men',
    subcategory: 'Tailoring',
    price: 56000,
    isNew: true,
    isBestSeller: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 21,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Espresso', hex: '#4A3428', images: [IMG_M_SUIT, IMG_M_KNIT] },
      { name: 'Stone', hex: '#CFC6B8', images: [IMG_M_TRENCH, IMG_M_SUIT] },
    ],
    description:
      'Soft-shouldered, half-lined jacket cut from brushed hopsack virgin wool. Features patch pockets, notched lapels, and horn buttons for relaxed formalwear.',
    fabricAndCare: [
      '100% Biella Virgin Wool Hopsack',
      'Half-lined in breathable Japanese Cupro',
      'Specialist dry clean only',
    ],
    fitAndSizing: [
      'Relaxed contemporary tailoring; true to size',
      'Model is 187 cm / 6\'1.5" and wears size M',
    ],
    shippingAndReturns:
      'Delivered in a FAUIEX TECHNOLOGIES PRIVATE LIMITED cotton garment cover. 14-day returns.',
    tags: ['blazer', 'suit', 'men', 'espresso', 'wool'],
    reviews: [
      {
        id: 'r8',
        author: 'Arjun P.',
        city: 'Hyderabad',
        rating: 5,
        date: 'Nov 2026',
        verifiedSize: 'M',
        comment: 'Breathable enough for Mumbai evenings yet holds its lapel roll.',
      },
    ],
  },
  {
    id: 'mm-08',
    brand: 'SÉVÉRIN',
    title: 'Structured Calfskin Crossbody Bag',
    subtitle: 'Leather Goods',
    category: 'Accessories',
    subcategory: 'Bags',
    price: 48000,
    isNew: true,
    isBestSeller: true,
    isFeatured: true,
    rating: 5.0,
    reviewCount: 47,
    sizes: ['One Size'],
    colors: [
      { name: 'Espresso', hex: '#4A3428', images: [IMG_ACC_BAG, IMG_SHOP_LOOK] },
      { name: 'Carbon', hex: '#171717', images: [IMG_SHOP_LOOK, IMG_ACC_BAG] },
    ],
    description:
      'Handcrafted in Florence from full-grain vegetable-tanned box calfskin with custom brushed brass clasp hardware, suede-lined interior, and adjustable shoulder strap.',
    fabricAndCare: [
      '100% Full-Grain Italian Box Calfskin',
      'Solid brushed brass hardware; suede interior',
      'Store in supplied dust bag away from direct sunlight',
    ],
    fitAndSizing: [
      'Dimensions: 24 cm (W) × 18 cm (H) × 7 cm (D)',
      'Adjustable strap drop: 44–54 cm',
    ],
    shippingAndReturns:
      'Ships in signature archival presentation box with dust bag.',
    tags: ['bag', 'leather', 'crossbody', 'accessories'],
    reviews: [
      {
        id: 'r9',
        author: 'Nisha T.',
        city: 'Mumbai',
        rating: 5,
        date: 'Nov 2026',
        comment: 'The brushed brass clasp and suede lining feel genuinely heirloom-grade.',
      },
    ],
  },
  {
    id: 'mm-09',
    brand: 'SÉVÉRIN',
    title: 'Box-Calfskin Horsebit Loafers',
    subtitle: 'Footwear — Atelier',
    category: 'Accessories',
    subcategory: 'Footwear',
    price: 36000,
    originalPrice: 42000,
    isNew: true,
    isBestSeller: true,
    isFeatured: false,
    rating: 4.9,
    reviewCount: 38,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Carbon', hex: '#171717', images: [IMG_ACC_LOAFER, IMG_M_KNIT] },
      { name: 'Espresso', hex: '#4A3428', images: [IMG_ACC_LOAFER, IMG_W_KNIT] },
    ],
    description:
      'Blake-stitched dress loafers crafted from mirror-buffed black box calfskin with an understated aged brass horsebit detail and stacked leather sole.',
    fabricAndCare: [
      'Upper: 100% French Box Calfskin; Sole: 100% Cuoio Leather',
      'Blake-welted construction for resoleability',
      'Condition with neutral wax cream; use cedar shoe trees',
    ],
    fitAndSizing: [
      'Sizes map to EU: S (38–39), M (40–41), L (42–43), XL (44–45)',
      'True to Italian sizing',
    ],
    shippingAndReturns:
      'Includes individual cotton travel shoe bags and horn shoehorn.',
    tags: ['loafers', 'shoes', 'footwear', 'leather'],
    reviews: [
      {
        id: 'r10',
        author: 'Rohan G.',
        city: 'Bengaluru',
        rating: 5,
        date: 'Oct 2026',
        verifiedSize: 'L',
        comment: 'Comfortable from day one. The leather sole finish is immaculate.',
      },
    ],
  },
  {
    id: 'mm-10',
    brand: 'COMO SILK',
    title: 'Geometric Silk Twill Scarf',
    subtitle: 'Silk & Eyewear',
    category: 'Accessories',
    subcategory: 'Small Goods',
    price: 16500,
    originalPrice: 21000,
    isNew: false,
    isBestSeller: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 24,
    sizes: ['One Size'],
    colors: [
      { name: 'Ivory / Espresso', hex: '#EFECE4', images: [IMG_ACC_SCARF, IMG_W_DRESS] },
    ],
    description:
      '90 × 90 cm carré printed in Como on 18-momme silk twill, featuring architectural linework in espresso and alabaster with hand-rolled edges.',
    fabricAndCare: [
      '100% Como Silk Twill (18 Momme)',
      'Hand-rolled roulotté edges',
      'Specialist dry clean only',
    ],
    fitAndSizing: ['Dimensions: 90 cm × 90 cm'],
    shippingAndReturns: 'Ships in FAUIEX TECHNOLOGIES PRIVATE LIMITED archival gift box.',
    tags: ['scarf', 'silk', 'accessories'],
    reviews: [
      {
        id: 'r11',
        author: 'Sana L.',
        city: 'New Delhi',
        rating: 5,
        date: 'Oct 2026',
        comment: 'Crisp hand-rolled edges and timeless ivory/espresso geometry.',
      },
    ],
  },
  {
    id: 'mm-11',
    brand: 'FAUIEX TECHNOLOGIES PRIVATE LIMITED',
    title: 'Pleated Ivory Wide-Leg Trousers',
    subtitle: 'Shop the Look — AW26',
    category: 'Women',
    subcategory: 'Tailoring',
    price: 23000,
    isNew: true,
    isBestSeller: true,
    isFeatured: false,
    rating: 4.9,
    reviewCount: 45,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Ivory', hex: '#EFECE4', images: [IMG_SHOP_LOOK, IMG_W_SUIT] },
      { name: 'Charcoal', hex: '#434341', images: [IMG_W_COAT, IMG_SHOP_LOOK] },
    ],
    description:
      'High-rise double-pleated trousers cut from fluid virgin wool gabardine with an elongated puddle hem and concealed horn-button closure.',
    fabricAndCare: [
      '100% Virgin Wool Gabardine',
      'Half-lined to the knee in silk-touch viscose',
      'Dry clean only',
    ],
    fitAndSizing: [
      'High-waisted with generous wide-leg volume',
      'Inseam: 83 cm (Size S)',
    ],
    shippingAndReturns: '14-day complimentary return pickup.',
    tags: ['trousers', 'ivory', 'women', 'tailoring'],
    reviews: [
      {
        id: 'r12',
        author: 'Diya C.',
        city: 'Mumbai',
        rating: 5,
        date: 'Nov 2026',
        verifiedSize: 'S',
        comment: 'Half-lined so it is never sheer. Elongates the leg beautifully.',
      },
    ],
  },
  {
    id: 'mm-12',
    brand: 'COMO SILK',
    title: 'Sculptural Brushed Brass Cuff',
    subtitle: 'Objet & Jewelry',
    category: 'Accessories',
    subcategory: 'Jewelry',
    price: 19500,
    isNew: true,
    isBestSeller: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 15,
    sizes: ['One Size'],
    colors: [
      { name: 'Brushed Brass', hex: '#B89B72', images: [IMG_ACC_BAG, IMG_ACC_SCARF] },
    ],
    description:
      'Hand-forged solid brass cuff with organic hammered contours and a warm satin patina that deepens gracefully with wear.',
    fabricAndCare: [
      '100% Solid Brushed Brass (hypoallergenic lacquer-free finish)',
      'Polish gently with included untreated cloth',
    ],
    fitAndSizing: [
      'Open-back architectural cuff; gently adjustable wrist fit',
      'Width: 4.2 cm',
    ],
    shippingAndReturns: 'Presented in suede-lined travertine-tone box.',
    tags: ['jewelry', 'cuff', 'brass', 'accessories'],
    reviews: [
      {
        id: 'r13',
        author: 'Zoya A.',
        city: 'Mumbai',
        rating: 5,
        date: 'Nov 2026',
        comment: 'Sculptural weight on the wrist without feeling heavy.',
      },
    ],
  },
];

const LOOK_HOTSPOTS: Hotspot[] = [
  { id: 'hs-blazer', productId: 'mm-03', xPercent: 48, yPercent: 31, label: 'Sculpted Wool Blazer' },
  { id: 'hs-bag', productId: 'mm-08', xPercent: 44, yPercent: 45, label: 'Calfskin Crossbody Bag' },
  { id: 'hs-trousers', productId: 'mm-11', xPercent: 47, yPercent: 66, label: 'Pleated Wide-Leg Trousers' },
];

const navigationCategories = ['New Arrivals', 'Women', 'Men', 'Accessories'];
const categories = [...navigationCategories, 'Clothing', 'Outerwear', 'Footwear', 'Beauty'];
const matchesCategory = (product: Product, category: string) => {
  switch (category) {
    case 'All': return true;
    case 'New Arrivals': return Boolean(product.isNew);
    case 'Bestsellers': return Boolean(product.isBestSeller);
    case 'Clothing': return product.category === 'Women' || product.category === 'Men';
    case 'Footwear':
    case 'Outerwear': return product.subcategory === category;
    default: return product.category === category;
  }
};

function matchesSearch(product: Product, query: string) {
  const searchable = [
    product.title, product.brand, product.category, product.subcategory, ...product.tags,
  ].join(' ').toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every((term) => searchable.includes(term));
}

function readSavedList<T>(key: string | null): T[] {
  if (!key) return [];
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function useSavedList<T>(name: string, customerId?: number) {
  const key = customerId === undefined ? null : `bandra-street-${name}-customer-${customerId}`;
  const [saved, setSaved] = useState(() => ({ key, items: readSavedList<T>(key) }));
  if (saved.key !== key) setSaved({ key, items: readSavedList<T>(key) });

  useEffect(() => {
    if (!key || saved.key !== key) return;
    try {
      localStorage.setItem(key, JSON.stringify(saved.items));
    } catch {
      // The list remains usable in this tab when storage is unavailable.
    }
  }, [key, saved]);

  const setItems = (update: (items: T[]) => T[]) => {
    if (key) setSaved((current) => current.key === key ? { key, items: update(current.items) } : current);
  };
  return [saved.key === key ? saved.items : [], setItems] as const;
}

function cartItem(product: Product, size: SizeOption, color: ColorVariant, quantity: number): CartItem {
  return {
    key: JSON.stringify([product.id, size, color.name]),
    productId: product.id,
    brand: product.brand,
    title: product.title,
    price: product.price,
    image: color.images[0],
    size,
    colorName: color.name,
    colorHex: color.hex,
    quantity,
  };
}

type SavedCartItem = Pick<CartItem, 'productId' | 'size' | 'colorName' | 'quantity'>;

function saveCart(items: CartItem[]): SavedCartItem[] {
  return items.map(({ productId, size, colorName, quantity }) => ({ productId, size, colorName, quantity }));
}

function restoreCart(items: SavedCartItem[]) {
  return items.flatMap<CartItem>((item) => {
    if (!item || !Number.isSafeInteger(item.quantity) || item.quantity < 1) return [];
    const product = PRODUCTS.find((product) => product.id === item.productId);
    const color = product?.colors.find((color) => color.name === item.colorName);
    if (!product || !color || !product.sizes.includes(item.size)) return [];
    return [cartItem(product, item.size, color, item.quantity)];
  });
}

const formatINR = (amount: number) => '₹' + amount.toLocaleString('en-IN');
const calcDiscountPct = (price: number, original?: number) =>
  original && original > price ? Math.round(((original - price) / original) * 100) : 0;

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App({ route, session, openApplication, onCloseApplication }: {
  route: string;
  session: Session;
  openApplication: boolean;
  onCloseApplication: () => void;
}) {
  // Navigation & View State
  const [path, queryString] = route.split('?');
  const params = new URLSearchParams(queryString);
  const product = path.startsWith('/product/') ? PRODUCTS.find((item) => item.id === path.slice(9)) : undefined;
  const store = path === '/store' ? params.get('brand') : null;
  const view = path === '/' ? 'home' : path === '/shop' || store ? 'shop'
    : product ? 'product' : path === '/lookbook' ? 'lookbook'
    : path === '/checkout' ? 'checkout' : 'missing';
  const [megaMenuCat, setMegaMenuCat] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Overlays & Drawers
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [shoppingSignIn, setShoppingSignIn] = useState(false);
  const [vendorApplicationOpen, setVendorApplicationOpen] = useState(false);
  const authUser = session.user;
  useEffect(() => {
    if (session.expired && !openApplication) {
      setBagOpen(false);
      setWishlistOpen(false);
      setAccountOpen(true);
    }
  }, [session.expired, openApplication]);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Homepage Tabs & Interactive State
  const [homeTab, setHomeTab] = useState<'new' | 'bestsellers'>('new');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>('hs-bag');
  const [hotspotSize, setHotspotSize] = useState<SizeOption>('S');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Catalog Filters
  const requestedCategory = params.get('category');
  const filterCategory = requestedCategory && [...categories, 'Bestsellers'].includes(requestedCategory) ? requestedCategory : 'All';
  const filterBrand = store || params.get('brand');
  const [filterSize, setFilterSize] = useState<SizeOption | null>(null);
  const [filterColor, setFilterColor] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState<number>(85000);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const searchQuery = params.get('q') ?? '';
  const [searchDraft, setSearchDraft] = useState('');
  const [collectionSearch, setCollectionSearch] = useState(searchQuery);
  useEffect(() => setCollectionSearch(searchQuery), [route, searchQuery]);
  const [savedCart, setCart] = useSavedList<SavedCartItem>('cart-v1', authUser?.id);
  const cart = useMemo(() => restoreCart(savedCart), [savedCart]);
  const [savedWishlist, setWishlist] = useSavedList<string>('wishlist-v1', authUser?.id);
  const wishlist = useMemo(() => savedWishlist.filter((id) => PRODUCTS.some((item) => item.id === id)), [savedWishlist]);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // PDP State
  const [pdpColorIdx, setPdpColorIdx] = useState(0);
  const [pdpImageIdx, setPdpImageIdx] = useState(0);
  const [pdpSize, setPdpSize] = useState<SizeOption>('S');
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>('description');
  // Helpers
  const showToast = (text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  useEffect(() => {
    setPdpSize(product?.sizes[0] ?? 'S');
    setPdpColorIdx(0);
    setPdpImageIdx(0);
    setOpenAccordion('description');
  }, [product]);

  const shopRoute = (category: string, brand: string | null, query: string) => {
    const next = new URLSearchParams();
    if (category !== 'All') next.set('category', category);
    if (brand) next.set('brand', brand);
    if (query.trim()) next.set('q', query.trim());
    return '/shop' + (next.size ? '?' + next : '');
  };

  const navigateToShop = (category = 'All', brand: string | null = null, query = '') => {
    setCollectionSearch(query);
    setFilterSize(null);
    setFilterColor(null);
    setMaxPrice(85000);
    setMegaMenuCat(null);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    navigate(shopRoute(category, brand, query));
  };

  const navigateToProduct = (id: string) => {
    setSearchOpen(false);
    setMegaMenuCat(null);
    navigate('/product/' + id);
  };

  const navigateHome = () => {
    setMegaMenuCat(null);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    navigate('/');
  };

  const modalOpen = (authUser && (bagOpen || wishlistOpen)) || accountOpen || mobileMenuOpen || mobileFilterOpen ||
    sizeGuideOpen || Boolean(lightboxImg) || vendorApplicationOpen || openApplication;
  useEffect(() => {
    if (!modalOpen) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    const dialogs = document.querySelectorAll<HTMLElement>('[aria-modal="true"]');
    const dialog = dialogs[dialogs.length - 1];
    if (!dialog) return;
    const controls = () => Array.from(dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
    )).filter((item) => item.getClientRects().length > 0);
    document.body.style.overflow = 'hidden';
    controls()[0]?.focus({ preventScroll: true });
    const containTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const fields = controls();
      const target = document.activeElement;
      const first = fields[0];
      const last = fields[fields.length - 1];
      if (!dialog.contains(target) || (event.shiftKey ? target === first : target === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', containTab);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', containTab);
      if (previous instanceof HTMLElement && document.contains(previous)) previous.focus({ preventScroll: true });
    };
  }, [modalOpen, bagOpen, wishlistOpen, accountOpen, mobileMenuOpen, mobileFilterOpen, sizeGuideOpen, lightboxImg, vendorApplicationOpen, openApplication]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setSearchOpen(false);
      setMegaMenuCat(null);
      setMobileMenuOpen(false);
      setMobileFilterOpen(false);
      setBagOpen(false);
      setWishlistOpen(false);
      setAccountOpen(false);
      setSizeGuideOpen(false);
      setLightboxImg(null);
      setVendorApplicationOpen(false);
      if (openApplication) onCloseApplication();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [openApplication, onCloseApplication]);

  const requireCustomer = () => {
    if (authUser) return true;
    setShoppingSignIn(true);
    setSearchOpen(false);
    setAccountOpen(true);
    return false;
  };

  const openBag = () => {
    if (requireCustomer()) setBagOpen(true);
  };

  const openWishlist = () => {
    if (requireCustomer()) setWishlistOpen(true);
  };

  const addToCart = (product: Product, size: SizeOption, colorIdx = 0) => {
    if (!requireCustomer()) return;
    const color = product.colors[colorIdx] || product.colors[0];
    if (!product.sizes.includes(size)) return;
    const item = cartItem(product, size, color, 1);
    setCart((prev) => {
      const current = restoreCart(prev);
      const existing = current.find((row) => row.key === item.key);
      return saveCart(existing
        ? current.map((row) => row.key === item.key ? { ...row, quantity: row.quantity + 1 } : row)
        : [...current, item]);
    });
    showToast(`Added ${product.title} (${size}) to Bag`);
    setBagOpen(true);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      saveCart(restoreCart(prev)
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0))
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => saveCart(restoreCart(prev).filter((item) => item.key !== key)));
  };

  const toggleWishlist = (productId: string) => {
    if (!requireCustomer()) return;
    showToast(wishlist.includes(productId) ? 'Removed from Wishlist' : 'Saved to Wishlist');
    setWishlist((prev) => prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]);
  };

  const bagCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = appliedPromo === 'WELCOME15' ? Math.round(subtotal * 0.15) : 0;

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (!matchesCategory(p, filterCategory)) return false;
      if (filterBrand && p.brand !== filterBrand) return false;
      if (filterSize && !p.sizes.includes(filterSize)) return false;
      if (filterColor && !p.colors.some((c) => c.name === filterColor)) return false;
      if (p.price > maxPrice) return false;
      return matchesSearch(p, collectionSearch);
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });
  }, [filterCategory, filterBrand, filterSize, filterColor, maxPrice, collectionSearch, sortBy]);

  const liveSearchResults = useMemo(() => {
    if (!searchDraft.trim()) return [];
    return PRODUCTS.filter((item) => matchesSearch(item, searchDraft)).slice(0, 4);
  }, [searchDraft]);

  const activeProduct = product ?? PRODUCTS[0];
  const activeColor = activeProduct.colors[pdpColorIdx] || activeProduct.colors[0];
  const activeGallery = activeColor.images;
  const activeMainImg = activeGallery[pdpImageIdx] || activeGallery[0];
  const activeReviews = activeProduct.reviews;

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    PRODUCTS.forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)));
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, []);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'WELCOME15') {
      setAppliedPromo('WELCOME15');
      setPromoError('');
      showToast('15% discount included in your estimate');
    } else {
      setPromoError('Code unavailable in this preview. Try WELCOME15.');
    }
  };

  const resetAllFilters = () => {
    setSortBy('featured');
    navigateToShop(store ? 'All' : filterCategory, store);
  };

  // ============================================================================
  // SHARED FILTER SIDEBAR CONTENT (Desktop + Mobile Drawer)
  // ============================================================================
  const renderFilterControls = () => (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted mb-3">
          Category
        </p>
        <div className="space-y-2">
          {['All', ...categories].map((c) => (
            <button
              key={c}
              onClick={() => navigate(shopRoute(c, filterBrand, collectionSearch))}
              className={`block w-full text-left font-sans-ed text-[11px] uppercase tracking-[0.12em] py-1 transition-colors ${
                filterCategory === c
                  ? 'text-brand-primary font-semibold'
                  : 'text-brand-ink hover:text-brand-muted'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted mb-3">
          Atelier / Brand
        </p>
        <div className="space-y-2">
          {BRANDS.map((brand) => (
            <button
              key={brand}
              onClick={() => navigate(shopRoute(filterCategory, filterBrand === brand ? null : brand, collectionSearch))}
              className={`block w-full text-left font-sans-ed text-[11px] uppercase tracking-[0.1em] py-1 transition-colors ${
                filterBrand === brand
                  ? 'text-brand-primary font-semibold'
                  : 'text-brand-ink hover:text-brand-muted'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* Size Pills */}
      <div>
        <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted mb-3">
          Size
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(['XS', 'S', 'M', 'L', 'XL', 'One Size'] as SizeOption[]).map((sz) => (
            <button
              key={sz}
              onClick={() => setFilterSize(filterSize === sz ? null : sz)}
              className={`px-3 py-1.5 font-sans-ed text-[10px] uppercase tracking-[0.1em] border transition-colors ${
                filterSize === sz
                  ? 'bg-brand-primary text-brand-white border-brand-primary'
                  : 'border-brand-border text-brand-ink hover:border-brand-primary-hover'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Color Swatches */}
      <div>
        <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted mb-3">
          Color {filterColor ? `— ${filterColor}` : ''}
        </p>
        <div className="flex flex-wrap gap-2.5">
          {allColors.map((c) => (
            <button
              key={c.name}
              onClick={() => setFilterColor(filterColor === c.name ? null : c.name)}
              title={c.name}
              className={`w-6 h-6 border transition-transform ${
                filterColor === c.name
                  ? 'border-brand-accent ring-1 ring-brand-accent ring-offset-2 ring-offset-brand-surface'
                  : 'border-brand-border'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      {/* Price Slider */}
      <div>
        <div className="flex justify-between font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted mb-3">
          <span>Max Price</span>
          <span className="text-brand-ink">{formatINR(maxPrice)}</span>
        </div>
        <input
          type="range"
          aria-label="Maximum price"
          min={15000}
          max={85000}
          step={2500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-brand-primary cursor-pointer"
        />
      </div>

      <button
        onClick={resetAllFilters}
        className="w-full py-2.5 border border-brand-primary font-sans-ed text-[11px] uppercase tracking-[0.12em] hover:bg-brand-primary-hover hover:text-brand-ink transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-brand-bg text-brand-ink selection:bg-brand-primary selection:text-brand-white flex flex-col pb-14 md:pb-0">
      {/* ==================================================================== */}
      {/* 2. PREMIUM STICKY HEADER & MEGA-MENU                                 */}
      {/* ==================================================================== */}
      <header
        className="sticky top-0 z-40 bg-brand-primary backdrop-blur-md border-b border-brand-primary-hover"
        onMouseLeave={() => setMegaMenuCat(null)}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 min-h-16 flex items-center justify-between gap-2">
          {/* Left: Category Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-7 font-sans-ed text-[11px] uppercase tracking-[0.12em]">
            {navigationCategories.map((cat) => (
              <button
                key={cat}
                onMouseEnter={() => !searchOpen && setMegaMenuCat(cat)}
                onClick={() => navigateToShop(cat)}
                className={`py-5 border-b-2 transition-colors ${
                  view === 'shop' && filterCategory === cat
                    ? 'border-brand-accent text-brand-white'
                    : 'border-transparent text-brand-white hover:text-brand-secondary'
                }`}
              >
                {cat}
              </button>
            ))}
            <button
              onMouseEnter={() => setMegaMenuCat(null)}
              onClick={() => {
                setSearchOpen(false);
                navigate('/lookbook');
              }}
              className={`py-5 border-b-2 transition-colors ${
                view === 'lookbook'
                  ? 'border-brand-accent text-brand-white'
                  : 'border-transparent text-brand-white hover:text-brand-secondary'
              }`}
            >
              Lookbook
            </button>
          </nav>

          {/* Mobile Menu Trigger */}
          <button
            className="lg:hidden p-2 -ml-2 text-brand-white"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Center: Brand Wordmark */}
          <button
            onClick={navigateHome}
            className="font-serif-ed text-xl sm:text-[27px] tracking-[0.10em] sm:tracking-[0.16em] uppercase font-normal text-brand-white whitespace-nowrap"
          >
            FAUIEX TECHNOLOGIES PRIVATE LIMITED
          </button>

          {/* Right: Search, Account, Wishlist, Bag */}
          <div className="flex items-center gap-3 sm:gap-6">
            <button
              onClick={() => { setSearchDraft(searchQuery); setMegaMenuCat(null); setSearchOpen(!searchOpen); }}
              className="flex items-center gap-1.5 text-brand-white hover:text-brand-secondary transition-colors"
              aria-label="Search"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.5]" />
              <span className="hidden xl:inline font-sans-ed text-[11px] uppercase tracking-[0.12em]">
                Search
              </span>
            </button>

            <button
              onClick={() => { setShoppingSignIn(false); setAccountOpen(true); }}
              className="text-brand-white hover:text-brand-secondary transition-colors"
              aria-label="Account"
            >
              <User className="w-[18px] h-[18px] stroke-[1.5]" />
            </button>

            <button
              onClick={openWishlist}
              className="hidden min-[360px]:block relative text-brand-white hover:text-brand-secondary transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 bg-brand-primary text-brand-white font-sans-ed text-[9px] flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={openBag}
              className="hidden min-[360px]:flex relative items-center gap-1.5 text-brand-white hover:text-brand-secondary transition-colors"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
              <span className="hidden sm:inline font-sans-ed text-[11px] uppercase tracking-[0.12em]">
                Bag ({bagCount})
              </span>
            </button>
          </div>
        </div>

        {/* Hover Mega-Menu */}
        {megaMenuCat && (
          <div className="hidden lg:block absolute left-0 right-0 top-16 bg-brand-surface border-b border-brand-border shadow-sm">
            <div className="max-w-[1600px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              <div className="col-span-3 space-y-4">
                <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted">
                  {megaMenuCat} — Featured
                </p>
                <ul className="space-y-2.5 font-serif-ed text-xl">
                  <li>
                    <button onClick={() => navigateToShop(megaMenuCat)} className="hover:text-brand-primary">
                      Shop {megaMenuCat}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => navigateToShop('All')}
                      className="hover:text-brand-primary transition-colors"
                    >
                      View Full Marketplace
                    </button>
                  </li>
                </ul>
              </div>
              <div className="col-span-9 grid grid-cols-3 gap-6">
                {PRODUCTS.filter((p) =>
                  matchesCategory(p, megaMenuCat)
                )
                  .slice(0, 3)
                  .map((p) => (
                    <button
                      key={p.id}
                      onClick={() => navigateToProduct(p.id)}
                      className="group text-left flex gap-4 items-center border border-brand-border p-3 hover:border-brand-primary-hover transition-colors"
                    >
                      <div className="w-20 aspect-[3/4] overflow-hidden bg-brand-bg shrink-0">
                        <img
                          src={p.colors[0].images[0]}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div>
                        <p className="font-sans-ed text-[9px] uppercase tracking-[0.14em] text-brand-primary">
                          {p.brand}
                        </p>
                        <p className="font-sans-ed text-[11px] uppercase tracking-[0.1em] text-brand-ink mt-0.5">
                          {p.title}
                        </p>
                        <p className="font-sans-ed text-[11px] text-brand-muted mt-1">
                          {formatINR(p.price)}
                        </p>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Live Search Overlay */}
        {searchOpen && (
          <div className="border-t border-brand-border bg-brand-surface">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-6 max-h-[65dvh] overflow-y-auto">
              <form onSubmit={(event) => {
                  event.preventDefault();
                  navigateToShop('All', null, searchDraft);
                }}
                className="flex items-center gap-2 sm:gap-4 border-b border-brand-primary pb-3">
                <Search className="w-4 h-4 text-brand-muted" />
                <input
                  type="text"
                  autoFocus
                  aria-label="Search the catalog"
                  value={searchDraft}
                  onChange={(e) => setSearchDraft(e.target.value)}
                  placeholder="SEARCH BRANDS, CASHMERE, SILK, TRENCH, LOAFERS..."
                  className="w-full bg-transparent font-sans-ed text-[12px] uppercase tracking-[0.12em] focus:outline-none placeholder:text-brand-muted"
                />
                <button type="submit" className="text-xs underline">Search</button>
                <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search">
                  <X className="w-4 h-4" />
                </button>
              </form>
              {searchDraft.trim() && (liveSearchResults.length ? (
                <ul className="divide-y divide-brand-border pt-2">
                  {liveSearchResults.map((product) => (
                    <li key={product.id}>
                      <button
                        onClick={() => navigateToProduct(product.id)}
                        className="flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-left text-sm hover:text-brand-primary hover:underline"
                      >
                        <span>{product.title}</span>
                        <span className="text-xs text-brand-muted">{product.brand}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-4 text-sm" role="status">No matches found.</p>)}
            </div>
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* MAIN ROUTER                                                          */}
      {/* ==================================================================== */}
      <main className="flex-1" id="main-content">
        {/* ------------------------------------------------------------------ */}
        {/* HOMEPAGE                                                          */}
        {/* ------------------------------------------------------------------ */}
        {view === 'home' && (
          <div>
            {/* 3. Large Full-Width Editorial Fashion Hero */}
            <section className="relative h-[82vh] min-h-[520px] w-full overflow-hidden border-b border-brand-border">
              <img
                src={IMG_HERO}
                alt="FAUIEX TECHNOLOGIES PRIVATE LIMITED Autumn Winter 26 Campaign"
                className="absolute inset-0 w-full h-full object-cover object-center animate-hero-zoom"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/70 via-brand-primary/15 to-transparent" />
              <div className="relative z-10 h-full max-w-[1600px] mx-auto px-6 sm:px-12 pb-14 sm:pb-20 flex flex-col justify-end items-start text-brand-white">
                <p className="font-sans-ed text-[11px] uppercase tracking-[0.18em] mb-3 text-brand-secondary">
                  Autumn / Winter ’26 — Global Luxury Marketplace
                </p>
                <h1 className="font-serif-ed text-4xl sm:text-6xl lg:text-7xl font-light tracking-[-0.02em] leading-[1.02] max-w-3xl mb-7">
                  Architectural Silence, Draped in Cashmere.
                </h1>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigateToShop('All')}
                    className="border border-brand-white bg-brand-primary/40 backdrop-blur-sm hover:bg-brand-surface hover:text-brand-primary transition-colors duration-300 px-8 py-4 font-sans-ed text-[11px] uppercase tracking-[0.14em]"
                  >
                    Explore Autumn/Winter '26
                  </button>
                  <button
                    onClick={() => navigate('/lookbook')}
                    className="border border-brand-white/60 hover:border-brand-accent hover:text-brand-secondary transition-colors duration-300 px-8 py-4 font-sans-ed text-[11px] uppercase tracking-[0.14em]"
                  >
                    View Lookbook
                  </button>
                </div>
              </div>
            </section>

            {/* 4. Category Cards with Lifestyle Images */}
            <section className="max-w-[1600px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <p className="font-sans-ed text-[11px] uppercase tracking-[0.14em] text-brand-muted mb-1">
                    Shop By Department
                  </p>
                  <h2 className="font-serif-ed text-3xl sm:text-4xl font-light">
                    Curated Categories
                  </h2>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {CATEGORY_CARDS.map((cat) => (
                  <button
                    key={cat.title}
                    onClick={() => navigateToShop(cat.filter)}
                    className="group relative aspect-[3/4] overflow-hidden border border-brand-border text-left bg-brand-bg"
                  >
                    <img
                      src={cat.img}
                      alt={cat.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/75 via-transparent to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6 text-brand-white">
                      <h3 className="font-serif-ed text-2xl sm:text-3xl font-light">{cat.title}</h3>
                      <p className="font-sans-ed text-[10px] uppercase tracking-[0.12em] text-brand-white/80 mt-1 flex items-center gap-1.5">
                        {cat.subtitle} <ArrowRight className="w-3 h-3" />
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* 5. Trending Products Section */}
            <section className="bg-brand-bg border-y border-brand-border">
              <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="font-sans-ed text-[11px] uppercase tracking-[0.14em] text-brand-primary mb-1">
                      Most Coveted
                    </p>
                    <h2 className="font-serif-ed text-3xl sm:text-5xl font-light">
                      Trending Now
                    </h2>
                  </div>
                  <button
                    onClick={() => navigateToShop('All')}
                    className="inline-flex items-center gap-2 font-sans-ed text-[11px] uppercase tracking-[0.12em] border-b border-brand-primary pb-1 hover:text-brand-primary hover:border-brand-accent self-start sm:self-auto"
                  >
                    Shop All Trending <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  {PRODUCTS.filter((p) => p.isFeatured)
                    .slice(0, 4)
                    .map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isWishlisted={wishlist.includes(product.id)}
                        onToggleWishlist={toggleWishlist}
                        onSelect={navigateToProduct}
                        onQuickAdd={(p, size) => addToCart(p, size)}
                      />
                    ))}
                </div>
              </div>
            </section>

            {/* 6. New Arrivals & Best Sellers (Tabbed Section) */}
            <section className="max-w-[1600px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 pb-4 border-b border-brand-border">
                <div className="flex items-center gap-8">
                  <button
                    onClick={() => setHomeTab('new')}
                    className={`font-serif-ed text-2xl sm:text-4xl font-light pb-2 border-b-2 transition-colors ${
                      homeTab === 'new'
                        ? 'border-brand-accent text-brand-ink'
                        : 'border-transparent text-brand-muted hover:text-brand-primary'
                    }`}
                  >
                    New Arrivals
                  </button>
                  <button
                    onClick={() => setHomeTab('bestsellers')}
                    className={`font-serif-ed text-2xl sm:text-4xl font-light pb-2 border-b-2 transition-colors ${
                      homeTab === 'bestsellers'
                        ? 'border-brand-accent text-brand-ink'
                        : 'border-transparent text-brand-muted hover:text-brand-primary'
                    }`}
                  >
                    Best Sellers
                  </button>
                </div>
                <button
                  onClick={() => navigateToShop(homeTab === 'new' ? 'New Arrivals' : 'Bestsellers')}
                  className="font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted hover:text-brand-primary flex items-center gap-1.5"
                >
                  Explore Full Edit <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {PRODUCTS.filter((p) => (homeTab === 'new' ? p.isNew : p.isBestSeller))
                  .slice(0, 4)
                  .map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isWishlisted={wishlist.includes(product.id)}
                      onToggleWishlist={toggleWishlist}
                      onSelect={navigateToProduct}
                      onQuickAdd={(p, size) => addToCart(p, size)}
                    />
                  ))}
              </div>
            </section>

            {/* 7. Promotional Campaign Banners + Interactive Shop-the-Look */}
            <section className="bg-brand-bg border-y border-brand-border">
              <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-14">
                {/* Promotional Split Campaign */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative aspect-[16/10] overflow-hidden border border-brand-border bg-brand-primary text-brand-white flex items-end p-8">
                    <img
                      src={IMG_W_DRESS}
                      alt="Atelier Archive Sale"
                      className="absolute inset-0 w-full h-full object-cover opacity-70"
                    />
                    <div className="relative z-10 max-w-md">
                      <span className="inline-block px-2.5 py-1 bg-brand-primary text-brand-white font-sans-ed text-[10px] uppercase tracking-[0.14em] mb-3">
                        Private Archive Offer
                      </span>
                      <h3 className="font-serif-ed text-3xl sm:text-4xl font-light mb-3">
                        Up to 20% Off Silk &amp; Knitwear
                      </h3>
                      <button
                        onClick={() => navigateToShop('Women')}
                        className="px-6 py-3 bg-brand-surface text-brand-ink font-sans-ed text-[11px] uppercase tracking-[0.12em] hover:bg-brand-primary-hover hover:text-brand-ink transition-colors"
                      >
                        Shop Women's Edit
                      </button>
                    </div>
                  </div>

                  <div className="relative aspect-[16/10] overflow-hidden border border-brand-border bg-brand-primary text-brand-white flex items-end p-8">
                    <img
                      src={IMG_ACC_SCARF}
                      alt="Complimentary Gift Packaging"
                      className="absolute inset-0 w-full h-full object-cover opacity-70"
                    />
                    <div className="relative z-10 max-w-md">
                      <span className="inline-block px-2.5 py-1 bg-brand-primary border border-brand-white/40 text-brand-white font-sans-ed text-[10px] uppercase tracking-[0.14em] mb-3">
                        New Season Privilege
                      </span>
                      <h3 className="font-serif-ed text-3xl sm:text-4xl font-light mb-3">
                        15% Off First Order — WELCOME15
                      </h3>
                      <button
                        onClick={() => navigateToShop('Accessories')}
                        className="px-6 py-3 bg-brand-surface text-brand-ink font-sans-ed text-[11px] uppercase tracking-[0.12em] hover:bg-brand-primary-hover hover:text-brand-ink transition-colors"
                      >
                        Explore Accessories
                      </button>
                    </div>
                  </div>
                </div>

                {/* Interactive Shop the Look Editorial Banner */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-4">
                  <div className="lg:col-span-4 space-y-5">
                    <p className="font-sans-ed text-[11px] uppercase tracking-[0.14em] text-brand-primary">
                      Interactive Editorial
                    </p>
                    <h2 className="font-serif-ed text-3xl sm:text-5xl font-light leading-[1.08]">
                      Shop the Look: Studio Study No. 08
                    </h2>
                    <p className="text-[14px] leading-relaxed text-brand-muted">
                      Tap any hotspot on the editorial frame to inspect garment provenance, choose
                      your size, and add pieces directly to your bag.
                    </p>
                    <div className="pt-2 space-y-2 border-t border-brand-border">
                      {LOOK_HOTSPOTS.map((hs, i) => {
                        const prod = PRODUCTS.find((p) => p.id === hs.productId)!;
                        const active = activeHotspotId === hs.id;
                        return (
                          <button
                            key={hs.id}
                            onClick={() => {
                              setActiveHotspotId(hs.id);
                              setHotspotSize(prod.sizes[0]);
                            }}
                            className={`w-full flex items-center justify-between py-2.5 px-3 border text-left transition-colors ${
                              active
                                ? 'border-brand-primary bg-brand-surface'
                                : 'border-transparent hover:border-brand-border'
                            }`}
                          >
                            <span className="font-sans-ed text-[11px] uppercase tracking-[0.12em]">
                              0{i + 1}. {prod.title}
                            </span>
                            <span className="font-sans-ed text-[11px] text-brand-muted">
                              {formatINR(prod.price)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-8 relative">
                    <div className="relative aspect-[4/3] w-full overflow-hidden border border-brand-border">
                      <img
                        src={IMG_SHOP_LOOK}
                        alt="Shop the Look Editorial"
                        className="w-full h-full object-cover"
                      />
                      {LOOK_HOTSPOTS.map((hs, i) => {
                        const isActive = activeHotspotId === hs.id;
                        return (
                          <button
                            key={hs.id}
                            style={{ left: `${hs.xPercent}%`, top: `${hs.yPercent}%` }}
                            onClick={() => {
                              const prod = PRODUCTS.find((p) => p.id === hs.productId)!;
                              setActiveHotspotId(isActive ? null : hs.id);
                              setHotspotSize(prod.sizes[0]);
                            }}
                            aria-label={hs.label}
                            className="absolute -translate-x-1/2 -translate-y-1/2 group z-20"
                          >
                            <span className="absolute inset-0 bg-brand-surface animate-hotspot-ring" />
                            <span
                              className={`relative w-7 h-7 flex items-center justify-center font-sans-ed text-[10px] border transition-colors ${
                                isActive
                                  ? 'bg-brand-primary-hover text-brand-white border-brand-white'
                                  : 'bg-brand-primary text-brand-white border-brand-white group-hover:bg-brand-primary-hover'
                              }`}
                            >
                              0{i + 1}
                            </span>
                          </button>
                        );
                      })}

                      {activeHotspotId && (() => {
                        const hs = LOOK_HOTSPOTS.find((h) => h.id === activeHotspotId);
                        const prod = hs ? PRODUCTS.find((p) => p.id === hs.productId) : null;
                        if (!prod) return null;
                        return (
                          <div className="absolute bottom-4 right-4 left-4 sm:left-auto sm:w-80 bg-brand-surface border border-brand-primary p-4 z-30 shadow-lg">
                            <div className="flex justify-between items-start gap-2 mb-3">
                              <div>
                                <p className="font-sans-ed text-[10px] uppercase tracking-[0.12em] text-brand-primary">
                                  {prod.brand}
                                </p>
                                <button
                                  onClick={() => navigateToProduct(prod.id)}
                                  className="font-sans-ed text-[11px] uppercase tracking-[0.12em] text-left hover:underline mt-0.5"
                                >
                                  {prod.title}
                                </button>
                              </div>
                              <button
                                onClick={() => setActiveHotspotId(null)}
                                aria-label="Close popover"
                                className="p-0.5 text-brand-muted hover:text-brand-primary"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="flex gap-3 items-center mb-3">
                              <img
                                src={prod.colors[0].images[0]}
                                alt={prod.title}
                                className="w-14 aspect-[3/4] object-cover border border-brand-border"
                              />
                              <div className="flex-1">
                                <p className="font-sans-ed text-[12px] tracking-[0.1em] mb-2">
                                  {formatINR(prod.price)}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {prod.sizes.map((sz) => (
                                    <button
                                      key={sz}
                                      onClick={() => setHotspotSize(sz)}
                                      className={`px-2 py-1 font-sans-ed text-[10px] uppercase border transition-colors ${
                                        hotspotSize === sz
                                          ? 'bg-brand-primary text-brand-white border-brand-primary'
                                          : 'border-brand-border text-brand-ink hover:border-brand-primary-hover'
                                      }`}
                                    >
                                      {sz}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => addToCart(prod, prod.sizes.includes(hotspotSize) ? hotspotSize : prod.sizes[0])}
                              className="w-full py-2.5 bg-brand-primary text-brand-white hover:bg-brand-primary-hover transition-colors font-sans-ed text-[11px] uppercase tracking-[0.12em]"
                            >
                              Add to Bag — {formatINR(prod.price)}
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Marketplace Editorial */}
            <section className="bg-brand-bg border-y border-brand-border">
              <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                <div className="relative aspect-[4/3] overflow-hidden border border-brand-border bg-brand-primary">
                  <img
                    src={IMG_M_SUIT}
                    alt="Tailored fashion featured on FAUIEX TECHNOLOGIES PRIVATE LIMITED"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/70 via-transparent to-transparent" />
                  <p className="absolute bottom-5 left-5 font-sans-ed text-[10px] uppercase tracking-[0.14em] text-brand-white">
                    Style from every point of view
                  </p>
                </div>
                <div className="max-w-xl">
                  <p className="font-sans-ed text-[11px] uppercase tracking-[0.14em] text-brand-primary mb-3">
                    Discover FAUIEX TECHNOLOGIES PRIVATE LIMITED
                  </p>
                  <h2 className="font-serif-ed text-3xl sm:text-5xl font-light leading-[1.08]">
                    Distinctive fashion, brought together.
                  </h2>
                  <p className="text-[14px] leading-relaxed text-brand-muted mt-5 max-w-lg">
                    Explore a considered mix of labels, apparel, and accessories in one
                    marketplace—then make the edit your own.
                  </p>
                  <div className="flex flex-wrap gap-3 mt-7">
                    <button
                      onClick={() => navigateToShop('All')}
                      className="px-6 py-3 bg-brand-primary text-brand-white hover:bg-brand-primary-hover transition-colors font-sans-ed text-[11px] uppercase tracking-[0.12em]"
                    >
                      Explore the Collection
                    </button>
                    <button
                      onClick={() => navigateToShop('New Arrivals')}
                      className="px-6 py-3 border border-brand-primary text-brand-primary hover:bg-brand-surface transition-colors font-sans-ed text-[11px] uppercase tracking-[0.12em]"
                    >
                      Shop New Arrivals
                    </button>
                  </div>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* CATEGORY / CATALOG PAGE (/shop)                                    */}
        {/* ------------------------------------------------------------------ */}
        {view === 'shop' && (
          <div>
            {/* Large Category Banner */}
            <section className="relative h-56 sm:h-72 w-full overflow-hidden border-b border-brand-border bg-brand-primary">
              <img
                src={
                  filterCategory === 'Men'
                    ? IMG_M_TRENCH
                    : filterCategory === 'Accessories'
                    ? IMG_ACC_BAG
                    : filterCategory === 'Footwear'
                    ? IMG_ACC_LOAFER
                    : IMG_HERO
                }
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div className="relative z-10 h-full max-w-[1600px] mx-auto px-4 sm:px-8 flex flex-col justify-end pb-8 text-brand-white">
                {/* Breadcrumb Navigation */}
                <nav className="flex items-center gap-2 font-sans-ed text-[10px] uppercase tracking-[0.14em] text-brand-white/80 mb-2">
                  <button onClick={navigateHome} className="hover:text-brand-ink">
                    Home
                  </button>
                  <ChevronRight className="w-3 h-3" />
                  <span>{filterBrand || filterCategory}</span>
                </nav>
                <h1 className="font-serif-ed text-4xl sm:text-5xl font-light">
                  {filterBrand
                    ? filterBrand
                    : filterCategory === 'All'
                    ? 'Autumn / Winter ’26 Collection'
                    : filterCategory}
                </h1>
              </div>
            </section>

            <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
              {/* Top Toolbar */}
              <div className="pb-6 border-b border-brand-border flex flex-wrap items-center justify-between gap-4">
                <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted">
                  Showing {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
                  {filterBrand ? ` · ${filterBrand}` : ''}
                </p>

                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center border border-brand-border px-3 py-2 flex-1 sm:w-60 focus-within:border-brand-primary">
                    <Search className="w-3.5 h-3.5 text-brand-muted mr-2" />
                    <input
                      type="text"
                      value={collectionSearch}
                      onChange={(event) => setCollectionSearch(event.target.value)}
                      aria-label="Search in collection"
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') navigate(shopRoute(filterCategory, filterBrand, event.currentTarget.value));
                      }}
                      placeholder="SEARCH IN COLLECTION..."
                      className="w-full bg-transparent font-sans-ed text-[11px] uppercase tracking-[0.1em] focus:outline-none"
                    />
                  </div>

                  {/* Mobile Filter Drawer Trigger */}
                  <button
                    onClick={() => setMobileFilterOpen(true)}
                    className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 border border-brand-primary font-sans-ed text-[11px] uppercase tracking-[0.12em]"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
                  </button>

                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-4 py-2.5 bg-brand-surface border border-brand-border hover:border-brand-primary-hover font-sans-ed text-[11px] uppercase tracking-[0.12em] focus:outline-none"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="newest">Sort: Newest</option>
                    <option value="rating">Sort: Top Rated</option>
                  </select>

                  <div className="hidden lg:flex border border-brand-border">
                    <button
                      onClick={() => setGridCols(3)}
                      aria-label="3 column grid"
                      className={`p-2.5 ${
                        gridCols === 3 ? 'bg-brand-primary text-brand-white' : 'text-brand-muted'
                      }`}
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setGridCols(4)}
                      aria-label="4 column grid"
                      className={`p-2.5 ${
                        gridCols === 4 ? 'bg-brand-primary text-brand-white' : 'text-brand-muted'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-10 pt-8">
                {/* Desktop Sidebar Filters */}
                <aside className="hidden lg:block w-64 shrink-0 border-r border-brand-border pr-8">
                  {renderFilterControls()}
                </aside>

                {/* Responsive Product Grid */}
                <div className="flex-1 min-w-0">
                  {filteredProducts.length === 0 ? (
                    <div className="border border-brand-border p-6 sm:p-16 text-center space-y-4 bg-brand-bg">
                      <p className="font-serif-ed text-3xl font-light">
                        {filterCategory === 'Beauty' ? 'No beauty products are listed yet.' : 'No pieces match your current selection.'}
                      </p>
                      <button
                        onClick={resetAllFilters}
                        className="px-6 py-3 bg-brand-primary text-brand-white font-sans-ed text-[11px] uppercase tracking-[0.12em]"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`grid grid-cols-2 ${
                        gridCols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
                      } gap-x-4 sm:gap-x-6 gap-y-10`}
                    >
                      {filteredProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          isWishlisted={wishlist.includes(product.id)}
                          onToggleWishlist={toggleWishlist}
                          onSelect={navigateToProduct}
                          onQuickAdd={(p, size) => addToCart(p, size)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* PRODUCT DETAILS PAGE (/product/:id)                                */}
        {/* ------------------------------------------------------------------ */}
        {view === 'product' && (
          <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted mb-6">
              <button onClick={navigateHome} className="hover:text-brand-primary">
                Home
              </button>
              <ChevronRight className="w-3 h-3" />
              <button
                onClick={() => navigateToShop(activeProduct.category)}
                className="hover:text-brand-primary"
              >
                {activeProduct.category}
              </button>
              <ChevronRight className="w-3 h-3" />
              <span className="text-brand-ink truncate">{activeProduct.title}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
              {/* Left: Large Image Gallery + Thumbnail Navigation + Zoom */}
              <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
                <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
                  {activeGallery.map((imgSrc, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPdpImageIdx(idx)}
                      className={`w-16 sm:w-20 aspect-[3/4] border overflow-hidden shrink-0 ${
                        pdpImageIdx === idx ? 'border-brand-primary' : 'border-brand-border opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={imgSrc} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>

                <div
                  onClick={() => setLightboxImg(activeMainImg)}
                  className="relative flex-1 aspect-[3/4] bg-brand-bg border border-brand-border overflow-hidden cursor-zoom-in group"
                >
                  <img
                    src={activeMainImg}
                    alt={activeProduct.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                  />
                  <span className="absolute bottom-4 right-4 bg-brand-surface/90 border border-brand-border px-3 py-1.5 font-sans-ed text-[10px] uppercase tracking-[0.12em] flex items-center gap-1.5">
                    <ZoomIn className="w-3.5 h-3.5" /> Click to Zoom
                  </span>
                </div>
              </div>

              {/* Right: Elegant Product Info + Pincode + Add/Buy Now + Accordion */}
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-24 space-y-6">
                  <div className="space-y-2 pb-5 border-b border-brand-border">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => navigate('/store?brand=' + encodeURIComponent(activeProduct.brand))}
                        className="font-sans-ed text-[11px] uppercase tracking-[0.16em] text-brand-primary hover:underline"
                      >
                        {activeProduct.brand}
                      </button>
                      <div className="flex items-center gap-1 text-[12px]">
                        <Star className="w-3.5 h-3.5 fill-brand-accent text-brand-accent" />
                        <span className="font-medium">{activeProduct.rating}</span>
                        <span className="text-brand-muted">({activeReviews.length} reviews)</span>
                      </div>
                    </div>

                    <h1 className="font-serif-ed text-3xl sm:text-4xl font-light tracking-[-0.015em]">
                      {activeProduct.title}
                    </h1>

                    <div className="flex items-baseline gap-3 pt-1">
                      <span className="font-sans-ed text-[16px] font-medium tracking-[0.06em]">
                        {formatINR(activeProduct.price)}
                      </span>
                      {activeProduct.originalPrice && (
                        <>
                          <span className="font-sans-ed text-[13px] text-brand-muted line-through">
                            {formatINR(activeProduct.originalPrice)}
                          </span>
                          <span className="px-2 py-0.5 bg-brand-primary text-brand-white font-sans-ed text-[10px] uppercase tracking-[0.1em]">
                            {calcDiscountPct(activeProduct.price, activeProduct.originalPrice)}% OFF
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Color Selector */}
                  <div>
                    <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] mb-2.5">
                      Color: <span className="text-brand-muted">{activeColor.name}</span>
                    </p>
                    <div className="flex gap-3">
                      {activeProduct.colors.map((c, idx) => (
                        <button
                          key={c.name}
                          onClick={() => {
                            setPdpColorIdx(idx);
                            setPdpImageIdx(0);
                          }}
                          aria-label={c.name}
                          aria-pressed={pdpColorIdx === idx}
                          className={`w-8 h-8 border transition-all ${
                            pdpColorIdx === idx
                              ? 'border-brand-accent ring-1 ring-brand-accent ring-offset-2 ring-offset-brand-surface'
                              : 'border-brand-border'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Size Selector + Size Guide */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em]">
                        Select Size: <span className="text-brand-muted">{pdpSize}</span>
                      </p>
                      <button
                        onClick={() => setSizeGuideOpen(true)}
                        className="inline-flex items-center gap-1.5 font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted hover:text-brand-primary border-b border-brand-border"
                      >
                        <Ruler className="w-3.5 h-3.5" /> Size Guide
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeProduct.sizes.map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setPdpSize(sz)}
                          aria-pressed={pdpSize === sz}
                          className={`min-w-11 px-3 py-3 font-sans-ed text-[11px] uppercase tracking-[0.12em] border transition-colors ${
                            pdpSize === sz
                              ? 'bg-brand-primary text-brand-white border-brand-primary'
                              : 'border-brand-border hover:border-brand-primary-hover'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Add to Bag & Buy Now Buttons */}
                  <div className="grid gap-3 pt-1">
                    <button
                      onClick={() => addToCart(activeProduct, pdpSize, pdpColorIdx)}
                      className="py-4 bg-brand-primary text-brand-white hover:bg-brand-primary-hover transition-colors font-sans-ed text-[11px] uppercase tracking-[0.14em]"
                    >
                      Add to Bag
                    </button>
                  </div>

                  <button
                    onClick={() => toggleWishlist(activeProduct.id)}
                    aria-pressed={wishlist.includes(activeProduct.id)}
                    className="w-full py-3 border border-brand-border hover:border-brand-primary-hover flex items-center justify-center gap-2 transition-colors font-sans-ed text-[11px] uppercase tracking-[0.12em]"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wishlist.includes(activeProduct.id)
                          ? 'fill-brand-accent text-brand-accent'
                          : ''
                      }`}
                    />
                    {wishlist.includes(activeProduct.id) ? 'Saved in Wishlist' : 'Save to Wishlist'}
                  </button>

                  {/* Product Description & Care Accordions */}
                  <div className="border-t border-brand-border">
                    {[
                      {
                        key: 'description',
                        label: 'Description & Craft',
                        content: (
                          <p className="text-[13px] text-brand-muted leading-relaxed">
                            {activeProduct.description}
                          </p>
                        ),
                      },
                      {
                        key: 'fabric',
                        label: 'Fabric & Care',
                        content: (
                          <ul className="space-y-1.5 text-[13px] text-brand-muted">
                            {activeProduct.fabricAndCare.map((line, i) => (
                              <li key={i}>• {line}</li>
                            ))}
                          </ul>
                        ),
                      },
                      {
                        key: 'fit',
                        label: 'Fit & Sizing',
                        content: (
                          <ul className="space-y-1.5 text-[13px] text-brand-muted">
                            {activeProduct.fitAndSizing.map((line, i) => (
                              <li key={i}>• {line}</li>
                            ))}
                          </ul>
                        ),
                      },
                      {
                        key: 'shipping',
                        label: 'Shipping & Returns',
                        content: (
                          <p className="text-[13px] text-brand-muted leading-relaxed">
                            Delivery estimates and the returns policy are currently unavailable.
                          </p>
                        ),
                      },
                    ].map((acc) => {
                      const isOpen = openAccordion === acc.key;
                      return (
                        <div key={acc.key} className="border-b border-brand-border">
                          <button
                            onClick={() => setOpenAccordion(isOpen ? null : acc.key)}
                            className="w-full py-4 flex items-center justify-between font-sans-ed text-[11px] uppercase tracking-[0.12em]"
                          >
                            <span>{acc.label}</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {isOpen && <div className="pb-4">{acc.content}</div>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Ratings & Reviews Section */}
            <section className="mt-20 pt-12 border-t border-brand-border grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 space-y-4">
                <p className="font-sans-ed text-[11px] uppercase tracking-[0.14em] text-brand-muted">
                  Catalog Reviews
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="font-serif-ed text-5xl font-light">{activeProduct.rating}</span>
                  <div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className="w-4 h-4 fill-brand-accent text-brand-accent"
                        />
                      ))}
                    </div>
                    <p className="text-[12px] text-brand-muted mt-1">
                      {activeReviews.length} reviews shown
                    </p>
                  </div>
                </div>

              </div>

              <div className="lg:col-span-8 space-y-4">
                {activeReviews.map((rev) => (
                  <div key={rev.id} className="border border-brand-border p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-sans-ed text-[11px] uppercase tracking-[0.1em] font-medium">
                          {rev.author}
                        </span>
                        <span className="text-[11px] text-brand-muted">· {rev.city}</span>
                        {rev.verifiedSize && (
                          <span className="px-2 py-0.5 bg-brand-bg border border-brand-border font-sans-ed text-[9px] uppercase">
                            Size {rev.verifiedSize}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-brand-muted">{rev.date}</span>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-brand-accent text-brand-accent" />
                      ))}
                    </div>
                    <p className="text-[13px] text-brand-ink leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Recommended Products */}
            <section className="mt-20 pt-12 border-t border-brand-border">
              <div className="mb-8">
                <p className="font-sans-ed text-[11px] uppercase tracking-[0.14em] text-brand-muted mb-1">
                  Atelier Pairing
                </p>
                <h2 className="font-serif-ed text-3xl font-light">Recommended For You</h2>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {PRODUCTS.filter((p) => p.id !== activeProduct.id)
                  .slice(0, 4)
                  .map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      isWishlisted={wishlist.includes(p.id)}
                      onToggleWishlist={toggleWishlist}
                      onSelect={navigateToProduct}
                      onQuickAdd={(prod, size) => addToCart(prod, size)}
                    />
                  ))}
              </div>
            </section>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* EDITORIAL LOOKBOOK VIEW                                            */}
        {/* ------------------------------------------------------------------ */}
        {view === 'lookbook' && (
          <section className="mx-auto max-w-xl px-3 py-4 sm:px-5 sm:py-5 lg:max-w-5xl" aria-labelledby="lookbook-title">
            <h1 id="lookbook-title" className="mb-3 border-b border-brand-border pb-2 font-serif-ed text-3xl font-light leading-tight sm:text-4xl">
              Forms in Travertine &amp; Wool
            </h1>

            <div className="grid grid-cols-2 gap-x-2.5 gap-y-3 sm:gap-x-3 lg:grid-cols-4">
              {[
                { img: IMG_W_COAT, title: 'Monolith Charcoal Cashmere', productId: 'mm-01' },
                { img: IMG_M_TRENCH, title: 'Stone Gabardine & Merino', productId: 'mm-05' },
                { img: IMG_W_SUIT, title: 'Ivory Virgin Wool Study', productId: 'mm-03' },
                { img: IMG_M_SUIT, title: 'Unstructured Espresso Hopsack', productId: 'mm-07' },
              ].map((item) => (
                <button
                  key={item.productId}
                  onClick={() => navigateToProduct(item.productId)}
                  aria-label={`Shop Look: ${item.title}`}
                  className="group min-w-0 self-start text-left"
                >
                  <span className="block aspect-[3/4] overflow-hidden bg-brand-bg">
                    <img
                      src={item.img}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="flex items-start justify-between gap-1.5 border-b border-brand-border py-1.5">
                    <span className="font-serif-ed text-[17px] leading-tight group-hover:underline sm:text-xl">
                      {item.title}
                    </span>
                    <ArrowRight aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" />
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* CHECKOUT AVAILABILITY */}
        {view === 'missing' && (
          <section className="mx-auto max-w-3xl space-y-4 px-4 py-16">
            <h1 className="font-serif-ed text-4xl">Page unavailable</h1>
            <button className="underline" onClick={navigateHome}>Return to home</button>
          </section>
        )}
        {view === 'checkout' && (
          <section className="max-w-[1300px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
            <h1 className="font-serif-ed text-4xl font-light mb-8">Checkout</h1>
            {!authUser ? (
              <button className="underline" onClick={requireCustomer}>Sign in to continue to checkout</button>
            ) : cart.length === 0 ? (
              <div className="space-y-4">
                <p>Your shopping bag is empty.</p>
                <button className="underline" onClick={() => navigateToShop()}>Continue shopping</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  <p role="status">Online ordering is currently unavailable. Your bag is saved on this device.</p>
                  <button className="underline" onClick={openBag}>Edit bag</button>
                </div>
                {/* Order Summary Sidebar */}
                <aside className="lg:col-span-5">
                  <div className="border border-brand-border p-6 sm:p-8 space-y-5 bg-brand-bg">
                    <h2 className="font-sans-ed text-[11px] uppercase tracking-[0.12em]">
                      Order Summary ({bagCount})
                    </h2>
                    <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div key={item.key} className="flex gap-3 items-center">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-14 aspect-[3/4] object-cover border border-brand-border"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-sans-ed text-[9px] uppercase tracking-[0.12em] text-brand-primary">
                              {item.brand}
                            </p>
                            <p className="font-sans-ed text-[11px] uppercase tracking-[0.1em] truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-brand-muted">
                              {item.size} / {item.colorName} × {item.quantity}
                            </p>
                          </div>
                          <span className="font-sans-ed text-[11px]">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-brand-border pt-4 space-y-2 text-[12px]">
                      <div className="flex justify-between text-brand-muted">
                        <span>Subtotal</span>
                        <span>{formatINR(subtotal)}</span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-brand-primary">
                          <span>Promo (WELCOME15)</span>
                          <span>-{formatINR(discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between gap-3 pt-3 border-t border-brand-border">
                        <span>Estimated subtotal after discounts</span>
                        <span className="shrink-0">{formatINR(subtotal - discount)}</span>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </section>
        )}
      </main>

      {/* ==================================================================== */}
      {/* 10. ELEGANT FOOTER WITH NEWSLETTER SIGNUP                            */}
      {/* ==================================================================== */}
      <footer className="border-t border-brand-border bg-brand-bg mt-auto">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 pt-14 pb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <p className="font-serif-ed text-2xl tracking-[0.16em] uppercase">FAUIEX TECHNOLOGIES PRIVATE LIMITED</p>
            <p className="text-[13px] text-brand-muted leading-relaxed max-w-sm">
              Explore distinctive apparel, accessories, and fashion labels in one marketplace.
            </p>
            <div className="flex gap-4 pt-2 text-brand-muted">
              <ShieldCheck className="w-4 h-4" />
              <Truck className="w-4 h-4" />
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>

          <div className="lg:col-span-2">
            <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] mb-4">Collections</p>
            <ul className="space-y-2.5 text-[12px] text-brand-muted">
              <li>
                <button onClick={() => navigateToShop('New Arrivals')} className="hover:text-brand-primary">
                  New Arrivals
                </button>
              </li>
              <li>
                <button onClick={() => navigateToShop('Women')} className="hover:text-brand-primary">
                  Women
                </button>
              </li>
              <li>
                <button onClick={() => navigateToShop('Men')} className="hover:text-brand-primary">
                  Men
                </button>
              </li>
              <li>
                <button onClick={() => navigateToShop('Accessories')} className="hover:text-brand-primary">
                  Accessories
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] mb-4">Marketplace</p>
            <ul className="space-y-2.5 text-[12px] text-brand-muted">
              <li><button onClick={() => navigateToShop('Footwear')}>Footwear</button></li>
              <li><button onClick={() => navigateToShop('Beauty')}>Beauty</button></li>
              <li><button onClick={() => setVendorApplicationOpen(true)}>Apply to become a vendor</button></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-brand-border py-4 px-4 sm:px-8 max-w-[1600px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-brand-muted">
          <p className="font-sans-ed uppercase tracking-[0.12em]">© 2026 FAUIEX TECHNOLOGIES PRIVATE LIMITED</p>
        </div>
      </footer>

      {/* ==================================================================== */}
      {/* MOBILE BOTTOM NAVIGATION BAR                                         */}
      {/* ==================================================================== */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-brand-surface border-t border-brand-border grid grid-cols-5 h-14">
        <button
          onClick={navigateHome}
          className={`flex flex-col items-center justify-center gap-0.5 text-[9px] font-sans-ed uppercase tracking-[0.1em] ${
            view === 'home' ? 'text-brand-primary' : 'text-brand-ink'
          }`}
        >
          <Home className="w-4 h-4" />
          Home
        </button>
        <button
          onClick={() => navigateToShop('All')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[9px] font-sans-ed uppercase tracking-[0.1em] ${
            view === 'shop' ? 'text-brand-primary' : 'text-brand-ink'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Shop
        </button>
        <button
          onClick={() => { setSearchDraft(searchQuery); setMegaMenuCat(null); setSearchOpen(!searchOpen); }}
          className="flex flex-col items-center justify-center gap-0.5 text-[9px] font-sans-ed uppercase tracking-[0.1em] text-brand-ink"
        >
          <Search className="w-4 h-4" />
          Search
        </button>
        <button
          onClick={openWishlist}
          aria-label="Wishlist"
          className="relative flex flex-col items-center justify-center gap-0.5 text-[9px] font-sans-ed uppercase tracking-[0.1em] text-brand-ink"
        >
          <Heart className="w-4 h-4" />
          Saved ({wishlist.length})
        </button>
        <button
          onClick={openBag}
          aria-label="Shopping Bag"
          className="relative flex flex-col items-center justify-center gap-0.5 text-[9px] font-sans-ed uppercase tracking-[0.1em] text-brand-ink"
        >
          <ShoppingBag className="w-4 h-4" />
          Bag ({bagCount})
        </button>
      </nav>

      {/* ==================================================================== */}
      {/* MOBILE FILTER DRAWER                                                 */}
      {/* ==================================================================== */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-brand-primary/40"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div role="dialog" aria-modal="true" aria-label="Collection filters" className="relative z-10 w-full max-w-sm bg-brand-surface h-full flex flex-col border-l border-brand-border">
            <div className="px-6 py-4 border-b border-brand-border flex items-center justify-between">
              <span className="font-sans-ed text-[11px] uppercase tracking-[0.14em]">
                Filter Collection
              </span>
              <button aria-label="Close filters" onClick={() => setMobileFilterOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{renderFilterControls()}</div>
            <div className="p-4 border-t border-brand-border">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3.5 bg-brand-primary text-brand-white font-sans-ed text-[11px] uppercase tracking-[0.14em]"
              >
                Show {filteredProducts.length} Results
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SLIDE-OVER SHOPPING BAG DRAWER                                       */}
      {/* ==================================================================== */}
      {authUser && bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-brand-primary/40 backdrop-blur-[2px]"
            onClick={() => setBagOpen(false)}
          />
          <div role="dialog" aria-modal="true" aria-label="Shopping bag" className="relative z-10 w-full max-w-md bg-brand-surface border-l border-brand-border max-h-dvh flex flex-col overflow-y-auto overscroll-contain">
            <div className="sticky top-0 z-10 shrink-0 bg-brand-surface px-4 sm:px-6 py-4 border-b border-brand-border flex items-center justify-between">
              <span className="font-sans-ed text-[11px] uppercase tracking-[0.14em]">
                Shopping Bag ({bagCount})
              </span>
              <button onClick={() => setBagOpen(false)} aria-label="Close bag">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 px-4 sm:px-6 py-5 space-y-6">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <p className="font-serif-ed text-2xl font-light text-brand-muted">
                    Your shopping bag is currently empty.
                  </p>
                  <button
                    onClick={() => {
                      setBagOpen(false);
                      navigateToShop('All');
                    }}
                    className="px-6 py-3 border border-brand-primary font-sans-ed text-[11px] uppercase tracking-[0.12em] hover:bg-brand-primary-hover hover:text-brand-ink"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 pb-6 border-b border-brand-border last:border-b-0"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-20 aspect-[3/4] object-cover border border-brand-border shrink-0"
                    />
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-sans-ed text-[9px] uppercase tracking-[0.12em] text-brand-primary">
                              {item.brand}
                            </p>
                            <button
                              onClick={() => {
                                setBagOpen(false);
                                navigateToProduct(item.productId);
                              }}
                              className="font-sans-ed text-[11px] uppercase tracking-[0.1em] text-left hover:underline"
                            >
                              {item.title}
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.key)}
                            className="shrink-0 self-start grid h-10 w-10 place-items-center text-brand-muted hover:text-brand-primary"
                            aria-label="Remove item"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-brand-muted mt-1">
                          Size: {item.size} · Color: {item.colorName}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
                        <div className="flex items-center border border-brand-border">
                          <button
                            onClick={() => updateCartQty(item.key, -1)}
                            className="grid h-9 w-9 place-items-center hover:bg-brand-bg"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 font-sans-ed text-[11px]">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQty(item.key, 1)}
                            className="grid h-9 w-9 place-items-center hover:bg-brand-bg"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-sans-ed text-[12px] tracking-[0.08em]">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="shrink-0 p-4 sm:p-6 border-t border-brand-border bg-brand-surface space-y-4">
                <form onSubmit={handleApplyPromo} className="flex">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    aria-label="Preview promo code"
                    placeholder="PREVIEW PROMO CODE"
                    className="min-w-0 flex-1 px-3 py-2.5 bg-transparent border border-brand-border focus:border-brand-primary focus:outline-none font-sans-ed text-[10px] uppercase tracking-[0.12em]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 border border-l-0 border-brand-primary bg-brand-primary text-brand-white font-sans-ed text-[10px] uppercase tracking-[0.12em] hover:bg-brand-primary-hover hover:border-brand-accent"
                  >
                    Apply
                  </button>
                </form>
                {promoError && <p role="alert" className="text-[11px] text-brand-primary">{promoError}</p>}
                {appliedPromo && (
                  <div className="flex items-center justify-between text-[11px] text-brand-primary font-sans-ed uppercase tracking-[0.1em]">
                    <span>{appliedPromo} · 15% estimated discount</span>
                    <button onClick={() => { setAppliedPromo(null); setPromoError(''); }} className="underline text-brand-muted">
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 pt-2 border-t border-brand-border text-[12px]">
                  <div className="flex justify-between text-brand-muted">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-brand-primary">
                      <span>Privilege Discount</span>
                      <span>-{formatINR(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-sans-ed text-[12px] uppercase tracking-[0.12em] pt-2">
                    <span>Estimated subtotal</span>
                    <span>{formatINR(subtotal - discount)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setBagOpen(false);
                    navigate('/checkout');
                  }}
                  className="w-full py-4 bg-brand-primary text-brand-white hover:bg-brand-primary-hover transition-colors font-sans-ed text-[11px] uppercase tracking-[0.14em]"
                >
                  Review bag at checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SLIDE-OVER WISHLIST DRAWER                                           */}
      {/* ==================================================================== */}
      {authUser && wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-brand-primary/40 backdrop-blur-[2px]"
            onClick={() => setWishlistOpen(false)}
          />
          <div role="dialog" aria-modal="true" aria-label="Wishlist" className="relative z-10 w-full max-w-md bg-brand-surface border-l border-brand-border h-full flex flex-col">
            <div className="px-6 py-5 border-b border-brand-border flex items-center justify-between">
              <span className="font-sans-ed text-[11px] uppercase tracking-[0.14em]">
                Saved Wishlist ({wishlist.length})
              </span>
              <button onClick={() => setWishlistOpen(false)} aria-label="Close wishlist">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {wishlist.length === 0 ? (
                <p className="font-serif-ed text-2xl font-light text-brand-muted text-center py-16">
                  Your wishlist is empty.
                </p>
              ) : (
                wishlist.map((id) => {
                  const p = PRODUCTS.find((item) => item.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex gap-4 pb-6 border-b border-brand-border">
                      <img
                        src={p.colors[0].images[0]}
                        alt={p.title}
                        className="w-20 aspect-[3/4] object-cover border border-brand-border"
                      />
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between gap-2">
                            <div>
                              <p className="font-sans-ed text-[9px] uppercase tracking-[0.12em] text-brand-primary">
                                {p.brand}
                              </p>
                              <button
                                onClick={() => {
                                  setWishlistOpen(false);
                                  navigateToProduct(p.id);
                                }}
                                className="font-sans-ed text-[11px] uppercase tracking-[0.1em] text-left hover:underline"
                              >
                                {p.title}
                              </button>
                            </div>
                            <button
                              onClick={() => toggleWishlist(p.id)}
                              aria-label={`Remove ${p.title} from wishlist`}
                              className="text-brand-muted hover:text-brand-primary"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="font-sans-ed text-[12px] text-brand-muted mt-1">
                            {formatINR(p.price)}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            navigateToProduct(p.id);
                            setWishlistOpen(false);
                          }}
                          className="mt-3 py-2 border border-brand-primary font-sans-ed text-[10px] uppercase tracking-[0.12em] hover:bg-brand-primary-hover hover:text-brand-ink transition-colors"
                        >
                          Choose options
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODALS: MOBILE MENU, LIGHTBOX, SIZE GUIDE, ACCOUNT                   */}
      {/* ==================================================================== */}
      {mobileMenuOpen && (
        <div role="dialog" aria-modal="true" aria-label="Browse collections" className="fixed inset-0 z-50 bg-brand-surface p-6 flex flex-col overflow-y-auto">
          <div className="flex justify-between items-center pb-6 border-b border-brand-border">
            <span className="font-serif-ed text-xl tracking-[0.14em] uppercase">FAUIEX TECHNOLOGIES PRIVATE LIMITED</span>
            <button aria-label="Close menu" onClick={() => setMobileMenuOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="py-8 space-y-6 font-serif-ed text-3xl font-light">
            {navigationCategories.map((c) => (
              <button key={c} onClick={() => navigateToShop(c)} className="block w-full text-left">
                {c}
              </button>
            ))}
            <button
              onClick={() => {
                navigate('/lookbook');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left"
            >
              Editorial Lookbook
            </button>
          </div>
        </div>
      )}

      {lightboxImg && (
        <div
          role="dialog" aria-modal="true" aria-label="Product image"
          className="fixed inset-0 z-50 bg-brand-primary/90 flex items-center justify-center p-4 sm:p-10 cursor-zoom-out"
          onClick={() => setLightboxImg(null)}
        >
          <button
            aria-label="Close product image"
            className="absolute top-6 right-6 text-brand-white p-2 border border-brand-white/40"
            onClick={() => setLightboxImg(null)}
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImg}
            alt="Zoomed product view"
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}

      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-primary/50">
          <div role="dialog" aria-modal="true" aria-label="Size guide" className="bg-brand-surface border border-brand-primary max-w-lg w-full p-6 sm:p-8 space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-brand-border">
              <h3 className="font-serif-ed text-2xl font-light">Size Guide</h3>
              <button aria-label="Close size guide" onClick={() => setSizeGuideOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2 text-sm text-brand-muted">
              {activeProduct.fitAndSizing.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </div>
        </div>
      )}

      {accountOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-primary/50">
          <section role="dialog" aria-modal="true" aria-label="Account" className="bg-brand-surface border border-brand-primary max-w-lg w-full p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-brand-border">
              <h3 className="font-serif-ed text-2xl font-light">
                {authUser ? 'Client Account & Orders' : 'Client Sign In'}
              </h3>
              <button aria-label="Close account" onClick={() => setAccountOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {authUser ? (
              <div className="space-y-5 text-[13px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] font-medium">
                      {authUser.full_name}
                    </p>
                    <p className="text-brand-muted text-[12px]">{authUser.email}</p>
                  </div>
                  <SignOut session={session} />
                </div>

                <p className="text-brand-muted">Saved addresses, order history and tracking are currently unavailable.</p>
              </div>
            ) : (
              <>
                {shoppingSignIn && <p className="text-sm text-brand-muted">Sign in or create an account to use your wishlist, bag and checkout.</p>}
                <SignIn session={session} customer />
              </>
            )}
            <button className="text-sm underline" onClick={() => {
              setAccountOpen(false);
              setVendorApplicationOpen(true);
            }}>Apply to become a vendor</button>
          </section>
        </div>
      )}

      {(vendorApplicationOpen || openApplication) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-primary/50">
          <section role="dialog" aria-modal="true" aria-label="Vendor application" className="bg-brand-surface border border-brand-primary max-w-lg w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-brand-border pb-3">
              <h3 className="font-serif-ed text-2xl">Vendor application</h3>
              <button aria-label="Close vendor application" onClick={() => {
                setVendorApplicationOpen(false);
                onCloseApplication();
              }}><X className="w-4 h-4" /></button>
            </div>
            <VendorRegistration />
          </section>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TOAST NOTIFICATIONS                                                  */}
      {/* ==================================================================== */}
      <div role="status" aria-live="polite" className="fixed bottom-16 md:bottom-5 inset-x-5 sm:left-auto z-50 space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="bg-brand-primary text-brand-white border border-brand-primary px-5 py-3 font-sans-ed text-[11px] uppercase tracking-[0.12em] shadow-md"
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// PRODUCT CARD COMPONENT (Brand, Badges, Discount %, Hover Swap, Quick-Add)
// ============================================================================

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onSelect: (id: string) => void;
  onQuickAdd: (product: Product, size: SizeOption) => void;
}

function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelect,
  onQuickAdd,
}: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const primaryImg = product.colors[0].images[0];
  const secondaryImg = product.colors[0].images[1] || primaryImg;
  const discountPct = calcDiscountPct(product.price, product.originalPrice);

  return (
    <div
      className="group flex flex-col bg-brand-surface"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 3:4 Portrait Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-brand-bg border border-brand-border">
        <button
          onClick={() => onSelect(product.id)}
          className="w-full h-full block text-left"
          aria-label={product.title}
        >
          <img
            src={hovered ? secondaryImg : primaryImg}
            loading="lazy"
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </button>

        {/* Badges: NEW, BESTSELLER, SALE */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {discountPct > 0 && (
            <span className="px-2 py-0.5 bg-brand-primary text-brand-white font-sans-ed text-[9px] uppercase tracking-[0.12em]">
              SALE · {discountPct}% OFF
            </span>
          )}
          {product.isNew && (
            <span className="px-2 py-0.5 bg-brand-surface text-brand-ink border border-brand-border font-sans-ed text-[9px] uppercase tracking-[0.12em]">
              NEW
            </span>
          )}
          {product.isBestSeller && !discountPct && (
            <span className="px-2 py-0.5 bg-brand-primary text-brand-white font-sans-ed text-[9px] uppercase tracking-[0.12em]">
              BESTSELLER
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={`Wishlist: ${product.title}`}
          aria-pressed={isWishlisted}
          className="absolute top-3 right-3 p-2 bg-brand-surface/90 border border-brand-border hover:border-brand-primary-hover transition-colors"
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              isWishlisted ? 'fill-brand-accent text-brand-accent' : 'text-brand-ink'
            }`}
          />
        </button>

        {/* Quick-Add Size Selection & Button on Hover */}
        <div className="absolute inset-x-0 bottom-0 p-2.5 bg-brand-surface/95 border-t border-brand-border translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-300">
          <p className="font-sans-ed text-[9px] uppercase tracking-[0.12em] text-brand-muted mb-1.5 text-center">
            Quick Add to Bag
          </p>
          <div className="flex justify-center flex-wrap gap-1">
            {product.sizes.map((sz) => (
              <button
                key={sz}
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickAdd(product, sz);
                }}
                className="px-2.5 py-1 border border-brand-border hover:bg-brand-primary-hover hover:text-brand-ink hover:border-brand-primary-hover transition-colors font-sans-ed text-[10px] uppercase tracking-[0.1em]"
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Metadata: Brand, Title, Price, Original Price, Discount % */}
      <div className="pt-3 space-y-1">
        <p className="font-sans-ed text-[10px] uppercase tracking-[0.14em] text-brand-primary">
          {product.brand}
        </p>
        <button
          onClick={() => onSelect(product.id)}
          className="text-left font-sans-ed text-[11px] uppercase tracking-[0.1em] text-brand-ink hover:text-brand-muted transition-colors leading-snug block w-full truncate"
        >
          {product.title}
        </button>
        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="font-sans-ed text-[12px] font-medium text-brand-ink">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && (
            <>
              <span className="font-sans-ed text-[11px] text-brand-muted line-through">
                {formatINR(product.originalPrice)}
              </span>
              <span className="font-sans-ed text-[10px] text-brand-primary font-medium">
                ({discountPct}% OFF)
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
