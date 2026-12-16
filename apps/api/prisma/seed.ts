import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { hashPassword } from "../src/common/crypto.js";
import { buildDeterministic384Embedding, toPgVectorLiteral } from "../src/modules/sommelier/embedding.service.js";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const PRODUCTS = [
  {
    slug: "bois-de-mongia-extrait",
    title: "Bois de Navaria Extrait",
    subtitle: "Smoked Atlas Cedar, Dark Oud & Resin",
    description: "Our signature dark woody extrait aged in charred oak.",
    concentration: "Extrait",
    scentFamily: "Oud & Woods",
    topNotes: ["Black Pepper", "Elemi", "Bergamot"],
    heartNotes: ["Atlas Cedar", "Incense", "Cypress"],
    baseNotes: ["Dark Oud", "Labdanum", "Ambergris"],
    longevityHours: 14,
    sillage: "Strong",
    imageUrl: "/images/products/bois-de-navaria-extrait.jpg",
    stockMl: 4500,
    variants: [
      { sku: "NV-BDN-15", sizeLabel: "15ml Travel Atomizer", volumeMl: 15, price: 54, isDefault: true },
      { sku: "NV-BDN-50", sizeLabel: "50ml Signature Flacon", volumeMl: 50, price: 138, isDefault: false },
      { sku: "NV-BDN-100", sizeLabel: "100ml Reserve Flacon", volumeMl: 100, price: 215, isDefault: false },
    ],
  },
  {
    slug: "rose-damascena-attar",
    title: "Taif Damask Rose",
    subtitle: "High-Altitude Rose, Saffron & Velvet Musk",
    description: "Morning-harvested Taif rose steeped with warm saffron threads.",
    concentration: "Extrait",
    scentFamily: "Floral & Rose",
    topNotes: ["Saffron", "Pink Pepper"],
    heartNotes: ["Taif Rose", "Damask Rose", "Geranium"],
    baseNotes: ["Velvet Musk", "Sandalwood", "Amber"],
    longevityHours: 11,
    sillage: "Moderate-Strong",
    imageUrl: "/images/products/taif-damask-rose.jpg",
    stockMl: 3200,
    variants: [
      { sku: "NV-TDR-6", sizeLabel: "6ml Tola Roll-On", volumeMl: 6, price: 58, isDefault: true },
      { sku: "NV-TDR-12", sizeLabel: "12ml Crystal Dropper", volumeMl: 12, price: 102, isDefault: false },
    ],
  },
  {
    slug: "ambre-solaire-velours-edp",
    title: "Ambre Velours",
    subtitle: "Labdanum, Benzoin & Warm Vanilla",
    description: "Plush resinous amber wrapped in smoked Madagascar vanilla.",
    concentration: "Eau de Parfum",
    scentFamily: "Amber & Resin",
    topNotes: ["Cinnamon Bark", "Mandarin"],
    heartNotes: ["Labdanum", "Benzoin", "Myrrh"],
    baseNotes: ["Madagascar Vanilla", "Tonka Bean", "Patchouli"],
    longevityHours: 10,
    sillage: "Moderate",
    imageUrl: "/images/products/ambre-velours.jpg",
    stockMl: 3800,
    variants: [
      { sku: "NV-AMB-15", sizeLabel: "15ml Travel Spray", volumeMl: 15, price: 44, isDefault: true },
      { sku: "NV-AMB-50", sizeLabel: "50ml Signature Flacon", volumeMl: 50, price: 108, isDefault: false },
      { sku: "NV-AMB-100", sizeLabel: "100ml Reserve Flacon", volumeMl: 100, price: 164, isDefault: false },
    ],
  },
  {
    slug: "black-amber-cardamom-oil",
    title: "Black Amber & Cardamom",
    subtitle: "Green Cardamom, Black Amber & Vetiver",
    description: "Crushed green cardamom pods over smoky black amber and vetiver.",
    concentration: "Extrait",
    scentFamily: "Spiced & Aromatic",
    topNotes: ["Green Cardamom", "Ginger"],
    heartNotes: ["Black Tea", "Violet Leaf", "Nutmeg"],
    baseNotes: ["Black Amber", "Haitian Vetiver", "Guaiac Wood"],
    longevityHours: 12,
    sillage: "Strong",
    imageUrl: "/images/products/black-amber-cardamom.jpg",
    stockMl: 2900,
    variants: [
      { sku: "NV-BAC-6", sizeLabel: "6ml Tola Roll-On", volumeMl: 6, price: 52, isDefault: true },
      { sku: "NV-BAC-12", sizeLabel: "12ml Crystal Dropper", volumeMl: 12, price: 94, isDefault: false },
    ],
  },
  {
    slug: "mongia-sultan-oud-attar",
    title: "Sultan Oud & Moss",
    subtitle: "Aged Assam Oud, Oakmoss & Incense",
    description: "Deep resinous Assam oud balanced by damp forest oakmoss.",
    concentration: "Extrait",
    scentFamily: "Oud & Woods",
    topNotes: ["Frankincense", "Cardamom"],
    heartNotes: ["Assam Oud", "Turkish Rose"],
    baseNotes: ["Oakmoss", "Leather", "Birch Tar"],
    longevityHours: 16,
    sillage: "Enormous",
    imageUrl: "/images/products/sultan-oud-moss.jpg",
    stockMl: 1800,
    variants: [
      { sku: "NV-SOM-6", sizeLabel: "6ml Tola Roll-On", volumeMl: 6, price: 64, isDefault: true },
      { sku: "NV-SOM-12", sizeLabel: "12ml Crystal Dropper", volumeMl: 12, price: 112, isDefault: false },
      { sku: "NV-SOM-24", sizeLabel: "24ml Reserve Decanter", volumeMl: 24, price: 196, isDefault: false },
    ],
  },
  {
    slug: "neroli-botanical-veil-oil",
    title: "Neroli & White Tea Oil",
    subtitle: "Tunisian Neroli, White Tea & Bergamot",
    description: "Alcohol-free concentrated perfume oil for skin-close radiance.",
    concentration: "Perfume Oil",
    scentFamily: "Citrus & Tea",
    topNotes: ["Calabrian Bergamot", "Petitgrain"],
    heartNotes: ["Tunisian Neroli", "White Tea", "Jasmine"],
    baseNotes: ["Clean Musk", "Cashmere Wood"],
    longevityHours: 9,
    sillage: "Intimate",
    imageUrl: "/images/products/neroli-white-tea-oil.jpg",
    stockMl: 2400,
    variants: [
      { sku: "NV-NWT-6", sizeLabel: "6ml Travel Roll-On", volumeMl: 6, price: 48, isDefault: true },
      { sku: "NV-NWT-12", sizeLabel: "12ml Crystal Dropper", volumeMl: 12, price: 88, isDefault: false },
      { sku: "NV-NWT-30", sizeLabel: "30ml Body Elixir Mist", volumeMl: 30, price: 132, isDefault: false },
    ],
  },
  {
    slug: "jardin-verbena-edp",
    title: "Jardin Verbena & Fig",
    subtitle: "Crushed Verbena, Green Fig & Cedar",
    description: "Sun-warmed Mediterranean courtyard with crisp green fig leaf.",
    concentration: "Eau de Parfum",
    scentFamily: "Citrus & Tea",
    topNotes: ["Lemon Verbena", "Grapefruit"],
    heartNotes: ["Green Fig", "Fig Leaf", "Iris"],
    baseNotes: ["White Cedar", "Vetiver"],
    longevityHours: 7,
    sillage: "Moderate",
    imageUrl: "/images/products/jardin-verbena-fig.jpg",
    stockMl: 3500,
    variants: [
      { sku: "NV-JVF-15", sizeLabel: "15ml Travel Spray", volumeMl: 15, price: 46, isDefault: true },
      { sku: "NV-JVF-50", sizeLabel: "50ml Signature Flacon", volumeMl: 50, price: 118, isDefault: false },
      { sku: "NV-JVF-100", sizeLabel: "100ml Reserve Flacon", volumeMl: 100, price: 178, isDefault: false },
    ],
  },
  {
    slug: "mongia-discovery-wardrobe",
    title: "The Discovery Coffret",
    subtitle: "Six 5ml Atelier Extrait Vials",
    description: "Curated wardrobe of six 5ml Navaria creations for layering.",
    concentration: "Extrait",
    scentFamily: "Amber & Resin",
    topNotes: ["Bergamot", "Cardamom", "Saffron"],
    heartNotes: ["Taif Rose", "Neroli", "Oud"],
    baseNotes: ["Amber", "Cedar", "Musk"],
    longevityHours: 10,
    sillage: "Moderate",
    imageUrl: "/images/products/discovery-coffret.jpg",
    stockMl: 3000,
    variants: [
      { sku: "NV-DSC-24", sizeLabel: "6-Piece Coffret (24ml Total)", volumeMl: 24, price: 68, isDefault: true },
      { sku: "NV-DSC-CASE", sizeLabel: "6-Piece + Brass Travel Case", volumeMl: 24, price: 84, isDefault: false },
    ],
  },
  {
    slug: "royal-layering-duo-deal",
    title: "Royal Layering Duo",
    subtitle: "Oil Base & Extrait Signature Set",
    description: "Pair concentrated perfume oil with Bois de Navaria Extrait.",
    concentration: "Extrait",
    scentFamily: "Oud & Woods",
    topNotes: ["Neroli", "Black Pepper"],
    heartNotes: ["Cedar", "White Tea", "Rose"],
    baseNotes: ["Oud", "Amber", "Musk"],
    longevityHours: 15,
    sillage: "Strong",
    imageUrl: "/images/products/royal-layering-duo.jpg",
    stockMl: 2200,
    variants: [
      { sku: "NV-RLD-62", sizeLabel: "12ml Oil + 50ml Extrait Set", volumeMl: 62, price: 195, isDefault: true },
      { sku: "NV-RLD-124", sizeLabel: "24ml Oil + 100ml Reserve Set", volumeMl: 124, price: 325, isDefault: false },
    ],
  },
  {
    slug: "summer-citrus-layering-deal",
    title: "Sunlit Citrus Ritual",
    subtitle: "Calabrian Bergamot, Yuzu & White Amber",
    description: "Sparkling citrus cologne anchored with radiant white amber.",
    concentration: "Eau de Parfum",
    scentFamily: "Citrus & Tea",
    topNotes: ["Yuzu", "Calabrian Bergamot", "Blood Orange"],
    heartNotes: ["Orange Blossom", "Green Tea"],
    baseNotes: ["White Amber", "Driftwood"],
    longevityHours: 7,
    sillage: "Moderate",
    imageUrl: "/images/products/sunlit-citrus-ritual.jpg",
    stockMl: 4100,
    variants: [
      { sku: "NV-SCR-62", sizeLabel: "12ml Oil + 50ml EDP Set", volumeMl: 62, price: 158, isDefault: true },
    ],
  },
];

