import $ from "../utils/theme";
import type { SlideProps, SlideOptions } from "../internals/slidesHelper";
import { USDollarNoCents } from "../utils/formatter";
import { formatDuration } from "./Wise";
import Background from "../components/Background";
import CountUp from "react-countup";
import React from "react";

// A stack of invoices, each slammed with an APPROVED stamp.
export default function Payroll({ data }: SlideProps) {
  const paid = data.individual.contractorsPaid!;
  const reviewedInvoices = paid.invoiceCount > 0;
  const cards = Math.min(reviewedInvoices ? paid.invoiceCount : paid.paymentCount, 4);
  // Payments cover goods and vendors too, so don't call everyone a contractor.
  const people = `${paid.recipientCount} ${paid.recipientCount === 1 ? "person" : "people"}`;

  return (
    <>
      <h1 {...$.title({ fontSize: "2.6em", color: $.white })}>
        {reviewedInvoices ? (
          <>You approved <span {...$({ color: "#ffd166" })}><CountUp end={paid.invoiceCount} /></span> invoice{paid.invoiceCount === 1 ? "" : "s"} this year.</>
        ) : (
          <>You sent <span {...$({ color: "#ffd166" })}><CountUp end={paid.paymentCount} /></span> payment{paid.paymentCount === 1 ? "" : "s"} this year.</>
        )}
      </h1>

      <div {...$({ position: "relative", height: "300px", marginTop: $.s4, marginBottom: $.s3 })}>
        {Array.from({ length: cards }).map((_, i) => {
          const tilt = [-6, 4, -2, 5][i];
          return (
            // The keyframes animate `transform`, so the drop-in lives on this
            // wrapper and the tilt on the card inside it.
            <div
              key={i}
              {...$({
                position: "absolute",
                left: `${40 + i * 14}px`,
                top: `${i * 16}px`,
                opacity: 0,
                animate$fadeIn: { args: ["fromTop"], delay: `${0.2 + i * 0.35}s`, duration: "0.4s" }
              })}
            >
              <div
                {...$({
                  position: "relative",
                  width: "230px",
                  height: "250px",
                  background: $.white,
                  borderRadius: "6px",
                  boxShadow: "0 10px 24px rgba(0,0,0,0.25)",
                  transform: `rotate(${tilt}deg)`,
                  padding: "16px",
                  color: $.black
                })}
              >
                <div {...$({ fontWeight: 800, fontSize: "0.9em", letterSpacing: "0.05em" })}>{reviewedInvoices ? "INVOICE" : "PAYMENT"}</div>
                <div {...$({ color: $.muted, fontSize: "0.75em", marginBottom: "14px" })}>#{String(Math.max(1, (reviewedInvoices ? paid.invoiceCount : paid.paymentCount) - (cards - 1 - i))).padStart(3, "0")}</div>
                {[90, 70, 80, 55].map((w, j) => (
                  <div key={j} {...$({ height: "8px", width: `${w}%`, background: $.smoke, borderRadius: "4px", marginBottom: "10px" })} />
                ))}
                <div {...$({ position: "absolute", bottom: "34px", right: "16px", opacity: 0, animate$zoomIn: { delay: `${0.5 + i * 0.35}s`, duration: "0.2s" } })}>
                  <div
                    {...$({
                      border: `4px solid ${$.red}`,
                      color: $.red,
                      borderRadius: "6px",
                      padding: "4px 10px",
                      fontWeight: 900,
                      fontSize: "1.4em",
                      letterSpacing: "0.08em",
                      transform: "rotate(-14deg)"
                    })}
                  >
                    {reviewedInvoices ? "APPROVED" : "PAID"}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <h2 {...$.headline({ color: $.white })}>
        You paid {people} <span {...$({ color: "#ffd166", fontWeight: 800 })}>{USDollarNoCents.format(paid.amount / 100)}</span> through HCB.
      </h2>
      {paid.medianApprovalSeconds != null && (
        <h2 {...$.headline({ color: $.white, fontStyle: "italic", marginTop: $.s3, opacity: 0, animate$fadeIn: { delay: "1.8s" } })}>
          {/* With one invoice there's no "usually" about it. */}
          You {paid.invoiceCount > 1 ? "usually " : ""}signed off in {formatDuration(paid.medianApprovalSeconds)}.
        </h2>
      )}
      <Background />
    </>
  );
}

Payroll.config = {
  bg: "linear-gradient(160deg, #3a1d5c 0%, #6b2fa0 60%, #a633d6 100%)",
  duration: 10_000,
  skipSlide: (data) => !data.individual.contractorsPaid?.amount
} satisfies SlideOptions;
