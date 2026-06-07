/**
 * Segregative - Shared App Logic
 * Handles product catalog (localStorage), purchase flow, CSV generation, filters, toasts, modals
 */

const SEG_STORAGE_KEY = 'seg_products_v1';
const SEG_SALES_KEY = 'seg_sales_count_v1';

// Default / seed products (shown on first load)
const SEED_PRODUCTS = [
  {
    id: 101,
    title: "USA Dental Clinics Leads 2026",
    description: "Verified contacts for 12,450+ dental clinics across the United States. Includes practice name, decision maker (dentist/owner), phone, email, address, and staff size.",
    leadCount: 12450,
    price: 2499,
    industry: "Healthcare",
    location: "United States",
    techStack: "",
    updatedAt: "2026-04-12T10:00:00.000Z",
    featured: true
  },
  {
    id: 102,
    title: "Indian SaaS Founders & CTOs 2026",
    description: "Curated list of 3,820 SaaS founders, CTOs, and VP Engineering at high-growth Indian startups. Perfect for B2B SaaS, devtools, and infrastructure outreach.",
    leadCount: 3820,
    price: 1899,
    industry: "SaaS",
    location: "India",
    techStack: "SaaS, DevTools",
    updatedAt: "2026-04-10T14:30:00.000Z",
    featured: true
  },
  {
    id: 103,
    title: "UK Fintech Decision Makers",
    description: "5,670 verified contacts at UK fintechs, neobanks, payments, and wealthtech companies. Includes job title, company stage, LinkedIn, and direct email where available.",
    leadCount: 5670,
    price: 3299,
    industry: "Finance",
    location: "United Kingdom",
    techStack: "",
    updatedAt: "2026-04-08T09:15:00.000Z",
    featured: true
  },
  {
    id: 104,
    title: "California Real Estate Brokers & Agents",
    description: "8,210 active real estate brokers and top-producing agents in California. Clean, recently verified data ideal for mortgage, title, insurance, and proptech offers.",
    leadCount: 8210,
    price: 1499,
    industry: "Real Estate",
    location: "United States",
    techStack: "",
    updatedAt: "2026-04-05T18:45:00.000Z",
    featured: false
  },
  {
    id: 105,
    title: "European E-commerce Store Owners",
    description: "4,950 Shopify, WooCommerce & Amazon EU sellers with 6-figure+ revenue. Includes store niche, monthly revenue band, and owner contact details.",
    leadCount: 4950,
    price: 2199,
    industry: "E-commerce",
    location: "Europe",
    techStack: "Shopify, WooCommerce",
    updatedAt: "2026-04-11T11:20:00.000Z",
    featured: true
  },
  {
    id: 106,
    title: "Global B2B Marketing Agency Contacts",
    description: "2,340 decision makers at performance marketing, SEO, and growth agencies worldwide. Great for toolmakers targeting agencies (Martech, analytics, AI copy, etc.).",
    leadCount: 2340,
    price: 1299,
    industry: "Marketing",
    location: "Global",
    techStack: "",
    updatedAt: "2026-04-09T16:00:00.000Z",
    featured: false
  }
];

let productsCache = null;

// Load products (seed on first run)
function loadProducts() {
  if (productsCache) return productsCache;

  try {
    const raw = localStorage.getItem(SEG_STORAGE_KEY);
    if (raw) {
      productsCache = JSON.parse(raw);
    } else {
      productsCache = [...SEED_PRODUCTS];
      localStorage.setItem(SEG_STORAGE_KEY, JSON.stringify(productsCache));
    }
  } catch (e) {
    console.warn('Storage error, falling back to seed data');
    productsCache = [...SEED_PRODUCTS];
  }
  return productsCache;
}

function saveProducts(products) {
  productsCache = products;
  localStorage.setItem(SEG_STORAGE_KEY, JSON.stringify(products));
}

// Get featured products (max 4) — respects admin drag & drop order
function getFeaturedProducts(limit = 4) {
  const all = loadProducts();
  let featured = all.filter(p => p.featured);

  // Check for custom order from design editor
  try {
    const design = JSON.parse(localStorage.getItem('seg_design_settings_v1') || '{}');
    if (design.featuredOrder && Array.isArray(design.featuredOrder) && design.featuredOrder.length > 0) {
      const ordered = [];
      design.featuredOrder.forEach(id => {
        const found = all.find(p => p.id === id);
        if (found) ordered.push(found);
      });
      if (ordered.length > 0) {
        featured = ordered;
      }
    }
  } catch (e) {}

  if (featured.length === 0) {
    return all.slice(0, limit);
  }
  return featured.slice(0, limit);
}

// Simple ID generator
function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// Add new product (from Admin)
function addProduct(productData) {
  const products = loadProducts();
  const newProduct = {
    id: generateId(),
    title: productData.title.trim(),
    description: productData.description.trim(),
    leadCount: parseInt(productData.leadCount, 10) || 0,
    price: parseInt(productData.price, 10) || 0,
    industry: productData.industry || "Other",
    location: productData.location || "Global",
    techStack: productData.techStack || "",
    updatedAt: new Date().toISOString(),
    featured: !!productData.featured
  };
  products.unshift(newProduct);
  saveProducts(products);
  return newProduct;
}

