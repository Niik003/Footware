/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingBag,
  Heart,
  Search,
  X,
  Plus,
  Minus,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Check,
  ShieldCheck,
  Sparkles,
  Info,
  ArrowUpRight,
  Trash2,
  Lock,
  Globe,
  Award,
  Compass,
  SlidersHorizontal,
  Feather
} from 'lucide-react';

// ==========================================
// TYPES & DATA CONTRACTS
// ==========================================

export type Currency = 'USD' | 'EUR' | 'GBP';

export interface ProductColor {
  name: string;
  hex: string;
  image: string;
  secondaryImage?: string;
}

export interface Product {
  id: string;
  name: string;
  collection: 'Men' | 'Women' | 'Editions';
  category: 'Loafers' | 'Boots' | 'Sneakers' | 'Derbies' | 'Mules';
  material: 'French Calfskin' | 'Waxed Tuscan Suede' | 'Italian Nubuck' | 'Shell Cordovan' | 'Full-Grain Box Calf';
  priceUSD: number;
  rating: number;
  reviewCount: number;
  tag?: string;
  description: string;
  details: string[];
  materialsAndOrigin: string;
  shippingInfo: string;
  colors: ProductColor[];
  sizes: { size: number; available: boolean }[];
  featured?: boolean;
}

export interface CartItem {
  cartId: string;
  productId: string;
  name: string;
  priceUSD: number;
  size: number;
  colorName: string;
  image: string;
  quantity: number;
  material: string;
  monogram?: string;
}

// ==========================================
// CURRENCY EXCHANGE RATES & FORMATTING
// ==========================================

const CURRENCY_RATES: Record<Currency, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 1.0, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' }
};

const formatPrice = (priceUSD: number, currency: Currency): string => {
  const { symbol, rate } = CURRENCY_RATES[currency];
  const converted = Math.round(priceUSD * rate);
  return `${symbol}${converted.toLocaleString()}`;
};

// ==========================================
// MOCK LUXURY FOOTWEAR DATA
// ==========================================

