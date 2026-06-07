# Segregative • Lead Lists Marketplace

Clean, modern, fully functional static website for selling verified Excel/CSV lead lists.

**Live pages:**
- `index.html` — Home (Hero + Featured + How it Works)
- `marketplace.html` — Full searchable & filterable catalog
- `about.html` — About Us / trust & verification story
- `contact.html` — Contact form + custom data requests
- `legal.html` — Privacy, Terms, Refund & Data Usage (tabbed)
- `admin.html` — Password-protected admin portal for uploading/publishing new lists

---

## Running the site (zero setup)

1. Open the folder in your code editor or file explorer.
2. Double-click `index.html` (or any `.html` file).
3. Everything works offline. Data persists in browser localStorage.

**Recommended:** Use a local server for the best experience (avoids some browser file restrictions):

```powershell
# Using Python (built-in)
python -m http.server 8000

# Then open http://localhost:8000
```

Or use the Live Server extension in VS Code.

---

## Key Features Implemented

### Customer Experience
- Beautiful dark modern UI with glassmorphism accents (Tailwind + custom CSS)
- Fully responsive (mobile hamburger nav)
- **Featured lists** on homepage (auto-pulls from published + featured flag)
- Powerful **Marketplace filters**:
  - Text search
  - Industry & Location multi-select chips
  - Price range (min/max)
  - Sorting (Featured, Price, Lead volume, Newest)
- **Instant simulated checkout** (Razorpay/Stripe/UPI style modal)
- On "successful payment" → realistic themed CSV is **automatically downloaded**
  - CSV contains 20–35 high-quality sample rows tailored to the list’s industry/location
  - Opens perfectly in Excel / Google Sheets

### Admin Portal (`admin.html`)
- Simple password gate (session-only, survives page refresh in same tab)
- **Default password:** `segregate2026`
- Publish new lists instantly:
  - Title, Description, Industry, Location, Tech Stack, Lead Count, Price, "Featured?" toggle
  - File upload input exists in UI (for future) but currently stores only metadata (real file storage needs backend)
- View all published lists in a clean table
- **Edit** or **Delete** any list (changes reflect immediately on Home & Marketplace)
- Live stats: Total lists, total leads, simulated sales count, rough revenue
- Changing password:
  - In browser console run: `SegregativeAdmin.changePassword('yourNewPass123')`
  - Reset: `SegregativeAdmin.resetPassword()`

### Data Persistence
- All published lists live in `localStorage` under `seg_products_v1`
- Simulated sales counter stored separately
- Seeded with 6 high-quality realistic lead lists on first visit

---

## Tech Stack (exactly as requested)

- **Frontend**: Pure HTML5 + Tailwind CSS (CDN) + Vanilla JavaScript
- **No build step** required
- **Storage**: localStorage (easy to replace)
- **Payments**: Fully simulated (modal + fake processing). Real integration notes below.
- **File delivery**: On-the-fly generated CSV (themed per product). Perfect for demo.

---

## Going to Production (Recommended Path)

### 1. Real Backend + File Storage (Supabase / Firebase / Pocketbase)

Replace the product loading/saving functions in `js/app.js`:

- Use Supabase (easiest for JS):
  - Create a `products` table
  - Use Supabase Storage bucket for the actual `.xlsx` / `.csv` files
  - On publish in admin, upload the file + save metadata row
  - On successful purchase (after webhook or client confirmation), generate signed URL and trigger download

### 2. Real Payments

**Option A – Razorpay (India friendly)**
- Add Razorpay Checkout script
- On "Pay" button: open `Razorpay` modal with `amount`, `currency: 'INR'`
- On `handler` success → call your backend to verify payment signature → deliver file

**Option B – Stripe**
- Similar flow with Stripe.js + Payment Intents (recommended for international)

Never trust the client alone for payment success in production. Always verify on backend.

### 3. Security for Admin

- Move admin behind proper auth (Supabase Auth, Firebase Auth, or a simple Cloudflare Worker + password + JWT)
- Never ship the real admin password in client code

### 4. Better File Handling Today

If you want to support actual uploaded files in the current demo without a backend:

- In `admin.js`, read the file using `FileReader`
- Store base64 in localStorage (only practical for smaller CSVs)
- On purchase, decode and trigger download of the **original** file instead of generated sample

Current implementation prioritizes instant usability and clean UX.

---

## Folder Structure

```
segregative/
├── index.html              # Home
├── marketplace.html        # Main catalog + filters
├── about.html
├── contact.html
├── legal.html
├── admin.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js              # Core: products, purchase, CSV gen, nav, toasts
│   └── admin.js            # Admin auth + CRUD
└── README.md
```

---

## Customization Tips

- **Change default admin password**: Edit `js/admin.js` → `DEFAULT_ADMIN_PASSWORD`
- **Add more seed data**: Edit `SEED_PRODUCTS` array in `js/app.js`
- **Change colors**: Primary accent is emerald-500. Search/replace or edit CSS variables.
- **Add real file upload support later**: The form already has `<input type="file">` placeholder — you can extend it.
- **Logo / Branding**: Replace the "S" square in nav and admin login.

## Backend Integration (New)

The project now includes a production-ready payment + automated delivery engine:

- `backend/server.js` — Full Express server with Stripe + Razorpay webhook listeners.
- On successful payment the server calls `deliverLeadsToCustomer` which sends a beautifully styled email + (in real setup) a secure download link.
- Frontend simulation in `js/app.js` (triggerCheckout + deliverLeadsToCustomer) mirrors the backend behavior for demo purposes.
- In Admin → Inventory table you can click **"Simulate Delivery"** to test the full email + file flow.

**To run the real backend:**
1. `cd backend && npm install express body-parser nodemailer crypto`
2. Set real env vars (STRIPE_WEBHOOK_SECRET, EMAIL_USER, etc.)
3. `node server.js`
4. Point your frontend payment buttons to your live API endpoints.

The frontend purchase flow now properly passes `fileId` (product.id) so webhooks know exactly which Excel to deliver.

---

## Testing the Full Flow (Recommended)

1. Open `index.html` → see featured lists.
2. Click "Buy & Download" on any card → see purchase modal.
3. Click "Pay Securely" → wait for simulation → CSV downloads automatically.
4. Go to `marketplace.html` → try filters, search, sort.
5. Go to `admin.html` → login with `segregate2026`
6. Publish a new list (fill form) → it instantly appears on home & marketplace.
7. Edit or delete from the table.
8. Check that sales counter in admin increases after simulated purchases.

---

Built to be beautiful, fast, and immediately useful while being trivial to evolve into a real Supabase + Razorpay production system.

Questions or custom requirements? Open an issue or reach out.

**We Segregate the Noise. You Get the Leads.**
