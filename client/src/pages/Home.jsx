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
  LockKeyhole,
  Sparkles
} from 'lucide-react';
import api from '../services/api.js';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertyGridSkeleton from '../components/LoadingSkeleton.jsx';
import SearchPanel from '../components/SearchPanel.jsx';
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
    icon: <ShieldCheck size={22} />,
    title: 'Verified Rental Listings',
    desc: 'Every submitted property goes through moderation checks for authentic photos, rent clarity, and accurate details.'
  },
  {
    icon: <MapPin size={22} />,
    title: 'Map-First Discovery',
    desc: 'Explore properties visually with interactive coordinates, price markers, and bounding-box neighborhood search.'
  },
  {
    icon: <LockKeyhole size={22} />,
    title: 'Protected Owner Privacy',
    desc: 'Browse freely as a guest, and unlock complete street addresses and owner contact details once you sign in.'
  },
  {
    icon: <MessageSquare size={22} />,
    title: 'Direct Owner Connect',
    desc: 'Send rental inquiries or schedule in-person property visits directly with verified owners and agents.'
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
          api.get('/properties?limit=4&sort=newest').catch(() => ({ data: { success: false, data: [] } })),
          api.get('/properties/city-stats').catch(() => ({ data: { success: false, data: [] } }))
        ]);

        if (!isMounted) return;

        if (propRes.data?.success && Array.isArray(propRes.data.data) && propRes.data.data.length > 0) {
          setFeaturedProperties(propRes.data.data.slice(0, 4));
        } else {
          setFeaturedProperties(fallbackProperties.slice(0, 4).map(toGuestFallbackProperty));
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
          setFeaturedProperties(fallbackProperties.slice(0, 4).map(toGuestFallbackProperty));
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

  // Lightweight scroll reveal for sections
  useEffect(() => {
    const sections = document.querySelectorAll('.reveal-section');
    if (!('IntersectionObserver' in window)) {
      sections.forEach((s) => s.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [loading]);

  const propertyCategories = [
    { type: 'apartment', label: 'Apartments', desc: 'Modern living spaces', icon: <Building2 size={24} strokeWidth={1.8} /> },
    { type: 'house', label: 'Houses', desc: 'Independent homes', icon: <HouseIcon size={24} strokeWidth={1.8} /> },
    { type: 'studio', label: 'Studios', desc: 'Compact & cozy', icon: <Compass size={24} strokeWidth={1.8} /> },
    { type: 'room', label: 'Rooms', desc: 'Affordable & flexible', icon: <BedDouble size={24} strokeWidth={1.8} /> }
  ];

  return (
    <div className="home-page-root">
      {/* 1. IMMERSIVE ARCHITECTURAL HERO SECTION + FLOATING SEARCH PANEL */}
      <section className="hero-immersive-section">
        <div className="container">
          <div className="hero-immersive-frame">
            {/* Architectural Background Image with subtle slow motion */}
            <div className="hero-bg-media" aria-hidden="true">
              <img
                src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1800&q=85"
                alt="Luxury modern residential villa architecture"
                className="hero-bg-photo"
              />
              <div className="hero-gradient-overlay" />
            </div>

            {/* Hero Foreground Copy & Actions */}
            <div className="hero-foreground-content">
              <div className="hero-eyebrow-pill">
                <Sparkles size={14} aria-hidden="true" />
                <span>Curated Luxury &amp; Rental Residences</span>
              </div>

              <h1 className="hero-main-title">
                Discover a Home That <span className="hero-champagne-accent">Defines Your Lifestyle.</span>
              </h1>

              <p className="hero-main-subtitle">
                Explore exceptional homes, elegant apartments, and premium rental properties. Find a place that perfectly matches your lifestyle with RentoGo.
              </p>

              <div className="hero-cta-row">
                <Link to="/properties" className="btn hero-btn-primary">
                  Explore Properties <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/add-property" className="btn hero-btn-glass">
                  List Your Property
                </Link>
              </div>
            </div>

            {/* Floating Property Search Panel */}
            <div className="hero-floating-search-dock">
              <SearchPanel />
            </div>
          </div>
        </div>
      </section>

      {/* 2. BROWSE BY PROPERTY TYPE */}
      <section className="home-section reveal-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">EXPLORE BY CATEGORY</span>
              <h2 className="section-heading">Browse by Property Type</h2>
            </div>
            <Link to="/properties" className="section-link-action">
              All properties <ArrowRight size={15} />
            </Link>
          </div>

          <div className="categories-grid-4">
            {propertyCategories.map((cat) => (
              <Link
                key={cat.type}
                to={`/properties?type=${cat.type}`}
                className="category-card"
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

      {/* 3. FEATURED PROPERTIES */}
      <section className="home-section reveal-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">HANDPICKED RENTALS</span>
              <h2 className="section-heading">Featured Properties</h2>
            </div>
            <Link to="/properties" className="section-link-action">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <PropertyGridSkeleton count={4} />
          ) : (
            <div className="properties-grid-4">
              {featuredProperties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. POPULAR LOCATIONS */}
      <section className="home-section reveal-section">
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
                  className="location-photo-card"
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
      <section className="home-section section-why-rentogo reveal-section">
        <div className="container">
          <div className="section-header-row text-center-wrap">
            <div>
              <span className="section-eyebrow">BUILT FOR MODERN RENTERS</span>
              <h2 className="section-heading">Why Choose RentoGo?</h2>
            </div>
          </div>

          <div className="why-grid-4">
            {whyChooseItems.map((item) => (
              <div key={item.title} className="why-feature-card">
                <div className="why-icon-circle">{item.icon}</div>
                <h3 className="why-card-title">{item.title}</h3>
                <p className="why-card-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="home-section section-how-it-works reveal-section">
        <div className="container">
          <div className="section-header-row text-center-wrap">
            <div>
              <span className="section-eyebrow">SIMPLE PROCESS</span>
              <h2 className="section-heading">How It Works</h2>
            </div>
          </div>

          <div className="how-it-works-steps-grid">
            <div className="how-work-card">
              <div className="step-number-circle">1</div>
              <h3 className="step-card-title">Search</h3>
              <p className="step-card-desc">
                Find properties in your preferred city or neighborhood and filter by budget, bedrooms, and type.
              </p>
            </div>

            <div className="how-work-card">
              <div className="step-number-circle">2</div>
              <h3 className="step-card-title">Explore</h3>
              <p className="step-card-desc">
                Browse previews, compare locations on the interactive map, and sign in to unlock full property details.
              </p>
            </div>

            <div className="how-work-card">
              <div className="step-number-circle">3</div>
              <h3 className="step-card-title">Connect</h3>
              <p className="step-card-desc">
                Access verified owner details, schedule in-person property visits, and send inquiries directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PROPERTY OWNER CTA BANNER */}
      <section className="owner-banner-section reveal-section">
        <div className="container">
          <div className="owner-banner-luxury-card">
            <div className="owner-banner-photo-col">
              <img
                src="https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80"
                alt="Modern residential property exterior"
                className="owner-banner-image"
                loading="lazy"
              />
            </div>
            <div className="owner-banner-text-col">
              <span className="owner-banner-eyebrow">FOR OWNERS &amp; AGENTS</span>
              <h2 className="owner-banner-title">Are You a Property Owner?</h2>
              <p className="owner-banner-desc">
                List your property on RentoGo and connect directly with verified renters looking for homes across Maharashtra.
              </p>
              <Link to="/add-property" className="btn btn-owner-white">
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
