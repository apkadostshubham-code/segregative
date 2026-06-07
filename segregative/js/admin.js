/**
 * Segregative Admin Portal
 * Password gate + full CRUD for lead lists
 */

const ADMIN_PASSWORD_KEY = 'seg_admin_password';
const ADMIN_AUTH_KEY = 'seg_admin_authed';

// Default password (easy to change)
const DEFAULT_ADMIN_PASSWORD = 'segregate2026';

let isAuthed = false;

function getStoredPassword() {
  try {
    return localStorage.getItem(ADMIN_PASSWORD_KEY) || DEFAULT_ADMIN_PASSWORD;
  } catch (e) {
    return DEFAULT_ADMIN_PASSWORD;
  }
}

function setStoredPassword(newPass) {
  try {
    localStorage.setItem(ADMIN_PASSWORD_KEY, newPass);
  } catch (e) {}
}

function setAuthed(val) {
  isAuthed = val;
  try {
    if (val) {
      sessionStorage.setItem(ADMIN_AUTH_KEY, '1');
    } else {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
    }
  } catch (e) {}
}

function checkAuthed() {
  try {
    return sessionStorage.getItem(ADMIN_AUTH_KEY) === '1';
  } catch (e) {
    return false;
  }
}

function showLogin() {
  document.getElementById('login-gate').classList.remove('hidden');
  document.getElementById('admin-dashboard').classList.add('hidden');
}

function showDashboard() {
  document.getElementById('login-gate').classList.add('hidden');
  document.getElementById('admin-dashboard').classList.remove('hidden');
  renderDashboard();

  // Initialize the powerful design editor ONLY after successful login
  if (typeof initDesignEditor === 'function') {
    initDesignEditor();
  }
}

function initLogin() {
  const gate = document.getElementById('login-gate');
  const passInput = document.getElementById('admin-password');
  const loginBtn = document.getElementById('login-btn');

  // Allow pressing Enter in password field
  passInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      attemptLogin();
    }
  });

  loginBtn.onclick = attemptLogin;

  function attemptLogin() {
    const entered = (passInput.value || '').trim();
    const correct = getStoredPassword();

    if (entered === correct) {
      setAuthed(true);
      showDashboard();
      passInput.value = '';
    } else {
      // Better error feedback
      passInput.classList.add('!border-red-500');
      
      // Show error message
      let errorEl = document.getElementById('login-error');
      if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.id = 'login-error';
        errorEl.className = 'mt-2 text-xs text-red-400';
        passInput.parentNode.appendChild(errorEl);
      }
      errorEl.textContent = 'Incorrect password. Please try again.';

      setTimeout(() => {
        passInput.classList.remove('!border-red-500');
        if (errorEl) errorEl.remove();
      }, 1800);
      
      passInput.value = '';
    }
  }

  // If already authed in this session, go straight to dashboard
  if (checkAuthed()) {
    setAuthed(true);
    showDashboard();
  }
}

function logout() {
  setAuthed(false);
  showLogin();
}

// ===== Dashboard Rendering =====

function renderDashboard() {
  renderStats();
  renderProductsTable();
  updateInventoryTable();   // New rich inventory table

  // Wire up upload form
  const form = document.getElementById('upload-form');
  form.onsubmit = handlePublish;

  // Logout
  document.getElementById('logout-btn').onclick = logout;

  // Rich futuristic treatment on upload card
  setTimeout(() => {
    const uploadCard = form.closest('.bg-zinc-900');
    if (uploadCard && window.SegFuturistic) {
      window.SegFuturistic.createFloatingNodes(uploadCard, 6);
      uploadCard.classList.add('data-glow', 'rich-glow', 'holo-border');
    }
  }, 80);

  // Text animations on admin texts
  if (window.SegFuturistic) {
    const dashH = document.getElementById('admin-dash-heading');
    if (dashH) window.SegFuturistic.animateTextReveal(dashH, { type: 'word', delay: 40, glow: true });

    const pubH = document.getElementById('admin-publish-heading');
    if (pubH) {
      setTimeout(() => {
        window.SegFuturistic.animateTextReveal(pubH, { type: 'word', delay: 35, glow: false });
      }, 220);
    }

    const pubListsH = document.getElementById('admin-published-heading');
    if (pubListsH) {
      setTimeout(() => {
        window.SegFuturistic.animateTextReveal(pubListsH, { type: 'word', delay: 30, glow: true });
      }, 380);
    }
  }
}

