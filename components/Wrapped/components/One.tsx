import React from "react";
import { WrappedData } from "../utils/data";
import $ from "../utils/theme";
import { Content, longestConsecutiveDates } from "../slides/ByDate";
import { formatDuration } from "../slides/Receipts";
import { prettifyCategory } from "../slides/HCBTopMerchants";
import {
  USDollar,
  USDollarNoCents,
  spentMoreThanPercent,
  topSpenderPercent
} from "../utils/formatter";

// The shareable summary image downloaded from the last slide. It only uses
// text and local markup: html-to-image has to re-fetch every image, and most
// of the slides' remote images (maps, logos) don't allow cross-origin reads,
// which makes the whole export fail.

// One tile per slide, styled like that slide's HCBStat: an uppercase label,
// a big bold value, and the slide's own colors.
type Fact = {
  key: string;
  emoji: string;
  background: string;
  color: string;
  accent?: string;
  top: string;
  value: string;
  bottom?: string;
};

const top = (record: { [key: string]: number } | undefined) =>
  Object.entries(record || {}).sort(([, a], [, b]) => b - a)[0];

const plural = (count: number, word: string) =>
  `${count.toLocaleString()} ${word}${count === 1 ? "" : "s"}`;

const dollars = (cents: number) => USDollarNoCents.format(Math.abs(cents / 100));

const dark = "#000000bb";

function facts(data: WrappedData): Fact[] {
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
    list.push(
      you.ranking <= 0.07
        ? {
            key: "spender",
            emoji: "💳",
            background: $.cyan,
            color: dark,
            top: "One of the top",
            value: `${topSpenderPercent(you.ranking)}%`,
            bottom: "of spenders on HCB"
          }
        : {
            key: "spender",
            emoji: "💳",
            background: $.cyan,
            color: dark,
            top: "Spent more than",
            value: `${spentMoreThanPercent(you.ranking)}%`,
            bottom: "of other HCB users"
          }
    );
    list.push({
      key: "merchant",
      emoji: "🛍️",
      background: $.green,
      color: dark,
      top: "Top merchant",
      value: merchant[0],
      bottom: `${dollars(merchant[1])} spent there`
    });
    list.push({
      key: "category",
      emoji: "🍔",
      background: $.purple,
      color: $.white,
      top: "Favorite kind of business",
      value: prettifyCategory(category[0]),
      bottom: `${dollars(category[1])} spent`
    });
  }
  const paidOnly = !you.totalMoneySpent && !!you.contractorEarnings?.amount;
  const payer = you.contractorEarnings?.organizations[0];
  if (paidOnly && payer) {
    // The headline already shows the pay, so name who paid instead.
    list.push({
      key: "payer",
      emoji: "🤑",
      background: $.yellow,
      color: dark,
      top: "Biggest payer",
      value: payer.name,
      bottom: `${dollars(payer.amount)} paid`
    });
  } else if (you.contractorEarnings?.amount) {
    list.push({
      key: "payday",
      emoji: "💸",
      background: "linear-gradient(165deg, #0a5c44 0%, #10845f 60%, #19a874 100%)",
      color: $.white,
      accent: "#c8f7dc",
      top: "Payday!",
      value: dollars(you.contractorEarnings.amount),
      bottom: `paid across ${plural(you.contractorEarnings.paymentCount, "payment")}`
    });
  }
  if (you.contractorsPaid?.amount) {
    list.push({
      key: "payroll",
      emoji: "🧾",
      background: "linear-gradient(160deg, #3a1d5c 0%, #6b2fa0 60%, #a633d6 100%)",
      color: $.white,
      accent: "#f1c40f",
      top: "Paid out",
      value: dollars(you.contractorsPaid.amount),
      bottom: `to ${plural(you.contractorsPaid.recipientCount, "contractor")}`
    });
  }
  if (you.reimbursementAmount) {
    list.push({
      key: "reimbursements",
      emoji: "🕵️",
      background: $.orange,
      color: dark,
      top: "Reimbursed",
      value: dollars(you.reimbursementAmount),
      bottom: `across ${plural(you.reimbursementCount, "report")}`
    });
  }
  if (you.cardGrantAmount) {
    list.push({
      key: "card-grants",
      emoji: "🎁",
      background: "linear-gradient(160deg, #1f3a63 0%, #2c5b8f 100%)",
      color: $.white,
      accent: $.cyan,
      top: "Hack Club granted",
      value: dollars(you.cardGrantAmount),
      bottom: `on ${plural(you.cardGrantCount, "grant card")}`
    });
  }
  if (you.wiseTransferCount) {
    list.push({
      key: "wise",
      emoji: "🌍",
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
      emoji: "🤝",
      background: "linear-gradient(rgb(51, 142, 218) 0%, rgb(38, 102, 154) 100%)",
      color: $.white,
      top: "HCB best friend",
      value: you.bestFriend.name,
      bottom: `${plural(you.bestFriend.comments, "comment")} on each other's transactions`
    });
  }
  if (location?.length) {
    list.push({
      key: "hometown",
      emoji: "📍",
      background: $.steel,
      color: $.white,
      top: "Local hero in",
      value: location[0],
      bottom: location[1]
    });
  }
  const spentNothing = !you.totalMoneySpent;
  list.push(
    spentNothing && !you.lostReceiptCount
      ? {
          key: "receipts",
          emoji: "🧾",
          background: $.green,
          color: dark,
          top: "Receipts",
          value: "All tidy",
          bottom: "nothing to chase this year"
        }
      : {
          key: "receipts",
          emoji: naughty ? "😈" : "😇",
          background: naughty ? $.red : $.green,
          color: naughty ? $.white : dark,
          accent: naughty ? "#fcbec5" : "#095465",
          top: `On the ${naughty ? "naughty" : "nice"} list`,
          value:
            you.lostReceiptCount == 0
              ? "No missing receipts"
              : `${plural(you.lostReceiptCount, "missing receipt")}`,
          bottom: you.averageReceiptUploadTime
            ? `${formatDuration(you.averageReceiptUploadTime)} to upload, on average`
            : undefined
        }
  );
  const orgCount = Object.keys(data.organizations).length;
  if (orgCount > 1) {
    list.push({
      key: "organizations",
      emoji: "🏦",
      background: $.black,
      color: $.white,
      accent: $.red,
      top: "Worked on",
      value: `${orgCount} orgs`,
      bottom: "across HCB this year"
    });
  }
  return list;
}

