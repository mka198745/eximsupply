import fs from 'fs';
import path from 'path';
import { PRODUCTS, ADDITIONAL_PRODUCTS } from './temp_products';

const allProducts = [...PRODUCTS, ...ADDITIONAL_PRODUCTS];

// Categories definition
const CATEGORIES = [
  { id: 'all', name: 'All Sectors', nameTr: 'Tüm Sektörler', emoji: '📦' },
  { id: 'metal', name: 'Iron-Steel & Metal', nameTr: 'Demir-Çelik ve Metal', emoji: '🔥' },
  { id: 'textile', name: 'Textile & Ready-to-Wear', nameTr: 'Tekstil ve Hazır Giyim', emoji: '✂️' },
  { id: 'tarim', name: 'Industrial Agricultural Products', nameTr: 'Endüstriyel Tarım Ürünleri', emoji: '🌱' },
  { id: 'chemical', name: 'Chemical & Plastics Industry', nameTr: 'Kimya ve Plastik Sanayi', emoji: '🧪' },
  { id: 'rubber', name: 'Rubber Industry', nameTr: 'Kauçuk', emoji: '🥞' },
  { id: 'wood', name: 'Wood, Paper & Furniture', nameTr: 'Ağaç, Kağıt ve Mobilya', emoji: '🌲' },
  { id: 'mining', name: 'Mining & Stone', nameTr: 'Madencilik ve Taş', emoji: '⛰️' },
];

const SUBCATEGORIES: Record<string, Array<{ id: string; name: string; nameTr: string }>> = {
  metal: [
    { id: 'yassi-celik', name: 'Flat Steel', nameTr: 'Yassı Çelik' },
    { id: 'uzun-celik', name: 'Long Steel', nameTr: 'Uzun Çelik' },
    { id: 'boru-profil', name: 'Pipes & Profiles', nameTr: 'Boru ve Profil' },
    { id: 'yari-mamul', name: 'Semi-finished', nameTr: 'Yarı Mamul' },
    { id: 'galvanizli-tel', name: 'Galvanized Wire & Wire Products', nameTr: 'Galvanizli Tel ve Tel Ürünleri' }
  ],
  textile: [
    { id: 'organik-pamuk', name: 'Organic Cotton Yarn', nameTr: 'Organik Pamuk İpliği' },
    { id: 'kenevir-elyafi', name: 'Hemp Fiber', nameTr: 'Kenevir Elyafı' },
    { id: 'jut-iplik', name: 'Jute Yarn & Fibers', nameTr: 'Jüt İplik ve Lifler' },
    { id: 'gots-giyim', name: 'GOTS Ready-to-Wear', nameTr: 'GOTS Hazır Giyim' }
  ],
  tarim: [
    { id: 'tibbi-aromatik', name: 'Medicinal & Aromatic Plants', nameTr: 'Tıbbi ve Aromatik Bitkiler' },
    { id: 'diger-bitkisel', name: 'Other Plant-Based Products', nameTr: 'Diğer Bitkisel Ürünler' }
  ],
  chemical: [
    { id: 'polimer', name: 'Polymers & Plastic Raw Materials', nameTr: 'Polimer ve Plastik Hammaddeleri' },
    { id: 'yag-asitleri', name: 'Coconut Fatty Acids', nameTr: 'Hindistan Cevizi Yağ Asitleri' },
    { id: 'kozmetik-kimyasal', name: 'Cosmetic Chemicals', nameTr: 'Kozmetik Kimyasalları' },
    { id: 'endustriyel-tuz', name: 'Industrial Salts', nameTr: 'Endüstriyel Tuzlar' }
  ],
  wood: [
    { id: 'coco-peat', name: 'Coco Peat', nameTr: 'Hindistan Cevizi Torfu (Coco Peat)' },
    { id: 'ahsap-ambalaj', name: 'Wooden Packaging & Pallets', nameTr: 'Ahşap Ambalaj ve Palet' },
    { id: 'kagit-bobin', name: 'Industrial Paper Rolls', nameTr: 'Endüstriyel Kağıt Bobinleri' }
  ],
  mining: [
    { id: 'mineraller', name: 'Industrial Minerals', nameTr: 'Endüstriyel Mineraller' },
    { id: 'dogal-tas', name: 'Natural Stones & Marble', nameTr: 'Doğal Taşlar ve Mermer' },
    { id: 'karbon-urunler', name: 'Coal & Carbon Products', nameTr: 'Kömür ve Karbon Ürünleri' }
  ],
  rubber: [
    { id: 'dogal-kaucuk', name: 'Natural Rubber (NR)', nameTr: 'Doğal Kauçuk (NR)' },
    { id: 'sbr', name: 'SBR (Styrene Butadiene Rubber)', nameTr: 'SBR (Stiren Bütadien Kauçuk)' },
    { id: 'nbr', name: 'NBR (Nitrile Rubber)', nameTr: 'NBR (Nitrilsiz Kauçuk)' },
    { id: 'epdm', name: 'EPDM (Ethylene Propylene Rubber)', nameTr: 'EPDM (Etilen Propilen Kauçuk)' },
    { id: 'vmq', name: 'Silicone Rubber (VMQ)', nameTr: 'Silikon Kauçuk (VMQ)' },
    { id: 'cr', name: 'CR (Chloroprene)', nameTr: 'CR (Kloropren)' }
  ]
};

