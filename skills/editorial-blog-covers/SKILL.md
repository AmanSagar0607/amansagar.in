---
name: editorial-blog-covers
description: Create paired blog listing thumbnails and in-article hero covers from an article, outline or topic. Use for new posts, refreshed covers or matching artwork for a series.
---

# Editorial blog covers

Read the article and identify its central action. Express it in one concrete visual metaphor. For example, a folder collecting notes across sessions conveys persistent memory. Check existing covers to avoid repeating a motif.

## Choose the deliverables

Default to a pair. If the user requests only a thumbnail or hero, deliver that format. Use the same silhouette and perspective across the pair.

- Listing thumbnail, 960 ? 540. Center one recognizable object on warm ivory. Draw rounded near-black contours, a golden fill and a few white cutouts. Give the object about 75% of the height. Leave typography to the surrounding card.
- Article hero, 1600 ? 900. Use faint graph paper and a single short editorial keyword in vermilion serif type above a larger ink drawing. Leave at least 6% clear at the edges. Use a leader line only when it explains a relationship. Keep the full headline in HTML.
- For a section inside the article, illustrate that section?s mechanism. Use a small sequence or cross-section with at most three short labels. Include a useful text alternative describing the relationship.

## Produce and verify

Create original artwork as editable SVG or generate illustrations and typeset the keyword separately. Supply the finished assets, meaningful filenames based on the slug and a short alt-text recommendation. Use empty alt text for decorative covers immediately beside the same heading. Check actual spelling, small-screen legibility, light and dark surroundings, and clipping at 300 and 600 pixels wide.

In this portfolio, add a slug and a distinct drawing to src/components/writing-cover.tsx for automatic paired covers. Check for an existing image override first. Preserve author uploads unless explicitly replacing them. Preview /blog and /blog/<slug> at phone and desktop widths. Confirm that the thumbnail and hero share their subject and the reading controls stay usable.
