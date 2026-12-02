# ADR Site - Quick Start Guide

## 🚀 Getting Started

### Step 1: Open the Site
Navigate to `adr/index.html` in your web browser. The site loads immediately with sample decisions.

### Step 2: Explore Sample Decisions
Three sample ADRs are pre-loaded to show you the format and functionality:
- NHS UK Frontend Library adoption
- Patient-scoped API architecture
- Microservices vs Monolithic decision (Proposed status)

Click anywhere on a card to see the full decision details.

### Step 3: Create Your First Decision
1. Click the **+ New Decision** button (top right)
2. Fill in the form:
   - **Title** — What's the core decision?
   - **Status** — Choose: Proposed, Accepted, Deprecated, or Superseded
   - **Date** — When was this decided?
   - **Context** — What problem are we solving?
   - **Options Considered** — What alternatives did we evaluate? (one per line)
   - **Decision** — What did we choose and why?
   - **Positive Impacts** — What are the benefits? (optional, one per line)
   - **Negative Impacts** — What are the trade-offs? (optional, one per line)
   - **Follow-up Actions** — What needs to be done next? (optional, one per line)

3. Click **Save Decision** — Your decision appears immediately in the grid

## 📋 Decision Statuses

| Status | Meaning | Use When |
|--------|---------|----------|
| 🟣 Proposed | Under consideration | Evaluating options, not yet decided |
| 🟢 Accepted | Agreed and in effect | Decision is finalized and implemented |
| 🟠 Deprecated | No longer used | Still relevant for historical context |
| 🔴 Superseded | Replaced by another | Use when a newer decision replaces this one |

## 🎨 Design Features

**Color-Coded Status Badges**
- Quick visual scan of decision status across all cards

**Expandable Cards**
- Full details visible by default
- Color scheme follows DHCW Design System V2
- Hover effects for interactivity

**Responsive Layout**
- Adapts from 3+ columns (desktop) → 1 column (mobile)
- Readable on any device

## 💾 Data Storage

Decisions are saved automatically to your browser's **local storage** (no server needed).

**ℹ️ Important:** Data persists only on this device/browser. If you clear browser data, decisions will be lost. Consider exporting regularly.

### Export Decisions
1. Open Browser DevTools (F12)
2. Go to **Application** → **Local Storage** → **Local File** (or your domain)
3. Find the key: `adr_decisions`
4. Copy the JSON value and save to a file for backup

### Import Decisions
1. Create a JSON file with your decisions
2. Open DevTools
3. Go to **Local Storage**
4. Paste the JSON value into the `adr_decisions` key

## ✏️ Editing & Deleting

**Edit a Decision**
1. Click the **Edit** button on any card
2. Update the form fields
3. Click **Save Decision**

**Delete a Decision**
1. Click the **🗑️** button on the card footer
2. Confirm deletion

## 🖨️ Print/Export to PDF

Print decisions to PDF for archival or sharing:

1. Use your browser's Print function (Ctrl+P / Cmd+P)
2. Select "Save as PDF"
3. Adjust settings and save

The print layout hides edit buttons and displays full decision details.

## 📱 Mobile Usage

The site works on phones and tablets:
- Cards stack vertically
- Forms are mobile-optimized
- Touch-friendly buttons and controls
- Readable font sizes

## 🔑 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Esc | Close any modal dialog |

## 💡 Tips & Best Practices

✅ **Keep titles concise** (5-10 words)  
✅ **Explain the problem context** — Help future readers understand why this decision mattered  
✅ **Document trade-offs** — List both positives and negatives  
✅ **Link related decisions** — Mention related ADRs in the decision text  
✅ **Review status regularly** — Mark decisions as Deprecated/Superseded when they change  
✅ **Archive history** — Keep decisions for audit trails, even when superseded  

## 🎯 Example: Good Decision Record

**Title:** Adopt JWT for API Authentication

**Status:** Accepted

**Date:** 2024-11-15

**Context:** Choose Pharmacy API needs stateless authentication that scales across multiple pharmacy locations without shared session storage.

**Options Considered:**
- Session-based (server-side sessions)
- JWT tokens (stateless)
- OAuth 2.0 (delegated authentication)

**Decision:** We chose JWT tokens for stateless authentication. Each token is signed and contains user/pharmacy context, allowing independent API servers to validate without central session store.

**Positive Impacts:**
- Stateless design enables horizontal scaling
- Reduced database queries for auth validation
- Works across multiple pharmacy locations
- Industry standard with mature libraries

**Negative Impacts:**
- Token revocation is delayed (until expiry)
- Larger request headers than session cookies
- Requires secure key management

**Follow-up Actions:**
- Implement token refresh strategy for shorter expiry times
- Set up centralized key rotation
- Add audit logging for token creation/usage

## ❓ Troubleshooting

**Q: My decisions disappeared!**  
A: Check if you accidentally cleared browser data/cache. Decisions are stored in localStorage only. Use DevTools to verify the data exists.

**Q: Can I share decisions with the team?**  
A: Export the JSON data and send to teammates, or they can manually add decisions to their local copy.

**Q: Can I add this to a git repository?**  
A: Yes! Export decisions as JSON and commit to version control. You could automate this with a script.

## 📚 Learn More

- [Full ADR Documentation](./README.md)
- [Architecture Decision Records (Original Format)](https://adr.github.io/)
- [DHCW Design System V2](https://www.figma.com/design/RplwUuFizhzeH1ng7M0SMO/DHCW-Design-System-V2)
- [Choose Pharmacy Roadmap](https://dhcw-digital-health-and-care-wales.github.io/ChoosePharmacy-Roadmap/?lang=en)

---

**Ready to get started?** Open `adr/index.html` and create your first decision! 🎉
