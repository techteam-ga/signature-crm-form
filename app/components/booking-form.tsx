"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import Receipt, { type ReceiptBooking } from "./receipt";

type FormKind = "customer" | "associate";
const projects = ["Select Project", "SwapnaBhoomi Township", "Eco Vista – Dhanbad"];
const states = ["Select", "Jharkhand", "West Bengal", "Bihar", "Odisha", "Uttar Pradesh", "Other"];
const genders = ["Select", "Male", "Female", "Other"];
const statuses = ["Select", "Single", "Married", "Other"];
const professions = ["Select", "Business", "Salaried", "Self-employed", "Professional", "Other"];
const paymentModes = ["Select Mode", "Cash", "Cheque", "NEFT / RTGS", "UPI", "Other"];

function Field({ label, name, required, type = "text", placeholder, options, wide = false, defaultValue }: {
  label: string; name: string; required?: boolean; type?: string; placeholder?: string;
  options?: string[]; wide?: boolean; defaultValue?: string;
}) {
  return <label className={`field ${wide ? "field-wide" : ""}`}>
    <span>{label}{required && <b className="required"> *</b>}</span>
    {options ? <select name={name} required={required} defaultValue={defaultValue ?? options[0]}>
      {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select> : <input name={name} type={type} required={required} placeholder={placeholder} defaultValue={defaultValue} />}
  </label>;
}

function Section({ number, title, children, gold = false }: { number: string; title: string; children: React.ReactNode; gold?: boolean }) {
  return <section className={`form-section ${gold ? "gold-section" : ""}`}>
    <h2><span className="section-number">{number}</span>{title}</h2>
    <div className="section-content">{children}</div>
  </section>;
}

export default function BookingForm({ kind }: { kind: FormKind }) {
  const [booking, setBooking] = useState<ReceiptBooking | null>(null);
  const receiptRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const title = kind === "associate" ? "Associate Joining Form" : "Customer Booking Form";

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true); setError("");
    const formData = new FormData(event.currentTarget);
    const data: Record<string, string | boolean> = Object.fromEntries(formData.entries()) as Record<string, string>;
    event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name]').forEach((checkbox) => {
      data[checkbox.name] = checkbox.checked;
    });
    try {
      const response = await fetch("/api/bookings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formType: kind, data }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your form could not be submitted. Please try again.");
      setBooking(result.booking);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally { setPending(false); }
  }

  async function downloadReceipt() {
    if (!receiptRef.current || !booking) return;
    const images = Array.from(receiptRef.current.querySelectorAll("img"));
    await Promise.all(images.map((image) => image.decode().catch(() => undefined)));
    const canvas = await html2canvas(receiptRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      windowWidth: 1152,
      windowHeight: 768,
      onclone: (documentClone) => {
        // The live receipt sits behind the success dialog. Bring the cloned
        // receipt layer forward so html2canvas captures its dynamic text.
        const downloadLayer = documentClone.querySelector<HTMLElement>(".receipt-download");
        if (downloadLayer) downloadLayer.style.zIndex = "9999";
        const receipt = documentClone.querySelector<HTMLElement>("#receipt");
        if (receipt) receipt.style.zIndex = "1";
      },
    });
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [300, 200] });
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 300, 200);
    pdf.save(`${booking.id}-receipt.pdf`);
  }

  return <main className="site-shell">
    <section className="form-view">
      <div className="form-heading">
        <Link className="back-button" href="/">← <span>All forms</span></Link>
        <div className="form-heading-brand"><Image src="/signature-logo.png" alt="Signature Developers" width={150} height={52} /><span className="heading-rule" /></div>
        <h1>{title}</h1><p>{kind === "associate" ? "Associate joining is valid only with a plot booking." : "Plot / Simplex Booking (CRM)"}</p>
      </div>
      <form className="booking-form" onSubmit={submitForm}>
        {kind === "customer" ? <>
          <div className="sponsor-strip"><span className="sponsor-label">✦ &nbsp; Referral / Associate Details</span><Field label="Associate Name" name="associateName" defaultValue="UAT SPA 01" /><Field label="Sponsor ID" name="sponsorId" defaultValue="SG000123" /><Field label="Associate Rank" name="associateRank" defaultValue="SPA" /></div>
          <div className="steps"><span className="active-step">● &nbsp;1. Customer Details</span><span>▰ &nbsp;2. Booking Details</span><span>▣ &nbsp;3. Payment</span><span>✓ &nbsp;4. Confirmation</span></div>
          <Section number="01" title="Customer Information"><div className="field-grid two-col"><Field label="Full Name (as per PAN)" name="fullName" required /><Field label="Mobile Number" name="mobileNumber" type="tel" required placeholder="+91 98765 43210" /><Field label="Email ID" name="email" type="email" /><Field label="Alternate Mobile Number" name="alternateMobile" type="tel" placeholder="+91" /></div></Section>
          <Section number="02" title="Personal Details"><div className="field-grid four-col"><Field label="Date of Birth" name="dateOfBirth" type="date" required /><Field label="Gender" name="gender" options={genders} required /><Field label="Marital Status" name="maritalStatus" options={statuses} required /><Field label="Profession" name="profession" options={professions} required /><Field label="Annual Income (₹)" name="annualIncome" type="number" /><Field label="Father’s / Spouse’s Name" name="guardianName" required wide /></div></Section>
          <Section number="03" title="Address Details"><div className="field-grid four-col"><Field label="Current Address" name="currentAddress" required wide /><Field label="City / Town" name="city" required /><Field label="District" name="district" required /><Field label="State" name="state" options={states} required /><Field label="PIN Code" name="pinCode" required /><label className="check-field field-wide"><input type="checkbox" name="permanentAddressDifferent" value="yes" /> Permanent Address (if different from current address)</label><Field label="Permanent Address" name="permanentAddress" wide /></div></Section>
          <Section number="04" title="KYC Details"><div className="field-grid two-col"><Field label="PAN Number" name="panNumber" required placeholder="ABCDE1234F" /><Field label="Aadhaar Number (optional)" name="aadhaarNumber" placeholder="XXXX XXXX XXXX" /></div></Section>
          <Section number="05" title="Booking Details"><div className="field-grid four-col"><Field label="Project Name" name="projectName" options={projects.slice(1)} required /><Field label="Booking Type" name="bookingType" options={["Plot Booking", "Simplex Booking"]} required /><Field label="Plot No. (if allotted)" name="plotNo" /><Field label="Plot Size" name="plotSize" placeholder="Sq. Ft." /><Field label="Configuration" name="configuration" options={["Select", "1 BHK", "2 BHK", "3 BHK", "Plot"]} /><Field label="Facing" name="facing" options={["Select", "North", "South", "East", "West"]} /></div></Section>
          <Section number="06" title="Pricing & Payment"><div className="field-grid five-col"><Field label="Basic Price (₹)" name="basicPrice" type="number" required /><Field label="EDC (₹)" name="edc" type="number" /><Field label="PLC (₹)" name="plc" type="number" /><Field label="Discount (₹)" name="discount" type="number" /><Field label="Total Price (₹)" name="totalPrice" type="number" /><Field label="Booking Amount (₹)" name="bookingAmount" type="number" required /><Field label="Payment Mode" name="paymentMode" options={paymentModes} required /><Field label="Transaction ID / UTR No." name="transactionId" required /><Field label="Transaction Date" name="transactionDate" type="date" required /><Field label="Remarks" name="remarks" /></div></Section>
          <Section number="07" title="Declarations & Consent"><div className="check-list"><label><input type="checkbox" name="declarationTruth" value="yes" required /> I hereby declare that the information provided is true, complete and correct to the best of my knowledge.</label><label><input type="checkbox" name="declarationTerms" value="yes" required /> I agree to the Company’s Terms & Conditions, Booking Policy, Cancellation & Refund Policy.</label><label><input type="checkbox" name="marketingConsent" value="yes" /> I consent to receive communication (SMS / Email / WhatsApp) from Signature Developers.</label></div></Section>
        </> : <>
          <div className="associate-sponsor"><div><span>✦ &nbsp; SPONSOR NAME</span><b>UAT SPA 01</b></div><div><span>▤ &nbsp; SPONSOR ID</span><b>SG000372</b></div><Field label="Application Date" name="applicationDate" type="date" required /></div>
          <Section number="01" title="Applicant (Associate) Information"><div className="field-grid two-col"><Field label="Full Name (as per PAN)" name="fullName" required /><Field label="Mobile Number" name="mobileNumber" type="tel" required placeholder="+91 98765 43210" /><Field label="Email ID" name="email" type="email" /><Field label="Proposed Rank" name="proposedRank" options={["PA – Property Advisor", "SPA – Senior Property Advisor", "Associate"]} required /></div></Section>
          <Section number="02" title="Personal Details"><div className="field-grid four-col"><Field label="Date of Birth" name="dateOfBirth" type="date" required /><Field label="Gender" name="gender" options={genders} required /><Field label="Marital Status" name="maritalStatus" options={statuses} required /><Field label="Profession" name="profession" options={professions} required /><Field label="Father’s / Spouse’s Name" name="guardianName" required wide /></div></Section>
          <Section number="03" title="Address Details"><div className="field-grid four-col"><Field label="Address (Current)" name="currentAddress" required wide /><Field label="City / Town" name="city" required /><Field label="District" name="district" required /><Field label="State" name="state" options={states} required /><Field label="PIN Code" name="pinCode" required /></div></Section>
          <Section number="04" title="ID Proof & Documents"><div className="field-grid two-col"><Field label="PAN Number" name="panNumber" required placeholder="ABCDE1234F" /><Field label="Aadhaar Number" name="aadhaarNumber" required placeholder="XXXX XXXX XXXX" /></div></Section>
          <Section number="05" title="Plot Booking Details" gold><div className="field-grid four-col"><Field label="Booking For" name="bookingFor" options={["Self (Applicant)", "Customer (My Reference)"]} required /><Field label="Project Name" name="projectName" options={projects.slice(1)} required /><Field label="Plot No." name="plotNo" required /><Field label="EDC (₹)" name="edc" type="number" /><Field label="PLC (₹)" name="plc" type="number" /><Field label="Plot Value (₹)" name="plotValue" type="number" required /><Field label="Booking Amount (₹)" name="bookingAmount" type="number" required /><Field label="Payment Mode" name="paymentMode" options={paymentModes} required /><Field label="Transaction ID / UTR No." name="transactionId" required /></div></Section>
          <Section number="06" title="Customer Details (if booking for Customer)" gold><div className="field-grid three-col"><Field label="Customer Name" name="customerName" /><Field label="Customer Mobile" name="customerMobile" type="tel" /><Field label="Booking ID (if any)" name="customerBookingId" /></div></Section>
          <Section number="07" title="Declaration"><div className="check-list"><label><input type="checkbox" name="declarationTruth" value="yes" required /> I hereby declare that the information provided by me is true and correct. I agree to abide by the company’s policies, terms & conditions and code of conduct as an Associate.</label></div></Section>
        </>}
        {error && <p className="error-message" role="alert">{error}</p>}
        <div className="submit-row"><button className="submit-button" disabled={pending}>{pending ? "Submitting…" : kind === "associate" ? "➤  Submit for Approval" : "➤  Save & Proceed"}</button><small>Your information is submitted securely.</small></div>
      </form>
    </section>

    {booking && <div className="success-overlay" role="dialog" aria-modal="true" aria-labelledby="success-title"><div className="success-modal">
      <button className="modal-close" aria-label="Close" onClick={() => setBooking(null)}>×</button>
      <Image className="modal-logo" src="/signature-logo.png" alt="Signature Developers" width={170} height={58} />
      <div className="success-check">✓</div><div className="success-ribbon"><h2 id="success-title">Booking Submitted Successfully!</h2></div>
      <p className="success-copy">Your {booking.formType === "customer" ? "customer booking" : "associate application"} has been created and is under verification.</p>
      <div className="booking-summary"><div className="booking-id"><span>BOOKING ID</span><strong>{booking.id}</strong></div><p><b>Name</b><span>{String(booking.data.fullName ?? booking.data.customerName ?? "—")}</span></p><p><b>Project</b><span>{String(booking.data.projectName ?? "—")}</span></p><p><b>Booking Type</b><span>{String(booking.data.bookingType ?? "Associate joining")}</span></p><p><b>Plot No.</b><span>{String(booking.data.plotNo ?? "—")}</span></p><p><b>Booking Amount</b><span>₹{String(booking.data.bookingAmount ?? "—")}</span></p></div>
      <div className="receipt-prompt">▣ &nbsp; Your booking receipt is ready to download as a PDF.</div>
      <div className="modal-actions"><button className="print-button" onClick={downloadReceipt}>▣ &nbsp; Download Receipt</button><button className="later-button" onClick={() => setBooking(null)}>Done</button></div>
    </div><div className="receipt-download" ref={receiptRef}><Receipt booking={booking} /></div></div>}
  </main>;
}