// Long merchant or friend names get a smaller size so they still fit.
const valueSize = (value: string, wide: boolean) => {
  const scale = wide ? 1.25 : 1;
  if (value.length <= 6) return `${46 * scale}px`;
  if (value.length <= 12) return `${32 * scale}px`;
  if (value.length <= 20) return `${24 * scale}px`;
  return `${20 * scale}px`;
};

const label = {
  fontSize: "12px",
  fontWeight: 500,
  letterSpacing: "0.04em",
  lineHeight: 1.25
};

// A pay stub like the Payday slide's, for people with no spending calendar.
function PayStub({ data }: { data: WrappedData }) {
  const earnings = data.individual.contractorEarnings!;
  const shown = earnings.organizations.slice(0, 4);
  return (
    <div
      style={{
        background: $.white,
        color: $.black,
        borderRadius: "10px",
        padding: "14px 18px 10px",
        margin: "6px 8px 0",
        boxShadow: "0 18px 40px rgba(0, 0, 0, 0.3)",
        transform: "rotate(-2deg)"
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          borderBottom: `2px solid ${$.black}`,
          paddingBottom: "6px"
        }}
      >
        <span style={{ fontWeight: 800, color: $.red, letterSpacing: "0.04em" }}>HCB</span>
        <span style={{ ...label, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", color: $.muted }}>
          Pay recap · 2026
        </span>
      </div>
      {shown.map((org) => (
        <div
          key={org.name}
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "12px",
            padding: "9px 0",
            borderBottom: "1px dashed #d7dde4",
            fontWeight: 700,
            fontSize: "15px"
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{org.name}</span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{dollars(org.amount)}</span>
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: "8px" }}>
        <span style={{ textTransform: "uppercase", fontWeight: 800, letterSpacing: "0.06em" }}>Total</span>
        <span style={{ fontWeight: 800, fontSize: "20px", color: "#0b8a5f" }}>{dollars(earnings.amount)}</span>
      </div>
      <div style={{ color: $.muted, fontSize: "12px", textAlign: "right" }}>
        across {plural(earnings.paymentCount, "payment")}
      </div>
    </div>
  );
}

function Tile({ fact, wide }: { fact: Fact; wide: boolean }) {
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
        gap: "4px",
        minWidth: 0,
        overflow: "hidden",
        boxShadow: "0 10px 24px rgba(0, 0, 0, 0.25)"
      }}
    >
      <div style={{ fontSize: wide ? "26px" : "22px", lineHeight: 1, marginBottom: "2px" }}>
        {fact.emoji}
      </div>
      <b style={label}>{fact.top}</b>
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
      {fact.bottom && <b style={{ ...label, opacity: 0.85 }}>{fact.bottom}</b>}
    </div>
  );
}

