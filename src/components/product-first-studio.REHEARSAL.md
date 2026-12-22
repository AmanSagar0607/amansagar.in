# Product-first studio

Uses stageshow's static-card and craft/framing guidance with the portfolio's own components and real Zappa screenshot. The AI-referral result is an illustration, explicitly labelled sample data, never live traffic.

The pixel landscape, glass, Bio, sound control and desktop widgets remain. Zappa follows the name and role, with four project cards below. The introduction uses a compact Currently building Zappa text action. Hover or keyboard focus reveals a screenshot in a glass preview card; click or tap opens the larger glass sample-result dialog. Compact personal widget controls follow the preview. Only result-bar transforms animate, on interaction. Reduced motion shows the finished result without movement.

## Checks

- TypeScript and targeted ESLint passed.
- The final production build passed with existing lint and article-metadata warnings.
- Browser interactions passed at 1440, 390 and 320 pixels without horizontal page overflow.
- Inspected desktop and phone result screenshots in light and dark mode.
- Verified hover and keyboard-focus previews, opening the demo by clicking the Zappa action, Escape to close, and dialog fit without horizontal overflow at 1440, 390 and 320px.
- The stageshow film gate did not complete because the existing page produced hydration errors and its analytics service returned HTTP 500. This is not a rehearsal pass; no failing content was hidden to force one.
- Inspected the final compact phone preview and the expanded dialog at 320px. The result stays inside the viewport without horizontal overflow.

## Rollback

Previous layout: `11f09c3d23ec8de7062407b7de27304dd6361cba`.

Restore the redesign changes in `src/app/page.tsx`, `src/app/globals.css` and `src/components/portfolio-project-grid.tsx` from that checkpoint, and remove `featured-studio-project.tsx`, `product-first-studio.module.css` and this note to undo the experiment. Preserve any later unrelated changes. No CMS content or settings were modified.
