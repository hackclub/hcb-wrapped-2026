import React from "react";
import { WrappedData } from "../utils/data";
import $ from "../utils/theme";
import { Content, longestConsecutiveDates } from "../slides/ByDate";
import { formatDuration } from "../slides/Receipts";
import { prettifyCategory } from "../slides/HCBTopMerchants";
import {
  USDollarNoCents,
  spentMoreThanPercent,
  topSpenderPercent
} from "../utils/formatter";
import HCBLogo from "./HCBLogo";
import { LogoAndName, topMerchantLogo } from "./MerchantLogo";

// The shareable summary image downloaded from the last slide. It only uses
// text and local markup: html-to-image has to re-fetch every image, and most
// of the slides' remote images (maps, logos) don't allow cross-origin reads,
// which makes the whole export fail.

// One tile per slide, styled like that slide's HCBStat: an uppercase label,
// a big bold value, and the slide's own colors. Text on a color is always a
// lighter or darker shade of that color, or white, as on the slides.
type Fact = {
  key: string;
  background: string;
  // Labels, and the value too unless `accent` is set.
  color: string;
  accent?: string;
  top: string;
  value: string;
  bottom?: string;
  // SVG markup drawn in the label color, before the value.
  logo?: string | null;
};

// Translucent black or white over a tile's color gives a darker or lighter
// shade of it, the way the Spender slide colors its tiles.
const darker = "#000000bb";
const lighter = "#ffffffcc";

const top = (record: { [key: string]: number } | undefined) =>
  Object.entries(record || {}).sort(([, a], [, b]) => b - a)[0];

const plural = (count: number, word: string) =>
  `${count.toLocaleString()} ${word}${count === 1 ? "" : "s"}`;

const dollars = (cents: number) => USDollarNoCents.format(Math.abs(cents / 100));

