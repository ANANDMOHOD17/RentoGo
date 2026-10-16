import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Building, Home as HouseIcon, Compass, ArrowRight, ShieldCheck, CheckCircle2, LocateFixed } from 'lucide-react';
import api from '../services/api.js';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertyGridSkeleton from '../components/LoadingSkeleton.jsx';
import { useGeolocation } from '../hooks/useGeolocation.js';

export const Home = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');

  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [recentProperties, setRecentProperties] = useState([]);
  const [cityStats, setCityStats] = useState([]);
  const [loading, setLoading] = useState(true);

  const { coordinates, loading: geoLoading, getCurrentLocation } = useGeolocation();

  // Load featured properties, recent listings, and city stats from real database
  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [featuredRes, recentRes, statsRes] = await Promise.all([
          api.get('/properties/featured'),
          api.get('/properties?limit=6&sort=newest'),
          api.get('/properties/city-stats')
        ]);

        if (featuredRes.data.success) {
          setFeaturedProperties(featuredRes.data.data);
        }
        if (recentRes.data.success) {
          setRecentProperties(recentRes.data.data);
        }
        if (statsRes.data.success) {
          setCityStats(statsRes.data.data);
        }
      } catch (err) {
        console.warn('Failed to load homepage data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  // When user uses browser location
  useEffect(() => {
    if (coordinates) {
      // Find matching nearby city or navigate with bbox
      navigate(`/properties?bbox=${(coordinates.lng - 0.1).toFixed(4)},${(coordinates.lat - 0.1).toFixed(4)},${(coordinates.lng + 0.1).toFixed(4)},${(coordinates.lat + 0.1).toFixed(4)}`);
    }
  }, [coordinates, navigate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city.trim()) params.append('city', city.trim());
    if (type) params.append('type', type);
    if (minRent) params.append('minRent', minRent);
    if (maxRent) params.append('maxRent', maxRent);

    navigate(`/properties?${params.toString()}`);
  };

  const propertyCategories = [
    { type: 'apartment', label: 'Apartments', desc: 'Modern gated society living', icon: <Building size={24} /> },
    { type: 'flat', label: 'Flats & Multi-BHK', desc: 'Family-friendly city homes', icon: <Building size={24} /> },
    { type: 'house', label: 'Independent Houses', desc: 'Spacious villas & bungalows', icon: <HouseIcon size={24} /> },
    { type: 'studio', label: 'Studio Units', desc: 'Cozy compact living for singles', icon: <Compass size={24} /> },
    { type: 'room', label: 'Private Rooms', desc: 'Affordable shared flat rooms', icon: <Building size={24} /> }
  ];

  return (
    <div className="home-page-root">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-tag">
              <ShieldCheck size={16} /> Transparent Maharashtra Rentals
            </div>
            <h1 className="hero-title">
              Find a Place You'll Love to Call Home.
            </h1>
            <p className="hero-subtitle">
              Discover houses, apartments, and rooms that fit your lifestyle and budget with authentic coordinates and verified owner contacts.
            </p>

            {/* Prominent Search Panel */}
            <div className="hero-search-panel card">
              <form onSubmit={handleSearchSubmit} className="hero-search-form">
                {/* Location / City */}
                <div className="search-field">
                  <label htmlFor="search-city">Location / City</label>
                  <div className="input-with-icon">
                    <MapPin size={18} className="field-icon" />
                    <input
                      id="search-city"
                      type="text"
                      placeholder="e.g. Nagpur, Pune, Mumbai, Thane..."
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>
                </div>

                {/* Property Type */}
                <div className="search-field">
                  <label htmlFor="search-type">Property Type</label>
                  <select
                    id="search-type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="">All Types</option>
                    <option value="flat">Flat</option>
                    <option value="apartment">Apartment</option>
                    <option value="house">House / Villa</option>
                    <option value="studio">Studio</option>
                    <option value="room">Room</option>
                  </select>
                </div>

                {/* Rent Range */}
                <div className="search-field">
                  <label htmlFor="search-min-rent">Monthly Budget (₹)</label>
                  <div className="budget-inputs">
                    <input
                      id="search-min-rent"
                      type="number"
                      placeholder="Min ₹"
                      value={minRent}
                      onChange={(e) => setMinRent(e.target.value)}
                      min="0"
                      step="1000"
                    />
                    <span className="budget-sep">-</span>
                    <input
                      id="search-max-rent"
                      type="number"
                      placeholder="Max ₹"
                      value={maxRent}
                      onChange={(e) => setMaxRent(e.target.value)}
                      min="0"
                      step="1000"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="search-actions">
                  <button type="submit" className="btn btn-primary btn-search-submit">
                    <Search size={18} /> Search
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-icon-only"
                    onClick={getCurrentLocation}
                    title="Use my current location"
                    disabled={geoLoading}
                  >
                    <LocateFixed size={18} />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Rentals Section (PRD HOME-4) */}
      {featuredProperties.length > 0 && (
        <section className="section-padding bg-warm">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-subtitle">Verified & Curated</span>
                <h2 className="section-title">Featured Rental Properties</h2>
              </div>
              <Link to="/properties" className="view-all-link">
                View all rentals <ArrowRight size={16} />
              </Link>
            </div>

            {loading ? (
              <PropertyGridSkeleton count={3} />
            ) : (
              <div className="properties-grid">
                {featuredProperties.slice(0, 3).map((property) => (
                  <PropertyCard key={property._id} property={property} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Explore By Property Type (PRD HOME-5) */}
      <section className="section-padding">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-subtitle">Diverse Accommodations</span>
            <h2 className="section-title">Explore by Property Category</h2>
            <p className="section-desc">Tailored options for working professionals, students, and relocating families.</p>
          </div>

          <div className="categories-grid">
            {propertyCategories.map((cat) => (
              <Link
                key={cat.type}
                to={`/properties?type=${cat.type}`}
                className="category-card card"
              >
                <div className="cat-icon-wrapper">{cat.icon}</div>
                <h3 className="cat-title">{cat.label}</h3>
                <p className="cat-desc">{cat.desc}</p>
                <div className="cat-link">
                  Browse {cat.label} <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Maharashtra Locations (PRD HOME-6) */}
      {cityStats.length > 0 && (
        <section className="section-padding bg-warm">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-subtitle">Geographic Reach</span>
                <h2 className="section-title">Popular Cities in Maharashtra</h2>
              </div>
            </div>

            <div className="cities-grid">
              {cityStats.map((item) => (
                <Link
                  key={item.city}
                  to={`/properties?city=${encodeURIComponent(item.city)}`}
                  className="city-card card"
                >
                  <div className="city-info">
                    <h3 className="city-name">{item.city}</h3>
                    <p className="city-count">{item.count} active {item.count === 1 ? 'listing' : 'listings'}</p>
                  </div>
                  {item.minRent > 0 && (
                    <div className="city-price">Starts from ₹{item.minRent.toLocaleString('en-IN')}/mo</div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently Added Listings (PRD HOME-7) */}
      {recentProperties.length > 0 && (
        <section className="section-padding">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-subtitle">Just Listed</span>
                <h2 className="section-title">Recently Added Rentals</h2>
              </div>
              <Link to="/properties?sort=newest" className="view-all-link">
                Explore newest <ArrowRight size={16} />
              </Link>
            </div>

            {loading ? (
              <PropertyGridSkeleton count={3} />
            ) : (
              <div className="properties-grid">
                {recentProperties.slice(0, 3).map((property) => (
                  <PropertyCard key={property._id} property={property} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* How Rentogo Works (PRD HOME-8) */}
      <section className="section-padding bg-warm">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-subtitle">Straightforward Process</span>
            <h2 className="section-title">How Rentogo Works</h2>
            <p className="section-desc">Find your ideal home with three simple, transparent steps.</p>
          </div>

          <div className="steps-grid">
            <div className="step-card card">
              <div className="step-number">01</div>
              <h3 className="step-title">Discover on the Map</h3>
              <p className="step-text">
                Browse verified listings pinned at genuine stored coordinates. Filter by monthly budget, room count, and neighborhood amenities.
              </p>
            </div>
            <div className="step-card card">
              <div className="step-number">02</div>
              <h3 className="step-title">Inspect Authentic Details</h3>
              <p className="step-text">
                Review high-resolution photographs, exact furnishing specifications, deposit requirements, and true listing source labels.
              </p>
            </div>
            <div className="step-card card">
              <div className="step-number">03</div>
              <h3 className="step-title">Direct Owner Inquiry</h3>
              <p className="step-text">
                Send an inquiry or schedule a property visit directly with the owner or authorized agent without spam or hidden portal fees.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Property Owner CTA (PRD HOME-9) */}
      <section className="section-padding">
        <div className="container">
          <div className="owner-cta-banner card">
            <div className="owner-cta-content">
              <span className="badge badge-featured">For Property Owners & Agents</span>
              <h2 className="cta-headline">Are You a Property Owner in Maharashtra?</h2>
              <p className="cta-subtext">
                List your house, flat, studio, or room on Rentogo. Reach verified prospective tenants with interactive map placement, clear inquiries, and full control over your contact privacy.
              </p>
              <div className="cta-actions">
                <Link to="/add-property" className="btn btn-primary btn-lg">
                  List Your Property Free
                </Link>
                <Link to="/dashboard" className="btn btn-secondary btn-lg">
                  Manage Listings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
