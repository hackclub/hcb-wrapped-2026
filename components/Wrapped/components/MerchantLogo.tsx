import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { WrappedData } from "../utils/data";

// Merchant logos come from YellowPages, HCB's merchant directory, as
// single-color SVG markup. They're drawn inline rather than as images so they
// take the text color of whatever tile they sit on (the slides only ever put
// a lighter or darker shade of a color on it), and so the summary image can
// export them: html-to-image can't fetch most remote images.

// The SVG for the user's top merchant, if YellowPages has a logo for it.
export function topMerchantLogo(data: WrappedData): string | null {
  const merchant = data.individual.topMerchant;
  const top = Object.entries(data.individual.spendingByMerchant || {}).sort(
    ([, a], [, b]) => b - a
  )[0];
  // The logo has to belong to the merchant the slide names.
  if (!merchant?.icon || !top || merchant.name !== top[0]) return null;
  return safeSvg(merchant.icon);
}

// The logos are files in our own repository, but they're still markup going
// into the page. Rather than clean the markup up with patterns, which can be
// fooled, parse it and rebuild only the drawing: the elements and attributes
// below. Anything else (scripts, links, event handlers, comments, doctypes,
// styles, embedded images) is never copied over.
const ELEMENTS = new Set([
  "svg",
  "g",
  "path",
  "circle",
  "ellipse",
  "rect",
  "line",
  "polyline",
  "polygon",
  "defs",
  "clipPath",
  "mask",
  "linearGradient",
  "radialGradient",
  "stop"
]);
const ATTRIBUTES = new Set([
  "viewBox",
  "preserveAspectRatio",
  "d",
  "points",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "width",
  "height",
  "transform",
  "fill",
  "fill-rule",
  "fill-opacity",
  "clip-rule",
  "clip-path",
  "mask",
  "maskUnits",
  "clipPathUnits",
  "gradientUnits",
  "gradientTransform",
  "offset",
  "stop-color",
  "stop-opacity",
  "opacity",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-opacity",
  "id"
]);
// Attributes that take a color. A handful of logos are drawn in their brand's
// colors; every shape is drawn in the tile's text color instead, so a logo
// never clashes with its tile.
const COLORS = new Set(["fill", "stroke", "stop-color"]);
// References may only point at shapes inside the logo itself.
const LOCAL_URL = /^url\(#[\w-]+\)$/;
const SVG = "http://www.w3.org/2000/svg";

function safeSvg(svg: string): string | null {
  if (typeof DOMParser === "undefined") return null;
  const parsed = new DOMParser().parseFromString(svg, "image/svg+xml");
  const root = parsed.documentElement;
  if (
    root.namespaceURI !== SVG ||
    root.localName !== "svg" ||
    parsed.querySelector("parsererror")
  ) {
    return null;
  }

  const copy = (from: Element): Element | null => {
    if (from.namespaceURI !== SVG || !ELEMENTS.has(from.localName)) return null;
    const to = document.createElementNS(SVG, from.localName);
    for (const { name, value } of Array.from(from.attributes)) {
      if (!ATTRIBUTES.has(name) || /^\s*javascript:/i.test(value)) continue;
      if (/url\(/i.test(value) && !LOCAL_URL.test(value.trim())) continue;
      const color =
        COLORS.has(name) && value !== "none" && !LOCAL_URL.test(value.trim());
      to.setAttribute(name, color ? "currentColor" : value);
    }
    for (const child of Array.from(from.children)) {
      const kept = copy(child);
      if (kept) to.appendChild(kept);
    }
    return to;
  };

  const clean = copy(root)!;
  // Size the logo to its box, and fill it with the tile's text color unless
  // its own shapes say otherwise (some set fill="none" here and fill each
  // shape instead).
  clean.removeAttribute("fill");
  clean.setAttribute("fill", "currentColor");
  clean.setAttribute("width", "100%");
  clean.setAttribute("height", "100%");
  clean.setAttribute("aria-hidden", "true");
  return new XMLSerializer().serializeToString(clean);
}

export default function MerchantLogo({
  svg,
  size
}: {
  svg: string;
  size: number;
}) {
  return (
    <div
      style={{ width: size, height: size, flexShrink: 0, display: "flex" }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

// A logo with the merchant's name: beside the name when both fit on one line,
// otherwise above it, so a long name keeps the whole width and never wraps
// just to make room for the logo. `children` is the name's heading.
export function LogoAndName({
  svg,
  size,
  stackedSize = size,
  minFontSize,
  gap = 10,
  children
}: {
  svg: string;
  size: number;
  // The logo's size above the name, when that's smaller than beside it.
  stackedSize?: number;
  // When set, a stacked name that's too wide for one line shrinks to fit,
  // down to this size, for tiles with little room to wrap.
  minFontSize?: number;
  gap?: number;
  children: React.ReactElement;
}) {
  const box = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const [inline, setInline] = useState(false);
  // The heading's own font size, and the one we last shrank it to.
  const ownFont = useRef("");
  const shrunkFont = useRef<string | null>(null);

  const measure = () => {
    const heading = name.current?.firstElementChild as HTMLElement | null;
    if (!box.current || !heading) return;
    // Put back the heading's own size if we shrank it; if React has set a new
    // one since, that's its own size now.
    if (heading.style.fontSize !== shrunkFont.current)
      ownFont.current = heading.style.fontSize;
    heading.style.fontSize = ownFont.current;
    shrunkFont.current = null;
    // The name's width on one line at its own size, however it's laid out
    // right now.
    const { whiteSpace, display } = heading.style;
    heading.style.whiteSpace = "nowrap";
    heading.style.display = "inline-block";
    // Rendered widths are scaled by any CSS zoom or transform on the page,
    // and the logo's size and the gap aren't, so convert back to CSS pixels.
    const rendered = box.current.getBoundingClientRect().width;
    const scale = box.current.offsetWidth
      ? rendered / box.current.offsetWidth
      : 1;
    const nameWidth = heading.getBoundingClientRect().width / scale;
    const fontSize = parseFloat(getComputedStyle(heading).fontSize);
    heading.style.whiteSpace = whiteSpace;
    heading.style.display = display;

    const room = rendered / scale;
    // A pixel to spare, since offsetWidth is rounded.
    const fits = nameWidth + gap + size <= room - 1;
    setInline(fits);
    if (!fits && minFontSize && nameWidth > room) {
      shrunkFont.current = `${Math.max(
        minFontSize,
        Math.floor((fontSize * room) / nameWidth)
      )}px`;
      heading.style.fontSize = shrunkFont.current;
    }
  };

  // Before every paint, since the name or its size can change with any render.
  useLayoutEffect(measure);

  // And again once the fonts load, and whenever the tile changes size.
  useEffect(() => {
    document.fonts?.ready.then(() => measure());
    const observer = new ResizeObserver(() => measure());
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      style={{
        width: "100%",
        minWidth: 0,
        display: "flex",
        flexDirection: inline ? "row" : "column",
        alignItems: "center",
        justifyContent: "center",
        gap: inline ? gap : gap / 2
      }}
    >
      <MerchantLogo svg={svg} size={inline ? size : stackedSize} />
      <div ref={name} style={{ minWidth: 0, maxWidth: "100%" }}>
        {children}
      </div>
    </div>
  );
}