const DESIGN_STORAGE_KEY = 'seg_design_settings_v1';

function initDesignEditor() {
  try {
    const settings = window.loadDesignSettings ? window.loadDesignSettings() : {};

  // Color pickers
  setupColorPicker('color-primary', settings.colors?.primary || '#10b981');
  setupColorPicker('color-accent', settings.colors?.accent || '#a3e635');
  setupColorPicker('color-bg', settings.colors?.bg || '#09090b');

  // Text inputs - expanded
  const t = settings.texts || {};
  document.getElementById('text-hero-1').value = t.hero1 || 'We Segregate';
  document.getElementById('text-hero-2').value = t.hero2 || 'the Noise.';
  document.getElementById('text-hero-3').value = t.hero3 || 'You Get the Leads.';
  document.getElementById('text-featured').value = t.featured || 'Featured Lead Lists';
  document.getElementById('text-how').value = t.how || 'How It Works';

  // How it Works steps
  document.getElementById('text-step1-title').value = t.step1Title || 'Select Your List';
  document.getElementById('text-step1-desc').value = t.step1Desc || 'Browse our marketplace. Filter by industry, location, or tech stack.';
  document.getElementById('text-step2-title').value = t.step2Title || 'Pay Securely';
  document.getElementById('text-step2-desc').value = t.step2Desc || 'Checkout instantly with Razorpay, Stripe, or UPI.';
  document.getElementById('text-step3-title').value = t.step3Title || 'Download Excel Instantly';
  document.getElementById('text-step3-desc').value = t.step3Desc || 'As soon as payment succeeds, your file downloads automatically.';

  // About page
  document.getElementById('text-about-headline').value = t.aboutHeadline || 'Clean data.<br>Zero noise.';
  document.getElementById('text-about-intro').value = t.aboutIntro || 'Segregative was born out of frustration with bad lead lists. We manually verify and enrich every single record.';

  // Other pages
  document.getElementById('text-marketplace').value = t.marketplace || 'Marketplace';
  document.getElementById('text-blog').value = t.blog || 'The Segregative Blog';
  document.getElementById('text-legal').value = t.legal || 'Legal Center';

  // Visibility
  const v = settings.visibility || {};
  document.getElementById('vis-hero').checked = v.hero !== false;
  document.getElementById('vis-stats').checked = v.stats !== false;
  document.getElementById('vis-featured').checked = v.featured !== false;
  document.getElementById('vis-how').checked = v.howItWorks !== false;

  // Advanced styles
  if (settings.styles) {
    const s = settings.styles;
    const fontSel = document.getElementById('style-font');
    const btnSel = document.getElementById('style-button');
    const shadowSel = document.getElementById('style-button-shadow');
    if (fontSel) fontSel.value = s.font || 'Inter, system-ui, sans-serif';
    if (btnSel) btnSel.value = s.button || 'rounded-xl';
    if (shadowSel) shadowSel.value = s.buttonShadow || 'none';
  }

  // Drag & drop
  setTimeout(() => {
    setupDragDropFeatured(settings.featuredOrder || []);
  }, 80);

  // Image previews
  if (settings.logo) document.getElementById('logo-preview').innerHTML = `<img src="${settings.logo}" class="h-8">`;
  if (settings.backgroundImage) document.getElementById('bg-preview').textContent = 'Background set';

  // Buttons
  document.getElementById('apply-design-btn').onclick = applyDesignChanges;
  document.getElementById('reset-design-btn').onclick = resetDesign;

  const previewBtn = document.getElementById('preview-design-btn');
  if (previewBtn) {
    previewBtn.onclick = () => {
      // Open home in new tab — it will pick up the current localStorage settings
      window.open('index.html', '_blank');
    };
  }

  // Extra: allow re-triggering design editor if needed (for debugging)
  window.reinitDesignEditor = initDesignEditor;

  // Live color preview
  ['color-primary', 'color-accent', 'color-bg'].forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('input', () => {
        const textInput = document.getElementById(id + '-text');
        if (textInput) textInput.value = input.value;
        previewColorsLive();
      });
    }
  });

  // Image uploads
  setupImageUpload('upload-logo', 'logo', 'logo-preview');
  setupImageUpload('upload-bg', 'backgroundImage', 'bg-preview', true);
  } catch (e) {
    console.warn('Design editor init had an issue (non-critical):', e);
  }
}