const PRODUCTS: Product[] = [
  {
    id: 'aethel-chelsea-01',
    name: 'The Obsidian Chelsea Boot',
    collection: 'Men',
    category: 'Boots',
    material: 'French Calfskin',
    priceUSD: 680,
    rating: 4.9,
    reviewCount: 42,
    tag: 'Atelier Icon',
    description: 'An architectural silhouette sculpted from single-piece French box calfskin. Features bespoke Goodyear-welted construction, tone-on-tone elasticated gussets, and bevelled waist leather soles.',
    details: [
      'Goodyear welted 270° construction for lifetime resoling',
      'Full-grain French box calfskin upper with hand-buffed wax finish',
      'Vegetable-tanned leather lining and insole with memory-cushion heel',
      'Solid oak-bark tanned leather outsole with brass protective toe taps',
      'Handcrafted in Florence, Italy over a bespoke 14-day lasting process'
    ],
    materialsAndOrigin: 'Tuscan Tannery Consortium certified full-grain leather. Assembled by master cordwainers in Florence, Italy.',
    shippingInfo: 'Complimentary worldwide express shipping (2-4 business days). 30-day seamless returns with complimentary courier collection.',
    colors: [
      {
        name: 'Obsidian Black',
        hex: '#18181A',
        image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=1200&auto=format&fit=crop'
      },
      {
        name: 'Espresso Brun',
        hex: '#38281F',
        image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    sizes: [
      { size: 39, available: true },
      { size: 40, available: true },
      { size: 41, available: true },
      { size: 42, available: true },
      { size: 43, available: true },
      { size: 44, available: false },
      { size: 45, available: true },
      { size: 46, available: true }
    ],
    featured: true
  },
  {
    id: 'aethel-loafer-solari',
    name: 'The Solari Penny Loafer',
    collection: 'Men',
    category: 'Loafers',
    material: 'Full-Grain Box Calf',
    priceUSD: 590,
    rating: 4.8,
    reviewCount: 36,
    tag: 'Bespoke Classic',
    description: 'A tribute to Riviera ease and Milanese sartorial discipline. Hand-sewn apron stitching atop our refined almond last, designed to mold intuitively to the contours of your foot.',
    details: [
      'Blake-rapid flex construction offering immediate comfort without break-in',
      'Hand-burnished Italian calfskin with natural depth and patina',
      'Unlined vamp for breathable all-day lightweight elegance',
      'Gentleman’s corner notched heel to prevent trouser snagging',
      'Hand-painted sole edges finished with carnauba wax'
    ],
    materialsAndOrigin: 'Supple full-grain calfskin from Santa Croce sull’Arno, Tuscany. Hand-sewn in Empoli, Italy.',
    shippingInfo: 'Complimentary worldwide express shipping. Included wooden shoe trees and velvet dust bags.',
    colors: [
      {
        name: 'Espresso Burnish',
        hex: '#422D22',
        image: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=1200&auto=format&fit=crop'
      },
      {
        name: 'Nero Satin',
        hex: '#1C1C1C',
        image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    sizes: [
      { size: 39, available: true },
      { size: 40, available: true },
      { size: 41, available: true },
      { size: 42, available: true },
      { size: 43, available: false },
      { size: 44, available: true },
      { size: 45, available: true },
      { size: 46, available: false }
    ],
    featured: true
  },
  {
    id: 'aethel-belgian-verona',
    name: 'The Verona Belgian Loafer',
    collection: 'Women',
    category: 'Loafers',
    material: 'Waxed Tuscan Suede',
    priceUSD: 540,
    rating: 5.0,
    reviewCount: 29,
    tag: 'New Edition',
    description: 'Effortless quiet luxury. Crafted from water-repellent castagna suede with tonal French calf binding and a miniature subtle leather bow. The epitome of relaxed sophistication.',
    details: [
      'Traditional Belgian inverted-welt construction',
      'Ultra-soft reversed calf suede with Scotchgard stain resistance',
      'Supple kidskin footbed lining with arch support insert',
      'Featherlight leather sole with protective rubber island',
      'Engineered for indoor salon and outdoor city transition'
    ],
    materialsAndOrigin: 'Selected velvet-touch calf suede from Conceria Zabri, Tuscany. Hand-assembled in Naples.',
    shippingInfo: 'Complimentary shipping & complimentary sizing exchanges.',
    colors: [
      {
        name: 'Castagna Suede',
        hex: '#6B4A38',
        image: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?q=80&w=1200&auto=format&fit=crop'
      },
      {
        name: 'Sabbia Dune',
        hex: '#C2B69D',
        image: 'https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    sizes: [
      { size: 36, available: true },
      { size: 37, available: true },
      { size: 38, available: true },
      { size: 39, available: true },
      { size: 40, available: true },
      { size: 41, available: false }
    ],
    featured: true
  },
  {
    id: 'aethel-derby-corsica',
    name: 'The Corsica Cap-Toe Derby',
    collection: 'Men',
    category: 'Derbies',
    material: 'Shell Cordovan',
    priceUSD: 740,
    rating: 4.9,
    reviewCount: 19,
    tag: 'Rare Leather',
    description: 'Sublime formal structure meeting utilitarian fortitude. Formed from genuine vegetable-glazed shell cordovan that creates soft undulating micro-rolls rather than creasing over decades.',
    details: [
      '360° storm welt construction for rain and element resistance',
      'Rare equine shell cordovan tanned over a continuous 6-month process',
      'Triple-leather sole with hand-pegged brass nail details',
      'Blind eyelets with waxed round cotton laces',
      'Heirloom longevity intended to be passed to the next generation'
    ],
    materialsAndOrigin: 'Horween & Tuscan Cordovan selection. Hand-lasted in the Aethel Atelier in Civitanova Marche.',
    shippingInfo: 'Signature-required insured priority delivery. Comes with personalized cedar lasts.',
    colors: [
      {
        name: 'Bordeaux Deep',
        hex: '#4A1C24',
        image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?q=80&w=1200&auto=format&fit=crop'
      },
      {
        name: 'Midnight Navy',
        hex: '#1E2530',
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    sizes: [
      { size: 39, available: true },
      { size: 40, available: true },
      { size: 41, available: true },
      { size: 42, available: true },
      { size: 43, available: true },
      { size: 44, available: true },
      { size: 45, available: false },
      { size: 46, available: true }
    ],
    featured: false
  },
  {
    id: 'aethel-sneaker-chalk',
    name: 'The Minimalist Trainer Low',
    collection: 'Editions',
    category: 'Sneakers',
    material: 'Italian Nubuck',
    priceUSD: 420,
    rating: 4.9,
    reviewCount: 54,
    tag: 'Daily Uniform',
    description: 'Stripped of all superfluous branding. A pure study in geometry, luxury tactile nubuck, and custom Margom Italian rubber cupsole with hand-stitched perimeter reinforcement.',
    details: [
      'Italian matte nubuck leather with silky velvety nap',
      'Original Italian Margom vulcanized rubber outsole',
      'Calfskin-lined removable ergonomic arch support insole',
      'Reinforced heel counter with blind heat-embossed serial stamp',
      'Tonal organic waxed cotton flat laces'
    ],
    materialsAndOrigin: 'Tanned in Arzignano, Italy. Crafted in small weekly batches in the Marche footwear district.',
    shippingInfo: 'Complimentary shipping. Extra set of tonal waxed laces included.',
    colors: [
      {
        name: 'Chalk Off-White',
        hex: '#E8E6DF',
        image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=1200&auto=format&fit=crop'
      },
      {
        name: 'Raw Limestone',
        hex: '#C8C4B7',
        image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    sizes: [
      { size: 39, available: true },
      { size: 40, available: true },
      { size: 41, available: true },
      { size: 42, available: true },
      { size: 43, available: true },
      { size: 44, available: true },
      { size: 45, available: true },
      { size: 46, available: true }
    ],
    featured: true
  },
  {
    id: 'aethel-monk-saddle',
    name: 'The Sovereign Single Monk',
    collection: 'Men',
    category: 'Derbies',
    material: 'French Calfskin',
    priceUSD: 690,
    rating: 4.9,
    reviewCount: 22,
    tag: 'Signature Hardware',
    description: 'A sculptural single-strap monk shoe crowned with our custom matte champagne-brass buckle. Clean vamp lines with a chiseled toe designed for discerning formal occasions.',
    details: [
      'Hand-hammered brushed solid brass buckle with subtle satin coat',
      'Goodyear welted waist with violin-contoured arch support',
      'Hand-dyed crust calfskin with gentle transitional museum patina',
      'Channelled leather sole with hidden stitch channel',
      'Full leather heel stack with inlaid non-slip rubber quarter'
    ],
    materialsAndOrigin: 'Tanneries du Puy French calfskin. Hand-patinated in Florence, Italy.',
    shippingInfo: 'Complimentary expedited international courier with tracking and bespoke packaging.',
    colors: [
      {
        name: 'Saddle Tan',
        hex: '#8C5835',
        image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?q=80&w=1200&auto=format&fit=crop'
      },
      {
        name: 'Cigar Burnish',
        hex: '#3E2A1E',
        image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    sizes: [
      { size: 40, available: true },
      { size: 41, available: true },
      { size: 42, available: true },
      { size: 43, available: true },
      { size: 44, available: false },
      { size: 45, available: true }
    ],
    featured: false
  },
  {
    id: 'aethel-mule-palazzo',
    name: 'The Palazzo Sculpted Mule',
    collection: 'Women',
    category: 'Mules',
    material: 'French Calfskin',
    priceUSD: 480,
    rating: 5.0,
    reviewCount: 17,
    tag: 'Runway Highlight',
    description: 'An asymmetrical backless silhouette crafted from butter-soft glove leather. Minimalist square toe last with an inset stacked architectural wooden heel.',
    details: [
      'Glove-grade French nappa leather upper for unconstrained freedom',
      '35mm carved natural walnut block heel with satin protective sealant',
      'Padded lambskin footbed with ergonomic heel cushioning',
      'Couture leather sole with tonal non-slip injected forepart',
      'Effortless slip-on profile for elevated salon-to-street transitions'
    ],
    materialsAndOrigin: 'Responsibly sourced French nappa leather. Hand-formed in Bologna, Italy.',
    shippingInfo: 'Complimentary shipping in bespoke protective gift box with linen dust bags.',
    colors: [
      {
        name: 'Ivory Crème',
        hex: '#F2EFE9',
        image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?q=80&w=1200&auto=format&fit=crop'
      },
      {
        name: 'Obsidian Noir',
        hex: '#141414',
        image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    sizes: [
      { size: 36, available: true },
      { size: 37, available: true },
      { size: 38, available: true },
      { size: 39, available: false },
      { size: 40, available: true },
      { size: 41, available: true }
    ],
    featured: false
  },
  {
    id: 'aethel-boot-cortina',
    name: 'The Cortina Alpine Trekker',
    collection: 'Editions',
    category: 'Boots',
    material: 'Waxed Tuscan Suede',
    priceUSD: 720,
    rating: 4.9,
    reviewCount: 31,
    tag: 'Winter Edition',
    description: 'A fusion of Italian mountaineering heritage and bespoke tailoring. Features heavy waxed reverse suede, Norwegian welted welt stitching, and custom Vibram Montagna lug sole.',
    details: [
      'Genuine Norwegian welt with visible braided white thread construction',
      'Heavy-gauge waxed suede with extreme water and snow shedding properties',
      'Gusseted tongue to prevent moisture and debris ingress',
      'Solid d-ring alpine brass lacing eyelets with speed hooks',
      'Deep-tread Vibram commando rubber sole for alpine traction'
    ],
    materialsAndOrigin: 'Heavily waxed roughout suede from Tuscany. Constructed in the Dolomite foothills.',
    shippingInfo: 'Complimentary shipping. Includes heavy-duty winter and dress spare laces.',
    colors: [
      {
        name: 'Smoked Bark',
        hex: '#4A3B32',
        image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=1200&auto=format&fit=crop'
      },
      {
        name: 'Charcoal Nero',
        hex: '#232326',
        image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=1200&auto=format&fit=crop',
        secondaryImage: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    sizes: [
      { size: 40, available: true },
      { size: 41, available: true },
      { size: 42, available: true },
      { size: 43, available: true },
      { size: 44, available: true },
      { size: 45, available: false }
    ],
    featured: false
  }
];

// ==========================================
// RESILIENT LUXURY IMAGE WRAPPER
// ==========================================

const LuxuryImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  aspectRatio?: string;
}> = ({ src, alt, className = '', aspectRatio = 'aspect-[4/3]' }) => {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#F2F2EC] ${aspectRatio} ${className}`}>
      {!error ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          className={`w-full h-full object-cover object-center transition-all duration-700 ease-out ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
          }`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EFEFE9] text-stone-600">
          <div className="w-12 h-12 rounded-full border border-stone-300 flex items-center justify-center mb-2">
            <Sparkles className="w-5 h-5 text-stone-500 stroke-[1.5]" />
          </div>
          <span className="font-serif text-sm tracking-wide text-stone-800">{alt}</span>
          <span className="text-[10px] uppercase tracking-widest text-stone-400 mt-1">Aethel & Co. Atelier</span>
        </div>
      )}
    </div>
  );
};

// ==========================================
// MAIN LUXURY APPLICATION COMPONENT
// ==========================================

export default function App() {
  // Currency & Cart State
  const [currency, setCurrency] = useState<Currency>('USD');
  const [cart, setCart] = useState<CartItem[]>([
    {
      cartId: 'init-cart-1',
      productId: 'aethel-chelsea-01',
      name: 'The Obsidian Chelsea Boot',
      priceUSD: 680,
      size: 42,
      colorName: 'Obsidian Black',
      image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=1200&auto=format&fit=crop',
      quantity: 1,
      material: 'French Calfskin',
      monogram: 'A.V.'
    }
  ]);
  const [wishlist, setWishlist] = useState<string[]>(['aethel-loafer-solari']);

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isAtelierCareModalOpen, setIsAtelierCareModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Catalog Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollection, setSelectedCollection] = useState<'All' | 'Men' | 'Women' | 'Editions'>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  // Quick View Modal States
  const [modalSelectedColorIdx, setModalSelectedColorIdx] = useState(0);
  const [modalSelectedSize, setModalSelectedSize] = useState<number | null>(null);
  const [modalSelectedQty, setModalSelectedQty] = useState(1);
  const [modalActiveImageIdx, setModalActiveImageIdx] = useState(0);
  const [modalMonogram, setModalMonogram] = useState('');
  const [modalAdding, setModalAdding] = useState(false);
  const [modalAddedSuccess, setModalAddedSuccess] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'details' | 'materials' | 'shipping' | null>('details');

  // Interactive Material Texture Inspector
  const [activeTexture, setActiveTexture] = useState<'calfskin' | 'suede' | 'cordovan'>('calfskin');

  // Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);

  // Promo Code in Cart
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  // Card Color Preview State
  const [cardColorIndices, setCardColorIndices] = useState<Record<string, number>>({});

  // Virtual Measuring Tape & Last Fitting Tool State
  const [sizeGuideTab, setSizeGuideTab] = useState<'tape' | 'table'>('tape');
  const [footLengthCm, setFootLengthCm] = useState<number>(27.0);
  const [lengthUnit, setLengthUnit] = useState<'cm' | 'in'>('cm');
  const [footWidth, setFootWidth] = useState<'narrow' | 'standard' | 'wide'>('standard');
  const [chosenLast, setChosenLast] = useState<'florence' | 'milan' | 'riviera' | 'cortina'>('florence');

  // Intelligent Size & Last Recommendation Engine
  const sizeRecommendation = useMemo(() => {
    let baseSize = 42;
    if (footLengthCm < 24.8) baseSize = 39;
    else if (footLengthCm < 25.5) baseSize = 40;
    else if (footLengthCm < 26.2) baseSize = 41;
    else if (footLengthCm < 26.9) baseSize = 42;
    else if (footLengthCm < 27.6) baseSize = 43;
    else if (footLengthCm < 28.3) baseSize = 44;
    else if (footLengthCm < 29.0) baseSize = 45;
    else baseSize = 46;

    let adjustedSize = baseSize;
    let confidence = 98;
    let fitAdvice = '';

    if (footWidth === 'wide') {
      if (chosenLast === 'florence') {
        adjustedSize = Math.min(46, baseSize + 1);
        confidence = 94;
        fitAdvice = `Our Florence Last No. 01 features a chiseled tapered almond toe. For Wide (EE) width, sizing up to EU ${adjustedSize} provides necessary volume across the metatarsal joint.`;
      } else if (chosenLast === 'riviera') {
        adjustedSize = Math.min(46, baseSize + 1);
        confidence = 95;
        fitAdvice = `Unlined Belgian loafers fit close to the instep. Sizing up to EU ${adjustedSize} ensures effortless sockless wear without lateral pinching.`;
      } else {
        confidence = 97;
        fitAdvice = `The selected last accommodates wide volume naturally. True size EU ${adjustedSize} provides ideal room as Tuscan box calfskin relaxes ~2mm over early wears.`;
      }
    } else if (footWidth === 'narrow') {
      if (chosenLast === 'cortina') {
        adjustedSize = Math.max(39, baseSize - 1);
        confidence = 95;
        fitAdvice = `Alpine lasts provide generous interior room. For Narrow (D) feet, sizing down to EU ${adjustedSize} ensures firm heel retention and avoids forward slide.`;
      } else {
        confidence = 99;
        fitAdvice = `Narrow width pairs exquisitely with this sculpted waist. EU ${adjustedSize} will contour your arch and instep with bespoke precision.`;
      }
    } else {
      confidence = 99;
      fitAdvice = `Standard (E) width is true-to-fit on this last. EU ${adjustedSize} delivers the standard 6mm toe clearance and anatomical arch support.`;
    }

    return {
      size: adjustedSize,
      baseSize,
      confidence,
      fitAdvice
    };
  }, [footLengthCm, footWidth, chosenLast]);

  // Checkout Form State
  const [checkoutStep, setCheckoutStep] = useState<'details' | 'success'>('details');
  const [orderNumber, setOrderNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Trigger Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Open Quick View
  const openProductQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setModalSelectedColorIdx(cardColorIndices[product.id] || 0);
    const firstAvailable = product.sizes.find(s => s.available);
    setModalSelectedSize(firstAvailable ? firstAvailable.size : null);
    setModalSelectedQty(1);
    setModalActiveImageIdx(0);
    setModalMonogram('');
    setModalAddedSuccess(false);
  };

  // Toggle Wishlist
  const toggleWishlist = (productId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const product = PRODUCTS.find(p => p.id === productId);
    setWishlist(prev => {
      const isAlready = prev.includes(productId);
      if (isAlready) {
        showToast(`Removed from your saved archive.`);
        return prev.filter(id => id !== productId);
      } else {
        showToast(`Saved "${product?.name || 'Item'}" to your private archive.`);
        return [...prev, productId];
      }
    });
  };

  // Add to Cart
  const handleAddToCart = (
    product: Product,
    size: number,
    colorIdx: number,
    qty: number = 1,
    monogram?: string
  ) => {
    const chosenColor = product.colors[colorIdx] || product.colors[0];
    const cartId = `${product.id}-${size}-${chosenColor.name}-${monogram || ''}`;

    setCart(prev => {
      const existing = prev.find(item => item.cartId === cartId);
      if (existing) {
        return prev.map(item =>
          item.cartId === cartId ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [
        ...prev,
        {
          cartId,
          productId: product.id,
          name: product.name,
          priceUSD: product.priceUSD,
          size,
          colorName: chosenColor.name,
          image: chosenColor.image,
          quantity: qty,
          material: product.material,
          monogram
        }
      ];
    });

    showToast(`Added "${product.name}" (EU ${size}) to your bag.`);
  };

  const updateCartQuantity = (cartId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.cartId === cartId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeCartItem = (cartId: string) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
  };

  const handleQuickAddGrid = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const colorIdx = cardColorIndices[product.id] || 0;
    const firstAvailable = product.sizes.find(s => s.available);
    if (!firstAvailable) return;
    handleAddToCart(product, firstAvailable.size, colorIdx, 1);
    setIsCartOpen(true);
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      if (selectedCollection !== 'All' && p.collection !== selectedCollection) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedMaterial !== 'All' && p.material !== selectedMaterial) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.material.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query);
        if (!matches) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceUSD - b.priceUSD;
      if (sortBy === 'price-desc') return b.priceUSD - a.priceUSD;
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [selectedCollection, selectedCategory, selectedMaterial, searchQuery, sortBy]);

  // Financial Calculations
  const cartSubtotalUSD = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.priceUSD * item.quantity, 0);
  }, [cart]);

  const discountAmountUSD = (cartSubtotalUSD * discountPercent) / 100;
  const isFreeShipping = cartSubtotalUSD >= 500 || cartSubtotalUSD === 0;
  const shippingCostUSD = isFreeShipping ? 0 : 35;
  const cartTotalUSD = Math.max(0, cartSubtotalUSD - discountAmountUSD + shippingCostUSD);
  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'ATELIER10') {
      setDiscountPercent(10);
      setPromoMessage('Atelier 10% privilege applied.');
    } else if (promoCode.trim().toUpperCase() === 'CRAFT15') {
      setDiscountPercent(15);
      setPromoMessage('Master Craftsman 15% privilege applied.');
    } else {
      setPromoMessage('Invalid privilege code.');
      setTimeout(() => setPromoMessage(null), 3000);
    }
  };

  const handleCompleteCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerEmail || !customerName || !shippingAddress) return;
    setIsPlacingOrder(true);
    setTimeout(() => {
      const generatedOrder = `AETHEL-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderNumber(generatedOrder);
      setIsPlacingOrder(false);
      setCheckoutStep('success');
      setCart([]);
    }, 1400);
  };

  const scrollTo = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
        setIsWishlistOpen(false);
        setIsSearchOpen(false);
        setIsSizeGuideOpen(false);
        setIsCheckoutModalOpen(false);
        setIsAtelierCareModalOpen(false);
        setQuickViewProduct(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[#FBFBF9] text-[#121212] font-sans antialiased selection:bg-[#121212] selection:text-[#FBFBF9]">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#121212] text-[#FBFBF9] px-5 py-3 border border-stone-700 shadow-2xl flex items-center gap-3 text-xs tracking-wide animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ==========================================
          1. TOP PRIVILEGE ANNOUNCEMENT
      ========================================== */}
      <div className="bg-[#121212] text-[#FBFBF9] px-4 py-2.5 text-center text-[11px] tracking-[0.25em] uppercase font-medium border-b border-stone-800 flex items-center justify-center gap-3">
        <span className="text-[#C5A880] font-semibold">Atelier Privilege</span>
        <span className="text-stone-600">|</span>
        <span>Complimentary Worldwide White-Glove Courier Delivery & Wooden Lasts Included</span>
      </div>

      {/* ==========================================
          2. HEADER (ONE-ROW TOP BAR CONTRACT)
      ========================================== */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FBFBF9]/95 border-b border-[#E5E5E0] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* ZONE 1: BRAND LOGO */}
          <div className="flex items-center">
            <button
              onClick={() => {
                setSelectedCollection('All');
                setSelectedCategory('All');
                setSelectedMaterial('All');
                setSearchQuery('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left group cursor-pointer focus-visible:outline-none"
              aria-label="Aethel & Co. Home"
            >
              <span className="font-serif text-2xl sm:text-3xl tracking-[0.22em] font-light text-[#121212] block group-hover:opacity-80 transition-opacity">
                AETHEL & CO.
              </span>
            </button>
          </div>

          {/* ZONE 2: PRIMARY NAVIGATION */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-10 text-xs uppercase tracking-[0.2em] font-medium text-stone-700">
            <button
              onClick={() => {
                setSelectedCollection('Men');
                scrollTo('collection-grid');
              }}
              className={`transition-colors hover:text-[#121212] cursor-pointer pb-1 border-b ${
                selectedCollection === 'Men' ? 'border-[#121212] text-[#121212]' : 'border-transparent text-stone-600'
              }`}
            >
              Men’s Archive
            </button>
            <button
              onClick={() => {
                setSelectedCollection('Women');
                scrollTo('collection-grid');
              }}
              className={`transition-colors hover:text-[#121212] cursor-pointer pb-1 border-b ${
                selectedCollection === 'Women' ? 'border-[#121212] text-[#121212]' : 'border-transparent text-stone-600'
              }`}
            >
              Women’s Editions
            </button>
            <button
              onClick={() => {
                setSelectedCollection('Editions');
                scrollTo('collection-grid');
              }}
              className={`transition-colors hover:text-[#121212] cursor-pointer pb-1 border-b ${
                selectedCollection === 'Editions' ? 'border-[#121212] text-[#121212]' : 'border-transparent text-stone-600'
              }`}
            >
              Private Editions
            </button>
            <button
              onClick={() => scrollTo('craftsmanship-story')}
              className="transition-colors hover:text-[#121212] cursor-pointer pb-1 border-b border-transparent text-stone-600"
            >
              The Atelier Craft
            </button>
          </nav>

          {/* ZONE 3: ACTIONS & UTILITIES */}
          <div className="flex items-center gap-3 sm:gap-5">
            
            {/* Currency Selector */}
            <div className="relative group hidden sm:block">
              <div className="flex items-center gap-1 text-[11px] tracking-widest text-stone-700 hover:text-black uppercase cursor-pointer py-1">
                <Globe className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>{currency}</span>
              </div>
              <div className="absolute right-0 top-full mt-1 w-28 bg-[#FBFBF9] border border-[#E5E5E0] shadow-xl py-1.5 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-50">
                {(['USD', 'EUR', 'GBP'] as Currency[]).map(curr => (
                  <button
                    key={curr}
                    onClick={() => setCurrency(curr)}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-[#F2F2EC] cursor-pointer ${
                      currency === curr ? 'font-semibold text-black' : 'text-stone-600'
                    }`}
                  >
                    <span>{curr}</span>
                    <span className="text-stone-400">{CURRENCY_RATES[curr].symbol}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Search Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-stone-800 hover:text-black transition-colors cursor-pointer"
              aria-label="Search Collection"
            >
              <Search className="w-4 h-4 stroke-[1.5]" />
            </button>

            {/* Wishlist Trigger */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="p-2 text-stone-800 hover:text-black transition-colors relative cursor-pointer"
              aria-label="View Saved Wishlist"
            >
              <Heart className={`w-4 h-4 stroke-[1.5] ${wishlist.length > 0 ? 'fill-stone-900 text-stone-900' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#121212] text-[#FBFBF9] text-[9px] font-medium flex items-center justify-center rounded-full">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Bag Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 pl-3 pr-3.5 py-1.5 border border-stone-300 hover:border-black transition-colors cursor-pointer bg-transparent"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
              <span className="text-xs font-semibold tracking-wider tabular-nums">
                {totalCartCount}
              </span>
            </button>
          </div>

        </div>
      </header>

      {/* ==========================================
          SEARCH OVERLAY MODAL
      ========================================== */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-[#121212]/70 backdrop-blur-sm flex items-start justify-center pt-24 px-4">
          <div className="bg-[#FBFBF9] border border-[#E5E5E0] w-full max-w-2xl p-6 sm:p-8 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <span className="text-xs uppercase tracking-widest text-stone-500 font-medium">
                Search Atelier Archive
              </span>
              <button
                onClick={() => setIsSearchOpen(false)}
                className="p-1 hover:text-black text-stone-500 cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            <div className="mt-4 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search Chelsea, Loafer, Suede, Cordovan, Derby..."
                autoFocus
                className="w-full bg-transparent border-b-2 border-stone-900 py-3 pl-2 pr-10 text-xl font-serif placeholder:font-sans placeholder:text-sm placeholder:text-stone-400 focus:outline-none"
              />
              <Search className="absolute right-2 top-4 w-5 h-5 text-stone-400" />
            </div>

            <div className="mt-6 flex items-center justify-between text-xs text-stone-500">
              <span>Try: French Calfskin, Belgian Loafer, Goodyear Welt</span>
              <button
                onClick={() => {
                  setIsSearchOpen(false);
                  scrollTo('collection-grid');
                }}
                className="text-black underline font-medium hover:text-stone-600 cursor-pointer"
              >
                Inspect Results ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          3. HERO SECTION (EDITORIAL POWER SPLIT)
      ========================================== */}
      <section className="relative border-b border-[#E5E5E0] bg-[#F7F7F2] overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[620px] lg:min-h-[680px] items-stretch">
          
          {/* Editorial Column Left */}
          <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-16 lg:py-24">
            
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-[#A2825B] font-semibold mb-6">
              <Compass className="w-3.5 h-3.5" />
              <span>Florence Atelier · Est. 1892</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08] font-light text-[#121212] mb-6 max-w-xl text-balance">
              Architectural purity. <br />
              <span className="italic font-normal">Sculpted for eternity.</span>
            </h1>

            <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-lg mb-8 font-light">
              We engineer luxury footwear with uncompromising cordwaining rigor. Hand-lasted on sculpted beechwood over fourteen days and Goodyear-welted with single-piece Tuscan hides.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                onClick={() => scrollTo('collection-grid')}
                className="px-8 py-4 bg-[#121212] text-[#FBFBF9] text-xs uppercase tracking-[0.2em] font-medium hover:bg-stone-800 transition-all flex items-center justify-center gap-3 cursor-pointer group shadow-sm"
              >
                <span>Explore Permanent Archive</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform stroke-[1.5]" />
              </button>

              <button
                onClick={() => scrollTo('craftsmanship-story')}
                className="px-8 py-4 border border-stone-400 text-[#121212] text-xs uppercase tracking-[0.2em] font-medium hover:border-black hover:bg-[#F2F2EC] transition-all flex items-center justify-center cursor-pointer"
              >
                The Cordwaining Craft
              </button>
            </div>

            {/* Pillar Badges */}
            <div className="grid grid-cols-3 gap-6 pt-12 mt-12 border-t border-stone-300/80">
              <div>
                <p className="text-xs uppercase tracking-widest font-semibold text-stone-900 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#A2825B]" />
                  <span>270° Welt</span>
                </p>
                <p className="text-[11px] text-stone-500 mt-1">Resolable for lifetime wear</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest font-semibold text-stone-900 flex items-center gap-1.5">
                  <Feather className="w-3.5 h-3.5 text-[#A2825B]" />
                  <span>Full-Grain</span>
                </p>
                <p className="text-[11px] text-stone-500 mt-1">Vegetable-glazed hides</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest font-semibold text-stone-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#A2825B]" />
                  <span>14-Day Last</span>
                </p>
                <p className="text-[11px] text-stone-500 mt-1">Molded arch contours</p>
              </div>
            </div>

          </div>

          {/* High-Impact Imagery Right */}
          <div className="lg:col-span-6 relative bg-stone-200 min-h-[420px] lg:min-h-full">
            <LuxuryImage
              src="https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=1600&auto=format&fit=crop"
              alt="Aethel and Co. Bespoke Chelsea Silhouette"
              aspectRatio="aspect-auto"
              className="w-full h-full min-h-[420px] lg:min-h-full object-cover"
            />
            <div className="absolute bottom-6 left-6 right-6 bg-[#FBFBF9]/95 backdrop-blur-md p-5 border border-[#E5E5E0] hidden sm:flex items-center justify-between shadow-lg">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#A2825B] font-semibold">Atelier Spotlight</p>
                <p className="text-base font-serif text-stone-900 mt-0.5">The Obsidian Edition Chelsea · No. 01</p>
              </div>
              <button
                onClick={() => {
                  const target = PRODUCTS.find(p => p.id === 'aethel-chelsea-01');
                  if (target) openProductQuickView(target);
                }}
                className="px-4 py-2 bg-[#121212] text-[#FBFBF9] text-[11px] uppercase tracking-widest hover:bg-stone-800 transition-colors cursor-pointer"
              >
                Inspect Pair
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* ==========================================
          MARQUEE ATELIER TRAITS STRIP
      ========================================== */}
      <div className="border-b border-stone-200 bg-[#121212] text-stone-300 py-3.5 overflow-hidden text-xs uppercase tracking-[0.3em] font-medium">
        <div className="flex items-center justify-around gap-8 whitespace-nowrap px-4 opacity-90">
          <span>Goodyear Welted 270°</span>
          <span className="text-[#C5A880]">✦</span>
          <span>Tuscan Tannery Consortium</span>
          <span className="text-[#C5A880]">✦</span>
          <span>Oak-Bark Tanned Leather Soles</span>
          <span className="text-[#C5A880]">✦</span>
          <span>Hand-Lasted in Florence</span>
          <span className="text-[#C5A880]">✦</span>
          <span>Lifetime Resoling Privilege</span>
        </div>
      </div>

      {/* ==========================================
          4. PRODUCT ARCHIVE & INTERACTIVE CATALOG
      ========================================== */}
      <section id="collection-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 scroll-mt-12">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-[#E5E5E0] gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#A2825B] font-semibold mb-2">
              <span>Bespoke Archive</span>
              <span aria-hidden="true">·</span>
              <span>Handmade in Italy</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 font-light">
              The Permanent Footwear Archive
            </h2>
          </div>

          <p className="text-xs text-stone-500 max-w-sm tracking-wide">
            Presenting <span className="text-black font-semibold tabular-nums">{filteredProducts.length}</span> handcrafted silhouettes in {currency}.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-10 bg-[#F7F7F2] p-4 border border-stone-200">
          
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Loafers', 'Boots', 'Sneakers', 'Derbies', 'Mules'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#121212] text-[#FBFBF9] font-medium shadow-sm'
                    : 'bg-[#EFEFEA] text-stone-700 hover:bg-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Secondary Selectors */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Material */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider text-stone-500 hidden sm:inline">Hide:</span>
              <select
                value={selectedMaterial}
                onChange={e => setSelectedMaterial(e.target.value)}
                className="bg-[#FBFBF9] border border-stone-300 text-xs px-3 py-2 text-stone-800 focus:outline-none focus:border-black cursor-pointer"
              >
                <option value="All">All Hides & Suedes</option>
                <option value="French Calfskin">French Calfskin</option>
                <option value="Waxed Tuscan Suede">Waxed Tuscan Suede</option>
                <option value="Italian Nubuck">Italian Nubuck</option>
                <option value="Shell Cordovan">Shell Cordovan</option>
                <option value="Full-Grain Box Calf">Full-Grain Box Calf</option>
              </select>
            </div>

            {/* Sorter */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider text-stone-500 hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="bg-[#FBFBF9] border border-stone-300 text-xs px-3 py-2 text-stone-800 focus:outline-none focus:border-black cursor-pointer"
              >
                <option value="featured">Atelier Signature</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            {/* Reset */}
            {(selectedCategory !== 'All' || selectedMaterial !== 'All' || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedMaterial('All');
                  setSelectedCollection('All');
                  setSearchQuery('');
                }}
                className="text-xs text-stone-600 hover:text-black underline cursor-pointer ml-1"
              >
                Reset
              </button>
            )}

          </div>

        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-stone-300 bg-[#F9F9F6] p-8">
            <p className="font-serif text-2xl text-stone-800">No footwear matches your specific criteria.</p>
            <p className="text-xs text-stone-500 mt-2">Adjust your material filter or search query.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedMaterial('All');
                setSelectedCollection('All');
                setSearchQuery('');
              }}
              className="mt-6 px-6 py-2.5 bg-[#121212] text-[#FBFBF9] text-xs uppercase tracking-widest cursor-pointer"
            >
              Reset Archive Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {filteredProducts.map(product => {
              const activeColorIdx = cardColorIndices[product.id] || 0;
              const activeColor = product.colors[activeColorIdx] || product.colors[0];
              const isWishlisted = wishlist.includes(product.id);

              return (
                <article
                  key={product.id}
                  onClick={() => openProductQuickView(product)}
                  className="group flex flex-col bg-[#FBFBF9] cursor-pointer transition-all duration-300 border border-transparent hover:border-stone-300 p-2 relative shadow-2xs hover:shadow-md"
                >
                  {/* Card Image */}
                  <div className="relative aspect-[4/3] bg-[#F2F2EC] overflow-hidden border border-stone-200">
                    <LuxuryImage
                      src={activeColor.image}
                      alt={product.name}
                      aspectRatio="aspect-[4/3]"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                    />

                    {/* Badge */}
                    {product.tag && (
                      <div className="absolute top-3 left-3 bg-[#121212]/90 backdrop-blur-xs px-2.5 py-1 text-[10px] uppercase tracking-widest text-[#FBFBF9] font-medium border border-stone-700">
                        {product.tag}
                      </div>
                    )}

                    {/* Wishlist */}
                    <button
                      onClick={e => toggleWishlist(product.id, e)}
                      aria-label="Save to Wishlist"
                      className="absolute top-3 right-3 p-2 bg-[#FBFBF9]/90 backdrop-blur-xs hover:bg-white text-stone-800 transition-colors border border-stone-300 cursor-pointer shadow-sm"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 stroke-[1.5] ${
                          isWishlisted ? 'fill-stone-900 text-stone-900' : 'text-stone-700'
                        }`}
                      />
                    </button>

                    {/* Quick Add Overlay on Hover */}
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between gap-2">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          openProductQuickView(product);
                        }}
                        className="flex-1 py-2 bg-[#FBFBF9] text-[#121212] text-[11px] uppercase tracking-widest font-semibold hover:bg-white transition-colors cursor-pointer text-center"
                      >
                        Inspect Details
                      </button>
                      <button
                        onClick={e => handleQuickAddGrid(product, e)}
                        className="px-3 py-2 bg-[#121212] text-[#FBFBF9] text-[11px] uppercase tracking-widest font-medium hover:bg-stone-800 transition-colors cursor-pointer"
                        title="Quick Add to Bag"
                      >
                        + Bag
                      </button>
                    </div>
                  </div>

                  {/* Card Metadata */}
                  <div className="pt-4 px-1 flex flex-col flex-1">
                    
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-stone-500 mb-1">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.material}</span>
                    </div>

                    <h3 className="font-serif text-lg sm:text-xl text-stone-900 group-hover:text-stone-600 transition-colors">
                      {product.name}
                    </h3>

                    {/* Swatches & Price */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-200">
                      
                      <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                        {product.colors.map((c, idx) => (
                          <button
                            key={c.name}
                            onClick={() =>
                              setCardColorIndices(prev => ({ ...prev, [product.id]: idx }))
                            }
                            title={c.name}
                            className={`w-3.5 h-3.5 rounded-full border transition-all cursor-pointer ${
                              activeColorIdx === idx
                                ? 'border-black scale-125 ring-1 ring-stone-400'
                                : 'border-stone-300 opacity-70 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                        <span className="text-[10px] text-stone-400 uppercase tracking-widest ml-1">
                          {activeColor.name}
                        </span>
                      </div>

                      <div className="text-sm font-semibold tracking-tight text-stone-900 tabular-nums">
                        {formatPrice(product.priceUSD, currency)}
                      </div>

                    </div>

                  </div>
                </article>
              );
            })}
          </div>
        )}

      </section>

      {/* ==========================================
          5. INTERACTIVE LEATHER & TACTILE INSPECTOR
      ========================================== */}
      <section className="bg-[#F2F2EC] py-20 border-y border-stone-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-[0.25em] text-[#A2825B] font-semibold mb-2">
              Tactile Provenance
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 font-light">
              The Tuscan Tannery Selection
            </h2>
            <p className="text-xs text-stone-600 mt-2 leading-relaxed">
              Explore the individual characteristics, temper, and aging qualities of our certified leathers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Leather 1 */}
            <div
              onClick={() => setActiveTexture('calfskin')}
              className={`p-6 border transition-all cursor-pointer bg-[#FBFBF9] ${
                activeTexture === 'calfskin' ? 'border-black ring-1 ring-black shadow-md' : 'border-stone-300 hover:border-stone-500'
              }`}
            >
              <span className="text-[10px] uppercase tracking-widest text-[#A2825B] font-semibold">Origin: France / Florence</span>
              <h3 className="font-serif text-xl text-stone-900 mt-1">Full-Grain Box Calf</h3>
              <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                Tanned using natural chestnut extracts. Possesses a firm temper that molds intimately to the bone structure of the foot within five wears.
              </p>
              <div className="mt-4 pt-3 border-t border-stone-200 text-[11px] text-stone-500 flex justify-between">
                <span>Aging: Deep Luminous Patina</span>
                <span className="font-semibold text-black">Firm / Supple</span>
              </div>
            </div>

            {/* Leather 2 */}
            <div
              onClick={() => setActiveTexture('suede')}
              className={`p-6 border transition-all cursor-pointer bg-[#FBFBF9] ${
                activeTexture === 'suede' ? 'border-black ring-1 ring-black shadow-md' : 'border-stone-300 hover:border-stone-500'
              }`}
            >
              <span className="text-[10px] uppercase tracking-widest text-[#A2825B] font-semibold">Origin: Santa Croce, Italy</span>
              <h3 className="font-serif text-xl text-stone-900 mt-1">Waxed Reverse Suede</h3>
              <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                Reversed calfskin infused with hot carnauba wax. Naturally sheds rain, snow, and salon spills with an ultra-soft velvet underside.
              </p>
              <div className="mt-4 pt-3 border-t border-stone-200 text-[11px] text-stone-500 flex justify-between">
                <span>Aging: Weathered Character</span>
                <span className="font-semibold text-black">Water-Repellent</span>
              </div>
            </div>

            {/* Leather 3 */}
            <div
              onClick={() => setActiveTexture('cordovan')}
              className={`p-6 border transition-all cursor-pointer bg-[#FBFBF9] ${
                activeTexture === 'cordovan' ? 'border-black ring-1 ring-black shadow-md' : 'border-stone-300 hover:border-stone-500'
              }`}
            >
              <span className="text-[10px] uppercase tracking-widest text-[#A2825B] font-semibold">Origin: Horween / Marche</span>
              <h3 className="font-serif text-xl text-stone-900 mt-1">Genuine Shell Cordovan</h3>
              <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                Glazed over a six-month vegetable tanning process. Rather than creasing, it yields elegant undulating ripples that endure for fifty years.
              </p>
              <div className="mt-4 pt-3 border-t border-stone-200 text-[11px] text-stone-500 flex justify-between">
                <span>Aging: Heirloom Non-Creasing</span>
                <span className="font-semibold text-black">Rare Equine Membrane</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ==========================================
          6. EDITORIAL & CRAFTSMANSHIP STORY
      ========================================== */}
      <section id="craftsmanship-story" className="bg-[#18181A] text-[#FBFBF9] py-20 lg:py-28 border-y border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Storytelling Text */}
            <div className="lg:col-span-6 space-y-6">
              
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#C5A880]">
                <span>Artisanal Mastery</span>
                <span aria-hidden="true">·</span>
                <span>The Florence Workshop</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight leading-[1.15] text-balance">
                Two hundred hands. <br />
                Fourteen days on the wooden last.
              </h2>

              <p className="text-stone-300 text-sm sm:text-base leading-relaxed font-light">
                In an era of disposable mass manufacturing, our workshop in Tuscany upholds the slow cordwaining traditions established in 1892. Each upper is hand-lasted over sculpted beechwood blocks and rested for two weeks to ensure permanent shape retention.
              </p>

              <div className="space-y-4 pt-4 border-t border-stone-800">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full border border-stone-700 flex items-center justify-center shrink-0 mt-0.5 text-stone-300 text-xs font-serif">
                    01
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold tracking-wide text-stone-200">Goodyear Welted Architecture</h4>
                    <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                      A supple leather welt stitched between upper and insole allows our shoes to be completely resoled repeatedly for decades.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full border border-stone-700 flex items-center justify-center shrink-0 mt-0.5 text-stone-300 text-xs font-serif">
                    02
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold tracking-wide text-stone-200">Full-Grain Tuscan Tanning</h4>
                    <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                      Using natural chestnut and mimosa tannins, our hides develop a rich, luminous patina that deepens with every mile walked.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full border border-stone-700 flex items-center justify-center shrink-0 mt-0.5 text-stone-300 text-xs font-serif">
                    03
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold tracking-wide text-stone-200">Violin-Waist Arch Support</h4>
                    <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                      Carved oak-bark outsoles are bevelled tightly under the instep, cradling your foot with anatomical precision.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-6">
                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C5A880] hover:text-[#e4caa3] transition-colors cursor-pointer"
                >
                  <span>Explore Sizing & Last Anatomy</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setIsAtelierCareModalOpen(true)}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-stone-300 hover:text-white transition-colors cursor-pointer"
                >
                  <span>Lifetime Resoling Service</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

            {/* Atelier Photography Grid */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <LuxuryImage
                  src="https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=800&auto=format&fit=crop"
                  alt="Cordwainer Handcrafting Leather Upper"
                  aspectRatio="aspect-[3/4]"
                  className="border border-stone-800"
                />
                <div className="p-4 bg-[#212124] border border-stone-800">
                  <p className="font-serif italic text-sm text-stone-200">"The leather remembers the hand that shaped it."</p>
                  <p className="text-[10px] uppercase tracking-widest text-stone-400 mt-1">Marco V., Master Lastmaker</p>
                </div>
              </div>

              <div className="space-y-4 pt-8">
                <div className="p-4 bg-[#212124] border border-stone-800">
                  <p className="text-xs uppercase tracking-widest font-semibold text-[#C5A880]">Hand-Stitched</p>
                  <p className="text-[11px] text-stone-400 mt-1">200+ discrete manual steps per pair</p>
                </div>
                <LuxuryImage
                  src="https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800&auto=format&fit=crop"
                  alt="Finishing Oak Bark Tanned Sole"
                  aspectRatio="aspect-[3/4]"
                  className="border border-stone-800"
                />
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ==========================================
          7. QUICK VIEW / PRODUCT DETAIL MODAL
      ========================================== */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 bg-[#121212]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          
          <div className="bg-[#FBFBF9] border border-[#E5E5E0] w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl relative">
            
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-[#FBFBF9] hover:bg-stone-200 text-stone-800 border border-stone-300 transition-colors cursor-pointer"
              aria-label="Close product view"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 p-6 sm:p-10">
              
              {/* Gallery Images Column */}
              <div className="md:col-span-6 flex flex-col gap-4">
                
                {/* Main Large Image */}
                <div className="aspect-[4/3] bg-[#F2F2EC] border border-stone-200 overflow-hidden relative">
                  <LuxuryImage
                    src={
                      modalActiveImageIdx === 0
                        ? (quickViewProduct.colors[modalSelectedColorIdx]?.image || quickViewProduct.colors[0].image)
                        : (quickViewProduct.colors[modalSelectedColorIdx]?.secondaryImage || quickViewProduct.colors[0].image)
                    }
                    alt={quickViewProduct.name}
                    aspectRatio="aspect-[4/3]"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Thumbnails */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setModalActiveImageIdx(0)}
                    className={`aspect-[4/3] border overflow-hidden transition-all cursor-pointer ${
                      modalActiveImageIdx === 0 ? 'border-black ring-1 ring-black' : 'border-stone-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <LuxuryImage
                      src={quickViewProduct.colors[modalSelectedColorIdx]?.image || quickViewProduct.colors[0].image}
                      alt="Primary Angle"
                      aspectRatio="aspect-[4/3]"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  {quickViewProduct.colors[modalSelectedColorIdx]?.secondaryImage && (
                    <button
                      onClick={() => setModalActiveImageIdx(1)}
                      className={`aspect-[4/3] border overflow-hidden transition-all cursor-pointer ${
                        modalActiveImageIdx === 1 ? 'border-black ring-1 ring-black' : 'border-stone-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <LuxuryImage
                        src={quickViewProduct.colors[modalSelectedColorIdx]?.secondaryImage || ''}
                        alt="Editorial Angle"
                        aspectRatio="aspect-[4/3]"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  )}
                </div>

                <div className="bg-[#F7F7F2] p-3 text-center border border-stone-200 text-stone-600 text-xs flex items-center justify-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-stone-700" />
                  <span>Includes Bespoke Cedar Lasts & Velvet Travel Pouches</span>
                </div>

              </div>

              {/* Purchase Details Column */}
              <div className="md:col-span-6 flex flex-col justify-between">
                
                <div>
                  <div className="flex items-center justify-between text-xs text-stone-500 uppercase tracking-widest mb-1.5">
                    <span>{quickViewProduct.collection} · {quickViewProduct.category}</span>
                    <span className="flex items-center gap-1 text-stone-800 font-medium">
                      ★ {quickViewProduct.rating} ({quickViewProduct.reviewCount})
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl text-stone-900 font-light">
                    {quickViewProduct.name}
                  </h3>

                  <div className="mt-2 text-xl font-medium text-stone-900 tabular-nums">
                    {formatPrice(quickViewProduct.priceUSD, currency)}
                  </div>

                  <p className="mt-3 text-stone-600 text-xs sm:text-sm leading-relaxed">
                    {quickViewProduct.description}
                  </p>

                  {/* Color Selector */}
                  <div className="mt-6 pt-4 border-t border-stone-200">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="uppercase tracking-widest text-stone-500 font-medium">Finish / Tone</span>
                      <span className="font-medium text-stone-900">
                        {quickViewProduct.colors[modalSelectedColorIdx]?.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {quickViewProduct.colors.map((col, idx) => (
                        <button
                          key={col.name}
                          onClick={() => {
                            setModalSelectedColorIdx(idx);
                            setModalActiveImageIdx(0);
                          }}
                          className={`flex items-center gap-2 px-3 py-1.5 border text-xs cursor-pointer transition-all ${
                            modalSelectedColorIdx === idx
                              ? 'border-black bg-stone-100 font-medium'
                              : 'border-stone-300 hover:border-stone-500'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-stone-400"
                            style={{ backgroundColor: col.hex }}
                          />
                          <span>{col.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size Selector */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="uppercase tracking-widest text-stone-500 font-medium">Select Size (EU)</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            if (quickViewProduct.category === 'Boots') setChosenLast('florence');
                            else if (quickViewProduct.category === 'Loafers') setChosenLast('riviera');
                            else if (quickViewProduct.category === 'Sneakers') setChosenLast('milan');
                            else if (quickViewProduct.category === 'Derbies') setChosenLast('milan');
                            else setChosenLast('florence');
                            setSizeGuideTab('tape');
                            setIsSizeGuideOpen(true);
                          }}
                          className="text-[#A2825B] hover:text-black font-medium underline flex items-center gap-1 cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                          <span>Virtual Tape Sizer</span>
                        </button>
                        <span className="text-stone-300">·</span>
                        <button
                          onClick={() => {
                            setSizeGuideTab('table');
                            setIsSizeGuideOpen(true);
                          }}
                          className="text-stone-600 underline hover:text-black cursor-pointer"
                        >
                          Table
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {quickViewProduct.sizes.map(({ size, available }) => (
                        <button
                          key={size}
                          disabled={!available}
                          onClick={() => setModalSelectedSize(size)}
                          className={`py-2 text-xs font-medium border transition-all cursor-pointer ${
                            !available
                              ? 'border-stone-200 bg-stone-100 text-stone-400 line-through cursor-not-allowed'
                              : modalSelectedSize === size
                              ? 'border-black bg-[#121212] text-[#FBFBF9]'
                              : 'border-stone-300 hover:border-black text-stone-800'
                          }`}
                        >
                          EU {size}
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] text-stone-500 mt-2 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      <span>True to European standard last sizing. If between sizes, choose one down.</span>
                    </p>
                  </div>

                  {/* Monogram Feature */}
                  <div className="mt-4 pt-4 border-t border-stone-200">
                    <label className="block text-xs uppercase tracking-widest text-stone-600 font-medium mb-1">
                      Complimentary Monogram (Optional, e.g. "A.V.")
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={modalMonogram}
                      onChange={e => setModalMonogram(e.target.value.toUpperCase())}
                      placeholder="Enter up to 3 initials"
                      className="w-full bg-[#FBFBF9] border border-stone-300 px-3 py-1.5 text-xs text-stone-900 focus:outline-none focus:border-black uppercase tracking-widest"
                    />
                  </div>

                  {/* Add to Bag Row */}
                  <div className="mt-6 pt-4 border-t border-stone-200 flex items-center gap-3">
                    
                    <div className="flex items-center border border-stone-300 bg-white">
                      <button
                        onClick={() => setModalSelectedQty(Math.max(1, modalSelectedQty - 1))}
                        className="p-2.5 text-stone-600 hover:text-black cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold tabular-nums text-stone-900">
                        {modalSelectedQty}
                      </span>
                      <button
                        onClick={() => setModalSelectedQty(modalSelectedQty + 1)}
                        className="p-2.5 text-stone-600 hover:text-black cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      disabled={!modalSelectedSize || modalAdding}
                      onClick={() => {
                        if (!modalSelectedSize) return;
                        setModalAdding(true);
                        setTimeout(() => {
                          handleAddToCart(
                            quickViewProduct,
                            modalSelectedSize,
                            modalSelectedColorIdx,
                            modalSelectedQty,
                            modalMonogram || undefined
                          );
                          setModalAdding(false);
                          setModalAddedSuccess(true);
                          setTimeout(() => setModalAddedSuccess(false), 2000);
                        }, 400);
                      }}
                      className={`flex-1 py-3 text-xs uppercase tracking-widest font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        !modalSelectedSize
                          ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                          : modalAddedSuccess
                          ? 'bg-emerald-800 text-white'
                          : 'bg-[#121212] text-[#FBFBF9] hover:bg-stone-800'
                      }`}
                    >
                      {modalAdding ? (
                        <span>Adding to Bag...</span>
                      ) : modalAddedSuccess ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Added to Your Bag</span>
                        </>
                      ) : !modalSelectedSize ? (
                        <span>Select Size</span>
                      ) : (
                        <span>Add To Bag · {formatPrice(quickViewProduct.priceUSD * modalSelectedQty, currency)}</span>
                      )}
                    </button>

                    <button
                      onClick={() => toggleWishlist(quickViewProduct.id)}
                      className="p-3 border border-stone-300 hover:border-black transition-colors cursor-pointer"
                      title="Save to Wishlist"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          wishlist.includes(quickViewProduct.id) ? 'fill-black text-black' : 'text-stone-700'
                        }`}
                      />
                    </button>

                  </div>

                </div>

                {/* Accordions */}
                <div className="mt-8 border-t border-stone-200 text-xs divide-y divide-stone-200">
                  <div className="py-2.5">
                    <button
                      onClick={() => setOpenAccordion(openAccordion === 'details' ? null : 'details')}
                      className="w-full flex items-center justify-between font-medium text-stone-900 text-left py-1 cursor-pointer"
                    >
                      <span>Product Craft & Specifications</span>
                      {openAccordion === 'details' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {openAccordion === 'details' && (
                      <ul className="mt-2 space-y-1.5 text-stone-600 pl-4 list-disc">
                        {quickViewProduct.details.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="py-2.5">
                    <button
                      onClick={() => setOpenAccordion(openAccordion === 'materials' ? null : 'materials')}
                      className="w-full flex items-center justify-between font-medium text-stone-900 text-left py-1 cursor-pointer"
                    >
                      <span>Materials & Provenance</span>
                      {openAccordion === 'materials' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {openAccordion === 'materials' && (
                      <p className="mt-2 text-stone-600 leading-relaxed">
                        {quickViewProduct.materialsAndOrigin}
                      </p>
                    )}
                  </div>

                  <div className="py-2.5">
                    <button
                      onClick={() => setOpenAccordion(openAccordion === 'shipping' ? null : 'shipping')}
                      className="w-full flex items-center justify-between font-medium text-stone-900 text-left py-1 cursor-pointer"
                    >
                      <span>Complimentary Shipping & Returns</span>
                      {openAccordion === 'shipping' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {openAccordion === 'shipping' && (
                      <p className="mt-2 text-stone-600 leading-relaxed">
                        {quickViewProduct.shippingInfo}
                      </p>
                    )}
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>
      )}

      {/* ==========================================
          8. SLIDE-OVER CART DRAWER
      ========================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-[#FBFBF9] border-l border-[#E5E5E0] shadow-2xl flex flex-col">
              
              {/* Header */}
              <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-[#F7F7F2]">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
                  <span className="font-serif text-lg tracking-wide text-stone-900">
                    Your Shopping Bag ({totalCartCount})
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 hover:text-black text-stone-500 cursor-pointer"
                  aria-label="Close Bag"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              {/* Free Delivery Threshold */}
              <div className="px-6 py-3 bg-[#EFEFEA] border-b border-stone-200 text-xs">
                {cartSubtotalUSD >= 500 ? (
                  <div className="flex items-center gap-2 text-emerald-800 font-medium">
                    <Check className="w-3.5 h-3.5" />
                    <span>Complimentary White-Glove Delivery Unlocked</span>
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-between text-stone-600 text-[11px] mb-1">
                      <span>Add {formatPrice(500 - cartSubtotalUSD, currency)} for Complimentary Delivery</span>
                      <span className="font-semibold tabular-nums">{Math.round((cartSubtotalUSD / 500) * 100)}%</span>
                    </div>
                    <div className="w-full bg-stone-300 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-stone-900 h-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (cartSubtotalUSD / 500) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Item List */}
              <div className="flex-1 overflow-y-auto p-6 divide-y divide-stone-200">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-500">
                    <ShoppingBag className="w-12 h-12 stroke-[1] text-stone-400 mb-3" />
                    <p className="font-serif text-lg text-stone-800">Your bag is currently empty.</p>
                    <p className="text-xs text-stone-500 mt-1 max-w-xs">
                      Discover our handcrafted footwear archive and select a bespoke pair.
                    </p>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        scrollTo('collection-grid');
                      }}
                      className="mt-6 px-6 py-2.5 bg-[#121212] text-[#FBFBF9] text-xs uppercase tracking-widest hover:bg-stone-800 cursor-pointer"
                    >
                      Browse Archive
                    </button>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.cartId} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                      <div className="w-20 h-20 bg-stone-200 border border-stone-200 shrink-0 overflow-hidden">
                        <LuxuryImage
                          src={item.image}
                          alt={item.name}
                          aspectRatio="aspect-square"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-serif text-base text-stone-900 leading-tight">
                              {item.name}
                            </h4>
                            <p className="text-[11px] text-stone-500 mt-0.5">
                              {item.colorName} · EU {item.size} {item.monogram ? `· Monogram: ${item.monogram}` : ''}
                            </p>
                          </div>
                          <span className="text-xs font-semibold tabular-nums text-stone-900">
                            {formatPrice(item.priceUSD * item.quantity, currency)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center border border-stone-300 bg-white">
                            <button
                              onClick={() => updateCartQuantity(item.cartId, -1)}
                              className="p-1 hover:text-black text-stone-500 cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(item.cartId, 1)}
                              className="p-1 hover:text-black text-stone-500 cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeCartItem(item.cartId)}
                            className="text-stone-400 hover:text-rose-700 text-xs p-1 cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Cart Footer */}
              {cart.length > 0 && (
                <div className="p-6 bg-[#F7F7F2] border-t border-stone-200 space-y-4">
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={e => setPromoCode(e.target.value)}
                      placeholder="Privilege Code (e.g. ATELIER10)"
                      className="flex-1 bg-[#FBFBF9] border border-stone-300 px-3 py-1.5 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-black uppercase"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-stone-900 text-white text-xs uppercase tracking-wider hover:bg-black cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>

                  {promoMessage && (
                    <p className="text-[11px] text-stone-700 italic">{promoMessage}</p>
                  )}

                  <div className="space-y-1.5 text-xs text-stone-600 pt-2 border-t border-stone-200">
                    <div className="flex justify-between">
                      <span>Archive Subtotal</span>
                      <span className="tabular-nums font-medium text-stone-900">
                        {formatPrice(cartSubtotalUSD, currency)}
                      </span>
                    </div>

                    {discountPercent > 0 && (
                      <div className="flex justify-between text-emerald-800">
                        <span>Privilege Discount ({discountPercent}%)</span>
                        <span className="tabular-nums font-medium">
                          -{formatPrice(discountAmountUSD, currency)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span>Express International Courier</span>
                      <span className="tabular-nums font-medium text-stone-900">
                        {isFreeShipping ? 'Complimentary' : formatPrice(shippingCostUSD, currency)}
                      </span>
                    </div>

                    <div className="flex justify-between text-base font-semibold text-stone-900 pt-2 border-t border-stone-300">
                      <span className="font-serif">Estimated Total</span>
                      <span className="tabular-nums">
                        {formatPrice(cartTotalUSD, currency)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutModalOpen(true);
                      setCheckoutStep('details');
                    }}
                    className="w-full py-3.5 bg-[#121212] text-[#FBFBF9] text-xs uppercase tracking-[0.2em] font-medium hover:bg-stone-800 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Proceed To Secure Checkout</span>
                  </button>

                  <p className="text-[10px] text-center text-stone-400 uppercase tracking-widest">
                    Encrypted 256-Bit SSL Checkout · 30-Day Guarantee
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          9. WISHLIST DRAWER
      ========================================== */}
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            onClick={() => setIsWishlistOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-[#FBFBF9] border-l border-[#E5E5E0] shadow-2xl flex flex-col">
              
              <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-[#F7F7F2]">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 fill-stone-900 text-stone-900" />
                  <span className="font-serif text-lg text-stone-900">
                    Saved Pieces ({wishlist.length})
                  </span>
                </div>
                <button
                  onClick={() => setIsWishlistOpen(false)}
                  className="p-1 hover:text-black text-stone-500 cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 divide-y divide-stone-200">
                {wishlist.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-500">
                    <Heart className="w-10 h-10 stroke-[1] text-stone-400 mb-2" />
                    <p className="font-serif text-base text-stone-800">Your wishlist is empty.</p>
                    <p className="text-xs text-stone-500 mt-1">
                      Click the heart icon on any silhouette to save for later consideration.
                    </p>
                  </div>
                ) : (
                  wishlist.map(id => {
                    const product = PRODUCTS.find(p => p.id === id);
                    if (!product) return null;

                    return (
                      <div key={product.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                        <div className="w-20 h-20 bg-stone-200 border border-stone-200 overflow-hidden shrink-0">
                          <LuxuryImage
                            src={product.colors[0].image}
                            alt={product.name}
                            aspectRatio="aspect-square"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="font-serif text-sm font-medium text-stone-900">{product.name}</h4>
                            <p className="text-[11px] text-stone-500 mt-0.5">{product.material}</p>
                            <p className="text-xs font-semibold tabular-nums text-stone-900 mt-1">
                              {formatPrice(product.priceUSD, currency)}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <button
                              onClick={() => {
                                setIsWishlistOpen(false);
                                openProductQuickView(product);
                              }}
                              className="text-xs text-black underline font-medium cursor-pointer hover:text-stone-600"
                            >
                              Configure Size
                            </button>
                            <button
                              onClick={() => toggleWishlist(product.id)}
                              className="text-stone-400 hover:text-rose-700 text-xs p-1 cursor-pointer"
                              title="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          10. ATELIER RESOLING & CARE MODAL
      ========================================== */}
      {isAtelierCareModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#121212]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FBFBF9] border border-[#E5E5E0] w-full max-w-xl p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setIsAtelierCareModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-stone-500 hover:text-black cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>

            <span className="text-xs uppercase tracking-widest text-[#A2825B] font-semibold">Heirloom Longevity</span>
            <h3 className="font-serif text-2xl text-stone-900 mt-1 mb-4">Goodyear Resoling & Restoration Service</h3>

            <p className="text-xs text-stone-600 leading-relaxed mb-6">
              Because all Aethel & Co. shoes feature genuine 270° Goodyear welted or Norwegian construction, your soles can be fully detached, relasted, and recrafted in our Florence atelier indefinitely.
            </p>

            <div className="space-y-3 text-xs border-y border-stone-200 py-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-stone-900">Complete Oak-Bark Sole Replacement</span>
                <span className="tabular-nums font-medium text-stone-700">$180 / €165</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-stone-900">Brass Toe Tap Installation</span>
                <span className="tabular-nums font-medium text-stone-700">Complimentary upon request</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-stone-900">Deep Carnauba Wax Conditioning</span>
                <span className="tabular-nums font-medium text-stone-700">Complimentary</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsAtelierCareModalOpen(false);
                  showToast('Atelier Concierge will contact you regarding shoe restoration.');
                }}
                className="px-6 py-2.5 bg-[#121212] text-[#FBFBF9] text-xs uppercase tracking-widest font-medium hover:bg-stone-800 cursor-pointer"
              >
                Request Restoration Kit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          11. VIRTUAL MEASURING TAPE & SIZE GUIDE MODAL
      ========================================== */}
      {isSizeGuideOpen && (
        <div className="fixed inset-0 z-50 bg-[#121212]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-[#FBFBF9] border border-[#E5E5E0] w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative my-auto">
            
            <button
              onClick={() => setIsSizeGuideOpen(false)}
              className="absolute top-4 right-4 p-1.5 bg-[#FBFBF9] hover:bg-stone-200 text-stone-800 border border-stone-300 transition-colors cursor-pointer"
              aria-label="Close Size Guide"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#A2825B] font-semibold mb-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Atelier Precision Last Fitting</span>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h3 className="font-serif text-2xl sm:text-3xl text-stone-900 font-light">
                Virtual Measuring Tape
              </h3>

              {/* Tab Selector */}
              <div className="flex items-center bg-[#EFEFEA] p-1 border border-stone-300">
                <button
                  onClick={() => setSizeGuideTab('tape')}
                  className={`px-3 py-1 text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    sizeGuideTab === 'tape'
                      ? 'bg-[#121212] text-[#FBFBF9] font-medium shadow-xs'
                      : 'text-stone-700 hover:text-black'
                  }`}
                >
                  Interactive Sizer
                </button>
                <button
                  onClick={() => setSizeGuideTab('table')}
                  className={`px-3 py-1 text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    sizeGuideTab === 'table'
                      ? 'bg-[#121212] text-[#FBFBF9] font-medium shadow-xs'
                      : 'text-stone-700 hover:text-black'
                  }`}
                >
                  Conversion Table
                </button>
              </div>
            </div>

            {sizeGuideTab === 'tape' ? (
              <div className="space-y-6">
                
                {/* 1. Foot Length Ruler / Measuring Tape */}
                <div className="p-4 sm:p-5 bg-[#F7F7F2] border border-stone-200">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <label className="text-xs uppercase tracking-widest text-stone-700 font-semibold block">
                        1. Foot Length (Heel to Longest Toe)
                      </label>
                      <span className="text-[11px] text-stone-500">Measure while standing on paper with full weight</span>
                    </div>

                    {/* Unit Switcher */}
                    <div className="flex items-center gap-1 text-xs bg-white border border-stone-300 p-0.5">
                      <button
                        onClick={() => setLengthUnit('cm')}
                        className={`px-2 py-0.5 font-medium transition-colors cursor-pointer ${
                          lengthUnit === 'cm' ? 'bg-[#121212] text-white' : 'text-stone-600'
                        }`}
                      >
                        CM
                      </button>
                      <button
                        onClick={() => setLengthUnit('in')}
                        className={`px-2 py-0.5 font-medium transition-colors cursor-pointer ${
                          lengthUnit === 'in' ? 'bg-[#121212] text-white' : 'text-stone-600'
                        }`}
                      >
                        IN
                      </button>
                    </div>
                  </div>

                  {/* Readout Display */}
                  <div className="text-center py-2">
                    <span className="font-serif text-3xl font-light text-stone-900 tabular-nums">
                      {lengthUnit === 'cm'
                        ? `${footLengthCm.toFixed(1)} cm`
                        : `${(footLengthCm / 2.54).toFixed(2)} in`}
                    </span>
                    <span className="text-xs text-stone-500 ml-2">
                      (Approx. Base Size EU {sizeRecommendation.baseSize})
                    </span>
                  </div>

                  {/* Virtual Tape Visualizer */}
                  <div className="mt-3 relative">
                    <div className="h-9 w-full bg-[#E5E5DA] border-y border-stone-400 relative overflow-hidden flex items-center shadow-inner">
                      {/* Ticks Ribbon */}
                      <div className="absolute inset-0 flex justify-between px-2 items-end pb-1 pointer-events-none opacity-60">
                        {Array.from({ length: 29 }).map((_, idx) => (
                          <div
                            key={idx}
                            className={`bg-stone-800 ${
                              idx % 4 === 0 ? 'h-4 w-0.5' : idx % 2 === 0 ? 'h-2.5 w-px' : 'h-1.5 w-px'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Moving Indicator */}
                      <div
                        className="absolute top-0 bottom-0 w-1 bg-amber-700 shadow-sm transition-all duration-150"
                        style={{
                          left: `${Math.max(0, Math.min(100, ((footLengthCm - 23.5) / (30.5 - 23.5)) * 100))}%`
                        }}
                      >
                        <div className="absolute -top-1 -left-1.5 w-4 h-2 bg-amber-800 rounded-xs" />
                      </div>
                    </div>

                    {/* Range Input */}
                    <input
                      type="range"
                      min={23.5}
                      max={30.5}
                      step={0.1}
                      value={footLengthCm}
                      onChange={e => setFootLengthCm(parseFloat(e.target.value))}
                      className="w-full mt-3 accent-[#121212] cursor-pointer"
                    />

                    <div className="flex justify-between text-[10px] text-stone-500 uppercase tracking-widest mt-1">
                      <span>23.5 cm (EU 38)</span>
                      <span>27.0 cm (EU 42)</span>
                      <span>30.5 cm (EU 46)</span>
                    </div>
                  </div>
                </div>

                {/* 2. Foot Width Selector */}
                <div className="p-4 sm:p-5 bg-[#F7F7F2] border border-stone-200">
                  <label className="text-xs uppercase tracking-widest text-stone-700 font-semibold block mb-1">
                    2. Foot Width & Ball Volume
                  </label>
                  <p className="text-[11px] text-stone-500 mb-3">
                    Select your forefoot span across the metatarsal joint
                  </p>

                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => setFootWidth('narrow')}
                      className={`p-3 border text-left transition-all cursor-pointer ${
                        footWidth === 'narrow'
                          ? 'border-black bg-white ring-1 ring-black shadow-xs'
                          : 'border-stone-300 bg-[#FBFBF9] hover:border-stone-400'
                      }`}
                    >
                      <span className="text-xs uppercase tracking-widest font-semibold block text-stone-900">
                        Narrow (D)
                      </span>
                      <span className="text-[11px] text-stone-500 mt-0.5 block leading-tight">
                        Sottile · Slim heel, low instep
                      </span>
                    </button>

                    <button
                      onClick={() => setFootWidth('standard')}
                      className={`p-3 border text-left transition-all cursor-pointer ${
                        footWidth === 'standard'
                          ? 'border-black bg-white ring-1 ring-black shadow-xs'
                          : 'border-stone-300 bg-[#FBFBF9] hover:border-stone-400'
                      }`}
                    >
                      <span className="text-xs uppercase tracking-widest font-semibold block text-stone-900">
                        Standard (E)
                      </span>
                      <span className="text-[11px] text-stone-500 mt-0.5 block leading-tight">
                        Regolare · Standard universal last
                      </span>
                    </button>

                    <button
                      onClick={() => setFootWidth('wide')}
                      className={`p-3 border text-left transition-all cursor-pointer ${
                        footWidth === 'wide'
                          ? 'border-black bg-white ring-1 ring-black shadow-xs'
                          : 'border-stone-300 bg-[#FBFBF9] hover:border-stone-400'
                      }`}
                    >
                      <span className="text-xs uppercase tracking-widest font-semibold block text-stone-900">
                        Wide (EE+)
                      </span>
                      <span className="text-[11px] text-stone-500 mt-0.5 block leading-tight">
                        Ampio · Broad ball, high instep
                      </span>
                    </button>
                  </div>
                </div>

                {/* 3. Last Selection */}
                <div className="p-4 sm:p-5 bg-[#F7F7F2] border border-stone-200">
                  <label className="text-xs uppercase tracking-widest text-stone-700 font-semibold block mb-1">
                    3. Target Atelier Last Geometry
                  </label>
                  <p className="text-[11px] text-stone-500 mb-3">
                    Each wooden last has distinct toe spring and vamp curvature
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'florence', name: 'No. 01 Florence', type: 'Chiseled Almond Last' },
                      { id: 'milan', name: 'No. 04 Milan', type: 'Soft Square Form' },
                      { id: 'riviera', name: 'No. 07 Riviera', type: 'Unlined Belgian Loafer' },
                      { id: 'cortina', name: 'No. 12 Cortina', type: 'Alpine Trekker Volume' }
                    ].map(last => (
                      <button
                        key={last.id}
                        onClick={() => setChosenLast(last.id as any)}
                        className={`p-2.5 border text-left transition-all cursor-pointer ${
                          chosenLast === last.id
                            ? 'border-black bg-white font-medium shadow-xs'
                            : 'border-stone-300 bg-[#FBFBF9] hover:border-stone-400 text-stone-600'
                        }`}
                      >
                        <span className="text-xs font-semibold block text-stone-900">{last.name}</span>
                        <span className="text-[10px] text-stone-500 block leading-tight mt-0.5">{last.type}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Real-Time Recommendation Result Card */}
                <div className="p-5 bg-[#121212] text-[#FBFBF9] border border-stone-800 shadow-md">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-800">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A880] font-semibold block">
                        Atelier Recommended Size
                      </span>
                      <div className="flex items-baseline gap-3 mt-1">
                        <span className="font-serif text-3xl font-light text-white">
                          EU {sizeRecommendation.size}
                        </span>
                        <span className="text-xs text-stone-400">
                          (US Men {(sizeRecommendation.size - 33).toFixed(1)} · UK {(sizeRecommendation.size - 33.5).toFixed(1)})
                        </span>
                      </div>
                    </div>

                    <div className="bg-stone-900 border border-stone-700 px-3 py-1.5 text-right">
                      <span className="text-[10px] uppercase tracking-widest text-stone-400 block">Fit Precision</span>
                      <span className="text-xs font-semibold text-[#C5A880]">{sizeRecommendation.confidence}% Match</span>
                    </div>
                  </div>

                  {/* Cordwainer Advice */}
                  <div className="mt-3 flex items-start gap-2.5 text-xs text-stone-300 leading-relaxed font-light">
                    <Info className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                    <span>{sizeRecommendation.fitAdvice}</span>
                  </div>

                  {/* Apply Button */}
                  <div className="mt-4 pt-4 border-t border-stone-800 flex justify-end gap-3">
                    <button
                      onClick={() => {
                        setModalSelectedSize(sizeRecommendation.size);
                        setIsSizeGuideOpen(false);
                        showToast(`Applied Recommended Size EU ${sizeRecommendation.size} to your selection.`);
                      }}
                      className="w-full sm:w-auto px-6 py-2.5 bg-[#FBFBF9] text-[#121212] text-xs uppercase tracking-widest font-semibold hover:bg-stone-200 transition-colors cursor-pointer"
                    >
                      Apply Recommended Size (EU {sizeRecommendation.size})
                    </button>
                  </div>

                </div>

              </div>
            ) : (
              /* Standard Table Tab */
              <div>
                <p className="text-xs text-stone-600 mb-6 leading-relaxed">
                  Our footwear is crafted on traditional Italian and British lasts. If your foot falls between two sizes, we advise selecting the lower half-size due to natural leather moldability.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border border-stone-200">
                    <thead className="bg-[#F2F2EC] uppercase tracking-wider text-stone-700">
                      <tr>
                        <th className="p-2.5 border-b border-stone-200">EU</th>
                        <th className="p-2.5 border-b border-stone-200">US Men</th>
                        <th className="p-2.5 border-b border-stone-200">US Women</th>
                        <th className="p-2.5 border-b border-stone-200">UK</th>
                        <th className="p-2.5 border-b border-stone-200">Foot (CM)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 tabular-nums">
                      <tr><td className="p-2.5 font-semibold">39</td><td>6.5</td><td>8.0</td><td>6.0</td><td>25.0</td></tr>
                      <tr className="bg-[#F9F9F6]"><td className="p-2.5 font-semibold">40</td><td>7.5</td><td>9.0</td><td>6.5</td><td>25.5</td></tr>
                      <tr><td className="p-2.5 font-semibold">41</td><td>8.0</td><td>9.5</td><td>7.5</td><td>26.2</td></tr>
                      <tr className="bg-[#F9F9F6]"><td className="p-2.5 font-semibold">42</td><td>9.0</td><td>10.5</td><td>8.5</td><td>27.0</td></tr>
                      <tr><td className="p-2.5 font-semibold">43</td><td>10.0</td><td>11.5</td><td>9.5</td><td>27.8</td></tr>
                      <tr className="bg-[#F9F9F6]"><td className="p-2.5 font-semibold">44</td><td>11.0</td><td>12.5</td><td>10.5</td><td>28.5</td></tr>
                      <tr><td className="p-2.5 font-semibold">45</td><td>12.0</td><td>13.5</td><td>11.5</td><td>29.2</td></tr>
                      <tr className="bg-[#F9F9F6]"><td className="p-2.5 font-semibold">46</td><td>13.0</td><td>14.5</td><td>12.5</td><td>30.0</td></tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-200 flex justify-end">
                  <button
                    onClick={() => setIsSizeGuideOpen(false)}
                    className="px-6 py-2 bg-[#121212] text-[#FBFBF9] text-xs uppercase tracking-widest cursor-pointer"
                  >
                    Close Guide
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ==========================================
          12. CHECKOUT MODAL & ORDER CONFIRMATION
      ========================================== */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#121212]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FBFBF9] border border-[#E5E5E0] w-full max-w-2xl p-6 sm:p-10 shadow-2xl relative my-8">
            
            <button
              onClick={() => setIsCheckoutModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-stone-500 hover:text-black cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>

            {checkoutStep === 'details' ? (
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#A2825B] font-semibold mb-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Encrypted Checkout Protocol</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl text-stone-900 mb-6">
                  Delivery & Client Privileges
                </h3>

                <form onSubmit={handleCompleteCheckout} className="space-y-4">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-stone-700 font-medium mb-1">
                        Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        value={customerName}
                        onChange={e => setCustomerName(e.target.value)}
                        placeholder="Alexander Vance"
                        className="w-full bg-[#FBFBF9] border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-black"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-stone-700 font-medium mb-1">
                        Email for Tracking & Certificate *
                      </label>
                      <input
                        required
                        type="email"
                        value={customerEmail}
                        onChange={e => setCustomerEmail(e.target.value)}
                        placeholder="vance@atelier.com"
                        className="w-full bg-[#FBFBF9] border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-stone-700 font-medium mb-1">
                      Shipping Street Address *
                    </label>
                    <input
                      required
                      type="text"
                      value={shippingAddress}
                      onChange={e => setShippingAddress(e.target.value)}
                      placeholder="14 Via de' Tornabuoni, Suite 4"
                      className="w-full bg-[#FBFBF9] border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-black"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-stone-700 font-medium mb-1">
                        City *
                      </label>
                      <input
                        required
                        type="text"
                        value={city}
                        onChange={e => setCity(e.target.value)}
                        placeholder="Florence / London / New York"
                        className="w-full bg-[#FBFBF9] border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-black"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-stone-700 font-medium mb-1">
                        Postal Code *
                      </label>
                      <input
                        required
                        type="text"
                        value={postalCode}
                        onChange={e => setPostalCode(e.target.value)}
                        placeholder="50123"
                        className="w-full bg-[#FBFBF9] border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-[#F2F2EC] border border-stone-200 mt-4">
                    <p className="text-xs uppercase tracking-widest font-semibold text-stone-900 mb-1">
                      White Glove Courier Guarantee Included
                    </p>
                    <p className="text-xs text-stone-600">
                      Total Payable: <span className="font-bold tabular-nums text-black">{formatPrice(cartTotalUSD, currency)}</span>. Verified dispatch with hand-signed leather certificates.
                    </p>
                  </div>

                  <div className="pt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setIsCheckoutModalOpen(false)}
                      className="text-xs text-stone-600 underline hover:text-black cursor-pointer"
                    >
                      Return to Bag
                    </button>

                    <button
                      type="submit"
                      disabled={isPlacingOrder}
                      className="px-8 py-3 bg-[#121212] text-[#FBFBF9] text-xs uppercase tracking-widest font-medium hover:bg-stone-800 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      {isPlacingOrder ? (
                        <span>Validating Craft Order...</span>
                      ) : (
                        <span>Authorize Bespoke Order</span>
                      )}
                    </button>
                  </div>

                </form>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-[#121212] text-[#FBFBF9] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 stroke-[1.5]" />
                </div>

                <p className="text-xs uppercase tracking-[0.25em] text-[#A2825B] font-semibold mb-1">Order Confirmed</p>
                <h3 className="font-serif text-3xl text-stone-900 mb-2">
                  Thank You, {customerName || 'Esteemed Patron'}.
                </h3>
                <p className="text-sm font-semibold tracking-wider text-stone-900 tabular-nums">
                  Reference: {orderNumber}
                </p>

                <p className="text-xs text-stone-600 mt-4 max-w-md mx-auto leading-relaxed">
                  Your artisanal footwear order is being prepared at our Florence workshop. A certificate of authenticity and live DHL Express tracking will arrive at <span className="font-medium text-black">{customerEmail}</span>.
                </p>

                <div className="mt-8 pt-6 border-t border-stone-200">
                  <button
                    onClick={() => {
                      setIsCheckoutModalOpen(false);
                      setCheckoutStep('details');
                    }}
                    className="px-8 py-3 bg-[#121212] text-[#FBFBF9] text-xs uppercase tracking-widest font-medium hover:bg-stone-800 cursor-pointer"
                  >
                    Continue Atelier Exploration
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ==========================================
          13. EDITORIAL TESTIMONIALS
      ========================================== */}
      <section className="border-b border-[#E5E5E0] bg-[#F7F7F2] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-l-2 border-stone-300 pl-4">
              <p className="font-serif italic text-base text-stone-800">
                "The finest Goodyear-welted last in modern luxury footwear. The Chelsea boot molds with uncanny grace."
              </p>
              <p className="text-[11px] uppercase tracking-widest text-stone-500 mt-3">
                Financial Times · How To Spend It
              </p>
            </div>

            <div className="border-l-2 border-stone-300 pl-4">
              <p className="font-serif italic text-base text-stone-800">
                "An uncompromising dedication to Tuscan hide provenance. Aethel & Co. sets the benchmark for quiet craftsmanship."
              </p>
              <p className="text-[11px] uppercase tracking-widest text-stone-500 mt-3">
                The Rake Journal
              </p>
            </div>

            <div className="border-l-2 border-stone-300 pl-4">
              <p className="font-serif italic text-base text-stone-800">
                "Unmatched arch support and refined almond silhouettes that transcend fleeting seasonal fashion."
              </p>
              <p className="text-[11px] uppercase tracking-widest text-stone-500 mt-3">
                L’Uomo Sartoriale
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ==========================================
          14. FOOTER & NEWSLETTER SIGNUP
      ========================================== */}
      <footer className="bg-[#121212] text-[#FBFBF9] pt-16 pb-12 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-stone-800">
            
            <div className="lg:col-span-5 space-y-4">
              <span className="font-serif text-2xl tracking-[0.2em] font-light block">
                AETHEL & CO.
              </span>
              <p className="text-xs text-stone-400 max-w-sm leading-relaxed">
                Fine Italian cordwaining and bespoke leathercraft. Crafted in limited annual editions with lifetime resoling privileges.
              </p>

              <div className="pt-2">
                <p className="text-xs uppercase tracking-widest text-[#C5A880] mb-2 font-medium">
                  The Atelier Gazette
                </p>
                {newsletterSubmitted ? (
                  <p className="text-xs text-stone-300 italic">
                    Thank you. You are enrolled for private edition previews.
                  </p>
                ) : (
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      if (newsletterEmail) setNewsletterSubmitted(true);
                    }}
                    className="flex gap-2 max-w-md"
                  >
                    <input
                      required
                      type="email"
                      value={newsletterEmail}
                      onChange={e => setNewsletterEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="flex-1 bg-stone-900 border border-stone-700 px-3 py-2 text-xs text-white placeholder:text-stone-500 focus:outline-none focus:border-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#FBFBF9] text-[#121212] text-xs uppercase tracking-wider font-semibold hover:bg-stone-200 cursor-pointer"
                    >
                      Subscribe
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-3 gap-6 text-xs">
              <div>
                <p className="uppercase tracking-widest text-stone-400 font-semibold mb-3">Collections</p>
                <ul className="space-y-2 text-stone-400">
                  <li>
                    <button
                      onClick={() => {
                        setSelectedCollection('Men');
                        scrollTo('collection-grid');
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      Men’s Archive
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setSelectedCollection('Women');
                        scrollTo('collection-grid');
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      Women’s Editions
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setSelectedCategory('Boots');
                        scrollTo('collection-grid');
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      Chelsea & Boots
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setSelectedCategory('Loafers');
                        scrollTo('collection-grid');
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      Belgian Loafers
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <p className="uppercase tracking-widest text-stone-400 font-semibold mb-3">Client Concierge</p>
                <ul className="space-y-2 text-stone-400">
                  <li>
                    <button onClick={() => setIsSizeGuideOpen(true)} className="hover:text-white cursor-pointer">
                      Sizing & Last Guide
                    </button>
                  </li>
                  <li>
                    <button onClick={() => setIsAtelierCareModalOpen(true)} className="hover:text-white cursor-pointer">
                      Goodyear Resoling Service
                    </button>
                  </li>
                  <li><span className="hover:text-white cursor-pointer">Complimentary Care & Polish</span></li>
                  <li><span className="hover:text-white cursor-pointer">Private Salon Appointments</span></li>
                </ul>
              </div>

              <div>
                <p className="uppercase tracking-widest text-stone-400 font-semibold mb-3">Atelier Boutiques</p>
                <ul className="space-y-2 text-stone-400">
                  <li>Via de' Tornabuoni 14, Florence</li>
                  <li>Mount Street 22, Mayfair, London</li>
                  <li>Madison Avenue 740, New York</li>
                  <li>Rue Saint-Honoré 180, Paris</li>
                </ul>
              </div>

            </div>

          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
            <p>© 2026 AETHEL & CO. ALL RIGHTS RESERVED. HANDCRAFTED IN ITALY.</p>

            <div className="flex items-center gap-4">
              <span className="text-stone-400">Currency:</span>
              {(['USD', 'EUR', 'GBP'] as Currency[]).map(c => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`cursor-pointer ${
                    currency === c ? 'text-white font-semibold underline' : 'text-stone-500 hover:text-stone-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
