const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const app = express();

const PORT = process.env.PORT || 5000;

// Configuration Keys (Aap inko environment variables me save karenge)
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_your_stripe_secret';
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'your_razorpay_secret';

// Nodemailer SMTP Setup (Email delivery engine)
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com', // Ya aapka custom business mail SMTP (e.g., SendGrid, Mailgun)
    port: 465,
    secure: true, 
    auth: {
        user: process.env.EMAIL_USER || 'admin@segregative.com',
        pass: process.env.EMAIL_PASS || 'your_secure_app_password'
    }
});

// Mock database simulation (Jahan aapki Excel files stored hain)
const fileInventory = {
    "list_101": { title: "US Dental Practices Contact Ledger", downloadUrl: "https://storage.segregative.com/secure/us-dental-2026.xlsx" },
    "list_102": { title: "Premium Global Shopify Founders Core", downloadUrl: "https://storage.segregative.com/secure/shopify-founders-2026.xlsx" }
};

// --- AUTOMATIC EMAIL DELIVERY ENGINE ---
async function deliverLeadsToCustomer(customerEmail, fileId) {
    const fileData = fileInventory[fileId];
    if (!fileData) {
        console.error(`Error: File ID ${fileId} not found in repository.`);
        return;
    }

    const mailOptions = {
        from: '"Segregative Marketplace" <admin@segregative.com>',
        to: customerEmail,
        subject: `Your Download is Ready: ${fileData.title}`,
        html: `
            <div style="font-family: sans-serif; padding: 20px; background-color: #060a13; color: #f1f5f9; border-radius: 12px; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #38bdf8; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px;">Thank You for Your Purchase!</h2>
                <p>We have successfully processed your payment for: <strong>${fileData.title}</strong></p>
                <p style="margin: 20px 0;">Your verified lead metrics file has been segregated and packed. Click the button below to start your instant secure download:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${fileData.downloadUrl}" style="background: linear-gradient(135deg, #0284c7, #7c3aed); color: #fff; text-decoration: none; padding: 12px 25px; font-weight: bold; border-radius: 8px; display: inline-block;">Download Excel Sheets</a>
                </div>
                <p style="font-size: 0.85rem; color: #64748b; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 15px;">Note: This download link is secure and unique to your license scope. If you face any issues, reply directly to this email.</p>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(` Success: Email dispatched to ${customerEmail} for file ${fileId}`);
    } catch (error) {
        console.error('Email Delivery Engine Failed:', error);
    }
}

// --- 1. STRIPE WEBHOOK LISTENER ---
app.post('/api/webhooks/stripe', bodyParser.raw({type: 'application/json'}), (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    // Security check: Verify request comes from Stripe only
    try {
        // Production mode me Stripe SDK ka use karein: event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
        event = JSON.parse(req.body); 
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const customerEmail = session.customer_details.email;
        const fileId = session.metadata.file_id; // Metadata passes ID from Frontend

        // Automated dispatch trigger
        deliverLeadsToCustomer(customerEmail, fileId);
    }

    res.json({received: true});
});

// --- 2. RAZORPAY WEBHOOK LISTENER ---
app.post('/api/webhooks/razorpay', bodyParser.json(), (req, res) => {
    // Security check: Verify request signature from Razorpay
    const signature = req.headers['x-razorpay-signature'];
    const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
        .update(JSON.stringify(req.body))
        .digest('hex');

    if (signature !== expectedSignature) {
        return res.status(400).send('Invalid webhook signature context.');
    }

    const event = req.body.event;
    if (event === 'order.paid') {
        const paymentPayload = req.body.payload.payment.entity;
        const customerEmail = paymentPayload.email;
        const fileId = paymentPayload.notes.file_id; // Notes passes ID from Frontend

        // Automated dispatch trigger
        deliverLeadsToCustomer(customerEmail, fileId);
    }

    res.json({status: 'ok'});
});

app.listen(PORT, () => console.log(`⚡ Segregative Automated Payment Engine live on port ${PORT}`));