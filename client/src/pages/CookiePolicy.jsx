import React from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Settings, Calendar, ShieldCheck, Check } from 'lucide-react';

export const CookiePolicy = () => {
  const handleOpenPreferences = () => {
    window.dispatchEvent(new CustomEvent('openCookiePreferences'));
  };

  return (
    <div className="policy-page-root">
      <div className="container policy-container">
        <header className="policy-header">
          <div className="policy-eyebrow">TRANSPARENCY & TRACKING DISCLOSURE</div>
          <h1 className="policy-title">Cookie & Local Storage Policy</h1>
          <div className="policy-meta-row">
            <span className="policy-meta-item">
              <Calendar size={14} aria-hidden="true" />
              <span>Last Updated: October 17, 2026</span>
            </span>
            <span className="policy-meta-item">
              <Cookie size={14} aria-hidden="true" />
              <span>Version: 1.0 (Audit Compliant)</span>
            </span>
          </div>
        </header>

        <div className="policy-content-card card">
          <section className="policy-section">
            <h2>1. What Are Cookies and Local Storage?</h2>
            <p>
              Cookies are small text files placed on your device by websites that you visit. <strong>Local Storage</strong> and <strong>Session Storage</strong> are modern web storage technologies that allow web applications to store key-value data directly in your browser.
            </p>
            <p>
              At <strong>[FILL IN: Rentogo Technologies Private Limited]</strong> ("Rentogo"), we believe in strict data transparency and the principle of data minimisation. We do not use third-party behavioral advertising cookies, and non-essential analytics are loaded strictly upon your affirmative consent.
            </p>

            <div className="policy-callout-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <strong>Want to update your cookie preferences?</strong>
                <p style={{ margin: '4px 0 0 0', fontSize: '13.5px', color: 'var(--ink-2)' }}>
                  You can change your consent settings at any time with immediate effect.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleOpenPreferences}
              >
                <Settings size={15} /> Customize Cookie Preferences
              </button>
            </div>
          </section>

          {/* Cookie Audit Table */}
          <section className="policy-section">
            <h2>2. Complete Inventory of Storage & Cookies in Use</h2>
            <p>Below is an audited list of every cookie, local storage key, and session storage key used across the Rentogo Platform:</p>

            <div className="policy-table-wrapper">
              <table className="policy-table" aria-label="Inventory of cookies and local storage items">
                <thead>
                  <tr>
                    <th scope="col">Identifier / Name</th>
                    <th scope="col">Type</th>
                    <th scope="col">Category</th>
                    <th scope="col">Lifespan</th>
                    <th scope="col">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>token</code></td>
                    <td>HTTP-Only Cookie</td>
                    <td><span className="badge-essential">Strictly Necessary</span></td>
                    <td>7 Days</td>
                    <td>Secures your authenticated user session (JWT). Protected with SameSite and Secure flags.</td>
                  </tr>
                  <tr>
                    <td><code>rentogo_token</code></td>
                    <td>Local Storage</td>
                    <td><span className="badge-essential">Strictly Necessary</span></td>
                    <td>Persistent (cleared on logout)</td>
                    <td>Stores fallback authorization bearer token for seamless API requests.</td>
                  </tr>
                  <tr>
                    <td><code>rentogo_cookie_consent</code></td>
                    <td>Local Storage</td>
                    <td><span className="badge-essential">Strictly Necessary</span></td>
                    <td>Persistent (1 Year)</td>
                    <td>Remembers your cookie consent choices so you are not prompted on every visit.</td>
                  </tr>
                  <tr>
                    <td><code>rentogo_theme</code></td>
                    <td>Local Storage</td>
                    <td><span className="badge-functional">Functional / Preference</span></td>
                    <td>Persistent</td>
                    <td>Remembers your visual theme preference (Light Paper mode or Dark Forest mode).</td>
                  </tr>
                  <tr>
                    <td><code>rentogo_guest_favorites</code></td>
                    <td>Local Storage</td>
                    <td><span className="badge-functional">Functional</span></td>
                    <td>Persistent</td>
                    <td>Stores shortlisted rental property IDs on your browser while browsing as a guest.</td>
                  </tr>
                  <tr>
                    <td><code>rentogo_guest_notice_dismissed</code></td>
                    <td>Session Storage</td>
                    <td><span className="badge-functional">Functional</span></td>
                    <td>Browser Session</td>
                    <td>Remembers if you closed the informational guest banner during your current browsing session.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Third-Party Embeds */}
          <section className="policy-section">
            <h2>3. Third-Party Integrations & Content Delivery</h2>
            <p>When you use specific interactive features, the following third-party infrastructure may be invoked:</p>
            <ul>
              <li>
                <strong>OpenStreetMap Foundation (OSMF):</strong> Provides map tiles and geographic cartography under the Open Database License (ODbL). When viewing maps, your browser fetches tile images directly from OpenStreetMap servers.
              </li>
              <li>
                <strong>Nominatim Geocoding API:</strong> Rental address searches are geocoded through our server proxy to protect user IP addresses from direct third-party harvesting.
              </li>
              <li>
                <strong>Cloudinary (Asset CDN):</strong> Optimized delivery of property photographs and floor plans. No cross-site tracking cookies are set by our asset CDN.
              </li>
              <li>
                <strong>Google Fonts:</strong> Typography stylesheets (Plus Jakarta Sans & Inter) loaded via CDN with local system font fallback.
              </li>
            </ul>
          </section>

          {/* Managing Cookies */}
          <section className="policy-section">
            <h2>4. How to Control Cookies in Your Browser</h2>
            <p>
              In addition to our on-site <strong>Cookie Preferences</strong> tool, most web browsers allow you to control cookies through their settings:
            </p>
            <ul>
              <li><strong>Google Chrome:</strong> Settings &gt; Privacy and Security &gt; Cookies and other site data.</li>
              <li><strong>Mozilla Firefox:</strong> Settings &gt; Privacy & Security &gt; Enhanced Tracking Protection.</li>
              <li><strong>Apple Safari:</strong> Preferences &gt; Privacy &gt; Manage Website Data.</li>
              <li><strong>Microsoft Edge:</strong> Settings &gt; Cookies and Site Permissions.</li>
            </ul>
            <p>
              Please note that disabling strictly necessary cookies will prevent you from logging into your account or submitting property listings.
            </p>
          </section>

          <section className="policy-section">
            <h2>5. Contact Information</h2>
            <p>
              If you have any questions about our use of cookies or tracking technologies, please contact our compliance desk at <strong>compliance@rentogo.in</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CookiePolicy;
