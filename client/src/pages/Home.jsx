import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Home as HouseIcon, Compass, BedDouble, ArrowRight } from 'lucide-react';
import api from '../services/api.js';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertyGridSkeleton from '../components/LoadingSkeleton.jsx';
import SearchPanel from '../components/SearchPanel.jsx';

// Fallback curated properties matching the reference design board if API returns empty
const defaultFeaturedProperties = [
  {
    _id: 'ref-1',
    title: 'Modern 2BHK Apartment',
    locality: 'Downtown',
    city: 'New York',
    rent: 1200,
    bedrooms: 2,
    bathrooms: 2,
    area: 1100,
    areaUnit: 'sq ft',
    furnishing: 'furnished',
    verification: 'verified',
    status: 'approved',
    featured: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80', alt: 'Modern 2BHK Living Room' }
    ]
  },
  {
    _id: 'ref-2',
    title: 'Cozy 1BHK Apartment',
    locality: 'Brooklyn',
    city: 'New York',
    rent: 950,
    bedrooms: 1,
    bathrooms: 1,
    area: 650,
    areaUnit: 'sq ft',
    furnishing: 'furnished',
    verification: 'verified',
    status: 'approved',
    featured: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80', alt: 'Cozy 1BHK Living Room' }
    ]
  },
  {
    _id: 'ref-3',
    title: 'Independent House',
    locality: 'Queens',
    city: 'New York',
    rent: 1500,
    bedrooms: 3,
    bathrooms: 2,
    area: 1800,
    areaUnit: 'sq ft',
    furnishing: 'semi-furnished',
    verification: 'verified',
    status: 'approved',
    featured: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80', alt: 'Independent House' }
    ]
  },
  {
    _id: 'ref-4',
    title: 'Private Room',
    locality: 'Manhattan',
    city: 'New York',
    rent: 600,
    bedrooms: 1,
    bathrooms: 1,
    area: 300,
    areaUnit: 'sq ft',
    furnishing: 'furnished',
    verification: 'verified',
    status: 'approved',
    featured: true,
    images: [
      { url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80', alt: 'Private Room Interior' }
    ]
  }
];

const popularLocations = [
  {
    name: 'Nagpur',
    propertiesCount: 'Explore Central Hub',
    query: 'Nagpur',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Pune',
    propertiesCount: 'Explore IT & College Hubs',
    query: 'Pune',
    imageUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Mumbai',
    propertiesCount: 'Explore Coastal Metro',
    query: 'Mumbai',
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Nashik',
    propertiesCount: 'Explore Green Suburbs',
    query: 'Nashik',
    imageUrl: 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f?auto=format&fit=crop&w=800&q=80'
  }
];

export const Home = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const res = await api.get('/properties?limit=4&sort=newest').catch(() => ({ data: { success: false, data: [] } }));
        if (isMounted) {
          if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
            setFeaturedProperties(res.data.data.slice(0, 4));
          } else {
            setFeaturedProperties(defaultFeaturedProperties);
          }
        }
      } catch (err) {
        console.warn('Failed to load homepage data, using curated listings:', err.message);
        if (isMounted) setFeaturedProperties(defaultFeaturedProperties);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadHomeData();
    return () => { isMounted = false; };
  }, []);

  const propertyCategories = [
    { type: 'apartment', label: 'Apartments', desc: 'Modern living spaces', icon: <Building2 size={24} strokeWidth={1.8} /> },
    { type: 'house', label: 'Houses', desc: 'Independent homes', icon: <HouseIcon size={24} strokeWidth={1.8} /> },
    { type: 'studio', label: 'Studios', desc: 'Compact & cozy', icon: <Compass size={24} strokeWidth={1.8} /> },
    { type: 'room', label: 'Rooms', desc: 'Affordable & flexible', icon: <BedDouble size={24} strokeWidth={1.8} /> }
  ];

  return (
    <div className="home-page-root">
      {/* 1. HERO SECTION WITH LIVING ROOM PHOTOGRAPHY */}
      <section className="hero-reference-section">
        <div className="container">
          <div className="hero-reference-card">
            <div className="hero-left-content">
              <h1 className="hero-main-title">
                Find Your Space.<br />
                Feel at Home.
              </h1>
              <p className="hero-main-subtitle">
                Discover homes and rooms for rent in your favorite locations.
              </p>

              {/* Floating Search Box */}
              <div className="hero-search-box-wrap">
                <SearchPanel />
              </div>
            </div>

            <div className="hero-right-photo-wrap" aria-hidden="true">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85"
                alt="Modern, bright and warm sunlit living room with plush cream sofa and plants"
                className="hero-right-photo"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR PROPERTY CATEGORIES (4 Clean Cards) */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row">
            <h2 className="section-heading">Popular Property Categories</h2>
          </div>

          <div className="categories-grid-4">
            {propertyCategories.map((cat) => (
              <Link
                key={cat.type}
                to={`/properties?type=${cat.type}`}
                className="category-card"
              >
                <div className="category-icon-bubble">
                  {cat.icon}
                </div>
                <div className="category-text-wrap">
                  <h3 className="category-title">{cat.label}</h3>
                  <p className="category-subtitle">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED RENTALS (4-Column Card Grid) */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row">
            <h2 className="section-heading">Featured Rentals</h2>
            <Link to="/properties" className="section-link-action">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <PropertyGridSkeleton count={4} />
          ) : (
            <div className="properties-grid-4">
              {(featuredProperties.length > 0 ? featuredProperties : defaultFeaturedProperties).map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. POPULAR LOCATIONS (4 Photography Cards) */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row">
            <h2 className="section-heading">Popular Locations</h2>
            <Link to="/properties" className="section-link-action">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          <div className="locations-grid-4">
            {popularLocations.map((loc) => (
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
                  <span className="location-card-count">{loc.propertiesCount}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS (3 Numbered Steps with Forest Green Circle Badges) */}
      <section className="home-section section-how-it-works">
        <div className="container">
          <div className="section-header-row text-center-wrap">
            <h2 className="section-heading">How It Works</h2>
          </div>

          <div className="how-it-works-steps-grid">
            <div className="how-work-card">
              <div className="step-number-circle">1</div>
              <h3 className="step-card-title">Search</h3>
              <p className="step-card-desc">
                Find properties in your preferred location and set your filters.
              </p>
            </div>

            <div className="how-work-card">
              <div className="step-number-circle">2</div>
              <h3 className="step-card-title">Explore</h3>
              <p className="step-card-desc">
                Browse listings, view details or check the map.
              </p>
            </div>

            <div className="how-work-card">
              <div className="step-number-circle">3</div>
              <h3 className="step-card-title">Contact</h3>
              <p className="step-card-desc">
                Reach out to owners or agents directly through the platform.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ARE YOU A PROPERTY OWNER? (Deep Forest Green Banner) */}
      <section className="owner-banner-section">
        <div className="container">
          <div className="owner-banner-forest-card">
            <div className="owner-banner-photo-col">
              <img
                src="https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80"
                alt="Beautiful suburban residential home"
                className="owner-banner-image"
                loading="lazy"
              />
            </div>
            <div className="owner-banner-text-col">
              <h2 className="owner-banner-title">
                Are You a Property Owner?
              </h2>
              <p className="owner-banner-desc">
                List your property on Rentogo and connect directly with verified renters looking for homes across Maharashtra.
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
