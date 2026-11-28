import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return <main className="site-shell">
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Signature Developers home">
        <Image src="/signature-logo.png" alt="Signature Developers" width={210} height={72} priority />
      </Link>
      <div className="header-right"><span>BOOKING PORTAL</span><i /><b>Secure application</b></div>
    </header>
    <section className="home-view" id="home">
      <div className="hero-copy"><span className="eyebrow">SIGNATURE DEVELOPERS · SWAPNABHOOMI TOWNSHIP</span>
        <h1>Every new beginning<br /><em>starts with a place.</em></h1>
        <p>Choose the form that fits your journey. Your details are securely submitted to our booking team.</p>
      </div>
      <div className="choice-grid">
        <Link className="choice-card" href="/customer-booking">
          <span className="choice-icon">⌂</span><span className="choice-kicker">FOR BUYERS</span><strong>Customer booking</strong>
          <span className="choice-description">Book your plot or simplex at SwapnaBhoomi Township.</span><span className="choice-link">Open customer form <b>↗</b></span><span className="choice-index">01</span>
        </Link>
        <Link className="choice-card associate-card" href="/associate-joining">
          <span className="choice-icon">♙</span><span className="choice-kicker">FOR PARTNERS</span><strong>Associate joining</strong>
          <span className="choice-description">Join our associate network and start your booking journey.</span><span className="choice-link">Open associate form <b>↗</b></span><span className="choice-index">02</span>
        </Link>
      </div>
      <div className="home-note"><span>✦</span> A simple, guided application with a receipt available after successful submission.</div>
    </section>
    <footer className="site-footer"><span>© Signature Developers</span><span>INVEST <i /> BUILD <i /> BELONG</span></footer>
  </main>;
}
