import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Home as HouseIcon,
  Compass,
  BedDouble,
  ArrowRight,
  ShieldCheck,
  MapPin,
  MessageSquare,
  LockKeyhole
} from 'lucide-react';
import api from '../services/api.js';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertyGridSkeleton from '../components/LoadingSkeleton.jsx';
import SearchPanel from '../components/SearchPanel.jsx';
import { formatCurrency } from '../utils/formatters.js';
import { fallbackProperties, toGuestFallbackProperty } from '../utils/fallbackProperties.js';

const popularLocations = [
  {
    name: 'Nagpur',
    subtitle: 'Central Heritage & Tech Hubs',
    query: 'Nagpur',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Pune',
    subtitle: 'IT Corridors & University Districts',
    query: 'Pune',
    imageUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Mumbai',
    subtitle: 'Coastal Metro & Seafront Living',
    query: 'Mumbai',
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Nashik',
    subtitle: 'Green Suburbs & Residential Estates',
    query: 'Nashik',
    imageUrl: 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f?auto=format&fit=crop&w=800&q=80'
  }
];

const whyChooseItems = [
  {
    icon: <ShieldCheck size={20} />,
    title: 'Verified Rental Listings',
    desc: 'Every submitted property goes through moderation checks for authentic photos and rent clarity.'
  },
  {
    icon: <MapPin size={20} />,
    title: 'Map-First Discovery',
    desc: 'Explore properties visually with interactive coordinates, glass price pills, and area search.'
  },
  {
    icon: <LockKeyhole size={20} />,
    title: 'Protected Owner Privacy',
    desc: 'Browse freely as a guest, and unlock complete street addresses and owner contacts after sign in.'
  },
  {
    icon: <MessageSquare size={20} />,
    title: 'Direct Owner Connect',
    desc: 'Send rental inquiries or schedule in-person visits directly with verified owners and agents.'
  }
];