function setupColorPicker(id, defaultValue) {
  const colorInput = document.getElementById(id);
  const textInput = document.getElementById(id + '-text');
  
  if (!colorInput || !textInput) return;

  colorInput.value = defaultValue;
  textInput.value = defaultValue;

  colorInput.addEventListener('input', () => {
    textInput.value = colorInput.value;
  });

  textInput.addEventListener('input', () => {
    if (/^#[0-9A-F]{6}$/i.test(textInput.value)) {
      colorInput.value = textInput.value;
    }
  });
}

function previewColorsLive() {
  const primary = document.getElementById('color-primary').value;
  const accent = document.getElementById('color-accent').value;
  const bg = document.getElementById('color-bg').value;

  document.documentElement.style.setProperty('--primary', primary);
  document.documentElement.style.setProperty('--accent', primary);
  document.documentElement.style.setProperty('--accent-secondary', accent);
  document.documentElement.style.setProperty('--bg-dark', bg);
}

function setupImageUpload(inputId, key, previewId, isBackground = false) {
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener('change', function() {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
      const dataUrl = e.target.result;
      if (key === 'logo') window._designLogo = dataUrl;
      if (key === 'backgroundImage') window._designBg = dataUrl;

      const preview = document.getElementById(previewId);
      if (preview) {
        if (isBackground) {
          preview.textContent = 'Background image selected';
        } else {
          preview.innerHTML = `<img src="${dataUrl}" class="h-8">`;
        }
      }
    };
    reader.readAsDataURL(file);
  });
}

