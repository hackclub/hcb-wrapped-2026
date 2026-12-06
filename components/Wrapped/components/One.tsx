import React from "react";
import { WrappedData } from "../utils/data";
import $ from "../utils/theme";
import { Content } from "../slides/ByDate";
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

type Fact = { key: string; background: string; text: React.ReactNode };

const top = (record: { [key: string]: number } | undefined) =>
  Object.entries(record || {}).sort(([, a], [, b]) => b - a)[0];

const plural = (count: number, word: string) =>
  `${count.toLocaleString()} ${word}${count === 1 ? "" : "s"}`;

function facts(data: WrappedData): Fact[] {
  const you = data.individual;
  const list: Fact[] = [];
  const merchant = top(you.spendingByMerchant);
  const category = top(you.spendingByCategory);
  const location = top(you.spendingByLocation)?.[0]
    .split(" - ")
    .reverse()
    .slice(0, 2)
    .filter(Boolean);
  const naughty =
    you.averageReceiptUploadTime > 604800 || you.lostReceiptCount > 50;

  if (merchant && category) {
    list.push({
      key: "spender",
      background: $.cyan,
      text:
        you.ranking <= 0.07 ? (
          <>One of the top {topSpenderPercent(you.ranking)}% of spenders!</>
        ) : (
          <>They spent more than {spentMoreThanPercent(you.ranking)}% of other HCB users!</>
        )
    });
    list.push({
      key: "merchant",
      background: $.green,
      text: (
        <>
          {USDollarNoCents.format(Math.abs(merchant[1] / 100))} at{" "}
          {merchant[0]}, their top merchant.
        </>
      )
    });
    list.push({
      key: "category",
      background: $.purple,
      text: <>Their favorite type of business was {prettifyCategory(category[0])}.</>
    });
  }
  if (you.contractorEarnings?.amount) {
    list.push({
      key: "payday",
      background: "#10845f",
      text: (
        <>
          Payday! They got paid{" "}
          {USDollarNoCents.format(you.contractorEarnings.amount / 100)} for
          their work.
        </>
      )
    });
  }
  if (you.contractorsPaid?.amount) {
    list.push({
      key: "payroll",
      background: $.blue,
      text: (
        <>
          They paid {plural(you.contractorsPaid.recipientCount, "contractor")}{" "}
          {USDollarNoCents.format(you.contractorsPaid.amount / 100)}.
        </>
      )
    });
  }
  if (you.reimbursementAmount) {
    list.push({
      key: "reimbursements",
      background: $.orange,
      text: (
        <>
          Reimbursed {USDollarNoCents.format(Math.abs(you.reimbursementAmount / 100))}{" "}
          across {plural(you.reimbursementCount, "report")}.
        </>
      )
    });
  }
  if (you.cardGrantAmount) {
    list.push({
      key: "card-grants",
      background: $.yellow,
      text: (
        <>
          Hack Club granted them{" "}
          {USDollarNoCents.format(Math.abs(you.cardGrantAmount / 100))} across{" "}
          {plural(you.cardGrantCount, "grant card")}.
        </>
      )
    });
  }
  if (you.wiseTransferCount) {
    list.push({
      key: "wise",
      background: "#163300",
      text: (
        <>
          Sent {plural(you.wiseTransferCount, "Wise transfer")} worth{" "}
          {USDollarNoCents.format(Math.abs(you.wiseTransferAmount / 100))}.
        </>
      )
    });
  }
  if (you.bestFriend) {
    list.push({
      key: "best-friend",
      background: $.red,
      text: <>Their HCB best friend was {you.bestFriend.name}.</>
    });
  }
  if (location?.length) {
    list.push({
      key: "hometown",
      background: $.steel,
      text: <>They became a local hero in {location.join(", ")}.</>
    });
  }
  const spentNothing = !you.totalMoneySpent;
  list.push({
    key: "receipts",
    background: naughty ? $.red : $.green,
    text: spentNothing && !you.lostReceiptCount ? (
      <>No receipts to chase this year. Nice and tidy!</>
    ) : (
      <>
        They've been {naughty ? "naughty" : "nice"} with receipts:{" "}
        {you.lostReceiptCount == 0 ? "none" : you.lostReceiptCount} missing
        {you.averageReceiptUploadTime
          ? `, ${formatDuration(you.averageReceiptUploadTime)} to upload`
          : ""}
        .
      </>
    )
  });
  const orgCount = Object.keys(data.organizations).length;
  if (orgCount > 1) {
    list.push({
      key: "organizations",
      background: $.purple,
      text: <>They worked on {orgCount} HCB organizations this year.</>
    });
  }
  return list;
}

const tile = {
  borderRadius: "8px",
  padding: "16px",
  display: "flex",
  flexDirection: "column" as const,
  justifyContent: "center"
};

const OnePager = React.forwardRef((props, ref) => {
  //@ts-ignore
  const data = props.data as WrappedData;
  const you = data.individual;
  const shown = facts(data).slice(0, 6);
  const hasSpending = Math.max(0, ...Object.values(you.spendingByDate)) > 0;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "6.5fr 8fr",
        background: "black",
        width: "1000px",
        height: "632px",
        gap: "16px",
        padding: "16px",
        borderRadius: "16px"
      }}
      ref={ref as any}
    >
      <div
        style={{
          display: "grid",
          gridTemplateRows: hasSpending ? "1fr 2fr 6fr" : "1fr 8fr",
          height: "600px",
          gap: "16px"
        }}
      >
        <div style={{ ...tile, background: $.red, color: "white" }}>
          <h1 {...$.title({ fontSize: "1.6em", margin: 0 })}>
            🎁 HCB Wrapped 2026
          </h1>
        </div>
        <div style={{ ...tile, background: "white" }}>
          <h1 {...$.title({ fontSize: "2.2em", margin: 0 })}>
            {!you.totalMoneySpent && you.contractorEarnings?.amount ? (
              <>
                {you.firstName} got paid{" "}
                {USDollarNoCents.format(you.contractorEarnings.amount / 100)}{" "}
                this year on HCB.
              </>
            ) : (
              <>
                {you.firstName} spent{" "}
                {USDollar.format(Math.abs(you.totalMoneySpent / 100))} this
                year on HCB.
              </>
            )}
          </h1>
        </div>
        {hasSpending && (
          <div style={{ ...tile, background: "black", padding: "0 16px" }}>
            <Content data={data} />
          </div>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridAutoRows: "1fr",
          height: "600px",
          gap: "16px"
        }}
      >
        {shown.map((fact) => (
          <div
            key={fact.key}
            style={{
              ...tile,
              background: fact.background,
              border: "2px solid white",
              textAlign: "center"
            }}
          >
            <h1 {...$.title({ fontSize: "1.5em", color: "white", margin: 0 })}>
              {fact.text}
            </h1>
          </div>
        ))}
      </div>
    </div>
  );
});

export default OnePager;