// The facts worth bragging about, best first. The image shows up to six.
export function summaryFacts(data: WrappedData): Fact[] {
  const you = data.individual;
  const list: Fact[] = [];
  const merchant = top(you.spendingByMerchant);
  const category = top(you.spendingByCategory);
  const location = top(you.spendingByLocation)?.[0]
    .split(" - ")
    .reverse()
    .filter(Boolean);
  const naughty =
    you.averageReceiptUploadTime > 604800 || you.lostReceiptCount > 50;

  if (merchant && category) {
    // Only brag about a ranking in the top half; "more than 12% of users"
    // isn't something anyone wants to share.
    if (you.ranking <= 0.07) {
      list.push({
        key: "spender",
        background: $.cyan,
        color: darker,
        top: "One of the top",
        value: `${topSpenderPercent(you.ranking)}%`,
        bottom: "of spenders on HCB"
      });
    } else if (you.ranking <= 0.5) {
      list.push({
        key: "spender",
        background: $.cyan,
        color: darker,
        top: "Spent more than",
        value: `${spentMoreThanPercent(you.ranking)}%`,
        bottom: "of other HCB users"
      });
    }
    list.push({
      key: "merchant",
      background: $.green,
      color: darker,
      top: "Top merchant",
      value: merchant[0],
      logo: topMerchantLogo(data),
      bottom: `${dollars(merchant[1])} spent there`
    });
    list.push({
      key: "category",
      background: $.purple,
      color: lighter,
      top: "Favorite kind of business",
      value: prettifyCategory(category[0]),
      bottom: `${dollars(category[1])} spent`
    });
  }
  list.push({
    key: "receipts",
    background: naughty ? $.red : $.green,
    color: naughty ? $.white : darker,
    accent: naughty ? "#fcbec5" : "#095465",
    top: `On the ${naughty ? "naughty" : "nice"} list`,
    value:
      you.lostReceiptCount == 0
        ? "No missing receipts"
        : plural(you.lostReceiptCount, "missing receipt"),
    bottom: you.averageReceiptUploadTime
      ? `${formatDuration(you.averageReceiptUploadTime)} to upload, on average`
      : undefined
  });
  if (you.contractorEarnings?.amount) {
    list.push({
      key: "payday",
      background: "linear-gradient(165deg, #0a5c44 0%, #10845f 60%, #19a874 100%)",
      color: $.white,
      accent: "#c8f7dc",
      top: "Got paid",
      value: dollars(you.contractorEarnings.amount),
      bottom: `across ${plural(you.contractorEarnings.paymentCount, "payment")}`
    });
  }
  if (you.contractorsPaid?.amount) {
    list.push({
      key: "payroll",
      background: "linear-gradient(160deg, #3a1d5c 0%, #6b2fa0 60%, #a633d6 100%)",
      color: $.white,
      accent: "#ecc8fb",
      top: "Paid out",
      value: dollars(you.contractorsPaid.amount),
      bottom: `to ${plural(you.contractorsPaid.recipientCount, "contractor")}`
    });
  }
  if (you.reimbursementAmount) {
    list.push({
      key: "reimbursements",
      background: $.orange,
      color: darker,
      top: "Reimbursed",
      value: dollars(you.reimbursementAmount),
      bottom: `across ${plural(you.reimbursementCount, "report")}`
    });
  }
  if (you.cardGrantAmount) {
    list.push({
      key: "card-grants",
      background: "linear-gradient(160deg, #1f3a63 0%, #2c5b8f 100%)",
      color: $.white,
      accent: "#c4e2f7",
      top: "Hack Club granted",
      value: dollars(you.cardGrantAmount),
      bottom: `on ${plural(you.cardGrantCount, "grant card")}`
    });
  }
  if (you.wiseTransferCount) {
    list.push({
      key: "wise",
      background: "#083400",
      color: "#E2F7D5",
      accent: "#87EA5C",
      top: "Sent abroad with Wise",
      value: dollars(you.wiseTransferAmount),
      bottom: `in ${plural(you.wiseTransferCount, "transfer")}`
    });
  }
  if (you.bestFriend) {
    list.push({
      key: "best-friend",
      background: "linear-gradient(rgb(51, 142, 218) 0%, rgb(38, 102, 154) 100%)",
      color: lighter,
      accent: $.white,
      top: "HCB best friend",
      value: you.bestFriend.name,
      bottom: `${plural(you.bestFriend.comments, "comment")} on each other's transactions`
    });
  }
  if (location?.length) {
    list.push({
      key: "hometown",
      background: $.steel,
      color: lighter,
      accent: $.white,
      top: "Local hero in",
      value: location[0],
      bottom: location[1]
    });
  }
  const orgCount = Object.keys(data.organizations).length;
  if (orgCount > 1) {
    list.push({
      key: "organizations",
      background: $.red,
      color: $.white,
      accent: "#fcbec5",
      top: "Worked on",
      value: `${orgCount} orgs`,
      bottom: "across HCB this year"
    });
  }
  return list.slice(0, 6);
}

const hasSpending = (data: WrappedData) =>
  Object.values(data.individual.spendingByDate).some((cents) => cents > 0);

// Without any spending to show on the calendar, or with fewer than two
// facts, the image would look empty, so the download button stays hidden.
export const canDownloadSummary = (data: WrappedData) =>
  hasSpending(data) && summaryFacts(data).length >= 2;

// Long merchant or friend names get a smaller size so they still fit.
const valueSize = (value: string, wide: boolean) => {
  const scale = wide ? 1.25 : 1;
  if (value.length <= 6) return `${46 * scale}px`;
  if (value.length <= 12) return `${32 * scale}px`;
  if (value.length <= 20) return `${24 * scale}px`;
  return `${20 * scale}px`;
};

// A logo about as tall as one line of the value it goes with.
const logoSize = (value: string, wide: boolean) =>
  Math.round(parseInt(valueSize(value, wide)) * 0.95);

const label = {
  fontSize: "15px",
  fontWeight: 500,
  letterSpacing: "0.03em",
  lineHeight: 1.25
};

