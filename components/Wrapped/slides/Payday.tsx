import $ from "../utils/theme";
import type { SlideProps, SlideOptions } from "../internals/slidesHelper";
import { USDollarNoCents } from "../utils/formatter";
import Background from "../components/Background";
import CountUp from "react-countup";
import React from "react";

// Rounds cents to whole dollars so the parts still add up to the rounded total,
// handing the leftover dollars to the parts that lost the most to rounding.
export function roundToDollars(cents: number[]): number[] {
  const total = Math.round(cents.reduce((sum, c) => sum + c, 0) / 100);
  const floors = cents.map((c) => Math.floor(c / 100));
  let leftover = total - floors.reduce((sum, d) => sum + d, 0);
  const order = cents
    .map((c, i) => ({ i, remainder: c / 100 - floors[i] }))
    .sort((a, b) => b.remainder - a.remainder);
  for (const { i } of order) {
    if (leftover <= 0) break;
    floors[i] += 1;
    leftover -= 1;
  }
  return floors;
}

// A pay stub listing what each organization paid you.
export default function Payday({ data }: SlideProps) {
  const earnings = data.individual.contractorEarnings!;
  const shown = earnings.organizations.slice(0, 3);
  const others = earnings.organizations.slice(3);
  const othersAmount = others.reduce((sum, org) => sum + org.amount, 0);
  const rowDollars = roundToDollars([...shown.map((org) => org.amount), ...(others.length ? [othersAmount] : [])]);
  const totalDollars = rowDollars.reduce((sum, d) => sum + d, 0);

  const row = (key: string, name: string, detail: string | null, dollars: number) => (
    <div key={key} {...$({ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: $.s2, padding: "10px 0", borderBottom: "1px dashed #d7dde4" })}>
      <div {...$({ minWidth: 0 })}>
        <div {...$({ fontWeight: 700, fontSize: "1.05em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" })}>{name}</div>
        {detail && <div {...$({ color: $.muted, fontSize: "0.85em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" })}>{detail}</div>}
      </div>
      <div {...$({ fontWeight: 700, fontVariantNumeric: "tabular-nums" })}>{USDollarNoCents.format(dollars)}</div>
    </div>
  );

  return (
    <>
      <h2 {...$.title({ marginTop: $.s3, marginBottom: $.s2 })}>💸</h2>
      <h1 {...$.title({ fontSize: "2.6em", color: $.white })}>Payday!</h1>
      <h2 {...$.headline({ color: $.white, marginTop: $.s2, marginBottom: $.s4 })}>
        You got paid <span {...$({ color: "#c8f7dc", fontWeight: 800 })}>$<CountUp end={totalDollars} /></span> through HCB this year.
      </h2>
      <div {...$({ opacity: 0, animate$fadeIn: { args: ["fromBottom"], delay: "0.3s" } })}>
      <div
        {...$({
          background: $.white,
          color: $.black,
          borderRadius: "10px",
          padding: `${$.s3} ${$.s3} ${$.s2}`,
          boxShadow: "0 18px 40px rgba(0,0,0,0.3)",
          transform: "rotate(-2deg)"
        })}
      >
        <div {...$({ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `2px solid ${$.black}`, paddingBottom: $.s1 })}>
          <span {...$({ fontWeight: 800, color: $.red, letterSpacing: "0.04em" })}>HCB</span>
          <span {...$({ fontSize: "0.75em", textTransform: "uppercase", letterSpacing: "0.08em", color: $.muted })}>Pay recap · 2026</span>
        </div>
        {shown.map((org, i) => row(`${i}`, org.name, org.roles.length ? org.roles.join(", ") : null, rowDollars[i]))}
        {others.length > 0 && row("others", `+ ${others.length} more`, "other organizations", rowDollars[shown.length])}
        <div {...$({ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: $.s2 })}>
          <span {...$({ textTransform: "uppercase", fontWeight: 800, letterSpacing: "0.06em" })}>Total</span>
          <span {...$({ fontWeight: 800, fontSize: "1.4em", color: "#0b8a5f" })}>{USDollarNoCents.format(totalDollars)}</span>
        </div>
        <div {...$({ color: $.muted, fontSize: "0.8em", textAlign: "right" })}>
          across {earnings.paymentCount} payment{earnings.paymentCount === 1 ? "" : "s"}
        </div>
      </div>
      </div>
      <Background />
    </>
  );
}

Payday.config = {
  bg: "linear-gradient(165deg, #0a5c44 0%, #10845f 60%, #19a874 100%)",
  duration: 10_000,
  skipSlide: (data) => !data.individual.contractorEarnings?.amount
} satisfies SlideOptions;
