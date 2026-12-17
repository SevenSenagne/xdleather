export type ProductCategory = 'Bags' | 'Travel' | 'Small Goods' | 'Stationery' | 'Bundles';

export interface ProductItem {
  id: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  priceDisplay: string;
  image: string;
  gallery?: string[];
  description: string;
  leatherNotes: string;
  dimensions: string;
  colorways?: string[];
  badge?: string;
}

export const HERO_SLIDER_PRODUCTS: ProductItem[] = [
  {
    id: 'thandiwe-bucket',
    name: 'Thandiwe Ring Tote',
    subtitle: 'Chicago Green • Brass Hardware',
    category: 'Bags',
    price: 1650,
    priceDisplay: 'R1650',
    image: '/assets/hero-thandiwe-bag.jpg',
    gallery: ['/assets/hero-thandiwe-bag.jpg', '/assets/product-thandiwe-lifestyle.jpg'],
    description:
      'Stop settling for structured bags that peel after one season. The Thandiwe Ring Tote is sculpted from full-grain South African hide in Chicago Green with solid twin brass rings so you carry your day with effortless authority.',
    leatherNotes: 'Full-grain cowhide, antique brass hardware, raw burnished interior.',
    dimensions: '28cm H × 26cm W × 14cm D',
    colorways: ['Chicago Green', 'Classic Black', 'Saddle Tan'],
    badge: 'Studio Edition',
  },
  {
    id: 'cardholder-duo',
    name: '2-Slot Pocket Cardholder',
    subtitle: 'Full-Grain Snap Wallet',
    category: 'Small Goods',
    price: 420,
    priceDisplay: 'R420',
    image: '/assets/hero-cardholders.jpg',
    description:
      'Bulky wallets weigh down tailored pockets. Our 2-Slot Pocket Cardholder slips cleanly out of sight while securing your daily cards and folded notes behind a solid brass snap and hand-stitched seams.',
    leatherNotes: 'Pebbled and smooth full-grain South African hides with signature XD brass plate.',
    dimensions: '10.5cm × 7.5cm × 1.5cm',
    colorways: ['Olive Moss', 'Espresso', 'Crimson Red', 'Caramel', 'Slate Blue'],
    badge: 'Everyday Essential',
  },
  {
    id: 'heritage-journal-cover',
    name: 'Personalised A5 Journal Cover',
    subtitle: 'Saddle Tan • Refillable',
    category: 'Stationery',
    price: 590,
    priceDisplay: 'R590',
    image: '/assets/hero-journal-cover.jpg',
    gallery: ['/assets/hero-journal-cover.jpg', '/assets/bundle-julile-bible.jpg'],
    description:
      'Your best thinking deserves better than frayed cardboard covers. Wrap your A5 journals, Bibles, and diaries in rich vegetable-tanned leather cut to protect the pages that shape your life for decades.',
    leatherNotes: 'Warm saddle-tan hide with perimeter lock-stitching and antique brass emblem.',
    dimensions: '22cm × 16cm (Fits standard A5)',
    colorways: ['Saddle Tan', 'Chestnut', 'Classic Black'],
    badge: 'Bespoke Monogramming',
  },
  {
    id: 'artisan-watch-straps',
    name: 'Handcrafted Watch Straps',
    subtitle: 'Chestnut, Sage & Ochre',
    category: 'Small Goods',
    price: 480,
    priceDisplay: 'R480',
    image: '/assets/hero-watch-straps.jpg',
    description:
      'A worn factory strap holds back a meaningful timepiece. Upgrade your watch with hand-skived, saddle-stitched South African leather straps fitted with brushed steel or matte black buckles.',
    leatherNotes: 'Vegetable-tanned strap leather with waxed linen contrast stitching.',
    dimensions: '18mm / 20mm / 22mm lug widths',
    colorways: ['Espresso Brown', 'Forest Sage', 'Honey Ochre'],
    badge: 'Precision Fit',
  },
  {
    id: 'literary-bookmarks',
    name: 'Debossed Leather Bookmarks',
    subtitle: 'Curated Collector Set',
    category: 'Stationery',
    price: 160,
    priceDisplay: 'R160',
    image: '/assets/hero-bookmarks.jpg',
    description:
      'Books hold stories and pages hold pauses. Keep your place without creasing a corner using hand-cut full-grain leather bookmarks finished with knotted hide ties and blind-debossed phrases.',
    leatherNotes: 'Off-cut full-grain hides finished with hand-knotted leather cords.',
    dimensions: '18cm × 3cm',
    colorways: ['Classic Black', 'Chicago Green', 'Crimson', 'Ochre', 'Cognac'],
    badge: 'Collector Gift',
  },
];

