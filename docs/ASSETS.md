# Visual assets

See [production polish](PRODUCTION_POLISH.md#push-and-icon-behavior) for versioned icons and favicon/PWA cache behavior.

Production uses `https://intimayucare.com`. The approved Logo B and hero are deployed through the built Worker assets; see the [Phase 2 release record](PHASE_2_REDESIGN.md) for the actual deployment and smoke receipt.

The Phase 2 editorial homepage still life was generated in the approved Figma design. Its original raster was exported and converted locally into responsive WebP and AVIF assets (600 and 1100 pixels wide). It depicts a ceramic vessel, greenery and sage linen; it contains no patient or doctor imagery.

The approved Logo B monogram is the original 160×160 SVG export from Figma node `1:9`, saved as `frontend/public/brand-mark.svg`. The website wordmark uses DM Serif Display, and the square `icon.svg`, 192px and 512px PNGs preserve the exported vector on an ivory background. Dark surfaces use a light presentation of the same mark. The favicon, Apple touch icon, PWA and social preview use local assets. Interface icons remain from Lucide.

Inter, DM Serif Display and Noto Sans Devanagari are locally served through Fontsource packages, with their licenses. The patient sign-in button retains Google's published color mark and Google Sans with localized text. [Google brand specifications](https://developers.google.com/identity/branding-guidelines)

Doctor photos remain configured by the clinic through the existing editor. The redesign does not replace actual doctor photographs or modify saved clinic data.
