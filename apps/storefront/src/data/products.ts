import { ProductSchema, type Product, type StoreLocation } from '@/lib/schemas';

export const STORE_INFO = {
  brandName: 'Navaria Fragrances',
  tagline: 'Botanical Parfums & Pure Attar Oils',
  email: 'concierge@mongiaparfums.com',
  whatsapp: '+92 300 845 6621',
  supportHours: 'Daily, 10:00 AM – 10:00 PM PKT',
  freeShippingThreshold: 95,
  freeSampleThreshold: 110,
  promoCodes: {
    NAVARIA15: { discountPercent: 15, label: '15% Off Signature Collection' },
    LAYER10: { discountPercent: 10, label: '10% Extra Layering Privilege' },
    ROYAL10: { discountPercent: 10, label: '10% Welcome Offer' },
  },
} as const;

export const STORE_LOCATIONS: StoreLocation[] = [
  {
    id: 'lahore-flagship',
    city: 'Lahore',
    name: 'Gulberg III Flagship Atelier',
    address: '44-B MM Alam Road, Gulberg III, Lahore',
    hours: 'Mon – Sun: 11:00 AM – 10:30 PM',
    phone: '+92 42 3578 4410',
    services: ['Custom Attar Blending', 'Gold Flacon Engraving', 'Private Scent Consultations'],
    isFlagship: true,
  },
 
];