export const BUNDLES: ProductItem[] = [
  {
    id: 'bundle-homegoing',
    name: 'Homegoing',
    subtitle: 'travel bag, toiletry bag + passport cover',
    category: 'Bundles',
    price: 2575,
    priceDisplay: 'R2575',
    image: '/assets/bundle-homegoing-travel.jpg',
    gallery: [
      '/assets/bundle-homegoing-travel.jpg',
      '/assets/bundle-homegoing-toiletry.jpg',
      '/assets/bundle-homegoing-passport.jpg',
    ],
    description:
      'Disorganized luggage steals calm before a journey even starts. Travel composed with our flagship three-piece ensemble: a two-toned full-grain weekender duffle, an Isishweshwe-lined leather toiletry bag, and a hand-stitched passport sleeve.',
    leatherNotes: 'Two-toned cognac and chestnut hides with heavy-duty brass YKK zip hardware.',
    dimensions: 'Duffle 52cm • Toiletry 24cm • Passport 14cm × 10cm',
    colorways: ['Two-Toned Cognac & Black', 'Heritage Chestnut'],
    badge: 'Save R450',
  },
  {
    id: 'bundle-phandle',
    name: 'Phandle',
    subtitle: 'handbag + card holder + keychain',
    category: 'Bundles',
    price: 1500,
    priceDisplay: 'R1500',
    image: '/assets/bundle-phandle-tote.jpg',
    gallery: ['/assets/bundle-phandle-tote.jpg', '/assets/hero-cardholders.jpg'],
    description:
      'Step out with a matched kit instead of mismatched accessories. Phandle pairs our architectural rust-cognac leather handbag with a matching 2-slot snap cardholder and riveted leather keychain.',
    leatherNotes: 'Supple rust-cognac full-grain hide with solid brass rivets.',
    dimensions: 'Tote 36cm × 32cm • Cardholder 10.5cm × 7.5cm',
    colorways: ['Rust Cognac', 'Chicago Green', 'Classic Black'],
    badge: 'Daily Trio',
  },
  {
    id: 'bundle-julile',
    name: 'Julile',
    subtitle: 'journal + bible cover + bookmark',
    category: 'Bundles',
    price: 750,
    priceDisplay: 'R750',
    image: '/assets/bundle-julile-bible.jpg',
    gallery: [
      '/assets/bundle-julile-bible.jpg',
      '/assets/hero-journal-cover.jpg',
      '/assets/hero-bookmarks.jpg',
    ],
    description:
      'Protect the books you return to every morning. Julile unites a personalised leather Bible cover, an A5 journal sleeve, and a debossed bookmark built to honor your daily quiet time.',
    leatherNotes: 'Rich saddle leather ready for custom blind-debossed initials.',
    dimensions: 'Custom fit for standard & study Bibles + A5 journal',
    colorways: ['Saddle Tan', 'Deep Espresso'],
    badge: 'Custom Debossing',
  },
  {
    id: 'bundle-sebenza',
    name: 'Sebenza',
    subtitle: 'mousepad + laptop sleeve + backpack',
    category: 'Bundles',
    price: 1257,
    priceDisplay: 'R1257',
    image: '/assets/bundle-sebenza-backpack.jpg',
    gallery: ['/assets/bundle-sebenza-backpack.jpg', '/assets/product-laptop-bag.jpg'],
    description:
      'Ordinary nylon bags never command a boardroom. Built for founders moving between studio, cafe, and airport lounge, Sebenza delivers a structured leather backpack, padded laptop sleeve, and desk mousepad.',
    leatherNotes: 'Structured pull-up cowhide that develops a distinguished patina.',
    dimensions: 'Backpack fits up to 16" laptops • Mousepad 26cm × 21cm',
    colorways: ['Chestnut Pull-Up', 'Classic Black'],
    badge: 'Studio Work Set',
  },
];

export const FIKILE_PRODUCT: ProductItem = {
  id: 'fikile-crossbody',
  name: 'Fikile',
  subtitle: 'Qaqamb’Ekoneni Collection',
  category: 'Bags',
  price: 1650,
  priceDisplay: 'R1650',
  image: '/assets/fikile-polaroid.jpg',
  gallery: ['/assets/fikile-polaroid.jpg'],
  description:
    'Clean lines, structured balance, and unmistakable full-grain texture. The Fikile was designed to carry your daily essentials without losing its poise, transitioning effortlessly from morning meetings to evening dinners.',
  leatherNotes:
    'Hand-cut full-grain hide with signature suede tassel, detachable chain accent, and XD Leather nameplate.',
  dimensions: '24cm W × 19cm H × 8cm D • Adjustable crossbody strap',
  colorways: ['Classic Black', 'Arrived Coral Red', 'Chestnut Brown'],
  badge: 'Client Favorite',
};

