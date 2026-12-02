// Solid surfaces and DOM decorations keep editable SVG and PDF output in sync.
// Colour rules never choose product counts, columns or font sizes.
export const catalogColorStylesCSS = `
.cover-color-block,.cover-color-disc{display:none;position:absolute;pointer-events:none}
.sheet:not([data-color-style="classic"])[data-color-style]{--line:var(--accent-line)}
.sheet:not([data-color-style="classic"]) .product-link a{color:var(--accent-ink)}
.sheet:not([data-color-style="classic"]) .section-band h2{overflow-wrap:anywhere}
.sheet:not([data-color-style="classic"]) .code strong{color:var(--accent-ink)}
.sheet:not([data-color-style="classic"]) .visual img{mix-blend-mode:normal;background:white}
.sheet:not([data-color-style="classic"]) .spec:nth-child(even){background:var(--accent-wash)}
.sheet:not([data-color-style="classic"]) .spec{padding-left:1.5mm;padding-right:1.5mm;border-color:var(--accent-line)}
.sheet:not([data-color-style="classic"]) .toc-row{padding-left:3mm;padding-right:3mm;border-left:1.5mm solid var(--accent);background:var(--accent-wash);margin-bottom:2mm}
.sheet:not([data-color-style="classic"]) .toc-row b{color:var(--accent-ink)}

/* Bands: airy pages with clearly coloured section navigation. */
.sheet[data-color-style="bands"] .page-head{border-top:2mm solid var(--accent)}
.sheet[data-color-style="bands"] .section-band{background:var(--accent);color:var(--on-accent);padding:2mm 4mm;border:0}
.sheet[data-color-style="bands"] .card-heading{border-left:1.3mm solid var(--accent);padding-left:3mm}
.sheet[data-color-style="bands"] .module-heading{background:var(--accent);color:var(--on-accent);padding:3mm 4mm;border:0}
.sheet[data-color-style="bands"] .module-heading p{color:inherit}
body[data-adaptive] .sheet[data-color-style="bands"] .visual{background:var(--accent-wash)}
.sheet[data-color-style="bands"].divider{background:var(--accent);color:var(--on-accent);border-bottom:12mm solid var(--secondary)}
.sheet[data-color-style="bands"].divider .ordinal{color:inherit}
.sheet[data-color-style="bands"].divider footer{color:inherit;border-color:currentColor}
.sheet[data-color-style="bands"].back{background:var(--accent-wash);border-top-color:var(--accent)}

/* Cards: tinted paper, white product islands and a solid title area. */
.sheet[data-color-style="cards"]:not(.cover):not(.divider){background:var(--accent-soft)}
.sheet[data-color-style="cards"] .card{background:white;border:0;border-radius:3mm;padding:3mm}
body[data-adaptive] .sheet[data-color-style="cards"] .card-heading{background:var(--accent);color:var(--on-accent);padding:3mm;margin-bottom:2.5mm;border-radius:1.5mm}
.sheet[data-color-style="cards"] .card-heading .code,.sheet[data-color-style="cards"] .card-heading .code strong{color:inherit}
body[data-adaptive] .sheet[data-color-style="cards"] .visual{background:white;padding:1mm}
.sheet[data-color-style="cards"] .module-heading{border-bottom:1mm solid var(--accent);padding-left:2mm;color:var(--accent-ink)}
.sheet[data-color-style="cards"] .section-band{border-bottom:1mm solid var(--accent);color:var(--accent-ink)}
.sheet[data-color-style="cards"].divider{background:var(--accent-soft);color:var(--accent-ink);border-left:12mm solid var(--accent)}
.sheet[data-color-style="cards"].divider .ordinal{color:var(--accent-ink)}
.sheet[data-color-style="cards"].divider footer{color:var(--accent-ink);border-color:var(--accent-line)}

/* Editorial: a vertical spine, quiet masthead and framed photographs. */
.sheet[data-color-style="editorial"]:not(.cover){border-left:5mm solid var(--accent);padding-left:8mm}
.sheet[data-color-style="editorial"] .page-head{border-top:0;border-bottom:1mm solid var(--secondary);color:var(--accent-ink)}
.sheet[data-color-style="editorial"] .section-band{border:0;color:var(--accent-ink)}
.sheet[data-color-style="editorial"] .card{border-bottom:.8mm solid var(--secondary)}
.sheet[data-color-style="editorial"] .card-heading h2{color:var(--accent-ink)}
.sheet[data-color-style="editorial"] .code{border-left:1mm solid var(--secondary);padding-left:2mm}
body[data-adaptive] .sheet[data-color-style="editorial"] .visual{background:var(--accent-soft);border-radius:0;border-bottom:2mm solid var(--secondary);padding:4mm}
.sheet[data-color-style="editorial"] .module-heading{border-bottom:1mm solid var(--secondary);color:var(--accent-ink)}
.sheet[data-color-style="editorial"].divider{background:var(--accent-ink);color:white;border-left-width:12mm}
.sheet[data-color-style="editorial"].divider .ordinal{color:white}
.sheet[data-color-style="editorial"].divider footer{color:white;border-color:currentColor}
.sheet[data-color-style="editorial"].back{background:var(--accent-wash);border-top:0}

/* Duotone: primary frames and secondary product-code labels. */
.sheet[data-color-style="duotone"] .page-head{background:var(--accent);color:var(--on-accent);border:0;padding:3mm;height:11mm}
.sheet[data-color-style="duotone"] .page-head span{color:inherit}
.sheet[data-color-style="duotone"] .section-band{border-bottom:1mm solid var(--secondary);color:var(--accent-ink)}
.sheet[data-color-style="duotone"] .card{border:.35mm solid var(--accent-line);border-top:2mm solid var(--accent);padding:3mm;border-radius:0}
.sheet[data-color-style="duotone"] .code{background:var(--secondary);color:var(--on-secondary);padding:1mm 2mm;border-radius:1mm;width:fit-content;max-width:100%}
.sheet[data-color-style="duotone"] .code strong{color:inherit}
body[data-adaptive] .sheet[data-color-style="duotone"] .visual{background:var(--secondary-soft);border-radius:2mm}
.sheet[data-color-style="duotone"] .module-heading{border-left:2mm solid var(--secondary);border-bottom:0;background:var(--accent-soft);padding:3mm;color:var(--accent-ink)}
.sheet[data-color-style="duotone"].divider{background:var(--accent);color:var(--on-accent);border-top:18mm solid var(--secondary)}
.sheet[data-color-style="duotone"].divider .ordinal{color:inherit}
.sheet[data-color-style="duotone"].divider footer{color:inherit;border-color:currentColor}
.sheet[data-color-style="duotone"].back{border-top:12mm solid var(--secondary);background:var(--accent-soft)}

/* Cover positions and background remain editable independently. */
.cover:not([data-color-style="classic"]):before{display:none}
.cover:not([data-color-style="classic"]) footer{background:var(--cover-bg);color:var(--cover-fg);padding:2mm;border-color:var(--cover-fg)}
.cover[data-color-style="bands"] .cover-color-block{display:block;left:0;top:0;width:100%;height:3%;background:var(--secondary)}
.cover[data-color-style="cards"] .cover-color-disc{display:block;left:32%;top:37%;width:95%;height:70%;border-radius:999mm;background:var(--accent)}
.cover[data-color-style="editorial"] .cover-color-block{display:block;right:0;top:0;width:30%;height:100%;background:var(--accent)}
.cover[data-color-style="editorial"] .cover-color-disc{display:block;right:0;bottom:0;width:30%;height:5%;background:var(--secondary)}
.cover[data-color-style="duotone"] .cover-color-block{display:block;left:0;bottom:0;width:100%;height:40%;background:var(--accent)}
.cover[data-color-style="duotone"] .cover-color-disc{display:block;right:0;bottom:40%;width:30%;height:3%;background:var(--secondary)}
`;
