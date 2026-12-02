export const comparisonStyles = `
/* Only comparison samples adapt content; normal catalog information stays intact. */
body[data-comparison="true"] .sheet[data-fit] .cards{gap:3mm 4mm}
body[data-comparison="true"] .sheet[data-fit] .card{padding:2mm}
body[data-comparison="true"] .sheet[data-fit] .card-heading{padding:2mm;margin-bottom:1mm}
body[data-comparison="true"] .sheet[data-fit] .card-body{gap:1.5mm}
body[data-comparison="true"] .sheet[data-fit] .visual{padding:2mm}
body[data-comparison="true"] .sheet[data-fit] .spec{padding:.7mm 1mm}
body[data-comparison="true"] .sheet[data-fit] .module-heading{padding:2mm;margin-bottom:2mm}
body[data-comparison="true"] .sheet[data-fit="4"] .card-heading h2,
body[data-comparison="true"] .sheet[data-fit="5"] .card-heading h2{font-size:10pt;line-height:1.2}
body[data-comparison="true"] .sheet[data-fit="4"] .code strong,
body[data-comparison="true"] .sheet[data-fit="5"] .code strong{font-size:8pt;line-height:1.3}
.comparison-note{position:absolute;bottom:10.5mm;left:11mm;right:11mm;color:var(--ink);font-size:6pt;line-height:1.2}
.comparison-notes .identity-list{height:calc(100% - 28mm);overflow:hidden}
.identity-list h2{font-size:11pt;line-height:1.4;margin:3mm 0 1mm;overflow-wrap:anywhere}
.identity-list p{font-size:9pt;line-height:1.4;padding-bottom:3mm;border-bottom:.25mm solid var(--line);overflow-wrap:anywhere;white-space:pre-wrap}
`;