const products: Product[] = [
  {
    id: 'mg-oil-01',
    slug: 'mongia-sultan-oud-attar',
    name: 'Sultan Oud & Moss Attar',
    subtitle: 'Wild-harvested agarwood steeped in cold-pressed sandalwood oil',
    category: 'oil',
    pricingTier: 'sale',
    dealTag: 'FLASH SALE • 20% OFF',
    scentFamily: 'Oud & Resin',
    concentration: '100% Pure Perfume Oil',
    oilBase: 'Aged Mysore Sandalwood & Golden Jojoba',
    alcoholFree: true,
    description:
      'A velvety, meditative pure attar oil that melts into warm skin without evaporation. Aged Burmese agarwood meets crushed oakmoss and saffron threads for an intimate, all-day aura.',
    craftStory:
      'Slow-macerated for 90 days in copper stills using traditional hydro-distillation, preserving delicate resinous facets destroyed by alcohol carriers.',
    layeringTip:
      'Dab two drops on pulse points before misting Bois de Navaria EDP to triple longevity and deepen the smoky heart.',
    pairedSlug: 'bois-de-mongia-extrait',
    rating: 4.9,
    reviewCount: 214,
    longevityHours: 18,
    longevityScore: 10,
    sillageScore: 8,
    seasonality: ['Autumn', 'Winter', 'Evening'],
    occasions: ['Black Tie', 'Sacred Rituals', 'Signature Daily'],
    notes: {
      top: ['Kashmiri Saffron', 'Black Cardamom', 'Bitter Almond'],
      heart: ['Burmese Agarwood', 'Damask Rose', 'Roasted Frankincense'],
      base: ['Mysore Sandalwood', 'Oakmoss', 'Aged Ambergris'],
    },
    variants: [
      { id: 'mg-oil-01-6', label: '6ml Tola Roll-On', volume: '6ml', price: 64, compareAtPrice: 80, inStock: true },
      { id: 'mg-oil-01-12', label: '12ml Crystal Dropper', volume: '12ml', price: 112, compareAtPrice: 140, inStock: true },
      { id: 'mg-oil-01-24', label: '24ml Reserve Decanter', volume: '24ml', price: 196, compareAtPrice: 245, inStock: true },
    ],
    image: {
      src: '/images/products/sultan-oud-moss.jpg',
      alt: 'Representative photo of a small amber perfume oil bottle.',
      credit: 'Photo by Sandip Kalal via Unsplash',
    },
    featured: true,
    bestseller: true,
  },
  {
    id: 'mg-frg-01',
    slug: 'bois-de-mongia-extrait',
    name: 'Bois de Navaria Extrait',
    subtitle: 'Signature emerald forest cypress, smoked vetiver & burnished amber',
    category: 'fragrance',
    pricingTier: 'regular',
    scentFamily: 'Green Moss & Vetiver',
    concentration: 'Extrait de Parfum (32%)',
    alcoholFree: false,
    description:
      'Our house signature fragrance. Crisp crushed cypress needles and Calabrian bergamot open into a hypnotic heart of Haitian vetiver, cedarleaf, and warm labdanum.',
    craftStory:
      'Compounded in small 300-bottle batches and rested in cool dark glass for six weeks prior to hand-bottling in Lahore.',
    layeringTip:
      'Pairs effortlessly over Sultan Oud & Moss Attar for evening depth, or over Neroli Veil Oil for crisp daytime radiance.',
    pairedSlug: 'mongia-sultan-oud-attar',
    rating: 4.9,
    reviewCount: 342,
    longevityHours: 12,
    longevityScore: 9,
    sillageScore: 9,
    seasonality: ['All Season', 'Spring', 'Autumn'],
    occasions: ['Executive', 'Gallery Nights', 'Signature Daily'],
    notes: {
      top: ['Calabrian Bergamot', 'Crushed Cypress', 'Juniper Berry'],
      heart: ['Haitian Vetiver', 'Violet Leaf', 'Atlas Cedar'],
      base: ['Tree Moss', 'Labdanum Resin', 'Smoked Tonka'],
    },
    variants: [
      { id: 'mg-frg-01-15', label: '15ml Travel Atomizer', volume: '15ml', price: 54, inStock: true },
      { id: 'mg-frg-01-50', label: '50ml Signature Flacon', volume: '50ml', price: 138, inStock: true },
      { id: 'mg-frg-01-100', label: '100ml Reserve Flacon', volume: '100ml', price: 215, inStock: true },
    ],
    image: {
      src: '/images/products/bois-de-navaria-extrait.jpg',
      alt: 'Representative photo of a dark perfume bottle against a dark background.',
      credit: 'Photo by Sixteen Miles Out via Unsplash',
    },
    featured: true,
    bestseller: true,
  },
  {
    id: 'mg-deal-01',
    slug: 'royal-layering-duo-deal',
    name: 'The Royal Layering Duo',
    subtitle: '12ml Sultan Oud Attar Oil + 50ml Bois de Navaria Extrait Set',
    category: 'deal',
    pricingTier: 'deal',
    dealTag: 'BUNDLE DEAL • SAVE Rs 53',
    scentFamily: 'Oud & Resin',
    concentration: 'Pure Oil + 32% Extrait',
    oilBase: 'Sandalwood Oil Base + Organic Grape Spirit',
    alcoholFree: false,
    description:
      'Master the traditional Middle Eastern & South Asian ritual of oil-and-spray layering. Includes a full 12ml crystal dropper of our pure attar oil paired with a 50ml Extrait de Parfum.',
    craftStory:
      'Designed by our master perfumers so the lipid-rich attar anchors volatile citrus and forest top notes on skin for up to 20 hours.',
    layeringTip:
      'Apply oil behind the ears and wrists, wait 60 seconds, then mist two sprays across collarbones.',
    rating: 4.0,
    reviewCount: 50,
    longevityHours: 22,
    longevityScore: 10,
    sillageScore: 10,
    seasonality: ['All Season', 'Winter', 'Festive'],
    occasions: ['Gift Worthy', 'Weddings', 'Evening'],
    notes: {
      top: ['Kashmiri Saffron', 'Calabrian Bergamot', 'Cypress'],
      heart: ['Burmese Oud', 'Haitian Vetiver', 'Damask Rose'],
      base: ['Mysore Sandalwood', 'Oakmoss', 'Labdanum'],
    },
    variants: [
      { id: 'mg-deal-01-std', label: '12ml Oil + 50ml Extrait Set', volume: '62ml Total', price: 195, compareAtPrice: 248, inStock: true },
      { id: 'mg-deal-01-luxe', label: '24ml Oil + 100ml Reserve Set', volume: '124ml Total', price: 325, compareAtPrice: 415, inStock: true },
    ],
    image: {
      src: '/images/products/royal-layering-duo.jpg',
      alt: 'Representative photo of an amber perfume bottle displayed on pale fabric.',
      credit: 'Photo by Simply Mersah via Unsplash',
    },
    featured: false,
    bestseller: true,
  },
  {
    id: 'mg-oil-02',
    slug: 'neroli-botanical-veil-oil',
    name: 'Neroli & White Tea Skin Oil',
    subtitle: 'Sun-drenched bitter orange blossom infused in featherlight moringa oil',
    category: 'oil',
    pricingTier: 'regular',
    scentFamily: 'Botanical Citrus',
    concentration: '100% Pure Perfume Oil',
    oilBase: 'Cold-Pressed Moringa & Sweet Almond Oil',
    alcoholFree: true,
    description:
      'Luminous, skin-softening, and crisp. Steam-distilled Tunisian neroli petals and silver needle white tea glide smoothly without greasiness, leaving a sunlit porcelain trail.',
    craftStory:
      'Harvested at dawn before the Mediterranean heat peaks, orange blossoms are cold-macerated into organic moringa seed oil rich in antioxidants.',
    layeringTip:
      'Apply straight out of the shower onto damp skin to lock in hydration and glow under any fresh Eau de Parfum.',
    pairedSlug: 'jardin-verbena-edp',
    rating: 4.8,
    reviewCount: 129,
    longevityHours: 10,
    longevityScore: 8,
    sillageScore: 6,
    seasonality: ['Spring', 'Summer', 'Daytime'],
    occasions: ['Brunch', 'Warm Weather', 'Wellness'],
    notes: {
      top: ['Tunisian Neroli', 'Green Mandarin', 'Petitgrain'],
      heart: ['Silver Needle White Tea', 'Orange Blossom', 'Jasmine Sambac'],
      base: ['White Musk', 'Moringa Wood', 'Blonde Cedar'],
    },
    variants: [
      { id: 'mg-oil-02-6', label: '6ml Travel Roll-On', volume: '6ml', price: 48, inStock: true },
      { id: 'mg-oil-02-12', label: '12ml Crystal Dropper', volume: '12ml', price: 88, inStock: true },
      { id: 'mg-oil-02-30', label: '30ml Body Elixir Mist', volume: '30ml', price: 132, inStock: true },
    ],
    image: {
      src: '/images/products/neroli-white-tea-oil.jpg',
      alt: 'Representative photo of a clear perfume bottle filled with pale amber liquid.',
      credit: 'Photo by Tim Schmidbauer via Unsplash',
    },
    featured: true,
    bestseller: true,
  },
  {
    id: 'mg-frg-02',
    slug: 'ambre-solaire-velours-edp',
    name: 'Ambre Velours Eau de Parfum',
    subtitle: 'Burnished honeyed benzoin, roasted vanilla bean & pink pepper',
    category: 'fragrance',
    pricingTier: 'sale',
    dealTag: 'SEASONAL SALE • 18% OFF',
    scentFamily: 'Spiced Amber',
    concentration: 'Eau de Parfum (24%)',
    alcoholFree: false,
    description:
      'Liquid gold in a flacon. A plush, enveloping spiced amber that opens with sparkling pink peppercorn and dried fig before settling into salted caramel benzoin and smoky vanilla.',
    craftStory:
      'Madagascar vanilla pods are split by hand and infused directly into Siam benzoin resinoid for three months for natural warmth without synthetic cloying sweetness.',
    layeringTip:
      'Layer over Rose Damascena Pure Oil for an opulent spiced-floral signature.',
    pairedSlug: 'rose-damascena-attar',
    rating: 4.8,
    reviewCount: 193,
    longevityHours: 11,
    longevityScore: 9,
    sillageScore: 8,
    seasonality: ['Autumn', 'Winter', 'Evening'],
    occasions: ['Date Night', 'Formal Dinner', 'Cozy Evenings'],
    notes: {
      top: ['Pink Peppercorn', 'Black Fig', 'Nutmeg'],
      heart: ['Siam Benzoin', 'Cinnamon Bark', 'Orris Butter'],
      base: ['Smoked Vanilla', 'Golden Amber', 'Patchouli Heart'],
    },
    variants: [
      { id: 'mg-frg-02-15', label: '15ml Travel Spray', volume: '15ml', price: 44, compareAtPrice: 54, inStock: true },
      { id: 'mg-frg-02-50', label: '50ml Signature Flacon', volume: '50ml', price: 108, compareAtPrice: 132, inStock: true },
      { id: 'mg-frg-02-100', label: '100ml Reserve Flacon', volume: '100ml', price: 164, compareAtPrice: 198, inStock: true },
    ],
    image: {
      src: '/images/products/ambre-velours.jpg',
      alt: 'Representative photo of an amber perfume bottle among natural stones.',
      credit: 'Photo by East Graphic via Unsplash',
    },
    featured: true,
    bestseller: false,
  },
  {
    id: 'mg-oil-03',
    slug: 'rose-damascena-attar',
    name: 'Taif & Damask Rose Attar',
    subtitle: 'Thousand-petal crimson rose co-distilled with golden sandalwood',
    category: 'oil',
    pricingTier: 'sale',
    dealTag: 'LIMITED SALE • 15% OFF',
    scentFamily: 'Velvet Floral',
    concentration: '100% Pure Perfume Oil',
    oilBase: 'Steam-Distilled Sandalwood & Squalane',
    alcoholFree: true,
    description:
      'Far from a powdery antique rose—this is dewy, spicy, honeyed petal richness anchored by creamy sandalwood and a whisper of clove bud.',
    craftStory:
      'It takes nearly 4,000 hand-picked crimson rose blooms to yield a single ounce of this pure Ruh Gulab oil.',
    layeringTip:
      'Wear solo for romantic clarity or anchor beneath Ambre Velours EDP.',
    pairedSlug: 'ambre-solaire-velours-edp',
    rating: 4.9,
    reviewCount: 156,
    longevityHours: 16,
    longevityScore: 9,
    sillageScore: 7,
    seasonality: ['All Season', 'Spring', 'Festive'],
    occasions: ['Celebrations', 'Intimate Evenings', 'Signature Daily'],
    notes: {
      top: ['Dewy Rose Petal', 'Lychee Skin', 'Clove Bud'],
      heart: ['Taif Rose Otto', 'Turkish Damask Rose', 'Geranium Leaf'],
      base: ['Creamy Sandalwood', 'Velvet Musk', 'Beeswax'],
    },
    variants: [
      { id: 'mg-oil-03-6', label: '6ml Tola Roll-On', volume: '6ml', price: 58, compareAtPrice: 68, inStock: true },
      { id: 'mg-oil-03-12', label: '12ml Crystal Dropper', volume: '12ml', price: 102, compareAtPrice: 120, inStock: true },
    ],
    image: {
      src: '/images/products/taif-damask-rose.jpg',
      alt: 'Representative photo of a perfume bottle styled with soft pink fabric and flowers.',
      credit: 'Photo by Ryan Lu via Unsplash',
    },
    featured: false,
    bestseller: true,
  },
  {
    id: 'mg-frg-03',
    slug: 'jardin-verbena-edp',
    name: 'Jardin Verbena & Fig EDP',
    subtitle: 'Crushed lemon verbena, wild green fig leaf & rain-soaked basil',
    category: 'fragrance',
    pricingTier: 'regular',
    scentFamily: 'Botanical Citrus',
    concentration: 'Eau de Parfum (20%)',
    alcoholFree: false,
    description:
      'Stepping into a sunlit greenhouse after summer rain. Zesty verbena and bruised basil leaves sparkle above milky green fig and crisp mineral musk.',
    craftStory:
      'Formulated with traceable organic citrus oils cold-expressed from small-orchard harvests to keep every sparkling green terpene intact.',
    layeringTip:
      'Apply over Neroli & White Tea Skin Oil for radiant summer stamina.',
    pairedSlug: 'neroli-botanical-veil-oil',
    rating: 4.7,
    reviewCount: 112,
    longevityHours: 8,
    longevityScore: 7,
    sillageScore: 7,
    seasonality: ['Spring', 'Summer'],
    occasions: ['Daytime', 'Office', 'Weekend Escapes'],
    notes: {
      top: ['Lemon Verbena', 'Yuzu Zest', 'Garden Basil'],
      heart: ['Green Fig Leaf', 'Neroli Water', 'Crushed Mint'],
      base: ['Hinoki Wood', 'Mineral Musk', 'Vetiver Root'],
    },
    variants: [
      { id: 'mg-frg-03-15', label: '15ml Travel Spray', volume: '15ml', price: 46, inStock: true },
      { id: 'mg-frg-03-50', label: '50ml Signature Flacon', volume: '50ml', price: 118, inStock: true },
      { id: 'mg-frg-03-100', label: '100ml Reserve Flacon', volume: '100ml', price: 178, inStock: true },
    ],
    image: {
      src: '/images/products/jardin-verbena-fig.jpg',
      alt: 'Representative photo of a clear perfume bottle arranged among stones.',
      credit: 'Photo by Ryan Lu via Unsplash',
    },
    featured: false,
    bestseller: false,
  },
  {
    id: 'mg-oil-04',
    slug: 'black-amber-cardamom-oil',
    name: 'Black Amber & Cardamom Oil',
    subtitle: 'Smoked labdanum resin, toasted green cardamom & dark cocoa',
    category: 'oil',
    pricingTier: 'regular',
    scentFamily: 'Spiced Amber',
    concentration: '100% Pure Perfume Oil',
    oilBase: 'Fractionated Coconut & Golden Jojoba',
    alcoholFree: true,
    description:
      'Warm, magnetic, and spiced like midnight chai by an open fire. Crushed green cardamom pods ignite rich dark amber, roasted tonka, and bitter cacao.',
    craftStory:
      'Blended at low heat to fuse resinous labdanum tears cleanly with golden jojoba, ensuring rapid skin absorption and zero residue.',
    layeringTip:
      'Creates an irresistible smoky-sweet trail when paired under Bois de Navaria Extrait.',
    pairedSlug: 'bois-de-mongia-extrait',
    rating: 4.8,
    reviewCount: 98,
    longevityHours: 15,
    longevityScore: 9,
    sillageScore: 7,
    seasonality: ['Autumn', 'Winter'],
    occasions: ['Evening Lounge', 'Dinner Parties', 'Cold Weather'],
    notes: {
      top: ['Green Cardamom', 'Black Pepper', 'Mandarin Peel'],
      heart: ['Labdanum Tears', 'Dark Cacao', 'Nutmeg'],
      base: ['Black Amber', 'Roasted Tonka', 'Guaiac Wood'],
    },
    variants: [
      { id: 'mg-oil-04-6', label: '6ml Tola Roll-On', volume: '6ml', price: 52, inStock: true },
      { id: 'mg-oil-04-12', label: '12ml Crystal Dropper', volume: '12ml', price: 94, inStock: true },
    ],
    image: {
      src: '/images/products/black-amber-cardamom.jpg',
      alt: 'Representative photo of a square amber perfume bottle on a light background.',
      credit: 'Photo by Akhilesh Sharma via Unsplash',
    },
    featured: false,
    bestseller: false,
  },
  {
    id: 'mg-deal-02',
    slug: 'mongia-discovery-wardrobe',
    name: 'Atelier Discovery Coffret (6pc)',
    subtitle: '3 Pure Attar Oils (3ml) + 3 Signature EDPs (5ml) + Rs 25 Full-Bottle Credit',
    category: 'deal',
    pricingTier: 'deal',
    dealTag: 'BEST VALUE • +Rs 25 VOUCHER',
    scentFamily: 'Green Moss & Vetiver',
    concentration: 'Oils & Extraits Assortment',
    oilBase: 'Includes Alcohol-Free Oils & Sprays',
    alcoholFree: false,
    description:
      'Experience the full spectrum of Navaria Fragrances at home. Six generous glass vials featuring our bestselling Oud Attar, Neroli Oil, Rose Attar, Bois de Navaria, Ambre Velours, and Jardin Verbena.',
    craftStory:
      'Presented in an embossed Warm Sand keepsake box with blotter strips and a bespoke layering guide—plus a Rs 25 credit toward your next full bottle.',
    layeringTip:
      'Experiment with all 9 oil-and-spray combinations over two weeks before choosing your full-size reserve.',
    rating: 4.9,
    reviewCount: 412,
    longevityHours: 14,
    longevityScore: 9,
    sillageScore: 8,
    seasonality: ['All Season'],
    occasions: ['First Discovery', 'Travel', 'Gifting'],
    notes: {
      top: ['Bergamot', 'Saffron', 'Neroli', 'Verbena'],
      heart: ['Burmese Oud', 'Damask Rose', 'Vetiver'],
      base: ['Mysore Sandalwood', 'Oakmoss', 'Golden Amber'],
    },
    variants: [
      { id: 'mg-deal-02-6pc', label: '6-Piece Coffret (24ml Total)', volume: '24ml Total', price: 68, compareAtPrice: 95, inStock: true },
      { id: 'mg-deal-02-gift', label: '6-Piece + Brass Travel Case', volume: '24ml + Case', price: 84, compareAtPrice: 118, inStock: true },
    ],
    image: {
      src: '/images/products/discovery-coffret.jpg',
      alt: 'Representative photo of a faceted glass perfume bottle on pale fabric.',
      credit: 'Photo by Siora Photography via Unsplash',
    },
    featured: true,
    bestseller: true,
  },
  {
    id: 'mg-deal-03',
    slug: 'summer-citrus-layering-deal',
    name: 'Sunlit Citrus & Oil Ritual Set',
    subtitle: '12ml Neroli & White Tea Oil + 50ml Jardin Verbena EDP',
    category: 'deal',
    pricingTier: 'deal',
    dealTag: 'DEAL • SAVE 22%',
    scentFamily: 'Botanical Citrus',
    concentration: 'Skin Oil + Eau de Parfum',
    oilBase: 'Cold-Pressed Moringa Oil + EDP',
    alcoholFree: false,
    description:
      'Bright citrus scents usually fade quickly—our Botanical Ritual solves that. Lock in moisture with Neroli & White Tea Oil, then layer crisp Jardin Verbena EDP over top for 12-hour freshness.',
    craftStory:
      'Curated specifically for warm climates from Lahore to Karachi summers.',
    layeringTip:
      'Apply oil to forearms and collarbone; follow immediately with 3 sprays of Jardin Verbena.',
    rating: 4.9,
    reviewCount: 87,
    longevityHours: 12,
    longevityScore: 8,
    sillageScore: 8,
    seasonality: ['Spring', 'Summer'],
    occasions: ['Daytime', 'Resort', 'Gift Worthy'],
    notes: {
      top: ['Tunisian Neroli', 'Lemon Verbena', 'Garden Basil'],
      heart: ['Silver Needle White Tea', 'Green Fig Leaf'],
      base: ['Hinoki Wood', 'White Musk', 'Blonde Cedar'],
    },
    variants: [
      { id: 'mg-deal-03-set', label: '12ml Oil + 50ml EDP Set', volume: '62ml Total', price: 158, compareAtPrice: 206, inStock: true },
    ],
    image: {
      src: '/images/products/sunlit-citrus-ritual.jpg',
      alt: 'Representative photo of a golden perfume bottle on light fabric.',
      credit: 'Photo by Emily Wang via Unsplash',
    },
    featured: false,
    bestseller: false,
  },
];

export const PRODUCTS = ProductSchema.array().parse(products);

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((item) => item.slug === slug);
}

export function getAvailableVariants(product: Product) {
  return product.variants.filter((variant) => variant.inStock);
}

export function isProductAvailable(product: Product): boolean {
  return getAvailableVariants(product).length > 0;
}

export function getAvailableProducts(): Product[] {
  return PRODUCTS.filter(isProductAvailable).map((product) => ({
    ...product,
    variants: getAvailableVariants(product),
  }));
}

export function getLowestPrice(product: Product): number {
  const available = getAvailableVariants(product);
  const variants = available.length > 0 ? available : product.variants;
  return Math.min(...variants.map((v) => v.price));
}

export function getSavingsPercent(price: number, compareAtPrice?: number): number {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}