function Tile({ fact, wide }: { fact: Fact; wide: boolean }) {
  const value = (
    <h2
      {...$.title({
        fontWeight: 800,
        fontSize: valueSize(fact.value, wide),
        lineHeight: 1.05,
        margin: 0,
        color: fact.accent || fact.color,
        overflowWrap: "anywhere",
        overflow: "hidden",
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical"
      })}
    >
      {fact.value}
    </h2>
  );

  return (
    <div
      style={{
        gridColumn: wide ? "span 2" : undefined,
        background: fact.background,
        color: fact.color,
        borderRadius: "12px",
        padding: "14px 16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        textTransform: "uppercase",
        gap: "6px",
        minWidth: 0,
        overflow: "hidden",
        boxShadow: "0 10px 24px rgba(0, 0, 0, 0.25)"
      }}
    >
      <b style={label}>{fact.top}</b>
      {fact.logo ? (
        <LogoAndName
          svg={fact.logo}
          size={logoSize(fact.value, wide)}
          stackedSize={28}
          minFontSize={18}
        >
          {value}
        </LogoAndName>
      ) : (
        value
      )}
      {fact.bottom && <b style={label}>{fact.bottom}</b>}
    </div>
  );
}

const OnePager = React.forwardRef((props, ref) => {
  //@ts-ignore
  const data = props.data as WrappedData;
  const you = data.individual;
  const shown = summaryFacts(data);
  const streak = longestConsecutiveDates(
    Object.entries(you.spendingByDate)
      .filter(([, cents]) => cents > 0)
      .map(([date]) => date)
  );
  // Two or fewer facts get a full-width row each; an odd count widens the first.
  const allWide = shown.length <= 2;
  const rows = allWide ? shown.length : Math.ceil(shown.length / 2);

  return (
    <div
      ref={ref as any}
      style={{
        width: "1000px",
        height: "632px",
        boxSizing: "border-box",
        padding: "24px",
        borderRadius: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        color: $.white,
        background: `radial-gradient(circle at 0% 0%, rgba(236, 55, 80, 0.35), transparent 45%),
          radial-gradient(circle at 100% 100%, rgba(51, 142, 218, 0.3), transparent 50%),
          ${$.dark}`
      }}
    >
      <header style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <HCBLogo size={54} />
        <h1 {...$.title({ fontSize: "40px", lineHeight: 1, margin: 0, color: $.white })}>
          HCB Wrapped 2026
        </h1>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div {...$.title({ fontSize: "24px", lineHeight: 1.1, color: $.white })}>
            HCB by Hack Club
          </div>
          <div style={{ fontSize: "14px", color: $.muted, marginTop: "2px" }}>
            hackclub.com/fiscal-sponsorship
          </div>
        </div>
      </header>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "grid",
          gridTemplateColumns: "380px 1fr",
          gap: "20px"
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "14px", minHeight: 0 }}>
          <div
            style={{
              background: $.primary,
              borderRadius: "12px",
              padding: "14px 18px",
              boxShadow: "0 10px 24px rgba(0, 0, 0, 0.25)"
            }}
          >
            <b style={{ ...label, textTransform: "uppercase" }}>
              {you.firstName} spent this year
            </b>
            <div
              {...$.title({
                fontWeight: 800,
                fontSize: "54px",
                lineHeight: 1.05,
                marginTop: "4px",
                color: "#fcbec5"
              })}
            >
              {dollars(you.totalMoneySpent)}
            </div>
          </div>
          <div
            style={{
              flex: 1,
              minHeight: 0,
              background: $.black,
              borderRadius: "12px",
              padding: "14px 16px 6px",
              fontSize: "11px",
              boxShadow: "0 10px 24px rgba(0, 0, 0, 0.25)"
            }}
          >
            <div style={{ ...label, textTransform: "uppercase", marginBottom: "10px", color: $.smoke }}>
              Longest spending streak:{" "}
              <span style={{ color: $.white, fontWeight: 800 }}>{plural(streak, "day")}</span>
            </div>
            <Content data={data} onePager />
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            gap: "14px",
            minHeight: 0
          }}
        >
          {shown.map((fact, i) => (
            <Tile key={fact.key} fact={fact} wide={allWide || (i === 0 && shown.length % 2 === 1)} />
          ))}
        </div>
      </div>
    </div>
  );
});

export default OnePager;
