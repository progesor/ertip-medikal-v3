// The same contour pattern scales to the sign-in cover and the dashboard header.
export function StudioArtwork({ prefix }: { prefix: string }) {
  const line = (n: number) => {
    const u = n / 61;
    const y = 410 + 186 * u;
    return [
      "M-30",
      220 + 320 * u,
      "C115",
      80 + 240 * u,
      "213",
      490 + 186 * u,
      "406",
      y,
      "S590",
      -90 + 540 * u,
      "875",
      65 + 410 * u,
    ].join(" ");
  };
  return (
    <svg viewBox="0 0 800 700" preserveAspectRatio="none" aria-hidden className="studio-art">
      <defs>
        <linearGradient id={prefix + "-line"} x1="0" y1="0" x2="1" y2=".08">
          <stop stopColor="#847eff" />
          <stop offset=".32" stopColor="#58aaff" />
          <stop offset=".65" stopColor="#6cf5eb" />
          <stop offset="1" stopColor="#7b95ff" />
        </linearGradient>
        <pattern id={prefix + "-dots"} width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r=".85" fill="#99c5ff" opacity=".35" />
        </pattern>
      </defs>
      <rect width="800" height="700" fill={"url(#" + prefix + "-dots)"} />
      <g stroke={"url(#" + prefix + "-line)"} fill="none">
        {Array.from({ length: 62 }, (_, n) => (
          <path
            key={n}
            d={line(n)}
            strokeWidth={n % 15 === 0 ? 1.55 : 1}
            opacity={0.25 + 0.65 * Math.cos(n / 18) ** 2}
          />
        ))}
      </g>
      <g fill="none" stroke="#cffaff" strokeWidth="1.5">
        <path d="M70 175h16m-8-8v16m600 334h16m-8-8v16M189 632h16m-8-8v16" />
      </g>
    </svg>
  );
}