export const ATELIER_PRODUCTS: ProductItem[] = [
  ...HERO_SLIDER_PRODUCTS,
  FIKILE_PRODUCT,
  {
    id: 'mmathapelo-tote',
    name: 'Mmathapelo Vintage Tote',
    subtitle: 'Two-Tone Black & Cognac',
    category: 'Bags',
    price: 1850,
    priceDisplay: 'R1850',
    image: '/assets/product-mmathapelo.jpg',
    description:
      'Named "Mother of Prayer," this vintage-inspired structured handbag pairs supple black leather with contrast saddle-stitched cognac straps and removable crossbody hardware so your essentials stay poised all week.',
    leatherNotes: 'Full-grain black body with vegetable-tanned cognac harness handles.',
    dimensions: '31cm W × 25cm H × 12cm D',
    colorways: ['Black & Cognac', 'All Chestnut'],
  },
  {
    id: 'executive-laptop-brief',
    name: 'Heritage Laptop Briefcase',
    subtitle: '15" & 16" Padded Carry',
    category: 'Travel',
    price: 1950,
    priceDisplay: 'R1950',
    image: '/assets/product-laptop-bag.jpg',
    description:
      'Your laptop deserves genuine protection without sacrificing presence. Our handcrafted full-grain brief features solid brass D-ring strap mounts, a front slip pocket, and padded interior structure.',
    leatherNotes: 'Aged cognac full-grain hide with solid brass hardware.',
    dimensions: '40cm W × 29cm H × 7cm D',
    colorways: ['Warm Cognac', 'Classic Black'],
  },
  {
    id: 'everyday-wrist-clutch',
    name: 'Envelope Wrist Clutch',
    subtitle: 'Chicago Green • Detachable Strap',
    category: 'Bags',
    price: 780,
    priceDisplay: 'R780',
    image: '/assets/product-wrist-clutch.jpg',
    description:
      'Carry only what matters with zero clutter. Our Envelope Wrist Clutch secures your phone, cards, and keys behind a solid brass snap and detachable hand-stitched wrist loop.',
    leatherNotes: 'Smooth matte olive hide with antique brass swivel clasp.',
    dimensions: '23cm W × 15cm H',
    colorways: ['Chicago Green', 'Classic Black', 'Tan'],
  },
  {
    id: 'round-sculptural-bag',
    name: 'Qaqamba Round Crossbody',
    subtitle: 'Architectural Silhouette',
    category: 'Bags',
    price: 1450,
    priceDisplay: 'R1450',
    image: '/assets/product-round-bag.jpg',
    description:
      'Stand apart from mass-produced shapes. The Qaqamba Round Crossbody pairs a clean circular silhouette with reinforced piping and effortless sling proportions.',
    leatherNotes: 'Structured South African cowhide with precision edge-paint finish.',
    dimensions: '22cm Diameter × 8cm D',
    colorways: ['Sage Olive', 'Classic Black', 'Rust'],
  },
  {
    id: 'artisan-leather-apron',
    name: 'Master Craftsman Apron',
    subtitle: 'Workshop & Braai Edition',
    category: 'Small Goods',
    price: 1690,
    priceDisplay: 'R1690',
    image: '/assets/product-apron.jpg',
    description:
      'Cheap canvas aprons scorch and stain. Built to work hard and wear well, our heavyweight leather apron protects you behind the braai, at the espresso bar, or in the studio.',
    leatherNotes: 'Heavyweight oil-tanned hide with cross-back comfort straps.',
    dimensions: 'One size • Adjustable cross harness',
    colorways: ['Dark Umber', 'Cognac'],
  },
  {
    id: 'handcrafted-dress-belt',
    name: 'Heirloom Stitched Belt',
    subtitle: 'Single-Piece Bridle Hide',
    category: 'Small Goods',
    price: 550,
    priceDisplay: 'R550',
    image: '/assets/product-belt.jpg',
    description:
      'Bonded department-store belts crack within months. Cut from a single thick strap of full-grain hide, our Heirloom Belt stays supple, structured, and waist-defining for decades.',
    leatherNotes: '3.8mm full-grain strap hide with heavy cast brass buckle.',
    dimensions: '35mm width • Sizes 30 to 44',
    colorways: ['Chestnut', 'Classic Black', 'Tan'],
  },
];
