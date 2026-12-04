'use strict';

const nodemailer = require('nodemailer');
const config = require('../config/env');

const isConfigured = () => Boolean(config.smtp.host && config.smtp.fromEmail);

let transporter;
const getTransporter = () => {
    transporter ||= nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.secure,
        auth: config.smtp.user ? {user: config.smtp.user, pass: config.smtp.pass} : undefined,
    });
    return transporter;
};

const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[c]);

/** Messages "sent" while NODE_ENV=test, so tests can read codes without SMTP. */
const outbox = [];

/**
 * Sends an email. Returns true if it was handed to the SMTP server.
 * Without SMTP the message is not delivered; outside production `devLog` (if given) is printed to
 * the server console so development works with no mail server. The email body itself is never
 * logged: each caller decides what is safe to print, and messages holding a secret leave it out.
 */
async function send({to, subject, text, html, devLog}) {
    if (config.isTest) {
        outbox.push({to, subject, text});
        return true;
    }
    if (!isConfigured()) {
        if (config.isProduction) console.warn(`SMTP is not configured; email "${subject}" to ${to} was not sent.`);
        else console.log(`\n[dev email] To: ${to}\n[dev email] ${subject}\n${devLog || '(body not logged)'}\n`);
        return false;
    }
    try {
        await getTransporter().sendMail({
            from: `"${config.smtp.fromName}" <${config.smtp.fromEmail}>`,
            to,
            subject,
            text,
            html,
        });
        return true;
    } catch (err) {
        console.error('Failed to send email:', err.message);
        return false;
    }
}

const PURPOSE_COPY = {
    EMAIL_VERIFICATION: {
        subject: 'Verify your RetailTrack email',
        eyebrow: 'EMAIL VERIFICATION',
        title: 'Confirm your email address',
        intro: 'Use the secure verification code below to confirm your RetailTrack email address.',
    },
    PASSWORD_RESET: {
        subject: 'Your RetailTrack password reset code',
        eyebrow: 'PASSWORD RESET',
        title: 'Reset your password',
        intro: 'Use the secure code below to continue resetting your RetailTrack password.',
    },
};

const emailShell = ({preheader, eyebrow, title, name, body, code, note}) => {
    const safeName = escapeHtml(name || 'there');
    const codeBlock = code ? `<div style="margin:28px 0;text-align:center"><div style="display:inline-block;padding:16px 24px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;color:#0f172a;font-size:30px;font-weight:800;letter-spacing:8px;line-height:1.1">${escapeHtml(code)}</div></div>` : '';
    return `<!doctype html>
<html lang="en">
<head>
<meta name="x-apple-disable-message-reformatting">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;background:#eef2f7;color:#172033;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</div>
<table role="presentation" style="width:100%;border-collapse:collapse;background:#eef2f7">
<tr>
<td style="padding:32px 14px;text-align:center">
<table role="presentation" style="width:100%;border-collapse:collapse;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dbe3ee;border-radius:18px;overflow:hidden;text-align:left">
<tr>
<td style="padding:26px 32px;background:linear-gradient(135deg,#172554,#2563eb);color:#ffffff">
<div style="font-size:23px;font-weight:800;letter-spacing:-.4px">Retail<span style="color:#93c5fd">Track</span>
</div>
<div style="margin-top:6px;color:#dbeafe;font-size:12px">Secure inventory operations</div>
</td>
</tr>
<tr>
<td style="padding:34px 32px 30px">
<div style="color:#2563eb;font-size:11px;font-weight:800;letter-spacing:1.4px">${escapeHtml(eyebrow)}</div>
<h1 style="margin:10px 0 14px;color:#111827;font-size:28px;line-height:1.2;letter-spacing:-.6px">${escapeHtml(title)}</h1>
<p style="margin:0 0 18px;font-size:16px;line-height:1.6">Hello ${safeName},</p>
<p style="margin:0;color:#526174;font-size:15px;line-height:1.7">${body}</p>${codeBlock}<p style="margin:0;color:#526174;font-size:14px;line-height:1.7">${note}</p>
</td>
</tr>
<tr>
<td style="padding:20px 32px;background:#f8fafc;border-top:1px solid #e5eaf1;color:#718096;font-size:12px;line-height:1.6">If you did not request this message, you can safely ignore it. Please do not share verification codes or passwords with anyone.<br>
<br>
<strong style="color:#334155">RetailTrack</strong> · Inventory Management System</td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
};

function sendOtp({to, name, code, purpose}) {
    const copy = PURPOSE_COPY[purpose];
    const minutes = config.otp.expiryMinutes;
    const text = `RetailTrack - ${copy.title}\n\nHello ${name},\n\n${copy.intro}\n\nYour code: ${code}\n\nThis code expires in ${minutes} minutes. If you did not request this message, you can ignore it.`;
    const html = emailShell({
        preheader: `${copy.title} - your code expires in ${minutes} minutes.`,
        eyebrow: copy.eyebrow,
        title: copy.title,
        name,
        body: copy.intro,
        code,
        note: `This code expires in ${minutes} minutes. It can be used once.`,
    });
    return send({to, subject: copy.subject, text, html, devLog: text});
}

function sendCriticalStockAlert({to, product, storeName = 'RetailTrack'}) {
    const subject = `Critical stock alert: ${product.name}`;
    const text = `${storeName} - critical stock alert\n\n${product.name} (${product.sku}) is at ${product.stock} units.\nMinimum stock: ${product.minStock} units.\n\nReview inventory and create a purchase order if required.`;
    const html = emailShell({
        preheader: `${product.name} needs immediate stock attention.`,
        eyebrow: 'CRITICAL STOCK ALERT',
        title: 'Immediate stock attention needed',
        name: 'Store team',
        body: `<strong style="color:#b42318">${escapeHtml(product.name)}</strong> (${escapeHtml(product.sku)}) is below its minimum stock level.`,
        code: `${product.stock} units`,
        note: `Minimum stock: <strong style="color:#172033">${product.minStock} units</strong>. Review Inventory and create a purchase order if required.`,
    });
    return send({to, subject, text, html, devLog: text});
}

function sendWelcome({to, name, temporaryPassword}) {
    const text = `RetailTrack - your account is ready\n\nHello ${name},\n\nAn account was created for you on RetailTrack.\nEmail: ${to}\nTemporary password: ${temporaryPassword}\n\nSign in and change your password from Settings.`;
    const html = emailShell({
        preheader: 'Your RetailTrack account is ready.',
        eyebrow: 'WELCOME TO RETAILTRACK',
        title: 'Your account is ready',
        name,
        body: `An administrator created a RetailTrack account for you. Your sign-in email is <strong style="color:#172033">${escapeHtml(to)}</strong>.`,
        code: temporaryPassword,
        note: 'This is a temporary password. Sign in and change it immediately from Settings.',
    });
    // The password is not logged: when no email is sent, the API returns it to the admin instead.
    const devLog = `Hello ${name},\n\nAn account was created for you on RetailTrack.\nEmail: ${to}\nTemporary password: (not logged; shown to the admin who created the account)`;
    return send({to, subject: 'Your RetailTrack account is ready', text, html, devLog});
}

module.exports = {isConfigured, sendOtp, sendWelcome, sendCriticalStockAlert, outbox};