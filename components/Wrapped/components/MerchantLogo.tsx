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
// into the page, so anything that isn't a plain drawing is turned away.
function safeSvg(svg: string): string | null {
  // Some files open with an XML declaration, a doctype or comments.
  const markup = svg
    .replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/gi, "")
    .trim();
  if (!markup.startsWith("<svg")) return null;
  if (
    /<script|<foreignObject|\son\w+\s*=|javascript:|<image|href\s*=/i.test(
      markup
    )
  )
    return null;
  return (
    markup
      .replace(/<title>[\s\S]*?<\/title>/i, "")
      // A handful of logos are drawn in their brand's colors; draw every
      // shape in the tile's text color instead, so a logo never clashes.
      .replace(
        /(fill|stroke)="(#[0-9a-f]{3,8}|rgba?\([^)]*\)|black|white)"/gi,
        '$1="currentColor"'
      )
      .replace(
        /(fill|stroke)\s*:\s*(#[0-9a-f]{3,8}|rgba?\([^)]*\)|black|white)/gi,
        "$1:currentColor"
      )
      // Then set the size and the default fill on the outer <svg>, replacing
      // any fill it already has (some set fill="none" and fill each shape).
      .replace(/^<svg([^>]*?)\sfill="[^"]*"/, "<svg$1")
      .replace(
        /^<svg/,
        '<svg fill="currentColor" width="100%" height="100%" aria-hidden="true"'
      )
  );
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
