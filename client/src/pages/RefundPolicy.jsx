import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, PackageX, IndianRupee, ShieldAlert, Calendar } from 'lucide-react';

export const RefundPolicy = () => {
  return (
    <div className="policy-page-root">
      <div className="container policy-container">
        <header className="policy-header">
          <div className="policy-eyebrow">CONSUMER DISCLOSURE & TRANSACTION RULES</div>
          <h1 className="policy-title">Refund, Cancellation & Shipping Policy</h1>
          <div className="policy-meta-row">
            <span className="policy-meta-item">
              <Calendar size={14} aria-hidden="true" />
              <span>Last Updated: October 17, 2026</span>
            </span>
            <span className="policy-meta-item">
              <IndianRupee size={14} aria-hidden="true" />
              <span>Platform Fee & Intermediary Model</span>
            </span>
          </div>
        </header>

        <div className="policy-content-card card">
          {/* Nature of Services */}
          <section className="policy-section">
            <h2>1. Nature of Services Provided</h2>
            <p>
              <strong>[FILL IN: Rentogo Technologies Private Limited]</strong> ("Rentogo") operates an online rental discovery platform located at <strong>rentogo.in</strong>. Rentogo provides digital information, search tools, interactive mapping, and communication routing to help renters find accommodation and assist property owners in listing properties across Maharashtra, India.
            </p>
          </section>

          {/* Physical Shipping Policy */}
          <section className="policy-section">
            <h2>2. Shipping & Delivery Policy</h2>
            <div className="policy-callout-box">
              <p>
                <strong>No Physical Merchandise:</strong> Rentogo provides purely digital information services and software tools. Rentogo does not sell, package, store, or physically ship any tangible products or merchandise. Consequently, no physical shipping timelines, transit fees, or courier tracking numbers apply to any interactions on this Platform.
              </p>
            </div>
          </section>

          {/* Security Deposits & Rental Payments */}
          <section className="policy-section">
            <h2>3. Tenancy Security Deposits & Monthly Rent Disclaimers</h2>
            <p>
              Please note the critical distinction between platform listing services and actual rental tenancy agreements:
            </p>
            <ul>
              <li>
                <strong>Rentogo is Not a Landlord or Payment Escrow:</strong> Any monetary agreement concerning security deposits, advance rent, token money, or monthly rental fees is executed solely and directly between the tenant ("Seeker") and the independent property owner or real estate agent ("Listing Provider").
              </li>
              <li>
                <strong>Rentogo Does Not Collect Rent:</strong> Rentogo does not process, hold, guarantee, or escrow tenant rental payments. Rentogo is not responsible for refunding any rental advance, token amount, or deposit paid directly to a landlord or property owner.
              </li>
              <li>
                <strong>Rental Dispute Resolution:</strong> Any dispute regarding the refund of a tenancy security deposit or lease termination must be resolved between the tenant and the landlord in accordance with their registered tenancy agreement and the Maharashtra Rent Control Act, 1999 (or relevant local tenancy statutes).
              </li>
            </ul>
          </section>

          {/* Platform Paid Services & Refunds */}
          <section className="policy-section">
            <h2>4. Platform Services, Listing Fees & Cancellations</h2>
            <p>
              Where Rentogo offers paid digital services to property owners or brokers (such as "Featured Listing" promotions, listing verification packages, or premium discovery tiers):
            </p>
            <ul>
              <li>
                <strong>Cancellation Prior to Activation:</strong> If you purchase a featured listing upgrade or paid verification service, you may cancel your order within twenty-four (24) hours of payment, provided our moderation team has not yet processed or published the featured badge. In such cases, a 100% refund will be issued to the original payment source within 5–7 business days.
              </li>
              <li>
                <strong>Services Already Rendered / Active:</strong> Once a featured listing promotion has gone live or a physical/telephonic property verification has been completed by our team, listing fees are non-refundable as the digital marketing and verification services have already been fully rendered.
              </li>
              <li>
                <strong>Platform Account De-Listing:</strong> If an owner chooses to withdraw or remove an active property listing before its scheduled expiration, no pro-rata refund will be issued for remaining days.
              </li>
              <li>
                <strong>Takedown for Policy Violations:</strong> Listings that are rejected or removed by our moderation team for fraudulent data, bait-and-switch pricing, copyright infringement, or violation of our <Link to="/terms">Terms of Service</Link> are strictly ineligible for refunds.
              </li>
            </ul>
          </section>

          {/* Refund Process */}
          <section className="policy-section">
            <h2>5. How to Request a Refund for Paid Platform Services</h2>
            <p>
              To initiate an eligible refund request for an unactivated platform service:
            </p>
            <ol>
              <li>Send an email to <strong>billing@rentogo.in</strong> with the subject line <em>"Refund Request - [Order / Property ID]"</em>.</li>
              <li>Provide your registered account email, proof of transaction, and the specific reason for cancellation.</li>
              <li>Our billing support team will review your request within forty-eight (48) business hours. Approved refunds are credited to the original payment instrument within 5 to 7 banking days via standard banking channels.</li>
            </ol>
          </section>

          {/* Contact */}
          <section className="policy-section">
            <h2>6. Billing Inquiries & Support</h2>
            <div className="policy-callout-box">
              <p><strong>Billing Desk:</strong> [FILL IN: Rentogo Technologies Private Limited]</p>
              <p><strong>Support Email:</strong> billing@rentogo.in / contact@rentogo.in</p>
              <p><strong>Grievance Desk:</strong> grievance@rentogo.in</p>
              <p><strong>Address:</strong> [FILL IN: Plot No. X, Dharampeth / Sadar, Nagpur, Maharashtra - 440010, India]</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default RefundPolicy;
