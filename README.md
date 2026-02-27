# NexAuth — Authentication System

A complete, modern authentication UI built with pure HTML, CSS, and JavaScript.

## Files
- `index.html` — Login & Registration page
- `forgot.html` — Forgot password flow
- `dashboard.html` — Protected dashboard (post-login)
- `styles.css` — Full design system & animations
- `auth.js` — All logic: validation, session, localStorage DB

## Features
- **Sign In** with email & password validation
- **Registration** with password strength meter + rules
- **Forgot Password** two-step flow
- **Protected Dashboard** with session check
- **Rate limiting** — lockout after 5 failed attempts
- **Remember Me** — persists email across sessions
- **Social auth buttons** (Google, GitHub, Apple — demo)
- **Inline field validation** with error messages
- **Password visibility toggle**
- **Animated tabs** with sliding indicator
- **Toast notifications**
- **Shake animation** on login failure
- **Reveal animations** on page load
- **Floating orb backgrounds**
- **Responsive** — mobile-friendly

## Demo Credentials
```
Email:    demo@nexauth.com
Password: Demo@123
```

## How to Use
Open `index.html` in a browser. No server required.

> Note: User data is stored in `localStorage` for demo purposes.
> In production, replace with a real backend + bcrypt + JWT.