function setupDragDropFeatured(currentOrder) {
  const container = document.getElementById('design-drag-container');
  if (!container) return;

  const products = window.Segregative.loadProducts();
  let order = currentOrder.length > 0 ? currentOrder : products.slice(0, 4).map(p => p.id);

  container.innerHTML = '';

  order.forEach(id => {
    const prod = products.find(p => p.id === id);
    if (!prod) return;

    const item = document.createElement('div');
    item.className = 'design-draggable bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 flex items-center justify-between cursor-grab active:cursor-grabbing text-sm';
    item.draggable = true;
    item.dataset.id = id;

    item.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="text-emerald-400">☰</span>
        <span class="font-medium">${prod.title}</span>
      </div>
      <span class="text-xs text-zinc-400">₹${prod.price}</span>
    `;

    // Drag events
    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', id);
      item.classList.add('opacity-50');
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('opacity-50');
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      item.style.borderColor = '#10b981';
    });

    item.addEventListener('dragleave', () => {
      item.style.borderColor = '';
    });

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.style.borderColor = '';

      const draggedId = parseInt(e.dataTransfer.getData('text/plain'));
      const targetId = parseInt(item.dataset.id);

      if (draggedId === targetId) return;

      // Reorder
      let newOrder = order.filter(x => x !== draggedId);
      const targetIndex = newOrder.indexOf(targetId);
      newOrder.splice(targetIndex, 0, draggedId);

      order = newOrder;
      setupDragDropFeatured(order); // re-render
    });

    container.appendChild(item);
  });

  // Store current order for saving
  container.dataset.currentOrder = JSON.stringify(order);
}

function getCurrentDesignSettings() {
  const container = document.getElementById('design-drag-container');
  const order = container ? JSON.parse(container.dataset.currentOrder || '[]') : [];

  // Helper to safely get input value
  const val = (id) => {
    const el = document.getElementById(id);
    return el ? el.value : '';
  };
  const checked = (id) => {
    const el = document.getElementById(id);
    return el ? el.checked : true;
  };

  return {
    colors: {
      primary: val('color-primary') || '#10b981',
      accent: val('color-accent') || '#a3e635',
      bg: val('color-bg') || '#09090b'
    },
    texts: {
      hero1: val('text-hero-1'),
      hero2: val('text-hero-2'),
      hero3: val('text-hero-3'),
      featured: val('text-featured'),
      how: val('text-how'),
      step1Title: val('text-step1-title'),
      step1Desc: val('text-step1-desc'),
      step2Title: val('text-step2-title'),
      step2Desc: val('text-step2-desc'),
      step3Title: val('text-step3-title'),
      step3Desc: val('text-step3-desc'),
      aboutHeadline: val('text-about-headline'),
      aboutIntro: val('text-about-intro'),
      marketplace: val('text-marketplace'),
      blog: val('text-blog'),
      legal: val('text-legal')
    },
    visibility: {
      hero: checked('vis-hero'),
      stats: checked('vis-stats'),
      featured: checked('vis-featured'),
      howItWorks: checked('vis-how')
    },
    featuredOrder: order,
    logo: window._designLogo || null,
    backgroundImage: window._designBg || null,
    styles: {
      font: (document.getElementById('style-font') || {}).value || 'Inter, system-ui, sans-serif',
      button: (document.getElementById('style-button') || {}).value || 'rounded-xl',
      buttonShadow: (document.getElementById('style-button-shadow') || {}).value || 'none'
    }
  };
}

function applyDesignChanges() {
  const settings = getCurrentDesignSettings();

  // Merge with any previously uploaded images if not overwritten
  const old = window.loadDesignSettings ? window.loadDesignSettings() : {};
  if (window._designLogo) settings.logo = window._designLogo;
  if (window._designBg) settings.backgroundImage = window._designBg;
  if (!settings.logo && old.logo) settings.logo = old.logo;
  if (!settings.backgroundImage && old.backgroundImage) settings.backgroundImage = old.backgroundImage;

  localStorage.setItem(DESIGN_STORAGE_KEY, JSON.stringify(settings));

  // Apply to current admin page
  if (window.applyDesignToDocument) window.applyDesignToDocument(settings);

  // Broadcast to other tabs/pages
  window.dispatchEvent(new StorageEvent('storage', {
    key: DESIGN_STORAGE_KEY,
    newValue: JSON.stringify(settings)
  }));

  if (window.Segregative && window.Segregative.showToast) {
    window.Segregative.showToast('Design applied to live site! Open homepage in a new tab or refresh to see changes.');
  } else {
    alert('Design applied! Please open the homepage (or refresh it) in a new tab to see your changes.');
  }
}

function resetDesign() {
  if (!confirm('Reset all design customizations to default?')) return;

  localStorage.removeItem(DESIGN_STORAGE_KEY);
  window._designLogo = null;
  window._designBg = null;
  location.reload();
}

// loadDesignSettings is provided globally by app.js as window.loadDesignSettings
// No local duplicate needed.

// Note: Global design application (loadDesignSettings, applyDesignToDocument, etc.) 
// is now handled centrally in js/app.js for all pages.
// Admin only manages the editor UI.

function updateInventoryTable() {
  const tbody = document.getElementById('inventory-tbody');
  if (!tbody) return;

  const products = window.Segregative.loadProducts();
  tbody.innerHTML = '';

  products.forEach(product => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="font-medium">${product.title}</td>
      <td>${product.leadCount.toLocaleString()}</td>
      <td>₹${product.price}</td>
      <td><span style="color: ${product.featured ? '#10b981' : '#f59e0b'}">●</span> ${product.featured ? 'Featured' : 'Live'}</td>
      <td class="space-x-2">
        <button onclick="editProduct(${product.id})" class="text-xs px-3 py-1 rounded border border-zinc-700 hover:bg-zinc-800">Edit</button>
        <button onclick="simulateWebhookDelivery(${product.id})" class="text-xs px-3 py-1 rounded border border-emerald-700 text-emerald-400 hover:bg-emerald-900/30">Simulate Delivery</button>
        <button onclick="deleteProductRow(${product.id}, this)" class="text-xs px-3 py-1 rounded border border-red-900/60 text-red-400 hover:bg-red-950/40">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

window.editProduct = function(id) {
  const products = window.Segregative.loadProducts();
  const prod = products.find(p => p.id === id);
  if (!prod) return;

  // Reuse existing edit modal logic
  const modal = document.getElementById('edit-modal');
  if (modal) {
    // Fill and show the existing edit modal (defined in admin.html)
    document.getElementById('edit-id').value = prod.id;
    document.getElementById('edit-title').value = prod.title;
    document.getElementById('edit-description').value = prod.description || '';
    document.getElementById('edit-industry').value = prod.industry;
    document.getElementById('edit-location').value = prod.location;
    document.getElementById('edit-lead-count').value = prod.leadCount;
    document.getElementById('edit-price').value = prod.price;
    document.getElementById('edit-featured').checked = !!prod.featured;

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    document.getElementById('edit-cancel').onclick = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    };

    document.getElementById('edit-form').onsubmit = function(e) {
      e.preventDefault();
      const updates = {
        title: document.getElementById('edit-title').value,
        description: document.getElementById('edit-description').value,
        industry: document.getElementById('edit-industry').value,
        location: document.getElementById('edit-location').value,
        leadCount: parseInt(document.getElementById('edit-lead-count').value),
        price: parseInt(document.getElementById('edit-price').value),
        featured: document.getElementById('edit-featured').checked
      };
      window.Segregative.updateProduct(id, updates);
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      renderDashboard();
    };
  }
};

window.deleteProductRow = function(id, btn) {
  if (!confirm('Delete this listing?')) return;
  window.Segregative.deleteProduct(id);
  btn.closest('tr').remove();
  renderDashboard();
};

window.simulateWebhookDelivery = function(fileId) {
  const products = window.Segregative.loadProducts();
  const product = products.find(p => p.id === fileId);
  if (!product) return alert('Product not found');

  const email = prompt('Simulate delivery to which email?', 'test@client.com');
  if (!email) return;

  // Use the same delivery engine from app.js
  if (window.deliverLeadsToCustomer) {
    window.deliverLeadsToCustomer(email, product);
  } else {
    alert('Delivery simulation triggered for ' + product.title + ' to ' + email);
  }
};

function renderStats() {
  const products = window.Segregative.loadProducts();
  const sales = window.Segregative.getSalesCount();

  const totalLists = products.length;
  const totalLeads = products.reduce((sum, p) => sum + (p.leadCount || 0), 0);
  const revenue = products.reduce((sum, p) => sum + (p.price || 0), 0); // simplistic demo

  document.getElementById('stat-total').textContent = totalLists;
  document.getElementById('stat-leads').textContent = totalLeads.toLocaleString();
  document.getElementById('stat-sales').textContent = sales;
  document.getElementById('stat-revenue').textContent = '₹' + revenue.toLocaleString();
}

function renderProductsTable() {
  const tbody = document.getElementById('products-table-body');
  const countEl = document.getElementById('list-count');
  tbody.innerHTML = '';

  const products = window.Segregative.loadProducts();

  countEl.textContent = `${products.length} published`;

  if (products.length === 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="5" class="px-5 py-8 text-center text-zinc-400 text-sm">No lists published yet.</td>`;
    tbody.appendChild(tr);
    return;
  }

  products.forEach(product => {
    const tr = document.createElement('tr');
    tr.className = 'table-row rich-glow';

    tr.innerHTML = `
      <td class="px-5 py-3.5">
        <div class="font-medium">${product.title}</div>
        <div class="text-[10px] text-zinc-500 mt-0.5">${window.Segregative.formatDate ? window.Segregative.formatDate(product.updatedAt) : ''}</div>
      </td>
      <td class="px-4 py-3.5 text-xs text-zinc-400 hidden md:table-cell">
        ${product.industry} • ${product.location}
      </td>
      <td class="px-4 py-3.5 text-right tabular-nums font-medium">${product.leadCount.toLocaleString()}</td>
      <td class="px-4 py-3.5 text-right">
        <span class="font-semibold">₹${product.price.toLocaleString()}</span>
      </td>
      <td class="px-3 py-3.5">
        <div class="flex items-center gap-1 justify-end">
          <button data-action="edit" data-id="${product.id}" class="px-3 py-1 text-xs rounded-lg border border-zinc-700 hover:bg-zinc-800">Edit</button>
          <button data-action="delete" data-id="${product.id}" class="px-3 py-1 text-xs rounded-lg border border-red-900/60 text-red-400 hover:bg-red-950/40">Delete</button>
        </div>
      </td>
    `;

    // Action handlers
    tr.querySelector('[data-action="edit"]').onclick = () => openEditModal(product);
    tr.querySelector('[data-action="delete"]').onclick = () => {
      if (confirm(`Delete "${product.title}"? This cannot be undone.`)) {
        window.Segregative.deleteProduct(product.id);
        renderDashboard(); // refresh stats + table
        window.Segregative.showToast('List removed from marketplace.');
      }
    };

    tbody.appendChild(tr);
  });
}

function handlePublish(e) {
  e.preventDefault();

  const formData = {
    title: document.getElementById('title').value,
    description: document.getElementById('description').value,
    industry: document.getElementById('industry').value,
    location: document.getElementById('location').value,
    techStack: document.getElementById('tech-stack').value,
    leadCount: document.getElementById('lead-count').value,
    price: document.getElementById('price').value,
    featured: document.getElementById('featured').checked
  };

  try {
    const newProduct = window.Segregative.addProduct(formData);

    // Reset form
    e.target.reset();

    // Refresh UI
    renderDashboard();

    // Futuristic publish feedback
    const formCard = e.target.closest('.bg-zinc-900');
    if (formCard) {
      formCard.classList.add('publish-flash', 'border-emerald-500/60');
      setTimeout(() => {
        formCard.classList.remove('publish-flash', 'border-emerald-500/60');
      }, 950);
    }

    // Trigger data burst if futuristic lib is available
    if (window.SegFuturistic && formCard) {
      window.SegFuturistic.triggerDataBurst(formCard);
    }

    window.Segregative.showToast(`Published: ${newProduct.title}`, 'success');

    // Rich text feedback inside the upload area
    const uploadCard = e.target.closest('.bg-zinc-900');
    if (uploadCard && window.SegFuturistic) {
      const feedback = document.createElement('div');
      feedback.className = 'mt-3 text-xs text-emerald-400 font-medium';
      feedback.textContent = 'LIVE ON MARKETPLACE';
      uploadCard.appendChild(feedback);

      window.SegFuturistic.typewriterEffect(feedback, 'LIVE ON MARKETPLACE', 38);

      setTimeout(() => {
        if (feedback.parentNode) {
          feedback.style.transition = 'opacity 280ms';
          feedback.style.opacity = '0';
          setTimeout(() => feedback.parentNode.removeChild(feedback), 300);
        }
      }, 1650);
    }

    // Optional: highlight that it's live
    setTimeout(() => {
      window.Segregative.showToast('Visible on Home & Marketplace immediately.', 'success');
    }, 2400);

  } catch (err) {
    console.error(err);
    window.Segregative.showToast('Failed to publish. Check console.', 'error');
  }
}

// ===== Edit Modal =====

let currentEditId = null;

function openEditModal(product) {
  currentEditId = product.id;

  const modal = document.getElementById('edit-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  // Prefill
  document.getElementById('edit-id').value = product.id;
  document.getElementById('edit-title').value = product.title;
  document.getElementById('edit-description').value = product.description;
  document.getElementById('edit-industry').value = product.industry;
  document.getElementById('edit-location').value = product.location;
  document.getElementById('edit-lead-count').value = product.leadCount;
  document.getElementById('edit-price').value = product.price;
  document.getElementById('edit-featured').checked = !!product.featured;

  // Close handlers
  document.getElementById('edit-cancel').onclick = closeEditModal;

  // Form submit
  const form = document.getElementById('edit-form');
  form.onsubmit = handleEditSubmit;
}

function closeEditModal() {
  const modal = document.getElementById('edit-modal');
  modal.classList.remove('flex');
  modal.classList.add('hidden');
  currentEditId = null;
}

function handleEditSubmit(e) {
  e.preventDefault();
  if (!currentEditId) return;

  const updates = {
    title: document.getElementById('edit-title').value.trim(),
    description: document.getElementById('edit-description').value.trim(),
    industry: document.getElementById('edit-industry').value.trim(),
    location: document.getElementById('edit-location').value.trim(),
    leadCount: parseInt(document.getElementById('edit-lead-count').value, 10),
    price: parseInt(document.getElementById('edit-price').value, 10),
    featured: document.getElementById('edit-featured').checked
  };

  window.Segregative.updateProduct(currentEditId, updates);

  closeEditModal();
  renderDashboard();
  window.Segregative.showToast('Listing updated successfully.');
}

// ===== Boot =====

function initAdmin() {
  try {
    // Ensure common UI (nav + footer) is injected
    if (window.Segregative && window.Segregative.initCommonUI) {
      window.Segregative.initCommonUI('admin');
    }

    initLogin();

    // Convenience: allow changing password from console if needed
    window.SegregativeAdmin = {
      changePassword(newPassword) {
        if (!newPassword) return console.warn('Provide new password');
        setStoredPassword(newPassword);
        console.log('%c[Segregative] Admin password updated. New password:', 'color:#10b981', newPassword);
      },
      resetPassword() {
        localStorage.removeItem(ADMIN_PASSWORD_KEY);
        console.log('%c[Segregative] Password reset to default:', 'color:#f59e0b', DEFAULT_ADMIN_PASSWORD);
      }
    };
  } catch (e) {
    console.error('Admin init error (login may be affected):', e);
    // Fallback: try to show login anyway
    const gate = document.getElementById('login-gate');
    const dash = document.getElementById('admin-dashboard');
    if (gate) gate.classList.remove('hidden');
    if (dash) dash.classList.add('hidden');
  }
}

window.addEventListener('DOMContentLoaded', initAdmin);