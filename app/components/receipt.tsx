import Image from "next/image";
import styles from "./receipt.module.css";

export type ReceiptBooking = {
  id: string;
  formType: "customer" | "associate";
  data: Record<string, string | boolean>;
  createdAt: string;
};

const smallNumbers = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function belowThousand(value: number): string {
  const words: string[] = [];
  if (value >= 100) {
    words.push(`${smallNumbers[Math.floor(value / 100)]} Hundred`);
    value %= 100;
  }
  if (value >= 20) {
    words.push(tens[Math.floor(value / 10)]);
    value %= 10;
  }
  if (value > 0) words.push(smallNumbers[value]);
  return words.join(" ");
}

function amountInWords(input: string): string {
  const amount = Number(input.replaceAll(",", ""));
  if (!Number.isFinite(amount) || amount < 0) return "—";
  let value = Math.round(amount);
  if (value === 0) return "Zero Rupees Only";
  const groups: Array<[number, string]> = [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"], [1, ""]];
  const parts: string[] = [];
  for (const [divisor, label] of groups) {
    if (value >= divisor) {
      const count = Math.floor(value / divisor);
      parts.push(`${belowThousand(count)}${label ? ` ${label}` : ""}`);
      value %= divisor;
    }
  }
  return `${parts.join(" ")} Rupees Only`;
}

function Value({ text, left, top, width, bold = false, small = false }: {
  text: string; left: number; top: number; width?: number; bold?: boolean; small?: boolean;
}) {
  return <span className={`${styles.value} ${bold ? styles.bold : ""} ${small ? styles.small : ""}`} style={{ left, top, width }}>
    {text}
  </span>;
}

function Mark({ left, top }: { left: number; top: number }) {
  return <span aria-hidden="true" className={styles.mark} style={{ left, top }}>✓</span>;
}

export default function Receipt({ booking }: { booking: ReceiptBooking }) {
  const { data } = booking;
  const paymentMode = String(data.paymentMode ?? "").toLowerCase().replaceAll(" ", "");
  const accountType = String(data.bookingType ?? "Booking Amount").toLowerCase();
  const transactionDate = String(data.transactionDate ?? new Date(booking.createdAt).toLocaleDateString("en-GB"));
  const project = String(data.projectName ?? "SwapnaBhoomi Township");
  const transactionNo = String(data.transactionId ?? "");
  const amount = String(data.bookingAmount ?? "");

  return <article className={styles.receipt} id="receipt">
    <Image className={styles.background} src="/booking-receipt-template.jpg" alt="" width={1152} height={768} unoptimized priority />
    <Value text={booking.id} left={170} top={172} width={240} small />
    <Value text={new Date(booking.createdAt).toLocaleDateString("en-GB")} left={929} top={169} width={174} small />
    <Value text={String(data.fullName ?? data.customerName ?? "")} left={334} top={226} width={765} />
    <Value text={String(data.mobileNumber ?? data.customerMobile ?? "")} left={334} top={259} width={765} />
    <Value text={amount ? `₹ ${amount}` : ""} left={334} top={291} width={765} />
    <Value text={amountInWords(amount)} left={334} top={324} width={765} small />
    {paymentMode.includes("cash") && <Mark left={336} top={354} />}
    {paymentMode.includes("cheque") && <Mark left={454} top={354} />}
    {(paymentMode.includes("neft") || paymentMode.includes("rtgs")) && <Mark left={595} top={354} />}
    {paymentMode.includes("upi") && <Mark left={766} top={354} />}
    {paymentMode.includes("other") && <Mark left={865} top={354} />}
    <Value text={transactionNo} left={565} top={394} width={190} small />
    <Value text={transactionDate} left={906} top={394} width={190} small />
    {accountType.includes("booking") && <Mark left={336} top={430} />}
    {accountType.includes("emi") && <Mark left={545} top={430} />}
    {accountType.includes("part") && <Mark left={657} top={430} />}
    {accountType.includes("other") && <Mark left={844} top={430} />}
    <span aria-hidden="true" className={styles.projectCover} />
    <Value text={project} left={335} top={464} width={760} bold />
    <Value text={String(data.plotNo ?? "")} left={334} top={497} width={765} />
    <Value text={String(data.remarks ?? "")} left={334} top={530} width={765} />
  </article>;
}
