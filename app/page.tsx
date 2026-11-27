"use client";

import Image from "next/image";
import { FormEvent, useMemo, useState } from "react";

type FormKind = "customer" | "associate";
type Booking = {
  id: string;
  formType: FormKind;
  data: Record<string, string | boolean>;
  createdAt: string;
};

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

function Receipt({ booking }: { booking: Booking }) {
  const data = booking.data;
  const name = String(data.fullName ?? data.customerName ?? "Customer");
  const project = String(data.projectName ?? "SwapnaBhoomi Township");
  const plot = String(data.plotNo ?? "—");
  const amount = String(data.bookingAmount ?? "—");
  const date = new Date(booking.createdAt).toLocaleDateString("en-IN");
  return <div className="receipt" id="receipt">
    <div className="receipt-top">
      <Image src="/swapnabhoomi-logo-nobg.png" alt="SwapnaBhoomi Township" width={250} height={86} />
      <div className="receipt-title">BOOKING AMOUNT <strong>RECEIPT</strong></div>
      <div className="receipt-tagline">INVEST <i /> BUILD <i /> BELONG</div>
    </div>
    <div className="receipt-ref"><span>Receipt No. : <b>{booking.id}</b></span><span>Date : <b>{date}</b></span></div>
    <div className="receipt-fields">
      <ReceiptLine label="Received with Thanks from" value={name} />
      <ReceiptLine label="Contact No." value={String(data.mobileNumber ?? data.customerMobile ?? "—")} />
      <ReceiptLine label="Amount (₹)" value={amount ? `₹ ${amount}` : "—"} />
      <ReceiptLine label="Amount in Words" value="As recorded in booking application" />
      <ReceiptLine label="Payment Mode" value={String(data.paymentMode ?? "—")} />
      <ReceiptLine label="On Account of" value={String(data.bookingType ?? "Booking Amount")} />
      <ReceiptLine label="Project" value={project} />
      <ReceiptLine label="Plot / Unit No." value={plot} />
      <ReceiptLine label="Remarks" value={String(data.remarks || "—")} />
    </div>
    <div className="receipt-bottom"><div className="receipt-thanks">🤝 <span>Thank you for your valuable trust in<br /><b>SwapnaBhoomi Township.</b></span></div><div className="authorized">Authorized Signature</div></div>
    <div className="receipt-wave" />
  </div>;
}

function ReceiptLine({ label, value }: { label: string; value: string }) {
  return <div className="receipt-line"><span>{label}</span><b>{value}</b></div>;
}

export default function Home() {
  const [kind, setKind] = useState<FormKind | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const title = useMemo(() => kind === "associate" ? "Associate Joining Form" : "Customer Booking Form", [kind]);

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!kind) return;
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

  function downloadReceipt() {
    window.print();
  }

  return <main className="site-shell">
    <header className="site-header">
      <a className="brand" href="#home" onClick={() => { setKind(null); setBooking(null); }} aria-label="Signature Developers home">
        <Image src="/signature-logo.png" alt="Signature Developers" width={210} height={72} priority />
      </a>
      <div className="header-right"><span>BOOKING PORTAL</span><i /> <b>Secure application</b></div>
    </header>

    {!kind ? <section className="home-view" id="home">
      <div className="hero-copy"><span className="eyebrow">SIGNATURE DEVELOPERS · SWAPNABHOOMI TOWNSHIP</span>
        <h1>Every new beginning<br /><em>starts with a place.</em></h1>
        <p>Choose the form that fits your journey. Your details are securely submitted to our booking team.</p>
      </div>
      <div className="choice-grid">
        <button className="choice-card" onClick={() => setKind("customer")}>
          <span className="choice-icon">⌂</span><span className="choice-kicker">FOR BUYERS</span><strong>Customer booking</strong>
          <span className="choice-description">Book your plot or simplex at SwapnaBhoomi Township.</span><span className="choice-link">Open customer form <b>↗</b></span>
          <span className="choice-index">01</span>
        </button>
        <button className="choice-card associate-card" onClick={() => setKind("associate")}>
          <span className="choice-icon">♙</span><span className="choice-kicker">FOR PARTNERS</span><strong>Associate joining</strong>
          <span className="choice-description">Join our associate network and start your booking journey.</span><span className="choice-link">Open associate form <b>↗</b></span>
          <span className="choice-index">02</span>
        </button>
      </div>
      <div className="home-note"><span>✦</span> A simple, guided application with a receipt available after successful submission.</div>
    </section> : <section className="form-view">
      <div className="form-heading">
        <button className="back-button" onClick={() => { setKind(null); setError(""); }}>← <span>All forms</span></button>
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
    </section>}

    <footer className="site-footer"><span>© Signature Developers</span><span>INVEST <i /> BUILD <i /> BELONG</span></footer>

    {booking && <div className="success-overlay" role="dialog" aria-modal="true" aria-labelledby="success-title"><div className="success-modal">
      <button className="modal-close" aria-label="Close" onClick={() => setBooking(null)}>×</button>
      <Image className="modal-logo" src="/signature-logo.png" alt="Signature Developers" width={170} height={58} />
      <div className="success-check">✓</div><div className="success-ribbon"><h2 id="success-title">Booking Submitted Successfully!</h2></div>
      <p className="success-copy">Your {booking.formType === "customer" ? "customer booking" : "associate application"} has been created and is under verification.</p>
      <div className="booking-summary"><div className="booking-id"><span>BOOKING ID</span><strong>{booking.id}</strong></div><p><b>Name</b><span>{String(booking.data.fullName ?? booking.data.customerName ?? "—")}</span></p><p><b>Project</b><span>{String(booking.data.projectName ?? "—")}</span></p><p><b>Booking Type</b><span>{String(booking.data.bookingType ?? "Associate joining")}</span></p><p><b>Plot No.</b><span>{String(booking.data.plotNo ?? "—")}</span></p><p><b>Booking Amount</b><span>₹{String(booking.data.bookingAmount ?? "—")}</span></p></div>
      <div className="receipt-prompt">▣ &nbsp; Your booking receipt is ready to print or save as PDF.</div>
      <div className="modal-actions"><button className="print-button" onClick={downloadReceipt}>▣ &nbsp; Download Receipt</button><button className="later-button" onClick={() => setBooking(null)}>Done</button></div>
    </div><div className="print-only"><Receipt booking={booking} /></div></div>}
  </main>;
}
