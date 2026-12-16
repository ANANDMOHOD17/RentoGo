import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Mail, Phone, MapPin, Calendar, FileText, CheckCircle2 } from 'lucide-react';

export const PrivacyPolicy = () => {
  return (
    <div className="policy-page-root">
      <div className="container policy-container">
        {/* Header Block */}
        <header className="policy-header">
          <div className="policy-eyebrow">LEGAL COMPLIANCE & DATA PROTECTION</div>
          <h1 className="policy-title">Privacy Policy</h1>
          <div className="policy-meta-row">
            <span className="policy-meta-item">
              <Calendar size={14} aria-hidden="true" />
              <span>Last Updated: October 17, 2026</span>
            </span>
            <span className="policy-meta-item">
              <Shield size={14} aria-hidden="true" />
              <span>Governing Law: DPDP Act 2023 (India) & GDPR Aligned</span>
            </span>
          </div>
        </header>

        <div className="policy-content-card card">
          {/* Notice & Scope */}
          <section className="policy-section">
            <h2>1. Introduction & Overview</h2>
            <p>
              This Privacy Policy describes how <strong>[FILL IN: Rentogo Technologies Private Limited]</strong> ("Rentogo", "we", "us", or "our") collects, uses, processes, stores, and discloses your personal data when you visit our website at <strong>rentogo.in</strong> (the "Platform") or use our rental discovery and property listing services.
            </p>
            <p>
              We operate in compliance with applicable data protection legislation, notably the <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> of India, the <strong>Information Technology Act, 2000</strong> and its Intermediary Guidelines, as well as the principles of the <strong>General Data Protection Regulation (GDPR)</strong> for international visitors.
            </p>
          </section>

          {/* Business Entity & Grievance Officer */}
          <section className="policy-section">
            <h2>2. Data Fiduciary & Grievance Officer</h2>
            <p>
              For the purposes of applicable data protection law, the Data Fiduciary (or Data Controller) is:
            </p>
            <div className="policy-callout-box">
              <p><strong>Legal Entity Name:</strong> [FILL IN: Rentogo Technologies Private Limited]</p>
              <p><strong>Corporate Identification Number (CIN):</strong> [FILL IN: U72900MH2026PTC000000]</p>
              <p><strong>GSTIN:</strong> [FILL IN: 27AAAAA0000A1Z5]</p>
              <p><strong>Registered Office Address:</strong> [FILL IN: Plot No. X, Dharampeth / Sadar, Nagpur, Maharashtra - 440010, India]</p>
              <p><strong>Official Contact Email:</strong> contact@rentogo.in</p>
            </div>
            <p>
              Under Section 13(2) of the DPDP Act, 2023 and Rule 3(2) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, our designated <strong>Grievance Officer</strong> for addressing privacy and data protection concerns is:
            </p>
            <div className="policy-callout-box">
              <p><strong>Name of Grievance Officer:</strong> [FILL IN: Name of Grievance Officer]</p>
              <p><strong>Designation:</strong> Grievance & Compliance Officer</p>
              <p><strong>Address:</strong> [FILL IN: Plot No. X, Dharampeth, Nagpur, Maharashtra - 440010, India]</p>
              <p><strong>Grievance Email:</strong> grievance@rentogo.in (Response within 36 business hours)</p>
            </div>
          </section>

          {/* Categories of Data Collected */}
          <section className="policy-section">
            <h2>3. Information We Collect</h2>
            <p>We adhere to the principle of <strong>Data Minimisation</strong> and only collect information strictly necessary to provide and secure our rental discovery services:</p>
            <ul>
              <li>
                <strong>Account & Registration Information:</strong> When you register an account as a Renter, Property Owner, or Agent, we collect your full name, email address, password (stored strictly in salted cryptographic hash format via bcrypt), and optional contact phone number.
              </li>
              <li>
                <strong>Property Listing Data:</strong> For Property Owners and Agents who publish rental listings, we collect property titles, descriptions, address, locality, city, state, postal code, approximate or exact geographic coordinates, rental amounts, deposit values, interior specifications, photos, and designated contact preferences.
              </li>
              <li>
                <strong>Inquiry & Communications Data:</strong> When you submit a rental inquiry or request a visit through a property listing card, we collect your name, email address, and message text to transmit directly to the designated listing owner or agent.
              </li>
              <li>
                <strong>Technical & Session Data:</strong> We collect essential technical session identifiers, IP addresses (used for geographic rate limiting and security, never sold), browser user-agent strings, device type, and operating system details.
              </li>
              <li>
                <strong>Preferences & Favorites:</strong> For registered and guest users, we store shortlisted rental property IDs in your browser's local storage and database profile to maintain your saved collection.
              </li>
            </ul>
            <div className="policy-alert-box">
              <strong>Notice on Sensitive Personal Data:</strong> Rentogo does <em>not</em> collect national identification numbers (e.g. Aadhaar, PAN, SSN), financial account credentials, credit/debit card numbers, biometric data, religious beliefs, or medical history. Do not submit sensitive identity documents through public listing forms.
            </div>
          </section>

          {/* Legal Basis & Consent */}
          <section className="policy-section">
            <h2>4. Legal Basis for Processing & Consent</h2>
            <p>We process your personal data under the following recognized legal grounds:</p>
            <ul>
              <li>
                <strong>Consent (Section 6, DPDP Act 2023 / Article 6(1)(a), GDPR):</strong> When you register an account, check the consent box on inquiry forms, or accept non-essential cookies. You have the right to withdraw your consent at any time.
              </li>
              <li>
                <strong>Contractual Necessity:</strong> Processing required to maintain your user account, list your rental property, or route your property inquiries to owners.
              </li>
              <li>
                <strong>Certain Legitimate Uses / Legal Obligations:</strong> Preventing fraudulent listings, mitigating spam attacks, enforcing rate limits, and complying with statutory record-keeping directives under the Information Technology Act.
              </li>
            </ul>
          </section>

          {/* Data Sharing & Third Parties */}
          <section className="policy-section">
            <h2>5. Third-Party Disclosures & Data Sharing</h2>
            <p>We do not sell, rent, or trade your personal data to marketing brokers. We share data only with:</p>
            <ul>
              <li>
                <strong>Listing Owners and Agents:</strong> When you explicitly submit an inquiry on a listing, your name, email, and inquiry message are shared with that specific property owner or broker so they can respond to you.
              </li>
              <li>
                <strong>Mapping and Geocoding Providers:</strong> We integrate with <strong>OpenStreetMap</strong> and open geocoding/routing services. When calculating road directions, your destination coordinates are processed securely; your real-time starting location is never logged to our database.
              </li>
              <li>
                <strong>Infrastructure & Cloud Providers:</strong> Our database is hosted on secure cloud infrastructure located in compliance with data residency standards. Image assets may be served through Content Delivery Networks (e.g., Cloudinary) solely for asset caching and delivery.
              </li>
              <li>
                <strong>Law Enforcement & Statutory Bodies:</strong> Only when strictly required by a court order, subpoena, or lawful government mandate issued under Section 69 of the Information Technology Act.
              </li>
            </ul>
          </section>

          {/* Retention Period */}
          <section className="policy-section">
            <h2>6. Data Storage & Retention</h2>
            <p>
              We retain personal data only for as long as necessary to fulfill the purposes for which it was gathered:
            </p>
            <ul>
              <li><strong>Active Accounts:</strong> Maintained until you request account closure or data erasure.</li>
              <li><strong>Inactive Inquiries:</strong> Rental inquiries are archived and purged after 180 days.</li>
              <li><strong>Security Logs & IP records:</strong> Retained for a maximum of 30 days for cybersecurity auditing, then permanently deleted.</li>
              <li><strong>Delisted Properties:</strong> Withdrawn listings are unindexed immediately and deleted from active discovery queues.</li>
            </ul>
          </section>

          {/* User Rights */}
          <section className="policy-section">
            <h2>7. Your Data Rights & How to Exercise Them</h2>
            <p>Under the DPDP Act 2023 and GDPR, you have enforceable rights regarding your personal information:</p>
            <ul>
              <li><strong>Right to Access:</strong> Request a summary of the personal data we process about you.</li>
              <li><strong>Right to Correction & Completion:</strong> Update or correct inaccurate or incomplete profile data in your Dashboard.</li>
              <li><strong>Right to Erasure / Account Deletion:</strong> Request the complete deletion of your account and associated listing records.</li>
              <li><strong>Right of Grievance Redressal:</strong> Submit a grievance directly to our Grievance Officer, with guaranteed review.</li>
              <li><strong>Right to Nominate:</strong> (DPDP Act) The right to nominate an individual to exercise your rights in the event of incapacity.</li>
            </ul>
            <p>
              To exercise any of these rights, email us at <strong>compliance@rentogo.in</strong> with the subject line <em>"Data Subject Request"</em>. We will verify your identity and process the request free of charge within 30 days.
            </p>
          </section>

          {/* Children's Privacy */}
          <section className="policy-section">
            <h2>8. Protection of Children</h2>
            <p>
              Rentogo is strictly intended for individuals who are 18 years of age or older. We do not knowingly collect personal data from minors. If we learn that an account has been created by a person under 18 years without verifiable parental consent, we will promptly delete all associated records.
            </p>
          </section>

          {/* Changes */}
          <section className="policy-section">
            <h2>9. Updates to This Policy</h2>
            <p>
              We may revise this Privacy Policy from time to time to reflect legal changes or platform updates. Any material changes will be notified via a prominent banner on the Platform or via email to registered users.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
