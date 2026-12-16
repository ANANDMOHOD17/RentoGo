import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Scale, AlertTriangle, ShieldCheck, Calendar } from 'lucide-react';

export const Terms = () => {
  return (
    <div className="policy-page-root">
      <div className="container policy-container">
        <header className="policy-header">
          <div className="policy-eyebrow">LEGAL AGREEMENT & PLATFORM RULES</div>
          <h1 className="policy-title">Terms & Conditions of Service</h1>
          <div className="policy-meta-row">
            <span className="policy-meta-item">
              <Calendar size={14} aria-hidden="true" />
              <span>Last Updated: October 17, 2026</span>
            </span>
            <span className="policy-meta-item">
              <Scale size={14} aria-hidden="true" />
              <span>Jurisdiction: Maharashtra, India</span>
            </span>
          </div>
        </header>

        <div className="policy-content-card card">
          {/* Section 1 */}
          <section className="policy-section">
            <h2>1. Acceptance of Terms</h2>
            <p>
              These Terms and Conditions ("Terms") constitute a legally binding agreement between you ("User", "you", or "your") and <strong>[FILL IN: Rentogo Technologies Private Limited]</strong> ("Rentogo", "we", "us", or "our"), governing your access to and use of the website located at <strong>rentogo.in</strong> (the "Platform") and any associated services.
            </p>
            <p>
              By accessing, browsing, registering an account, or listing a property on Rentogo, you confirm that you have read, understood, and agreed to be bound by these Terms and our <Link to="/privacy">Privacy Policy</Link>. If you do not agree to these Terms, you must discontinue your use of the Platform immediately.
            </p>
          </section>

          {/* Section 2 */}
          <section className="policy-section">
            <h2>2. Nature of Platform & Intermediary Status</h2>
            <p>
              Rentogo functions solely as an online discovery marketplace and technology platform that connects prospective tenants ("Seekers") with independent property owners and authorized real estate agents ("Listings Providers").
            </p>
            <div className="policy-callout-box">
              <p>
                <strong>Statutory Intermediary Notice:</strong> Rentogo is an "Intermediary" as defined under Section 2(1)(w) of the Information Technology Act, 2000. Rentogo does not own, manage, lease, inspect, guarantee, or operate the residential properties displayed on the Platform. Rentogo is not a party to any lease agreement, tenancy contract, rental transaction, or financial deposit exchanged between Seekers and Listing Providers.
              </p>
            </div>
          </section>

          {/* Section 3 */}
          <section className="policy-section">
            <h2>3. User Eligibility & Accounts</h2>
            <ul>
              <li><strong>Age Requirement:</strong> You must be at least 18 years of age and legally competent to enter into binding contracts under the Indian Contract Act, 1872.</li>
              <li><strong>Account Security:</strong> You are responsible for safeguarding your login credentials. You agree to notify us immediately at <strong>security@rentogo.in</strong> if you suspect unauthorized access to your account.</li>
              <li><strong>Account Accuracy:</strong> All information provided during registration must be truthful, current, and complete. Impersonation of any person or entity is strictly prohibited.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="policy-section">
            <h2>4. Property Listing Guidelines & Owner Warranties</h2>
            <p>If you submit a property listing on Rentogo, you explicitly warrant and agree that:</p>
            <ul>
              <li>You are the verified legal owner of the property, or an authorized real estate agent holding explicit written power of attorney or authorization from the legal owner.</li>
              <li>All listing descriptions, photographs, rental prices, deposit figures, furnishing conditions, and locality details are true, accurate, and not misleading.</li>
              <li>The property complies with all applicable local municipal building codes, zoning regulations, and fire safety standards in Maharashtra or other respective jurisdictions.</li>
              <li>You will not discriminate against any applicant on the grounds of religion, caste, gender, sexual orientation, marital status, or dietary preference in violation of applicable laws.</li>
              <li>You grant Rentogo a non-exclusive, royalty-free, worldwide license to host, display, and format your submitted listing descriptions and images on the Platform.</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="policy-section">
            <h2>5. Verification Disclaimer & Renter Due Diligence</h2>
            <p>
              Where a listing displays a "Verified" badge or "Freshness" indicator, this signifies that our moderation team confirmed listing attributes (such as active owner contact or basic photographic consistency) at the recorded date. <strong>A verification badge is not a warranty or guarantee of property safety, habitability, title legality, or neighborhood suitability.</strong>
            </p>
            <div className="policy-alert-box">
              <strong>Essential Safety Advice:</strong> Renters must physically inspect properties in person, verify ownership documentation, and execute a formal registered rental agreement before paying any advance deposit or token money. Never wire money to unverified bank accounts without an in-person meeting.
            </div>
          </section>

          {/* Section 6 */}
          <section className="policy-section">
            <h2>6. Prohibited Activities</h2>
            <p>You agree not to engage in any of the following activities on the Platform:</p>
            <ul>
              <li>Posting fictitious, duplicate, expired, or bait-and-switch rental listings.</li>
              <li>Using automated scraping tools, bots, crawlers, or scripts to harvest listing data, photos, or contact information.</li>
              <li>Attempting to bypass security measures, probe vulnerabilities, or overload server infrastructure through denial-of-service attacks.</li>
              <li>Transmitting defamatory, obscene, harassing, fraudulent, or unlawful content.</li>
            </ul>
          </section>

          {/* Section 7 */}
          <section className="policy-section">
            <h2>7. Limitation of Liability</h2>
            <p>
              To the fullest extent permitted by applicable Indian law, Rentogo, its directors, officers, employees, and affiliates shall not be liable for any indirect, incidental, punitive, or consequential damages, including loss of profits, data, goodwill, or rental deposits, resulting from:
            </p>
            <ul>
              <li>Any inaccuracy or omission in property listings created by third-party owners.</li>
              <li>Any disputes, breach of tenancy contracts, or misconduct between owners and tenants.</li>
              <li>Temporary technical platform interruptions, map routing discrepancies, or data transfer latency.</li>
            </ul>
            <p>
              Our total aggregate liability under any circumstances shall be limited to the total fees, if any, paid by you directly to Rentogo in the three (3) months preceding the claim, or INR 1,000, whichever is less.
            </p>
          </section>

          {/* Section 8 */}
          <section className="policy-section">
            <h2>8. Governing Law & Jurisdiction</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of <strong>India</strong>. Any dispute, claim, or controversy arising out of or relating to these Terms or your use of the Platform shall be subject to the exclusive jurisdiction of the competent courts located in <strong>[FILL IN: Nagpur / Mumbai, Maharashtra, India]</strong>.
            </p>
          </section>

          {/* Section 9 */}
          <section className="policy-section">
            <h2>9. Contact & Notices</h2>
            <p>For questions or notices regarding these Terms, contact our legal team at:</p>
            <div className="policy-callout-box">
              <p><strong>Entity:</strong> [FILL IN: Rentogo Technologies Private Limited]</p>
              <p><strong>Address:</strong> [FILL IN: Plot No. X, Dharampeth / Sadar, Nagpur, Maharashtra - 440010, India]</p>
              <p><strong>Email:</strong> legal@rentogo.in</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Terms;