// Processed products with mapped category and subcategory
const processedProducts = allProducts.map(p => {
  // Category mapping
  let category = 'chemical';
  if (p.id.startsWith('prod-rubber-')) {
    category = 'rubber';
  } else if (p.id === 'prod-raw-1' || p.id === 'prod-raw-2' || p.id.startsWith('prod-metal-')) {
    category = 'metal';
  } else if (
    p.id.startsWith('prod-pepper-') ||
    p.id.startsWith('prod-cinnamon-') ||
    p.id.startsWith('prod-ginger-') ||
    p.id.startsWith('prod-turmeric-') ||
    p.id.startsWith('prod-rosemary-') ||
    p.id.startsWith('prod-clove-') ||
    p.id.startsWith('prod-thyme-') ||
    p.id.startsWith('prod-stevia-') ||
    p.id.startsWith('prod-spices-') ||
    p.id.startsWith('prod-coffee-') ||
    p.id.startsWith('prod-cacao-') ||
    p.id.startsWith('prod-passion-') ||
    p.id.startsWith('prod-cane-') ||
    p.id.startsWith('prod-crops-') ||
    (p.id.startsWith('prod-coco-') && p.id !== 'prod-coco-surfactants' && p.id !== 'prod-coco-charcoal')
  ) {
    category = 'tarim';
  } else if (p.id === 'prod-crops-1' || p.id === 'prod-coco-coir') {
    category = 'textile';
  } else if (p.id === 'prod-coco-charcoal') {
    category = 'mining';
  } else if (
    p.id === 'prod-coco-peat' || 
    p.id === 'prod-cane-bagasse' || 
    p.id === 'prod-clove-bark-tea' ||
    p.id.includes('stevia-leaves') || 
    p.id.includes('stevia-green-powder') ||
    p.id.includes('rosemary-fresh') ||
    p.id.includes('rosemary-dried') ||
    p.id.includes('rosemary-powder') ||
    p.id.includes('thyme-dried') ||
    p.id.includes('thyme-powder') ||
    p.id.includes('thyme-fresh') ||
    p.id.includes('cinnamon-quills') ||
    p.id.includes('cinnamon-broken') ||
    p.id.includes('clove-whole') ||
    p.id.includes('clove-powder') ||
    p.id.includes('cane-fresh')
  ) {
    category = 'wood';
  }

  // Subcategory mapping
  let subcategory: string | null = null;
  if (category === 'tarim') {
    if (
      p.id.startsWith('prod-pepper-') ||
      p.id.startsWith('prod-cinnamon-') ||
      p.id.startsWith('prod-ginger-') ||
      p.id.startsWith('prod-turmeric-') ||
      p.id.startsWith('prod-rosemary-') ||
      p.id.startsWith('prod-clove-') ||
      p.id.startsWith('prod-thyme-') ||
      p.id.startsWith('prod-stevia-') ||
      p.id.startsWith('prod-spices-')
    ) {
      subcategory = 'tibbi-aromatik';
    } else {
      subcategory = 'diger-bitkisel';
    }
  } else if (p.id === 'prod-rubber-nr-1') subcategory = 'dogal-kaucuk';
  else if (p.id === 'prod-rubber-sbr-1') subcategory = 'sbr';
  else if (p.id === 'prod-rubber-nbr-1') subcategory = 'nbr';
  else if (p.id === 'prod-rubber-epdm-1') subcategory = 'epdm';
  else if (p.id === 'prod-rubber-vmq-1') subcategory = 'vmq';
  else if (p.id === 'prod-rubber-cr-1') subcategory = 'cr';
  else if (p.id === 'prod-metal-flat-1') subcategory = 'yassi-celik';
  else if (p.id === 'prod-raw-2') subcategory = 'uzun-celik';
  else if (p.id === 'prod-metal-pipe-1') subcategory = 'boru-profil';
  else if (p.id === 'prod-raw-1') subcategory = 'yari-mamul';
  else if (p.id === 'prod-metal-wire-1') subcategory = 'galvanizli-tel';
  else if (p.id === 'prod-crops-1') subcategory = 'organik-pamuk';
  else if (p.id === 'prod-coco-coir') subcategory = 'kenevir-elyafi';
  else if (p.id === 'prod-coco-surfactants') subcategory = 'polimer';
  else if (p.id === 'prod-coco-oil') subcategory = 'yag-asitleri';
  else if (p.id === 'prod-coco-fractionated') subcategory = 'kozmetik-kimyasal';
  else if (p.id === 'prod-coco-peat') subcategory = 'coco-peat';
  else if (p.id === 'prod-coco-charcoal') subcategory = 'karbon-urunler';

  return {
    ...p,
    mappedCategory: category,
    mappedSubcategory: subcategory
  };
});