// Update existing product
function updateProduct(id, updates) {
  const products = loadProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return null;

  products[idx] = {
    ...products[idx],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  saveProducts(products);
  return products[idx];
}

// Delete / unpublish
function deleteProduct(id) {
  let products = loadProducts();
  products = products.filter(p => p.id !== id);
  saveProducts(products);
  return products;
}

// ===== Purchase & Download Flow + Checkout Trigger (from backend integration) =====

let currentPurchaseProduct = null;

function triggerCheckout(fileId, price) {
    console.log(`Redirecting to payment gateway for item: ${fileId} charging ₹${price}`);

    // In real app this would open Stripe Checkout or Razorpay
    // For now we simulate the full flow and let the existing payment modal handle it.
    // The fileId is passed via product.id so the webhook simulation knows which file.

    // You can expand this to directly open a real Razorpay/Stripe modal here.
    // Example Razorpay integration left as comment in your pasted code.

    // After "payment success" the deliver function is called from the success handler.
}

function openPurchaseModal(product) {
  currentPurchaseProduct = product;

  // Create or reuse modal
  let modal = document.getElementById('purchase-modal');
  if (!modal) {
    modal = createPurchaseModal();
    document.body.appendChild(modal);
  }

  // Fill details
  modal.querySelector('#pm-title').textContent = product.title;
  modal.querySelector('#pm-leads').textContent = `${product.leadCount.toLocaleString()} leads`;
  modal.querySelector('#pm-industry').textContent = product.industry;
  modal.querySelector('#pm-location').textContent = product.location;
  modal.querySelector('#pm-price').textContent = `₹${product.price.toLocaleString()}`;

  // Reset state
  const payBtn = modal.querySelector('#pm-pay-btn');
  const status = modal.querySelector('#pm-status');
  payBtn.disabled = false;
  payBtn.textContent = 'Pay Securely & Download';
  status.classList.add('hidden');
  status.textContent = '';

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function createPurchaseModal() {
  const modal = document.createElement('div');
  modal.id = 'purchase-modal';
  modal.className = 'hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] items-center justify-center p-4';

  modal.innerHTML = `
    <div class="modal-content bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
      <!-- Header -->
      <div class="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
        <div class="font-semibold text-lg flex items-center gap-2">
          Complete Your Purchase
          <span class="live-dot w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
        </div>
        <button id="pm-close" class="text-zinc-400 hover:text-white text-2xl leading-none">&times;</button>
      </div>

      <div class="p-6 space-y-5">
        <!-- Product Info -->
        <div>
          <div id="pm-title" class="font-semibold text-xl text-white leading-tight"></div>
          <div class="mt-2 flex flex-wrap gap-2 text-sm">
            <span class="px-3 py-1 rounded-full bg-zinc-800 text-emerald-400" id="pm-leads"></span>
            <span class="px-3 py-1 rounded-full bg-zinc-800 text-zinc-300" id="pm-industry"></span>
            <span class="px-3 py-1 rounded-full bg-zinc-800 text-zinc-300" id="pm-location"></span>
          </div>
        </div>

        <!-- Pricing -->
        <div class="flex items-baseline justify-between bg-zinc-950 border border-zinc-800 rounded-xl px-5 py-4 price-container">
          <div class="text-sm text-zinc-400">Total Amount</div>
          <div>
            <span id="pm-price" class="text-3xl font-semibold text-white tabular-nums price-tag"></span>
            <span class="text-xs text-zinc-500 ml-1">INR</span>
            <span class="price-badge" style="margin-left:8px; font-size:8px;">SECURE</span>
          </div>
        </div>

        <!-- Trust / Payment note -->
        <div class="text-xs text-zinc-400 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V9a4 4 0 00-8 0v2" />
          </svg>
          <span>Secure checkout • Instant download after payment</span>
        </div>

        <!-- Pay button -->
        <button id="pm-pay-btn"
          class="btn-futuristic w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 transition text-white font-semibold py-3.5 rounded-xl text-base flex items-center justify-center gap-2">
          Pay Securely &amp; Download
        </button>

        <div id="pm-status" class="text-center text-sm py-1 text-emerald-400 min-h-[68px] flex items-center justify-center"></div>

        <!-- Simulated payment methods -->
        <div class="pt-2">
          <div class="text-[10px] uppercase tracking-widest text-zinc-500 mb-2 text-center">Demo Mode — Simulates Razorpay / Stripe</div>
          <div class="flex justify-center gap-3 opacity-60">
            <div class="text-xs px-3 py-1 border border-zinc-700 rounded">Razorpay</div>
            <div class="text-xs px-3 py-1 border border-zinc-700 rounded">Stripe</div>
            <div class="text-xs px-3 py-1 border border-zinc-700 rounded">UPI</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Event wiring
  modal.querySelector('#pm-close').onclick = () => closePurchaseModal();
  modal.onclick = (e) => { if (e.target === modal) closePurchaseModal(); };

  const payBtn = modal.querySelector('#pm-pay-btn');
  payBtn.onclick = handleSimulatedPayment;

  return modal;
}

function closePurchaseModal() {
  const modal = document.getElementById('purchase-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleSimulatedPayment() {
  if (!currentPurchaseProduct) return;

  const modal = document.getElementById('purchase-modal');
  const payBtn = modal.querySelector('#pm-pay-btn');
  const status = modal.querySelector('#pm-status');

  payBtn.disabled = true;
  payBtn.textContent = 'Processing payment...';
  status.classList.remove('hidden');
  status.textContent = 'Connecting to payment gateway...';

  // Call the provided triggerCheckout for integration with backend flow
  if (currentPurchaseProduct) {
    triggerCheckout(currentPurchaseProduct.id, currentPurchaseProduct.price);
  }

  // Simulate network + gateway delay
  setTimeout(() => {
    status.textContent = 'Payment successful! Preparing your file...';

    setTimeout(() => {
      // Record a "sale" for admin stats
      incrementSalesCount();

      // === AUTOMATED DELIVERY (simulates backend webhook + Nodemailer engine) ===
      const currentUser = window.getCurrentUser();
      const customerEmail = currentUser ? currentUser.email : (prompt("Simulate customer email for automated delivery:", "customer@example.com") || "customer@example.com");
      deliverLeadsToCustomer(customerEmail, currentPurchaseProduct);

      // Record purchase for the logged-in user (for User Dashboard)
      if (currentUser && window.addUserPurchase) {
        window.addUserPurchase(currentPurchaseProduct);
      }

      // Log the sale globally for Admin Analytics
      const buyer = currentUser ? currentUser.email : customerEmail;
      if (window.logSale) {
        window.logSale(currentPurchaseProduct, buyer, 'Marketplace');
      }

      // === RICH FUTURISTIC SUCCESS ANIMATION ===
      const modalContent = modal.querySelector('.modal-content');
      if (modalContent && window.SegFuturistic) {
        window.SegFuturistic.triggerDataBurst(modalContent);

        const statusWrap = modal.querySelector('#pm-status');
        if (statusWrap) {
          statusWrap.innerHTML = '';
          window.SegFuturistic.createSuccessDelivery(statusWrap);
        }
      }

      // Success UI
      payBtn.textContent = 'Email Sent + File Ready ✓';
      payBtn.classList.add('!bg-emerald-600');

      status.innerHTML = `<span class="text-emerald-400 font-medium">Delivery engine triggered. Email sent + download started.</span>`;

      // Close after short delay + show toast
      setTimeout(() => {
        closePurchaseModal();
        showToast(`Email + file delivered to ${customerEmail}`, 'success');

        // Reset button for next time
        setTimeout(() => {
          if (payBtn) {
            payBtn.disabled = false;
            payBtn.textContent = 'Pay Securely & Download';
            payBtn.classList.remove('!bg-emerald-600');
          }
        }, 400);
      }, 1600);
    }, 850);
  }, 1250);
}

// Generate a high-quality themed CSV and trigger download
function generateAndDownloadCSV(product) {
  const rows = generateThemedLeadRows(product, Math.min(product.leadCount, 35)); // Sample of up to 35 rows for demo
  const csv = convertToCSV(rows);

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;

  // Make it feel like premium Excel
  const safeTitle = product.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  link.download = `${safeTitle}_leads.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Cleanup
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function convertToCSV(rows) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const csvRows = [];

  // Header row
  csvRows.push(headers.map(h => `"${h}"`).join(','));

  for (const row of rows) {
    const values = headers.map(h => {
      let val = row[h] ?? '';
      if (typeof val === 'string' && (val.includes(',') || val.includes('"') || val.includes('\n'))) {
        val = val.replace(/"/g, '""');
        return `"${val}"`;
      }
      return `"${val}"`;
    });
    csvRows.push(values.join(','));
  }
  return csvRows.join('\r\n');
}

// Generate realistic fake leads themed to the product
function generateThemedLeadRows(product, count) {
  const { industry, location, title } = product;

  const firstNames = ['Aarav','Priya','Rohan','Ishita','Vikram','Ananya','Karan','Meera','Arjun','Saanvi','Dev','Nisha','Rahul','Pooja','Aditya','Sneha'];
  const lastNames  = ['Sharma','Patel','Mehta','Kapoor','Malhotra','Reddy','Nair','Gupta','Singh','Verma','Iyer','Joshi','Khan','Chopra','Bhatia'];

  const domains = ['gmail.com','yahoo.com','outlook.com','company.com','mail.io'];
  const titlesByIndustry = {
    'Healthcare': ['Practice Owner', 'Dental Director', 'Clinic Manager', 'Head of Operations', 'Managing Partner'],
    'SaaS': ['Founder & CEO', 'CTO', 'VP Engineering', 'Head of Growth', 'Co-Founder'],
    'Finance': ['CFO', 'Head of Partnerships', 'Director of Product', 'VP Revenue', 'Founder'],
    'Real Estate': ['Principal Broker', 'Managing Director', 'Team Lead', 'Owner & Broker', 'VP Sales'],
    'E-commerce': ['Founder', 'CEO', 'Head of Growth', 'Director of Operations', 'CMO'],
    'Marketing': ['Agency Founder', 'Managing Partner', 'Head of Client Services', 'Performance Director', 'CEO'],
    'default': ['Decision Maker', 'Founder', 'Director', 'VP', 'Head of Operations']
  };

  const companySuffixes = {
    'Healthcare': ['Dental', 'Smiles', 'Care Dental', 'Oral Health', 'Dental Studio'],
    'SaaS': ['Labs', 'AI', 'Tech', 'Platform', 'Solutions'],
    'Finance': ['Capital', 'Pay', 'Fintech', 'Wealth', 'Ledger'],
    'Real Estate': ['Realty', 'Properties', 'Group', 'Homes', 'Estates'],
    'E-commerce': ['Store', 'Mart', 'Goods', 'Retail', 'Market'],
    'Marketing': ['Agency', 'Labs', 'Growth', 'Media', 'Digital'],
  };

  const citiesByLocation = {
    'United States': ['Los Angeles','New York','Chicago','Houston','Phoenix','San Diego','Austin'],
    'India': ['Bengaluru','Mumbai','Delhi','Hyderabad','Pune','Chennai','Gurgaon'],
    'United Kingdom': ['London','Manchester','Birmingham','Edinburgh','Bristol'],
    'Europe': ['Berlin','Amsterdam','Paris','Barcelona','Lisbon'],
    'Global': ['Singapore','Dubai','Sydney','Toronto','London','New York'],
    'default': ['Mumbai','London','New York','Singapore','Bengaluru']
  };

  const titlesList = titlesByIndustry[industry] || titlesByIndustry.default;
  const cityList = citiesByLocation[location] || citiesByLocation.default;
  const suffixList = companySuffixes[industry] || ['Group', 'Partners', 'Ventures'];

  const rows = [];
  const baseDate = new Date();

  for (let i = 0; i < count; i++) {
    const first = firstNames[i % firstNames.length];
    const last = lastNames[(i * 3) % lastNames.length];
    const fullName = `${first} ${last}`;

    let company = '';
    if (industry === 'Healthcare') {
      company = `${first} ${suffixList[i % suffixList.length]} ${['Clinic','Dental','Smiles'][i % 3]}`;
    } else if (industry === 'SaaS') {
      company = `${['Pinnacle','Forge','Vivid','Aether','Helix'][i % 5]} ${suffixList[i % suffixList.length]}`;
    } else {
      company = `${last} ${suffixList[i % suffixList.length]}`;
    }

    const jobTitle = titlesList[i % titlesList.length];
    const city = cityList[i % cityList.length];
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${i % 3 === 0 ? '' : (i+10)}@${domains[i % domains.length]}`;

    const phone = location.includes('India')
      ? `+91 ${9000000000 + (i * 137) % 99999999}`
      : `+1 (${200 + i % 700}) ${100 + (i * 7) % 800}-${1000 + (i * 17) % 9000}`;

    const verified = i % 4 !== 0 ? 'Yes' : 'Recently Verified';

    rows.push({
      'Full Name': fullName,
      'Job Title': jobTitle,
      'Company': company,
      'Email': email,
      'Phone': phone,
      'City': city,
      'Location': location,
      'Industry': industry,
      'Lead Source': 'Segregative Curated',
      'Verified': verified,
      'Est. Company Size': ['11-50','51-200','201-500'][i % 3],
      'Notes': title.includes('Founder') || title.includes('CTOs') ? 'High intent decision maker' : ''
    });
  }
  return rows;
}

// ===== Toast System =====
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-5 right-5 z-[200] flex flex-col gap-2';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  const colors = type === 'success'
    ? 'bg-emerald-500/90 border-emerald-400 text-white'
    : 'bg-red-500/90 border-red-400 text-white';

  toast.className = `px-5 py-3 rounded-xl border shadow-lg ${colors} flex items-center gap-3 max-w-xs text-sm font-medium`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="ml-auto opacity-70 hover:opacity-100">×</button>
  `;

  toast.querySelector('button').onclick = () => toast.remove();
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 4200);
}

// ===== Sales counter (for admin dashboard) =====
function incrementSalesCount() {
  try {
    let count = parseInt(localStorage.getItem(SEG_SALES_KEY) || '0', 10);
    localStorage.setItem(SEG_SALES_KEY, String(count + 1));
  } catch (e) {}
}

function getSalesCount() {
  try {
    return parseInt(localStorage.getItem(SEG_SALES_KEY) || '0', 10);
  } catch (e) { return 0; }
}

// ===== AUTOMATED EMAIL DELIVERY SIMULATION (Frontend mirror of backend engine) =====
function deliverLeadsToCustomer(customerEmail, product) {
    // In real backend this would send via Nodemailer + actual secure storage link.
    // Here we simulate the full email + trigger the instant CSV download.

    const subject = `Your Download is Ready: ${product.title}`;
    
    // Show beautiful email preview modal (rich styled like backend HTML)
    showDeliveryEmailModal(customerEmail, product, subject);

    // Trigger the actual file (CSV generation as before)
    generateAndDownloadCSV(product);

    // Log for admin / debugging
    console.log(`%c[Segregative] Email delivery simulated to ${customerEmail} for ${product.title}`, 'color:#10b981');
}

// Expose for admin simulation buttons
window.deliverLeadsToCustomer = deliverLeadsToCustomer;
window.triggerCheckout = triggerCheckout;

// =========================================
// SIMPLE USER AUTH SYSTEM (Frontend only)
// =========================================

const USER_STORAGE_KEY = 'seg_current_user';
const PURCHASES_STORAGE_KEY = 'seg_user_purchases';

window.getCurrentUser = function() {
  try {
    const user = localStorage.getItem(USER_STORAGE_KEY);
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
};

window.isAdmin = function() {
  const user = window.getCurrentUser();
  if (!user || !user.email) return false;
  return user.email.trim().toLowerCase() === 'apkadostshubham@gmail.com';
};

window.loginUser = function(email, password) {
  // Very simple simulation. Any password works for demo.
  // Special email = admin with full powers.
  if (!email || !email.includes('@')) {
    return { success: false, message: 'Please enter a valid email address.' };
  }

  const cleanEmail = email.toLowerCase().trim();
  const user = {
    email: cleanEmail,
    name: cleanEmail.split('@')[0],
    joined: new Date().toISOString()
  };

  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    return { success: true, user: user };
  } catch (e) {
    return { success: false, message: 'Could not save login (storage issue). Try in incognito or clear site data.' };
  }
};

window.logoutUser = function() {
  localStorage.removeItem(USER_STORAGE_KEY);
  // Optionally keep purchases
};

window.getUserPurchases = function() {
  const user = window.getCurrentUser();
  if (!user) return [];

  try {
    const allPurchases = JSON.parse(localStorage.getItem(PURCHASES_STORAGE_KEY) || '{}');
    return allPurchases[user.email] || [];
  } catch (e) {
    return [];
  }
};

window.addUserPurchase = function(product) {
  const user = window.getCurrentUser();
  if (!user) return false;

  try {
    const allPurchases = JSON.parse(localStorage.getItem(PURCHASES_STORAGE_KEY) || '{}');
    if (!allPurchases[user.email]) allPurchases[user.email] = [];

    // Avoid duplicates
    const exists = allPurchases[user.email].some(p => p.id === product.id);
    if (!exists) {
      allPurchases[user.email].unshift({
        ...product,
        purchasedAt: new Date().toISOString()
      });
      localStorage.setItem(PURCHASES_STORAGE_KEY, JSON.stringify(allPurchases));
    }
    return true;
  } catch (e) {
    return false;
  }
};

// =========================================
// GLOBAL SALES LOG (for Admin Analytics)
// =========================================
const SALES_LOG_KEY = 'seg_sales_log';

window.logSale = function(product, buyerEmail, source = 'Marketplace') {
  try {
    const log = JSON.parse(localStorage.getItem(SALES_LOG_KEY) || '[]');

    const saleRecord = {
      id: 'TXN-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      productId: product.id,
      productTitle: product.title,
      price: product.price,
      leadCount: product.leadCount,
      buyerEmail: buyerEmail || 'guest@segregative.com',
      purchasedAt: new Date().toISOString(),
      source: source,                    // e.g. "Marketplace", "Home Featured", "Direct Link"
      location: ['India', 'USA', 'UK', 'Singapore', 'UAE'][Math.floor(Math.random()*5)], // simulated
      device: navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'
    };

    log.unshift(saleRecord); // newest first
    localStorage.setItem(SALES_LOG_KEY, JSON.stringify(log));

    // Also increment global sales count
    incrementSalesCount();

    return saleRecord;
  } catch (e) {
    console.error('Failed to log sale', e);
    return null;
  }
};

window.getAllSales = function() {
  try {
    return JSON.parse(localStorage.getItem(SALES_LOG_KEY) || '[]');
  } catch (e) {
    return [];
  }
};

window.getSalesSummary = function() {
  const sales = window.getAllSales();
  const totalRevenue = sales.reduce((sum, s) => sum + (s.price || 0), 0);
  const uniqueBuyers = new Set(sales.map(s => s.buyerEmail)).size;

  // Top selling files
  const fileCounts = {};
  sales.forEach(s => {
    fileCounts[s.productTitle] = (fileCounts[s.productTitle] || 0) + 1;
  });
  const topFiles = Object.entries(fileCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return {
    totalSales: sales.length,
    totalRevenue,
    uniqueBuyers,
    topFiles
  };
};

// Update navbar based on auth state (called after common UI injection)
function updateAuthNav() {
  try {
    const user = window.getCurrentUser();
    const isAdminUser = window.isAdmin();

    const nav = document.querySelector('nav');
    if (!nav) return;

    const existingAuth = nav.querySelectorAll('.auth-link');
    existingAuth.forEach(el => el.remove());

    const authContainer = document.createElement('div');
    authContainer.className = 'flex items-center gap-3 auth-link';

    if (user) {
      const displayName = user.name || user.email.split('@')[0];
      authContainer.innerHTML = `
        <a href="admin.html" class="text-sm px-3 py-1.5 rounded-xl hover:bg-zinc-800 transition flex items-center gap-1 font-medium">
          ${isAdminUser ? '👑 Admin Panel' : 'My Dashboard'}
        </a>
        <span class="text-xs text-zinc-400 hidden md:inline">Hi, ${displayName}</span>
        <button onclick="(window.logoutUser || window.forceLogout || function(){ try{localStorage.removeItem('seg_current_user');}catch(e){} location.reload(); })(); " 
                class="text-sm px-3 py-1.5 rounded-xl border border-zinc-700 hover:bg-zinc-800 transition">
          Logout
        </button>
      `;
    } else {
      authContainer.innerHTML = `
        <a href="admin.html" 
           class="text-sm px-4 py-1.5 rounded-xl bg-white text-zinc-900 font-medium hover:bg-zinc-100 transition">
          Login
        </a>
      `;
    }

    const navFlex = nav.querySelector('div.flex.items-center.justify-between');
    if (navFlex) {
      const rightSide = navFlex.querySelector('div.flex.items-center.gap-3');
      if (rightSide) {
        rightSide.appendChild(authContainer);
      } else {
        navFlex.appendChild(authContainer);
      }
    }
  } catch (e) {
    console.warn('updateAuthNav error (non-critical):', e);
  }
}

// Hook into the existing common UI
const originalInitCommonUI = window.Segregative ? window.Segregative.initCommonUI : null;
if (window.Segregative) {
  window.Segregative.initCommonUI = function(activePage) {
    if (originalInitCommonUI) originalInitCommonUI(activePage);
    // Run after navbar is injected
    setTimeout(updateAuthNav, 50);
  };
} else {
  // Fallback if Segregative object not ready yet
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(updateAuthNav, 100);
  });
}

// Also run on initial load for safety
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(updateAuthNav, 150);
});