const OnePager = React.forwardRef((props, ref) => {
  //@ts-ignore
  const data = props.data as WrappedData;
  const you = data.individual;
  const shown = facts(data).slice(0, 6);
  const hasSpending = Math.max(0, ...Object.values(you.spendingByDate)) > 0;
  const paidOnly = !you.totalMoneySpent && !!you.contractorEarnings?.amount;
  const streak = hasSpending
    ? longestConsecutiveDates(
        Object.entries(you.spendingByDate)
          .filter(([, cents]) => cents > 0)
          .map(([date]) => date)
      )
    : 0;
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
        display: "grid",
        gridTemplateColumns: "380px 1fr",
        gap: "20px",
        color: $.white,
        background: `radial-gradient(circle at 0% 0%, rgba(236, 55, 80, 0.35), transparent 45%),
          radial-gradient(circle at 100% 100%, rgba(51, 142, 218, 0.3), transparent 50%),
          ${$.dark}`
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "14px", minHeight: 0 }}>
        <div>
          <div
            style={{
              ...label,
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#fcbec5"
            }}
          >
            🏦 HCB Wrapped 2026
          </div>
          <h1 {...$.title({ fontSize: "38px", lineHeight: 1.05, margin: "6px 0 0", color: $.white })}>
            {you.firstName}&apos;s year on HCB
          </h1>
        </div>
        <div
          style={{
            background: paidOnly
              ? "linear-gradient(165deg, #0a5c44 0%, #10845f 60%, #19a874 100%)"
              : $.primary,
            borderRadius: "12px",
            padding: "14px 18px",
            boxShadow: "0 10px 24px rgba(0, 0, 0, 0.25)"
          }}
        >
          <b style={{ ...label, textTransform: "uppercase" }}>
            {paidOnly ? "💸 Got paid this year" : "💳 Spent this year"}
          </b>
          <div
            {...$.title({
              fontWeight: 800,
              fontSize: "54px",
              lineHeight: 1.05,
              marginTop: "4px",
              color: paidOnly ? "#c8f7dc" : "#fcbec5"
            })}
          >
            {paidOnly
              ? USDollarNoCents.format(you.contractorEarnings!.amount / 100)
              : USDollar.format(Math.abs(you.totalMoneySpent / 100))}
          </div>
        </div>
        {!hasSpending && you.contractorEarnings?.amount ? <PayStub data={data} /> : null}
        {hasSpending && (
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
              🔥 Longest spending streak:{" "}
              <span style={{ color: $.blue, fontWeight: 800 }}>{plural(streak, "day")}</span>
            </div>
            <Content data={data} onePager />
          </div>
        )}
        <div
          style={{
            ...label,
            marginTop: "auto",
            textTransform: "uppercase",
            letterSpacing: "0.12em",
            color: $.muted
          }}
        >
          hcb.hackclub.com · by Hack Club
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
  );
});

export default OnePager;