async function main() {
  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector;`);

  for (const p of PRODUCTS) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        subtitle: p.subtitle,
        description: p.description,
        concentration: p.concentration,
        scentFamily: p.scentFamily,
        topNotes: p.topNotes,
        heartNotes: p.heartNotes,
        baseNotes: p.baseNotes,
        longevityHours: p.longevityHours,
        sillage: p.sillage,
        imageUrl: p.imageUrl,
        variants: {
          deleteMany: {},
          create: p.variants,
        },
      },
      create: {
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        description: p.description,
        concentration: p.concentration,
        scentFamily: p.scentFamily,
        topNotes: p.topNotes,
        heartNotes: p.heartNotes,
        baseNotes: p.baseNotes,
        longevityHours: p.longevityHours,
        sillage: p.sillage,
        imageUrl: p.imageUrl,
        stockMl: p.stockMl,
        variants: {
          create: p.variants,
        },
        ledger: {
          create: {
            deltaMl: p.stockMl,
            balanceAfterMl: p.stockMl,
            reason: "INITIAL_BATCH",
            note: "Initial atelier batch seed",
          },
        },
      },
    });

    const semanticText = [
      p.title,
      p.subtitle,
      p.description,
      p.scentFamily,
      p.concentration,
      ...p.topNotes,
      ...p.heartNotes,
      ...p.baseNotes,
    ].join(" ");
    const vec = buildDeterministic384Embedding(semanticText);
    const vecLiteral = toPgVectorLiteral(vec);

    await prisma.$executeRaw`
      UPDATE "Product"
      SET "embedding" = ${vecLiteral}::vector
      WHERE "id" = ${product.id}
    `;
  }

  const adminPass = hashPassword("Admin123!");
  const vipPass = hashPassword("Navaria123!");

  await prisma.user.upsert({
    where: { email: "admin@navaria.com" },
    update: {},
    create: {
      name: "Amina Al-Mansoor",
      email: "admin@navaria.com",
      passwordHash: adminPass,
      role: "admin",
      preferredFamilies: ["Oud & Woods", "Spiced & Aromatic"],
      concentrationPreference: "Extrait",
    },
  });

  await prisma.user.upsert({
    where: { email: "zainab@example.com" },
    update: {},
    create: {
      name: "Zainab Farooq",
      email: "zainab@example.com",
      passwordHash: vipPass,
      phone: "+92 300 5550192",
      role: "vip",
      preferredFamilies: ["Floral & Rose", "Amber & Resin"],
      concentrationPreference: "Extrait",
      signatureNotes: "Taif rose layered over warm labdanum and dry cedar.",
    },
  });

  for (const promotion of [
    {
      code: "NAVARIA15",
      description: "15% Navaria Privilege",
      discountPercent: 15,
    },
    {
      code: "ROYAL10",
      description: "10% Welcome Offer",
      discountPercent: 10,
    },
  ]) {
    await prisma.promotion.upsert({
      where: { code: promotion.code },
      update: {
        description: promotion.description,
        discountPercent: promotion.discountPercent,
        minSubtotal: 0,
        isActive: true,
      },
      create: {
        ...promotion,
        minSubtotal: 0,
      },
    });
  }

  await prisma.contentBlock.upsert({
    where: { key: "hero_banner" },
    update: {},
    create: {
      key: "hero_banner",
      title: "Haute Parfumerie Crafted in Small Batches",
      body: "Rare botanicals, aged oud, and high-altitude Taif rose.",
    },
  });

  console.log("Seeded Navaria PostgreSQL + pgvector database.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });