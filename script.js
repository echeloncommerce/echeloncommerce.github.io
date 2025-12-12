/*
 * Echelon Labs ultra‑premium script
 *
 * Handles interactive behaviour across the site including:
 *   - Mobile navigation toggle
 *   - Dark/light theme switching with localStorage persistence
 *   - Intersection Observer to reveal elements with the `.slide-up` class
 *   - Parallax background motion on hero and tier heroes
 *   - PayPal purchase flows for tier pages with expiring download links
 */

/*
 * Enhanced site functionality with dynamic quotes and client-side download generation.
 */

// Base64‑encoded script payloads for each tier. Replace the strings below with
// your actual encoded Python scripts when ready. These will be decoded on
// demand after a successful purchase to provide the full script as a download.
const BASE64_FILES = {
    'lite-download': 'IiIiCkViYXkgZGVhbHMgZ2FtaW5nIHNjcmlwdCBwbGFjZWhvbGRlcgotLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tCgpUaGlzIHBsYWNlaG9sZGVyIGZpbGUgcmVwcmVzZW50cyB0aGUgZG93bmxvYWRhYmxlIHNjcmlwdCBmb3IgRWNoZWxvbiBMYWJzIHRpZXJzLgpSZXBsYWNlIHRoaXMgZmlsZSB3aXRoIHlvdXIgYWN0dWFsIHNjcmFwaW5nIHNjcmlwdCB3aGVuIGRlcGxveWluZyB0aGUgc2l0ZS4KVGhlIGRvd25sb2FkIGxpbmtzIG9uIHRoZSB0aWVyIHBhZ2VzIHBvaW50IGhlcmUuCgpVc2FnZToKICAgIHB5dGhvbiBlYmF5ZGVhbHNfZ2FtaW5nLnB5CgpDdXJyZW50bHksIHRoaXMgZmlsZSBzaW1wbHkgcHJpbnRzIGEgbWVzc2FnZSBhbmQgZXhpdHMuCiIiIgoKZGVmIG1haW4oKToKICAgIHByaW50KCJUaGlzIGlzIGEgcGxhY2Vob2xkZXIgZm9yIHRoZSBhY3R1YWwgRWJheSBkZWFscyBnYW1pbmcgc2NyaXB0LiIpCiAgICBwcmludCgiUmVwbGFjZSB0aGUgY29udGVudHMgb2YgZG93bmxvYWRzL2ViYXlkZWFsc19nYW1pbmcucHkgd2l0aCB5b3VyIHJlYWwgc2NyaXB0LiIpCgoKaWYgX19uYW1lX18gPT0gIl9fbWFpbl9fIjoKICAgIG1haW4oKQ==',
    'core-download': 'IiIiCkViYXkgZGVhbHMgZ2FtaW5nIHNjcmlwdCBwbGFjZWhvbGRlcgotLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tCgpUaGlzIHBsYWNlaG9sZGVyIGZpbGUgcmVwcmVzZW50cyB0aGUgZG93bmxvYWRhYmxlIHNjcmlwdCBmb3IgRWNoZWxvbiBMYWJzIHRpZXJzLgpSZXBsYWNlIHRoaXMgZmlsZSB3aXRoIHlvdXIgYWN0dWFsIHNjcmFwaW5nIHNjcmlwdCB3aGVuIGRlcGxveWluZyB0aGUgc2l0ZS4KVGhlIGRvd25sb2FkIGxpbmtzIG9uIHRoZSB0aWVyIHBhZ2VzIHBvaW50IGhlcmUuCgpVc2FnZToKICAgIHB5dGhvbiBlYmF5ZGVhbHNfZ2FtaW5nLnB5CgpDdXJyZW50bHksIHRoaXMgZmlsZSBzaW1wbHkgcHJpbnRzIGEgbWVzc2FnZSBhbmQgZXhpdHMuCiIiIgoKZGVmIG1haW4oKToKICAgIHByaW50KCJUaGlzIGlzIGEgcGxhY2Vob2xkZXIgZm9yIHRoZSBhY3R1YWwgRWJheSBkZWFscyBnYW1pbmcgc2NyaXB0LiIpCiAgICBwcmludCgiUmVwbGFjZSB0aGUgY29udGVudHMgb2YgZG93bmxvYWRzL2ViYXlkZWFsc19nYW1pbmcucHkgd2l0aCB5b3VyIHJlYWwgc2NyaXB0LiIpCgoKaWYgX19uYW1lX18gPT0gIl9fbWFpbl9fIjoKICAgIG1haW4oKQ==',
    'pro-download': 'IiIiCkViYXkgZGVhbHMgZ2FtaW5nIHNjcmlwdCBwbGFjZWhvbGRlcgotLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tCgpUaGlzIHBsYWNlaG9sZGVyIGZpbGUgcmVwcmVzZW50cyB0aGUgZG93bmxvYWRhYmxlIHNjcmlwdCBmb3IgRWNoZWxvbiBMYWJzIHRpZXJzLgpSZXBsYWNlIHRoaXMgZmlsZSB3aXRoIHlvdXIgYWN0dWFsIHNjcmFwaW5nIHNjcmlwdCB3aGVuIGRlcGxveWluZyB0aGUgc2l0ZS4KVGhlIGRvd25sb2FkIGxpbmtzIG9uIHRoZSB0aWVyIHBhZ2VzIHBvaW50IGhlcmUuCgpVc2FnZToKICAgIHB5dGhvbiBlYmF5ZGVhbHNfZ2FtaW5nLnB5CgpDdXJyZW50bHksIHRoaXMgZmlsZSBzaW1wbHkgcHJpbnRzIGEgbWVzc2FnZSBhbmQgZXhpdHMuCiIiIgoKZGVmIG1haW4oKToKICAgIHByaW50KCJUaGlzIGlzIGEgcGxhY2Vob2xkZXIgZm9yIHRoZSBhY3R1YWwgRWJheSBkZWFscyBnYW1pbmcgc2NyaXB0LiIpCiAgICBwcmludCgiUmVwbGFjZSB0aGUgY29udGVudHMgb2YgZG93bmxvYWRzL2ViYXlkZWFsc19nYW1pbmcucHkgd2l0aCB5b3VyIHJlYWwgc2NyaXB0LiIpCgoKaWYgX19uYW1lX18gPT0gIl9fbWFpbl9fIjoKICAgIG1haW4oKQ==',
    'x-download': 'IiIiCkViYXkgZGVhbHMgZ2FtaW5nIHNjcmlwdCBwbGFjZWhvbGRlcgotLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tCgpUaGlzIHBsYWNlaG9sZGVyIGZpbGUgcmVwcmVzZW50cyB0aGUgZG93bmxvYWRhYmxlIHNjcmlwdCBmb3IgRWNoZWxvbiBMYWJzIHRpZXJzLgpSZXBsYWNlIHRoaXMgZmlsZSB3aXRoIHlvdXIgYWN0dWFsIHNjcmFwaW5nIHNjcmlwdCB3aGVuIGRlcGxveWluZyB0aGUgc2l0ZS4KVGhlIGRvd25sb2FkIGxpbmtzIG9uIHRoZSB0aWVyIHBhZ2VzIHBvaW50IGhlcmUuCgpVc2FnZToKICAgIHB5dGhvbiBlYmF5ZGVhbHNfZ2FtaW5nLnB5CgpDdXJyZW50bHksIHRoaXMgZmlsZSBzaW1wbHkgcHJpbnRzIGEgbWVzc2FnZSBhbmQgZXhpdHMuCiIiIgoKZGVmIG1haW4oKToKICAgIHByaW50KCJUaGlzIGlzIGEgcGxhY2Vob2xkZXIgZm9yIHRoZSBhY3R1YWwgRWJheSBkZWFscyBnYW1pbmcgc2NyaXB0LiIpCiAgICBwcmludCgiUmVwbGFjZSB0aGUgY29udGVudHMgb2YgZG93bmxvYWRzL2ViYXlkZWFsc19nYW1pbmcucHkgd2l0aCB5b3VyIHJlYWwgc2NyaXB0LiIpCgoKaWYgX19uYW1lX18gPT0gIl9fbWFpbl9fIjoKICAgIG1haW4oKQ=='
};

// Helper to convert base64 to Blob
function b64toBlob(b64Data, contentType = 'text/x-python') {
    const byteCharacters = atob(b64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: contentType });
}

// Generate a temporary download link for a given downloadId
function generateDownloadLink(downloadId) {
    const b64 = BASE64_FILES[downloadId];
    if (!b64) return;
    const blob = b64toBlob(b64);
    const url = URL.createObjectURL(blob);
    const link = document.getElementById(downloadId);
    if (link) {
        link.href = url;
        link.download = 'ebaydeals_gaming.py';
        link.classList.remove('hidden');
        // Expire link after 5 minutes
        setTimeout(() => {
            URL.revokeObjectURL(url);
            link.textContent = 'Download expired';
            link.href = '#';
            link.classList.add('expired');
        }, 5 * 60 * 1000);
    }
}

// Quotes used for psychological/ROI hooks on the hero section
const QUOTES = [
    'Most resellers find that even one good deal often covers the cost of the tool.',
    'With typical margins, a single solid find can pay for your purchase.',
    "If you're already buying profitable items, the script can often pay for itself quickly.",
    'It doesn’t take many wins to break even — that’s why tools like this scale with your success.'
];

document.addEventListener('DOMContentLoaded', () => {
    // Navigation toggle logic
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('open');
        });
        // Close navigation when a link is clicked (mobile)
        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navLinks.classList.remove('open');
            });
        });
    }

    // Theme toggle logic
    const themeToggle = document.querySelector('.theme-toggle');
    const body = document.body;
    const savedTheme = localStorage.getItem('echelonTheme');
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
        if (themeToggle) themeToggle.innerHTML = '☀️';
    }
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('light-mode');
            const isLight = body.classList.contains('light-mode');
            localStorage.setItem('echelonTheme', isLight ? 'light' : 'dark');
            themeToggle.innerHTML = isLight ? '☀️' : '🌙';
        });
    }

    // Intersection Observer for slide-up animations
    const slideElements = document.querySelectorAll('.slide-up');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    slideElements.forEach((el) => observer.observe(el));

    // Parallax effect on hero backgrounds
    const heroes = document.querySelectorAll('.hero, .tier-hero');
    const parallax = () => {
        heroes.forEach((hero) => {
            const rect = hero.getBoundingClientRect();
            const speed = 0.3;
            hero.style.backgroundPosition = `center ${rect.top * speed}px`;
        });
    };
    window.addEventListener('scroll', parallax);
    parallax();

    // Rotate psychological ROI quotes on the hero section
    const quoteEl = document.getElementById('quote');
    if (quoteEl) {
        let quoteIndex = 0;
        // Set initial quote
        quoteEl.textContent = QUOTES[quoteIndex];
        // Cycle quotes every 5 seconds
        setInterval(() => {
            quoteIndex = (quoteIndex + 1) % QUOTES.length;
            quoteEl.textContent = QUOTES[quoteIndex];
        }, 5000);
    }

    // PayPal integration: called on pages that define .paypal-button-container
    const PAYPAL_CLIENT_ID = 'AYEZF6uotihMUsRcGRpFFCHBpmeXPzgaCFOWxb_wvy0bk3Uo';
    const buttonContainers = document.querySelectorAll('[data-paypal-price]');
    if (buttonContainers.length > 0) {
        // Load PayPal SDK only if necessary
        const script = document.createElement('script');
        script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&currency=GBP`;
        script.onload = () => {
            buttonContainers.forEach((container) => {
                const price = parseFloat(container.getAttribute('data-paypal-price'));
                const downloadId = container.getAttribute('data-download-id');
                paypal.Buttons({
                    style: {
                        layout: 'vertical',
                        color: 'gold',
                        shape: 'pill',
                        label: 'paypal'
                    },
                    createOrder: (data, actions) => {
                        return actions.order.create({
                            purchase_units: [{ amount: { value: price.toFixed(2) } }]
                        });
                    },
                    onApprove: (data, actions) => {
                        return actions.order.capture().then(() => {
                            // Generate the actual download link for this tier
                            generateDownloadLink(downloadId);
                            // Reveal download link and set expiry timer
                            const link = document.getElementById(downloadId);
                            if (link) {
                                link.classList.remove('hidden');
                                // Set expiry after 5 minutes
                                const expiryMs = 5 * 60 * 1000;
                                setTimeout(() => {
                                    link.textContent = 'Download expired';
                                    link.href = '#';
                                    link.classList.add('expired');
                                }, expiryMs);
                            }
                        });
                    }
                }).render(container);
            });
        };
        document.body.appendChild(script);
    }
});