// Create HTML template
const htmlTemplate = `<!DOCTYPE html>
<html lang="tr" data-theme="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ürünlerimiz | EXIMERA TRADE</title>
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
    
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        brandOrange: '#ea580c',
                        brandBlue: '#3b82f6',
                        darkBg: '#030712',
                        darkCard: 'rgba(255, 255, 255, 0.02)',
                    },
                    fontFamily: {
                        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
                    }
                }
            }
        }
    </script>
    
    <style>
        /* custom styles matching the glassmorphic aesthetics */
        body {
            background-color: #030712;
            color: #f8fafc;
            overflow-x: hidden;
            font-family: "Plus Jakarta Sans", "Inter", sans-serif;
        }

        .orb-decor {
            position: absolute;
            pointer-events: none;
            border-radius: 50%;
            z-index: 0;
            filter: blur(140px);
            opacity: 0.35;
        }

        .orb-1 {
            width: 500px;
            height: 500px;
            top: 10%;
            left: -10%;
            background: radial-gradient(circle, rgba(234, 88, 12, 0.25) 0%, transparent 80%);
        }

        .orb-2 {
            width: 600px;
            height: 600px;
            top: 40%;
            right: -10%;
            background: radial-gradient(circle, rgba(59, 130, 246, 0.2) 0%, transparent 80%);
        }

        .primary-header {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 72px;
            background: rgba(3, 7, 18, 0.95);
            backdrop-filter: blur(20px);
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            z-index: 100;
            display: flex;
            align-items: center;
            padding: 0 5vw;
        }

        .glass-card {
            background: rgba(255, 255, 255, 0.02);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.06);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .glass-card:hover {
            background: rgba(255, 255, 255, 0.04);
            border-color: rgba(234, 88, 12, 0.3);
            transform: translateY(-4px);
            box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.5);
        }

        /* custom scrollbar */
        ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
        }
        ::-webkit-scrollbar-track {
            background: #030712;
        }
        ::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.2);
        }

        /* Animations */
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fadeIn 0.4s ease forwards;
        }
    </style>
</head>
<body class="pt-24 min-h-screen relative flex flex-col justify-between">

    <!-- Ambient background glows -->
    <div class="orb-decor orb-1"></div>
    <div class="orb-decor orb-2"></div>

    <!-- PRIMARY HEADER -->
    <header class="primary-header">
        <div class="w-full max-w-7xl mx-auto flex items-center justify-between">
            <!-- Brand Logo -->
            <a href="/" class="flex items-center gap-3 no-underline">
                <svg width="36" height="36" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="shrink-0 transition-transform duration-350 hover:scale-105">
                    <defs>
                        <linearGradient id="html-metallic-silver" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#ffffff" />
                            <stop offset="20%" stop-color="#e2e8f0" />
                            <stop offset="50%" stop-color="#94a3b8" />
                            <stop offset="80%" stop-color="#475569" />
                            <stop offset="100%" stop-color="#1e293b" />
                        </linearGradient>
                        <linearGradient id="html-electric-blue" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#93c5fd" />
                            <stop offset="30%" stop-color="#3b82f6" />
                            <stop offset="70%" stop-color="#1d4ed8" />
                            <stop offset="100%" stop-color="#1e3a8a" />
                        </linearGradient>
                        <radialGradient id="html-globe-sphere" cx="45%" cy="45%" r="55%">
                            <stop offset="0%" stop-color="#2563eb" stop-opacity="0.25" />
                            <stop offset="40%" stop-color="#1d4ed8" stop-opacity="0.1" />
                            <stop offset="80%" stop-color="#0f172a" stop-opacity="0.95" />
                            <stop offset="100%" stop-color="#020617" />
                        </radialGradient>
                        <radialGradient id="html-ring-glow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.4" />
                            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
                        </radialGradient>
                    </defs>
                    <circle cx="50" cy="50" r="48" fill="url(#html-ring-glow)" opacity="0.6" />
                    <circle cx="50" cy="50" r="36" fill="url(#html-globe-sphere)" stroke="url(#html-metallic-silver)" stroke-width="1.5" />
                    <path d="M14 50 A 36 36 0 0 0 86 50" stroke="#3b82f6" stroke-width="0.8" stroke-dasharray="2 2" opacity="0.5" />
                    <path d="M14 50 C 25 35, 75 35, 86 50" fill="none" stroke="#3b82f6" stroke-width="0.8" opacity="0.4" />
                    <path d="M14 50 C 25 65, 75 65, 86 50" fill="none" stroke="#3b82f6" stroke-width="0.8" opacity="0.4" />
                    <path d="M50 14 A 36 36 0 0 0 50 86" stroke="#3b82f6" stroke-width="0.8" stroke-dasharray="2 2" opacity="0.5" />
                    <path d="M50 14 C 38 25, 38 75, 50 86" fill="none" stroke="#3b82f6" stroke-width="0.8" opacity="0.4" />
                    <path d="M50 14 C 62 25, 62 75, 50 86" fill="none" stroke="#3b82f6" stroke-width="0.8" opacity="0.4" />
                    <path d="M 18 76 C 4 46, 32 14, 68 18 C 80 19, 82 26, 74 27 C 48 29, 28 48, 34 68 C 37 74, 24 79, 18 76 Z" fill="url(#html-metallic-silver)" />
                    <path d="M 26 36 H 48 C 48 36, 48 41, 44 41 H 32 V 48 H 43 C 43 48, 43 53, 39 53 H 32 V 60 H 48 C 48 60, 48 65, 44 65 H 26 Z" fill="url(#html-metallic-silver)" />
                    <path d="M 23 72 C 38 60, 64 38, 80 23 C 83 20, 86 21, 84 26 C 70 43, 44 67, 28 77 C 25 79, 21 75, 23 72 Z" fill="url(#html-electric-blue)" />
                    <path d="M 54 38 L 64 28 C 66 26, 68 28, 66 31 L 45 64 C 43 67, 41 65, 43 61 Z" fill="url(#html-metallic-silver)" />
                    <circle cx="78" cy="22" r="3.5" fill="url(#html-electric-blue)" />
                </svg>
                <div class="flex flex-col">
                    <span class="text-sm font-black tracking-tight text-white leading-none">EXIMERA</span>
                    <span class="text-[0.55rem] font-bold text-brandOrange tracking-[0.15em] leading-none mt-1">TRADE</span>
                </div>
            </a>
            
            <!-- Center Nav Links -->
            <nav class="hidden md:flex items-center gap-7">
                <a href="/" class="text-xs uppercase font-semibold text-zinc-400 hover:text-white transition-colors tracking-wider">Ana Sayfa</a>
                <a href="/#about" class="text-xs uppercase font-semibold text-zinc-400 hover:text-white transition-colors tracking-wider">Hakkımızda</a>
            </nav>

            <!-- Right Action Buttons -->
            <div class="hidden lg:flex items-center gap-3">
                <a href="/anahtar-teslim-urun-tedarigi" class="inline-flex items-center gap-1.5 bg-[#0dd3c5]/10 text-[#0dd3c5] border border-[#0dd3c5]/20 px-3.5 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-[#0dd3c5] hover:text-white transition-all shadow-[0_0_15px_rgba(13,211,197,0.15)]">
                    Alıcı Çözümlerimiz
                </a>
                <a href="/tedarikcimiz-ol" class="inline-flex items-center gap-1.5 bg-brandOrange text-white px-3.5 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity">
                    Tedarikçimiz Ol
                </a>
            </div>
        </div>
    </header>

    <!-- MAIN BODY -->
    <main class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow z-10">
        
        <!-- Hero Title -->
        <div class="text-center mb-12 max-w-3xl mx-auto">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 bg-brandOrange/10 border border-brandOrange/20 text-brandOrange text-xs font-semibold rounded-full uppercase tracking-wider mb-4 animate-fade-in">
                EXIMERA KÜRESEL ÜRÜN PORTFÖYÜ
            </span>
            <h1 class="text-3xl md:text-5xl font-black tracking-tight text-white mb-4">
                Endüstriyel Ürünlerimiz
            </h1>
            <p class="text-zinc-400 text-sm md:text-base leading-relaxed">
                Tüm sektörlerde küresel standartlarda, yüksek saflık oranlarında ve tam izlenebilirlik sertifikalarıyla tedarik ettiğimiz hammadde, endüstriyel ürün ve tarım emtiaları portföyümüzü inceleyin.
            </p>
        </div>

        <!-- Search & Category Filters -->
        <div class="mb-8 space-y-6">
            <!-- Search input & metadata info -->
            <div class="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div class="relative w-full md:max-w-md">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                        <!-- Search Icon -->
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </span>
                    <input type="text" id="searchInput" placeholder="Ürün adı, özellikleri veya açıklama ara..." class="w-full bg-[#080d1a] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-brandOrange focus:ring-1 focus:ring-brandOrange transition-all" />
                </div>
                
                <div class="text-xs text-zinc-400 bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 font-mono">
                    Toplam: <span id="productCount" class="text-brandOrange font-bold">0</span> ürün listeleniyor
                </div>
            </div>

            <!-- Categories tab bar -->
            <div class="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                <div class="flex space-x-2 min-w-max" id="categoryTabs">
                    <!-- Dynamic categories injected by JS -->
                </div>
            </div>

            <!-- Dynamic Subcategories Pills -->
            <div id="subcategoryFilterContainer" class="hidden animate-fade-in">
                <div class="flex flex-wrap gap-1.5 items-center bg-white/[0.02] border border-white/5 p-2 rounded-xl" id="subcategoryPills">
                    <!-- Dynamic subcategory pills injected by JS -->
                </div>
            </div>
        </div>

        <!-- Products Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="productsGrid">
            <!-- Product cards dynamically loaded by JS -->
        </div>

        <!-- No Products Found State -->
        <div id="noProducts" class="hidden text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
            <span class="text-4xl mb-4 block">🔍</span>
            <h3 class="text-lg font-bold text-white mb-2">Aramanıza Uygun Ürün Bulunamadı</h3>
            <p class="text-zinc-400 text-sm max-w-md mx-auto">Girdiğiniz anahtar kelimeyi değiştirebilir veya başka bir sektörü filtreleyerek aramayı tekrarlayabilirsiniz.</p>
        </div>

    </main>

    <!-- DETAIL MODAL -->
    <div id="detailModal" class="fixed inset-0 bg-black/80 backdrop-filter backdrop-blur-md z-[500] hidden items-center justify-center p-4">
        <div class="bg-[#0b0f19] border border-white/10 w-full max-w-2xl rounded-2xl max-h-[85vh] overflow-y-auto shadow-2xl relative animate-fade-in" onclick="event.stopPropagation()">
            <!-- Close button -->
            <button onclick="closeModal()" class="absolute top-4 right-4 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white p-2 rounded-full transition-colors focus:outline-none">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>

            <!-- Modal header -->
            <div class="p-6 md:p-8 border-b border-white/10 flex items-start gap-4">
                <div id="modalEmoji" class="text-4xl p-3 bg-white/5 rounded-xl border border-white/10 shrink-0"></div>
                <div>
                    <span id="modalBadge" class="inline-block text-[10px] font-extrabold tracking-wider bg-brandOrange/10 border border-brandOrange/20 text-brandOrange px-2.5 py-0.5 rounded-full uppercase mb-2"></span>
                    <h2 id="modalTitle" class="text-xl md:text-2xl font-extrabold text-white leading-tight"></h2>
                    <p id="modalCategory" class="text-xs text-brandBlue font-semibold uppercase tracking-wider mt-1"></p>
                </div>
            </div>

            <!-- Modal content -->
            <div class="p-6 md:p-8 space-y-6">
                <!-- Description -->
                <div>
                    <h4 class="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Ürün Açıklaması</h4>
                    <p id="modalDesc" class="text-zinc-300 text-sm leading-relaxed"></p>
                </div>

                <!-- Specs -->
                <div>
                    <h4 class="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Teknik Özellikler / Specifications</h4>
                    <div class="bg-white/[0.01] border border-white/5 rounded-xl overflow-hidden">
                        <table class="w-full text-left text-xs border-collapse">
                            <tbody id="modalSpecsTable" class="divide-y divide-white/5">
                                <!-- Dynamic specs table -->
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Highlights -->
                <div>
                    <h4 class="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Öne Çıkan Avantajlar</h4>
                    <ul id="modalHighlightsList" class="space-y-2">
                        <!-- Dynamic highlights -->
                    </ul>
                </div>
            </div>

            <!-- Modal footer buttons -->
            <div class="p-6 border-t border-white/10 bg-white/[0.01] flex flex-col sm:flex-row gap-3 justify-end rounded-b-2xl">
                <button onclick="closeModal()" class="px-5 py-2.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/5 transition-colors">Kapat</button>
                <button id="modalQuoteBtn" class="px-5 py-2.5 rounded-xl text-xs font-bold bg-brandOrange hover:bg-opacity-95 text-white transition-all shadow-[0_4px_12px_rgba(234,88,12,0.2)]">Fiyat Teklifi İste</button>
            </div>
        </div>
    </div>

    <!-- QUOTE REQUEST MODAL -->
    <div id="quoteModal" class="fixed inset-0 bg-black/90 backdrop-filter backdrop-blur-md z-[600] hidden items-center justify-center p-4">
        <div class="bg-[#0b0f19] border border-white/10 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative animate-fade-in" onclick="event.stopPropagation()">
            <!-- Close button -->
            <button onclick="closeQuoteModal()" class="absolute top-4 right-4 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white p-2 rounded-full transition-colors focus:outline-none">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>

            <!-- Form -->
            <form id="quoteForm" onsubmit="handleQuoteSubmit(event)" class="p-6 md:p-8 space-y-4">
                <div class="border-b border-white/10 pb-4 mb-2">
                    <span class="text-xs font-bold text-brandOrange uppercase tracking-wider block">Teklif Formu</span>
                    <h3 id="quoteProductTitle" class="text-lg font-extrabold text-white leading-tight mt-1"></h3>
                    <p class="text-zinc-500 text-[10px] mt-0.5">Lütfen talebinizin detaylarını doldurun, uzman ekibimiz en kısa sürede size özel fiyat teklifiyle dönüş yapacaktır.</p>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Ad Soyad</label>
                        <input type="text" required class="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-brandOrange" placeholder="Örn. Ahmet Yılmaz">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Şirket Adı</label>
                        <input type="text" required class="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-brandOrange" placeholder="Örn. Eximera A.Ş.">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">E-posta</label>
                        <input type="email" required class="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-brandOrange" placeholder="isim@sirket.com">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Telefon</label>
                        <input type="tel" required class="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-brandOrange" placeholder="+90 5xx xxx xx xx">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Talep Edilen Miktar (Ton / Birim)</label>
                        <input type="text" required class="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-brandOrange" placeholder="Örn. 50 Ton">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Lojistik Şekli / Incoterm</label>
                        <select class="w-full bg-[#0d131f] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-brandOrange">
                            <option>FOB - Free on Board</option>
                            <option>CIF - Cost, Insurance & Freight</option>
                            <option>EXW - Ex Works</option>
                            <option>DDP - Delivered Duty Paid</option>
                            <option>FCA - Free Carrier</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label class="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Ek Detaylar / Spesifikasyon Talepleri</label>
                    <textarea rows="3" class="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-brandOrange" placeholder="Maksimum nem oranı, paketleme tipi veya hedef fiyat gibi spesifikasyon detaylarını belirtebilirsiniz..."></textarea>
                </div>

                <div class="pt-2 flex justify-end gap-2">
                    <button type="button" onclick="closeQuoteModal()" class="px-4 py-2 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg text-xs font-bold border border-white/5">İptal</button>
                    <button type="submit" class="px-5 py-2 bg-brandOrange hover:bg-opacity-95 text-white rounded-lg text-xs font-bold transition-all shadow-[0_4px_12px_rgba(234,88,12,0.2)]">Teklifi Gönder</button>
                </div>
            </form>

            <!-- Success State -->
            <div id="quoteSuccessState" class="hidden p-8 text-center space-y-4">
                <span class="text-5xl block animate-bounce">🎉</span>
                <h3 class="text-xl font-extrabold text-white">Teklif Talebiniz Alındı!</h3>
                <p class="text-zinc-400 text-xs leading-relaxed max-w-sm mx-auto">Talebiniz EXIMERA TRADE dış ticaret departmanına başarıyla iletilmiştir. Atanan uzmanımız 12 saat içinde girdiğiniz e-posta ve telefon üzerinden sizinle iletişime geçecektir.</p>
                <div class="pt-4">
                    <button onclick="closeQuoteModal()" class="px-6 py-2.5 bg-brandOrange text-white rounded-lg text-xs font-bold">Harika, Kapat</button>
                </div>
            </div>
        </div>
    </div>

    <!-- FOOTER -->
    <footer class="border-t border-white/5 bg-[#01030a] py-8 z-10">
        <div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <!-- Brand Logo -->
            <a href="/" class="flex items-center gap-2 no-underline">
                <svg width="28" height="28" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="shrink-0">
                    <defs>
                        <linearGradient id="html-metallic-silver-ft" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#ffffff" />
                            <stop offset="20%" stop-color="#e2e8f0" />
                            <stop offset="50%" stop-color="#94a3b8" />
                            <stop offset="80%" stop-color="#475569" />
                            <stop offset="100%" stop-color="#1e293b" />
                        </linearGradient>
                        <linearGradient id="html-electric-blue-ft" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#93c5fd" />
                            <stop offset="30%" stop-color="#3b82f6" />
                            <stop offset="70%" stop-color="#1d4ed8" />
                            <stop offset="100%" stop-color="#1e3a8a" />
                        </linearGradient>
                        <radialGradient id="html-globe-sphere-ft" cx="45%" cy="45%" r="55%">
                            <stop offset="0%" stop-color="#2563eb" stop-opacity="0.25" />
                            <stop offset="40%" stop-color="#1d4ed8" stop-opacity="0.1" />
                            <stop offset="80%" stop-color="#0f172a" stop-opacity="0.95" />
                            <stop offset="100%" stop-color="#020617" />
                        </radialGradient>
                    </defs>
                    <circle cx="50" cy="50" r="36" fill="url(#html-globe-sphere-ft)" stroke="url(#html-metallic-silver-ft)" stroke-width="1.5" />
                    <path d="M 18 76 C 4 46, 32 14, 68 18 C 80 19, 82 26, 74 27 C 48 29, 28 48, 34 68 C 37 74, 24 79, 18 76 Z" fill="url(#html-metallic-silver-ft)" />
                    <path d="M 26 36 H 48 C 48 36, 48 41, 44 41 H 32 V 48 H 43 C 43 48, 43 53, 39 53 H 32 V 60 H 48 C 48 60, 48 65, 44 65 H 26 Z" fill="url(#html-metallic-silver-ft)" />
                    <path d="M 23 72 C 38 60, 64 38, 80 23 C 83 20, 86 21, 84 26 C 70 43, 44 67, 28 77 C 25 79, 21 75, 23 72 Z" fill="url(#html-electric-blue-ft)" />
                </svg>
                <div class="flex flex-col">
                    <span class="text-xs font-black tracking-tight text-white leading-none">EXIMERA</span>
                    <span class="text-[0.48rem] text-zinc-400 font-bold tracking-[0.15em] leading-none mt-0.5">TRADE</span>
                </div>
            </a>
            
            <div class="text-xs text-zinc-500">© 2026 EXIMERA TRADE. Tüm hakları saklıdır.</div>
            
            <div class="flex gap-4 text-xs text-zinc-500">
                <a href="#" class="hover:text-white transition-colors">Gizlilik</a>
                <a href="#" class="hover:text-white transition-colors">KVKK</a>
                <a href="#" class="hover:text-white transition-colors">Sözleşmeler</a>
            </div>
        </div>
    </footer>

    <!-- PRODUCT DATA STORE & JS CORE -->
    <script>
        // Inject compiled products JSON
        const PRODUCTS = ##PRODUCTS_JSON##;
        const CATEGORIES = ##CATEGORIES_JSON##;
        const SUBCATEGORIES = ##SUBCATEGORIES_JSON##;

        let activeCategory = 'all';
        let activeSubcategory = null;
        let searchQuery = '';

        // Initialize App
        function init() {
            renderCategoryTabs();
            renderProducts();
            setupSearchInput();
            setupOutsideClicks();
        }

        // Render top category tabs
        function renderCategoryTabs() {
            const tabsContainer = document.getElementById('categoryTabs');
            tabsContainer.innerHTML = CATEGORIES.map(cat => {
                const isActive = cat.id === activeCategory;
                return \`
                    <button onclick="selectCategory('\${cat.id}')" class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border outline-none \${
                        isActive 
                        ? 'bg-brandOrange border-brandOrange text-white shadow-[0_4px_12px_rgba(234,88,12,0.25)]' 
                        : 'bg-white/[0.02] border-white/5 text-zinc-400 hover:text-white hover:border-white/10'
                    }">
                        <span>\${cat.emoji}</span>
                        <span>\${cat.nameTr}</span>
                    </button>
                \`;
            }).join('');
        }

        // Render subcategory pills when a specific category is selected
        function renderSubcategoryPills() {
            const container = document.getElementById('subcategoryFilterContainer');
            const pillsContainer = document.getElementById('subcategoryPills');
            
            if (activeCategory === 'all' || !SUBCATEGORIES[activeCategory]) {
                container.classList.add('hidden');
                activeSubcategory = null;
                return;
            }

            container.classList.remove('hidden');
            const subs = SUBCATEGORIES[activeCategory];
            
            let html = \`
                <button onclick="selectSubcategory(null)" class="px-3 py-1 rounded-full text-[10px] font-semibold tracking-wide uppercase transition-all \${
                    activeSubcategory === null 
                    ? 'bg-brandBlue text-white shadow-[0_2px_8px_rgba(59,130,246,0.2)]' 
                    : 'bg-white/5 border border-white/5 text-zinc-400 hover:text-white hover:border-white/10'
                }">
                    Tümü
                </button>
            \`;

            html += subs.map(sub => {
                const isActive = sub.id === activeSubcategory;
                return \`
                    <button onclick="selectSubcategory('\${sub.id}')" class="px-3 py-1 rounded-full text-[10px] font-semibold tracking-wide uppercase transition-all \${
                        isActive 
                        ? 'bg-brandBlue text-white shadow-[0_2px_8px_rgba(59,130,246,0.2)]' 
                        : 'bg-white/5 border border-white/5 text-zinc-400 hover:text-white hover:border-white/10'
                    }">
                        \${sub.nameTr}
                    </button>
                \`;
            }).join('');

            pillsContainer.innerHTML = html;
        }

        // Handle category selection
        function selectCategory(catId) {
            activeCategory = catId;
            activeSubcategory = null;
            renderCategoryTabs();
            renderSubcategoryPills();
            renderProducts();
        }

        // Handle subcategory selection
        function selectSubcategory(subId) {
            activeSubcategory = subId;
            renderSubcategoryPills();
            renderProducts();
        }

        // Setup real-time search input
        function setupSearchInput() {
            const input = document.getElementById('searchInput');
            input.addEventListener('input', (e) => {
                searchQuery = e.target.value.trim().toLowerCase();
                renderProducts();
            });
        }

        // Close modals on clicking outside content
        function setupOutsideClicks() {
            document.getElementById('detailModal').addEventListener('click', closeModal);
            document.getElementById('quoteModal').addEventListener('click', closeQuoteModal);
        }

        // Render filtered products catalog
        function renderProducts() {
            const grid = document.getElementById('productsGrid');
            const countText = document.getElementById('productCount');
            const noProducts = document.getElementById('noProducts');

            const filtered = PRODUCTS.filter(p => {
                const matchesCategory = activeCategory === 'all' || p.mappedCategory === activeCategory;
                const matchesSubcategory = !activeSubcategory || p.mappedSubcategory === activeSubcategory;
                
                const nameMatch = p.nameTr.toLowerCase().includes(searchQuery);
                const descMatch = p.descTr.toLowerCase().includes(searchQuery);
                const matchesSearch = nameMatch || descMatch;

                return matchesCategory && matchesSubcategory && matchesSearch;
            });

            countText.textContent = filtered.length;

            if (filtered.length === 0) {
                grid.innerHTML = '';
                noProducts.classList.remove('hidden');
                return;
            }

            noProducts.classList.add('hidden');

            grid.innerHTML = filtered.map(p => {
                return \`
                    <div class="glass-card rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden group animate-fade-in">
                        <!-- Dynamic glow lines in card corners on hover -->
                        <div class="absolute inset-0 border border-transparent group-hover:border-brandOrange/25 rounded-2xl pointer-events-none transition-all duration-300"></div>
                        
                        <div>
                            <!-- Header / Badge & Emoji -->
                            <div class="flex items-center justify-between mb-4">
                                <span class="text-3xl p-2 bg-white/5 rounded-xl border border-white/5 shrink-0">\${p.imageEmoji}</span>
                                <span class="text-[9px] font-black tracking-wider bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded uppercase">\${p.gradeBadge || 'GLOBAL STANDARD'}</span>
                            </div>

                            <!-- Name & Category name in TR -->
                            <h3 class="text-base font-extrabold text-white leading-snug group-hover:text-brandOrange transition-colors mb-2">\${p.nameTr}</h3>
                            <p class="text-zinc-400 text-xs line-clamp-3 mb-6">\${p.descTr}</p>
                        </div>

                        <!-- Card Action -->
                        <div class="flex items-center gap-2 mt-auto">
                            <button onclick="openModal('\${p.id}')" class="flex-grow bg-white/5 hover:bg-white/10 text-white text-xs font-bold py-2.5 px-4 rounded-xl border border-white/5 transition-all text-center">
                                Detayları Göster
                            </button>
                            <button onclick="openQuoteModal('\${p.id}')" class="bg-brandOrange/10 hover:bg-brandOrange text-brandOrange hover:text-white p-2.5 rounded-xl border border-brandOrange/10 hover:border-brandOrange transition-all shrink-0" title="Hızlı Fiyat Teklifi Al">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </button>
                        </div>
                    </div>
                \`;
            }).join('');
        }

        // Details Modal Operations
        let currentSelectedProduct = null;

        function openModal(productId) {
            const product = PRODUCTS.find(p => p.id === productId);
            if (!product) return;
            currentSelectedProduct = product;

            document.getElementById('modalEmoji').textContent = product.imageEmoji;
            document.getElementById('modalBadge').textContent = product.gradeBadge || 'STANDART SINIFA GÖRE UYGUN';
            document.getElementById('modalTitle').textContent = product.nameTr;
            
            // Get Sector Name
            const cat = CATEGORIES.find(c => c.id === product.mappedCategory);
            const sectorName = cat ? cat.nameTr : 'Endüstriyel Ürün';
            document.getElementById('modalCategory').textContent = sectorName;
            document.getElementById('modalDesc').textContent = product.descTr;

            // Render specs table
            const table = document.getElementById('modalSpecsTable');
            table.innerHTML = Object.entries(product.specsTr || {}).map(([key, val]) => {
                let valStr = val;
                if (Array.isArray(val)) {
                    valStr = val.join(', ');
                }
                return \`
                    <tr class="hover:bg-white/[0.01]">
                        <td class="py-2 px-4 font-bold text-zinc-400 w-1/3 border-r border-white/5">\${key}</td>
                        <td class="py-2 px-4 text-zinc-200 font-mono">\${valStr}</td>
                    </tr>
                \`;
            }).join('');

            // Render Highlights
            const highlightsList = document.getElementById('modalHighlightsList');
            highlightsList.innerHTML = (product.highlightsTr || []).map(hl => {
                return \`
                    <li class="flex items-start gap-2 text-xs text-zinc-300">
                        <span class="text-brandOrange text-sm leading-none mt-0.5">✓</span>
                        <span>\${hl}</span>
                    </li>
                \`;
            }).join('');

            // Quote button action
            document.getElementById('modalQuoteBtn').onclick = () => {
                closeModal();
                openQuoteModal(productId);
            };

            const modal = document.getElementById('detailModal');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            document.body.style.overflow = 'hidden';
        }

        function closeModal() {
            const modal = document.getElementById('detailModal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            document.body.style.overflow = 'auto';
        }

        // Quote Request Modal Operations
        function openQuoteModal(productId) {
            const product = PRODUCTS.find(p => p.id === productId);
            if (!product) return;
            currentSelectedProduct = product;

            document.getElementById('quoteProductTitle').textContent = product.nameTr;
            
            // Reset state
            document.getElementById('quoteForm').reset();
            document.getElementById('quoteForm').classList.remove('hidden');
            document.getElementById('quoteSuccessState').classList.add('hidden');

            const modal = document.getElementById('quoteModal');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            document.body.style.overflow = 'hidden';
        }

        function closeQuoteModal() {
            const modal = document.getElementById('quoteModal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            document.body.style.overflow = 'auto';
        }

        function handleQuoteSubmit(e) {
            e.preventDefault();
            
            // Simulating API loading then showing success state
            document.getElementById('quoteForm').classList.add('hidden');
            document.getElementById('quoteSuccessState').classList.remove('hidden');
        }

        // Run Init on load
        window.addEventListener('DOMContentLoaded', init);
    </script>
</body>
</html>`;

// Fill the placeholders with the data
let compiledHtml = htmlTemplate
  .replace('##PRODUCTS_JSON##', JSON.stringify(processedProducts))
  .replace('##CATEGORIES_JSON##', JSON.stringify(CATEGORIES))
  .replace('##SUBCATEGORIES_JSON##', JSON.stringify(SUBCATEGORIES));

const outputPath = path.join(process.cwd(), 'urunlerimiz.html');
fs.writeFileSync(outputPath, compiledHtml, 'utf-8');
console.log('Successfully generated urunlerimiz.html! Total products:', allProducts.length);