// =========================================
// GLOBAL LIVE DESIGN SYSTEM (used by Admin Designer)
// =========================================

const DESIGN_STORAGE_KEY = 'seg_design_settings_v1';

window.loadDesignSettings = function() {
  try {
    const saved = localStorage.getItem(DESIGN_STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch (e) {
    return {};
  }
};

window.applyDesignToDocument = function(settings) {
  if (!settings || Object.keys(settings).length === 0) return;
  const root = document.documentElement;

  // COLORS
  if (settings.colors) {
    if (settings.colors.primary) {
      root.style.setProperty('--primary', settings.colors.primary);
      root.style.setProperty('--accent', settings.colors.primary);
    }
    if (settings.colors.accent) root.style.setProperty('--accent-secondary', settings.colors.accent);
    if (settings.colors.bg) {
      root.style.setProperty('--bg-dark', settings.colors.bg);
      document.body.style.backgroundColor = settings.colors.bg;
    }
  }

  // CUSTOM LOGO
  if (settings.logo) {
    document.querySelectorAll('nav a .w-8.h-8, .seg-logo').forEach(el => {
      if (el.tagName === 'IMG') {
        el.src = settings.logo;
      } else {
        el.innerHTML = `<img src="${settings.logo}" class="w-8 h-8 object-contain" alt="Logo">`;
      }
    });
  }

  // BACKGROUND IMAGE
  if (settings.backgroundImage) {
    const hero = document.querySelector('header');
    if (hero) {
      hero.style.backgroundImage = `url(${settings.backgroundImage})`;
      hero.style.backgroundSize = 'cover';
      hero.style.backgroundPosition = 'center';
    }
  }

  // TEXTS - Home + About + How it Works
  if (settings.texts) {
    const t = settings.texts;

    // Hero tagline - always update if any part is provided (so partial changes work)
    const hero = document.getElementById('hero-headline');
    if (hero) {
      const h1 = t.hero1 || 'We Segregate';
      const h2 = t.hero2 || 'the Noise.';
      const h3 = t.hero3 || 'You Get the Leads.';
      hero.innerHTML = `<span class="tagline-noise">${h1}<br>${h2}</span><br><span class="tagline-leads">${h3}</span>`;
    }

    const featuredH = document.getElementById('featured-heading');
    if (featuredH && t.featured) featuredH.textContent = t.featured;

    const howH = document.getElementById('how-heading');
    if (howH && t.how) howH.textContent = t.how;

    // Other pages headings
    const marketH = document.getElementById('marketplace-heading');
    if (marketH && t.marketplace) marketH.textContent = t.marketplace;

    const blogH = document.getElementById('blog-heading');
    if (blogH && t.blog) blogH.textContent = t.blog;

    const legalH = document.getElementById('legal-headline');
    if (legalH && t.legal) legalH.textContent = t.legal;

    // How it Works steps
    const stepTitles = [t.step1Title, t.step2Title, t.step3Title];
    const stepDescs = [t.step1Desc, t.step2Desc, t.step3Desc];

    document.querySelectorAll('#how-it-works .step-card').forEach((card, i) => {
      const titleEl = card.querySelector('.font-semibold');
      const descEl = card.querySelector('p');
      if (titleEl && stepTitles[i]) titleEl.textContent = stepTitles[i];
      if (descEl && stepDescs[i]) descEl.textContent = stepDescs[i];
    });

    // About page
    const aboutH = document.getElementById('about-headline');
    if (aboutH && t.aboutHeadline) aboutH.innerHTML = t.aboutHeadline;

    const aboutIntro = document.getElementById('about-intro');
    if (aboutIntro && t.aboutIntro) aboutIntro.textContent = t.aboutIntro;
  }

  // VISIBILITY TOGGLES
  if (settings.visibility) {
    const v = settings.visibility;
    const toggle = (sel, show) => {
      const el = document.querySelector(sel);
      if (el) el.style.display = show ? '' : 'none';
    };

    if (v.hero !== undefined) toggle('header', v.hero);
    if (v.stats !== undefined) toggle('.border-b.border-zinc-800.bg-zinc-950', v.stats);
    if (v.featured !== undefined) {
      const feat = document.getElementById('featured-grid');
      if (feat) toggle('#featured-grid', v.featured);
    }
    if (v.howItWorks !== undefined) toggle('#how-it-works', v.howItWorks);
  }

  // ADVANCED STYLES (font, buttons)
  if (settings.styles) {
    const s = settings.styles;

    if (s.font) {
      document.documentElement.style.setProperty('--font-family', s.font);
      document.body.style.fontFamily = s.font;
    }

    if (s.button || s.buttonShadow) {
      const buttons = document.querySelectorAll('button, .btn-futuristic, a[class*="bg-"]');
      buttons.forEach(btn => {
        if (s.button) btn.style.borderRadius = s.button.includes('rounded') ? '' : ''; // rely on class change or direct
        // For simplicity, we can add a class or set style
        if (s.button) {
          btn.classList.remove('rounded-xl', 'rounded-2xl', 'rounded-lg', 'rounded-full');
          if (s.button !== 'none') btn.classList.add(s.button);
        }
        if (s.buttonShadow) {
          btn.style.boxShadow = s.buttonShadow === 'none' ? 'none' : s.buttonShadow;
        }
      });
    }
  }
};

// Apply on load for every page
function applySavedDesignOnLoad() {
  const settings = window.loadDesignSettings();
  window.applyDesignToDocument(settings);
}

window.addEventListener('storage', (e) => {
  if (e.key === DESIGN_STORAGE_KEY) {
    const settings = JSON.parse(e.newValue || '{}');
    window.applyDesignToDocument(settings);
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applySavedDesignOnLoad);
} else {
  applySavedDesignOnLoad();
}

function showDeliveryEmailModal(email, product, subject) {
    let modal = document.getElementById('delivery-email-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'delivery-email-modal';
        modal.className = 'fixed inset-0 bg-black/80 z-[160] flex items-center justify-center p-4';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-lg w-full overflow-hidden">
            <div class="px-6 py-4 bg-zinc-950 flex items-center justify-between border-b border-zinc-800">
                <div>
                    <div class="text-sm text-emerald-400">EMAIL DELIVERED</div>
                    <div class="font-semibold">To: ${email}</div>
                </div>
                <button onclick="document.getElementById('delivery-email-modal').remove()" class="text-zinc-400 hover:text-white text-2xl">&times;</button>
            </div>
            
            <div style="font-family: system-ui; padding: 24px; background: #060a13; color: #f1f5f9;">
                <h2 style="color: #38bdf8; margin:0 0 12px; font-size:1.1rem;">Thank You for Your Purchase!</h2>
                <p style="margin-bottom:16px;">We have successfully processed your payment for: <strong>${product.title}</strong></p>
                <p style="margin: 16px 0; font-size:0.95rem;">Your verified lead file has been segregated and packed. The secure download has started automatically.</p>
                
                <div style="background:#0f172a; padding:12px; border-radius:8px; font-size:0.8rem; color:#64748b;">
                    <strong>Subject:</strong> ${subject}<br>
                    <strong>Link (simulated):</strong> <span style="color:#38bdf8;">https://storage.segregative.com/secure/${product.id}.xlsx</span>
                </div>
            </div>

            <div class="p-4 bg-zinc-950 text-xs text-center text-zinc-400 border-t border-zinc-800">
                In production this email is sent via Nodemailer + real secure signed URL from storage.
            </div>
        </div>
    `;
}

// ===== Navbar + Footer Injection (shared across pages) =====
function injectNavbar(activePage = '') {
  const navHTML = `
    <nav class="border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-lg sticky top-0 z-50">
      <div class="max-w-screen-2xl mx-auto">
        <div class="px-6 h-16 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <a href="index.html" class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center">
                <span class="font-bold text-zinc-950 text-lg tracking-tighter">S</span>
              </div>
              <span class="font-semibold text-xl tracking-tight">Segregative</span>
            </a>
          </div>

          <div class="hidden md:flex items-center gap-7 text-sm">
            <a href="index.html" class="hover:text-white transition ${activePage === 'home' ? 'text-white' : 'text-zinc-400'}">Home</a>
            <a href="marketplace.html" class="hover:text-white transition ${activePage === 'marketplace' ? 'text-white' : 'text-zinc-400'}">Marketplace</a>
            <a href="blog.html" class="hover:text-white transition ${activePage === 'blog' ? 'text-white' : 'text-zinc-400'}">Blog</a>
            <a href="about.html" class="hover:text-white transition ${activePage === 'about' ? 'text-white' : 'text-zinc-400'}">About Us</a>
            <a href="contact.html" class="hover:text-white transition ${activePage === 'contact' ? 'text-white' : 'text-zinc-400'}">Contact</a>
          </div>

          <div class="flex items-center gap-3">
            <a href="marketplace.html"
               class="hidden sm:inline-flex items-center px-4 py-2 text-sm rounded-xl border border-zinc-700 hover:bg-zinc-900 transition">
              Browse All
            </a>
            <a href="admin.html"
               class="inline-flex items-center px-4 py-2 text-sm rounded-xl bg-white text-zinc-900 font-medium hover:bg-zinc-200 transition">
              Admin
            </a>

            <!-- Mobile nav -->
            <div class="md:hidden">
              <button id="mobile-menu-btn" class="p-2 text-zinc-400 hover:text-white">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile menu -->
      <div id="mobile-menu" class="hidden md:hidden border-t border-zinc-800 bg-zinc-950 px-6 py-4 text-sm">
        <div class="flex flex-col gap-y-3">
          <a href="index.html" class="py-1">Home</a>
          <a href="marketplace.html" class="py-1">Marketplace</a>
          <a href="blog.html" class="py-1">Blog</a>
          <a href="about.html" class="py-1">About Us</a>
          <a href="contact.html" class="py-1">Contact</a>
          <a href="legal.html" class="py-1">Legal Center</a>
          <a href="admin.html" class="py-1 text-emerald-400">My Account / Admin</a>
        </div>
      </div>
    </nav>
  `;

  // Insert at top of body
  const existing = document.getElementById('seg-navbar');
  if (existing) existing.remove();

  const navEl = document.createElement('div');
  navEl.id = 'seg-navbar';
  navEl.innerHTML = navHTML;
  document.body.insertBefore(navEl.firstElementChild, document.body.firstChild);

  // Mobile menu toggle
  setTimeout(() => {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (btn && menu) {
      btn.onclick = () => menu.classList.toggle('hidden');
    }
  }, 0);
}

function injectFooter() {
  const footer = document.createElement('footer');
  footer.className = 'border-t border-zinc-800 bg-zinc-950 mt-16';
  footer.innerHTML = `
    <div class="max-w-screen-2xl mx-auto px-6 py-10 text-sm text-zinc-400">
      <div class="flex flex-col md:flex-row md:items-center gap-y-4 justify-between">
        <div>
          © ${new Date().getFullYear()} Segregative. We Segregate the Noise.
        </div>
        <div class="flex flex-wrap gap-x-5 gap-y-1">
          <a href="blog.html" class="hover:text-zinc-200 transition">Blog</a>
          <a href="legal.html" class="hover:text-zinc-200 transition">Privacy</a>
          <a href="legal.html" class="hover:text-zinc-200 transition">Terms</a>
          <a href="legal.html" class="hover:text-zinc-200 transition">Refund Policy</a>
          <a href="contact.html" class="hover:text-zinc-200 transition">Custom Data Requests</a>
          <a href="admin.html" class="hover:text-emerald-400 transition">Admin</a>
        </div>
        <div class="text-xs text-zinc-500">Premium verified lead lists • Instant delivery</div>
      </div>
    </div>
  `;
  document.body.appendChild(footer);
}

// Initialize common behavior on every page
function initCommonUI(activePage = '') {
  injectNavbar(activePage);
  // Only inject footer if page doesn't already have one (most pages will want it)
  if (!document.querySelector('footer')) {
    injectFooter();
  }

  // Keyboard shortcut hint for admin (optional)
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === '?' && document.activeElement.tagName === 'BODY') {
      window.location.href = 'admin.html';
    }
  });
}

// Utility: Format date nicely
function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '';
  }
}

// ===== Shared Card Renderer (used by Home + Marketplace) =====
function createProductCard(product, isFeatured = false) {
  const card = document.createElement('div');
  card.className = `product-card bg-zinc-900 rounded-2xl p-5 flex flex-col border border-zinc-800`;

  const priceFormatted = product.price.toLocaleString('en-IN');
  const updated = formatDate(product.updatedAt);

  card.innerHTML = `
    <div class="flex-1">
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="font-semibold text-lg leading-snug pr-2">${product.title}</div>
        </div>
        ${product.featured ? `<div class="px-2.5 py-0.5 text-[10px] font-medium rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap self-start">BESTSELLER</div>` : ''}
      </div>

      <div class="mt-3 text-sm text-zinc-400 line-clamp-3 leading-relaxed">
        ${product.description}
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        <div class="text-xs px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300">${product.industry}</div>
        <div class="text-xs px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300">${product.location}</div>
        ${product.techStack ? `<div class="text-xs px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300">${product.techStack}</div>` : ''}
      </div>
    </div>

    <div class="mt-5 pt-4 border-t border-zinc-800 flex items-end justify-between" style="position:relative">
      <div>
        <div class="text-xs text-zinc-400">LEADS</div>
        <div class="font-semibold tabular-nums text-xl">${product.leadCount.toLocaleString()}</div>
        ${updated ? `<div class="text-[10px] text-zinc-500 mt-0.5">Updated ${updated}</div>` : ''}
      </div>

      <div class="text-right price-container">
        <div>
          <div class="text-[10px] text-zinc-400 tracking-wider">PRICE</div>
          <div class="price-tag text-2xl text-white">₹<span class="price-number">${priceFormatted}</span></div>
        </div>
        <span class="price-badge">INSTANT</span>
      </div>

      <!-- Rich mini constellation canvas injected by SegFuturistic -->
    </div>

    <button class="buy-btn mt-5 w-full py-3 rounded-xl font-semibold bg-white text-zinc-900 hover:bg-zinc-100 active:bg-zinc-200 transition text-sm">
      Buy &amp; Download
    </button>
  `;

  card.querySelector('.buy-btn').addEventListener('click', () => {
    openPurchaseModal(product);
  });

  // Inject rich mini constellation (if futuristic system is loaded)
  setTimeout(() => {
    if (window.SegFuturistic) {
      const stats = card.querySelector('.pt-4.border-t');
      if (stats) {
        const mini = document.createElement('canvas');
        mini.className = 'constellation-canvas absolute right-5 bottom-[62px]';
        mini.width = 92;
        mini.height = 36;
        stats.appendChild(mini);
        window.SegFuturistic.createMiniConstellation(mini, product.leadCount || 4000);
      }
    }
  }, 30);

  // === Rich Text Animations on Card (Title + Attractive Price) ===
  setTimeout(() => {
    if (window.SegFuturistic) {
      // Animate card title with word reveal (very nice on cards)
      const titleEl = card.querySelector('.font-semibold.text-lg');
      if (titleEl) {
        window.SegFuturistic.animateTextReveal(titleEl, {
          type: 'word',
          delay: 32,
          glow: true
        });
      }

      // Animate the price number with counter for premium "materializing" feel
      const priceNumber = card.querySelector('.price-number');
      if (priceNumber) {
        const priceVal = parseInt(priceNumber.textContent.replace(/[^0-9]/g, ''), 10) || 0;
        priceNumber.textContent = '0';
        window.SegFuturistic.animateCounter(priceNumber, priceVal, {
          duration: 920,
          prefix: ''
        });
      }

      // Subtle delayed reveal on description for depth
      const descEl = card.querySelector('.text-sm.text-zinc-400.line-clamp-3');
      if (descEl) {
        setTimeout(() => {
          descEl.style.transition = 'opacity 420ms ease, transform 420ms ease';
          descEl.style.opacity = '0.6';
          descEl.style.transform = 'translateY(3px)';
          requestAnimationFrame(() => {
            descEl.style.opacity = '1';
            descEl.style.transform = 'translateY(0)';
          });
        }, 380);
      }
    }
  }, 90);

  return card;
}

// Expose useful globals for pages that need them
window.Segregative = {
  loadProducts,
  saveProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  openPurchaseModal,
  showToast,
  getSalesCount,
  initCommonUI,
  formatDate,
  createProductCard
};

// Make the card factory globally available immediately for other pages
window.createProductCard = createProductCard;
