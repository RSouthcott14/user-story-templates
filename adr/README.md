# Architecture Decision Records (ADR)

A web-based decision logging system for tracking architectural and technical decisions for the **Choose Pharmacy NextGen** platform.

## Overview

This ADR site provides a structured, visual interface for documenting and managing architecture decisions. Each decision follows a consistent format, making it easy to understand the context, options considered, and rationale behind key technical choices.

## Features

✅ **Card-Based Interface** — Visual grid layout with expandable decision details  
✅ **DHCW Design System** — Styled according to NHS Wales Digital and Choose Pharmacy standards  
✅ **Status Tracking** — Proposed, Accepted, Deprecated, or Superseded  
✅ **Local Storage** — Decisions persist in browser localStorage  
✅ **Responsive Design** — Works on desktop, tablet, and mobile devices  
✅ **Print-Friendly** — Export decisions by printing to PDF  
✅ **Accessibility** — WCAG 2.1 AA compliant  

## Decision Template

Each decision record includes:

| Field | Purpose |
|-------|---------|
| **Title** | Brief, descriptive name of the decision |
| **Status** | Proposed, Accepted, Deprecated, or Superseded |
| **Date** | When the decision was made |
| **Context** | The problem or challenge being addressed |
| **Options Considered** | Alternative approaches evaluated |
| **Decision** | What was chosen and why |
| **Positive Impacts** | Benefits and advantages |
| **Negative Impacts** | Trade-offs and drawbacks |
| **Follow-up Actions** | Next steps, mitigations, or related work |

## Usage

### Opening the Site

1. Open `adr/index.html` in a web browser
2. The page loads with sample decisions to demonstrate functionality

### Adding a Decision

1. Click the **+ New Decision** button
2. Fill in all required fields (marked with *)
3. Click **Save Decision**
4. The new decision appears in the grid

### Editing a Decision

1. Click the **Edit** button on any decision card
2. Update the fields as needed
3. Click **Save Decision**

### Deleting a Decision

1. Click the **🗑️** button on the decision card footer
2. Confirm deletion

### Expanding/Collapsing Details

Decision cards display all information in an expanded state by default. The expandable design allows for compact viewing when needed.

## Data Storage

Decisions are stored in browser localStorage under the key `adr_decisions`. To export:

1. Open browser DevTools (F12)
2. Go to Application → Local Storage
3. Find `adr_decisions`
4. Copy the JSON data

To import decisions or back them up, you can manually update localStorage or export the JSON.

## Status Badges

Each decision displays a color-coded status badge:

- 🟣 **Proposed** — Under consideration, not yet finalized
- 🟢 **Accepted** — Agreed upon and implemented or in progress
- 🟠 **Deprecated** — No longer used; replaced by another decision
- 🔴 **Superseded** — Replaced by a newer decision

## Design System

The ADR site uses the **DHCW Design System V2** color palette and patterns:

- **Primary Color:** #0066cc (NHS Blue)
- **Accent Colors:** Success (#00a651), Warning (#f47b20), Error (#d61c1c)
- **Typography:** System fonts (Segoe UI, Roboto, etc.)
- **Spacing:** Consistent 8px grid system
- **Components:** Buttons, forms, cards, modals following DHCW conventions

For more details, see the [DHCW Design System Figma](https://www.figma.com/design/RplwUuFizhzeH1ng7M0SMO/DHCW-Design-System-V2).

## Browser Compatibility

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility

The ADR site meets WCAG 2.1 AA standards:

- ✅ Semantic HTML structure
- ✅ Keyboard navigation support
- ✅ Screen reader compatible labels and hints
- ✅ Color contrast ratios meet AA standards
- ✅ Focus indicators visible
- ✅ Form validation with descriptive error messages

## Files

```
adr/
├── index.html      # HTML structure and form
├── styles.css      # DHCW Design System styling
├── app.js          # JavaScript application logic
└── README.md       # This file
```

## Development

### Customization

**Add custom CSS:** Modify `styles.css` to change colors, fonts, or layout  
**Extend functionality:** Edit `app.js` to add new features (export, search, filtering)  
**Change form fields:** Update the form in `index.html` and corresponding handlers in `app.js`

### Sample Decisions

The app includes three sample decisions by default to demonstrate the interface. Clear localStorage to start fresh:

```javascript
localStorage.removeItem('adr_decisions');
```

## Best Practices

1. **Keep titles concise** — 5-10 words describing the core decision
2. **Document context clearly** — Help future readers understand the problem
3. **Consider trade-offs** — Always list both positive and negative impacts
4. **Link related decisions** — Mention related ADRs in the decision text
5. **Review and update status** — Mark decisions as Deprecated or Superseded when they change
6. **Archive old decisions** — Keep the system clean by marking obsolete records

## Related Resources

- [Choose Pharmacy Roadmap](https://dhcw-digital-health-and-care-wales.github.io/ChoosePharmacy-Roadmap/?lang=en)
- [DHCW Design System V2](https://www.figma.com/design/RplwUuFizhzeH1ng7M0SMO/DHCW-Design-System-V2)
- [Architecture Decision Records (ADR)](https://adr.github.io/) — Original ADR format reference
- [Choose Pharmacy NextGen Repository](https://dev.azure.com/NHS-Wales-Digital/Choose%20Pharmacy%20NextGen)

## License

This ADR site is part of the Choose Pharmacy NextGen project and follows the same license as the main repository.

---

**Last Updated:** December 2024  
**Maintainer:** Choose Pharmacy NextGen Team