export const Home = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [cityStats, setCityStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [propRes, statsRes] = await Promise.all([
          api.get('/properties?limit=6&sort=newest').catch(() => ({ data: { success: false, data: [] } })),
          api.get('/properties/city-stats').catch(() => ({ data: { success: false, data: [] } }))
        ]);

        if (!isMounted) return;

        if (propRes.data?.success && Array.isArray(propRes.data.data) && propRes.data.data.length > 0) {
          setFeaturedProperties(propRes.data.data.slice(0, 6));
        } else {
          setFeaturedProperties(fallbackProperties.slice(0, 3).map(toGuestFallbackProperty));
        }

        if (statsRes.data?.success && Array.isArray(statsRes.data.data)) {
          const map = {};
          statsRes.data.data.forEach((item) => {
            if (item.city) {
              map[item.city.toLowerCase()] = item;
            }
          });
          setCityStats(map);
        }
      } catch (err) {
        console.warn('Failed to load homepage data, using curated listings:', err.message);
        if (isMounted) {
          setFeaturedProperties(fallbackProperties.slice(0, 3).map(toGuestFallbackProperty));
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadHomeData();
    return () => {
      isMounted = false;
    };
  }, []);

  const propertyCategories = [
    { type: 'apartment', label: 'Apartments', desc: 'Modern living spaces', icon: <Building2 size={22} strokeWidth={1.8} /> },
    { type: 'house', label: 'Houses', desc: 'Independent homes', icon: <HouseIcon size={22} strokeWidth={1.8} /> },
    { type: 'studio', label: 'Studios', desc: 'Compact & cozy', icon: <Compass size={22} strokeWidth={1.8} /> },
    { type: 'room', label: 'Rooms', desc: 'Affordable & flexible', icon: <BedDouble size={22} strokeWidth={1.8} /> }
  ];

  // Real listing prices only for floating decorative hero pills
  const floatingHeroPrices = featuredProperties.slice(0, 3);

  return (
    <div className="home-page-root">
      {/* 1. LIQUID GLASS HERO + OVERLAPPING SEARCH PILL */}
      <section className="hero-liquid-section">
        <div className="container hero-liquid-stage">
          {/* Decorative floating glass price pills (real listing prices only, wide screens) */}
          {floatingHeroPrices.map((prop, idx) => (
            <Link
              key={prop._id}
              to={`/properties/${prop._id}`}
              className={`hero-floating-price-pill glass hero-pill-pos-${idx + 1}`}
              tabIndex={-1}
              aria-hidden="true"
            >
              <span className="floating-pill-price tabular">{formatCurrency(prop.rent)}</span>
              <span className="floating-pill-city">{prop.city}</span>
            </Link>
          ))}

          {/* Centered Glass Hero Panel (900px, radius 48px, opacity 0.42) */}
          <div className="hero-glass-panel glass-hero">
            <h1 className="hero-main-title">
              Find your space.<br />
              Feel at home.
            </h1>
            <p className="hero-main-subtitle">
              Discover curated homes, apartments, and rooms for rent across Maharashtra.
            </p>
          </div>

          {/* Floating Search Panel Pill overlapping bottom of Hero (800px, 88px high, opacity 0.8) */}
          <div className="hero-search-overlap-wrap">
            <SearchPanel />
          </div>
        </div>
      </section>

      {/* 2. LISTINGS (3 Horizontal Glass Cards per Row) */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">CURATED RENTALS</span>
              <h2 className="section-heading">Featured Properties</h2>
            </div>
            <Link to="/properties" className="section-link-action">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <PropertyGridSkeleton count={3} />
          ) : (
            <div className="properties-grid-3">
              {featuredProperties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. BROWSE BY PROPERTY TYPE */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">CATEGORIES</span>
              <h2 className="section-heading">Browse by Property Type</h2>
            </div>
            <Link to="/properties" className="section-link-action">
              Explore all <ArrowRight size={15} />
            </Link>
          </div>

          <div className="categories-grid-4">
            {propertyCategories.map((cat) => (
              <Link
                key={cat.type}
                to={`/properties?type=${cat.type}`}
                className="category-card glass"
              >
                <div className="category-icon-bubble">{cat.icon}</div>
                <div className="category-text-wrap">
                  <h3 className="category-title">{cat.label}</h3>
                  <p className="category-subtitle">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. POPULAR LOCATIONS */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">TOP CITIES</span>
              <h2 className="section-heading">Popular Locations</h2>
            </div>
            <Link to="/properties" className="section-link-action">
              Explore map <ArrowRight size={15} />
            </Link>
          </div>

          <div className="locations-grid-4">
            {popularLocations.map((loc) => {
              const stat = cityStats[loc.name.toLowerCase()];
              const countLabel =
                stat && stat.count > 0
                  ? `${stat.count} ${stat.count === 1 ? 'listing' : 'listings'}`
                  : loc.subtitle;

              return (
                <Link
                  key={loc.name}
                  to={`/properties?q=${encodeURIComponent(loc.query)}`}
                  className="location-photo-card glass"
                >
                  <img
                    src={loc.imageUrl}
                    alt={`Explore rentals in ${loc.name}`}
                    className="location-card-image"
                    loading="lazy"
                  />
                  <div className="location-card-overlay">
                    <h3 className="location-card-name">{loc.name}</h3>
                    <span className="location-card-count">{countLabel}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE RENTOGO */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row text-center-wrap">
            <div>
              <span className="section-eyebrow">BUILT FOR CLARITY</span>
              <h2 className="section-heading">Why Choose Rentogo?</h2>
            </div>
          </div>

          <div className="why-grid-4">
            {whyChooseItems.map((item) => (
              <div key={item.title} className="why-feature-card glass">
                <div className="why-icon-circle">{item.icon}</div>
                <h3 className="why-card-title">{item.title}</h3>
                <p className="why-card-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row text-center-wrap">
            <div>
              <span className="section-eyebrow">SIMPLE PROCESS</span>
              <h2 className="section-heading">How It Works</h2>
            </div>
          </div>

          <div className="how-it-works-steps-grid">
            <div className="how-work-card glass">
              <div className="step-number-circle">1</div>
              <h3 className="step-card-title">Search</h3>
              <p className="step-card-desc">
                Find properties in your preferred city or neighborhood and filter by budget, bedrooms, and type.
              </p>
            </div>

            <div className="how-work-card glass">
              <div className="step-number-circle">2</div>
              <h3 className="step-card-title">Explore</h3>
              <p className="step-card-desc">
                Browse previews, compare locations on the interactive map, and sign in to unlock full property details.
              </p>
            </div>

            <div className="how-work-card glass">
              <div className="step-number-circle">3</div>
              <h3 className="step-card-title">Connect</h3>
              <p className="step-card-desc">
                Access verified owner details, schedule in-person visits, and send inquiries directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PROPERTY OWNER GLASS BANNER */}
      <section className="owner-banner-section">
        <div className="container">
          <div className="owner-banner-glass-card glass-strong">
            <div className="owner-banner-photo-col">
              <img
                src="https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80"
                alt="Residential property exterior"
                className="owner-banner-image"
                loading="lazy"
              />
            </div>
            <div className="owner-banner-text-col">
              <span className="owner-banner-eyebrow">FOR OWNERS &amp; AGENTS</span>
              <h2 className="owner-banner-title">Are You a Property Owner?</h2>
              <p className="owner-banner-desc">
                List your property on Rentogo and connect directly with verified renters looking for homes across Maharashtra.
              </p>
              <Link to="/add-property" className="btn btn-primary owner-cta-pill">
                List Your Property <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
