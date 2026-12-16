import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Share2,
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Check,
  CheckCircle2,
  Phone,
  Mail,
  ArrowLeft,
  ShieldCheck,
  Building,
  Wifi,
  Wind,
  Car,
  Dumbbell,
  ArrowUpCircle,
  LockKeyhole,
  LogIn,
  UserPlus,
  User,
  Zap,
  Droplets,
  Trees,
  Sun,
  Utensils,
  PawPrint,
  Bus,
  Accessibility,
  Home as HomeIcon,
  FileText,
  Sparkles,
  Calendar
} from 'lucide-react';
import L from 'leaflet';
import api from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import AuthPromptModal from '../components/AuthPromptModal.jsx';

// Default curated gallery photos if listing has only 1 or 2 images
const fallbackGallery = [
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80'
];

const getAmenityIcon = (amenity) => {
  const key = String(amenity || '').toLowerCase();
  if (key.includes('wifi') || key.includes('broadband')) return <Wifi size={18} className="amenity-symbol" />;
  if (key.includes('air') || key === 'ac') return <Wind size={18} className="amenity-symbol" />;
  if (key.includes('park') && !key.includes('garden')) return <Car size={18} className="amenity-symbol" />;
  if (key.includes('gym')) return <Dumbbell size={18} className="amenity-symbol" />;
  if (key.includes('lift') || key.includes('elevator')) return <ArrowUpCircle size={18} className="amenity-symbol" />;
  if (key.includes('security') || key.includes('cctv') || key.includes('gated')) return <ShieldCheck size={18} className="amenity-symbol" />;
  if (key.includes('power') || key.includes('backup')) return <Zap size={18} className="amenity-symbol" />;
  if (key.includes('water')) return <Droplets size={18} className="amenity-symbol" />;
  if (key.includes('garden')) return <Trees size={18} className="amenity-symbol" />;
  if (key.includes('balcony')) return <Sun size={18} className="amenity-symbol" />;
  if (key.includes('kitchen')) return <Utensils size={18} className="amenity-symbol" />;
  if (key.includes('pet')) return <PawPrint size={18} className="amenity-symbol" />;
  if (key.includes('metro') || key.includes('bus')) return <Bus size={18} className="amenity-symbol" />;
  if (key.includes('wheelchair')) return <Accessibility size={18} className="amenity-symbol" />;
  return <CheckCircle2 size={18} className="amenity-symbol" />;
};

const formatAmenityLabel = (amenity) => {
  return String(amenity || '')
    .split(/[\s_/]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const PropertyDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Gallery Active Image
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Login / Register Modal State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  // Inquiry Form State
  const [inquiryName, setInquiryName] = useState(user ? user.name : '');
  const [inquiryEmail, setInquiryEmail] = useState(user ? user.email : '');
  const [inquiryPhone, setInquiryPhone] = useState(user ? user.phone || '' : '');
  const [inquiryMessage, setInquiryMessage] = useState("I'm interested in this property. Can you provide more details?");
  const [inquiryType, setInquiryType] = useState('message'); // 'message' | 'visit'
  const [preferredVisitDate, setPreferredVisitDate] = useState('');
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inquiryError, setInquiryError] = useState('');
  const [inquiryConsent, setInquiryConsent] = useState(false);

  // Share link copied toast
  const [copied, setCopied] = useState(false);

  // Keep inquiry contact fields synced when user logs in/out
  useEffect(() => {
    if (user) {
      setInquiryName((prev) => prev || user.name || '');
      setInquiryEmail((prev) => prev || user.email || '');
      setInquiryPhone((prev) => prev || user.phone || '');
    } else {
      setInquiryName('');
      setInquiryEmail('');
      setInquiryPhone('');
      setInquirySuccess(false);
      setInquiryError('');
    }
  }, [user]);

  const openAuthModal = (mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  // Fetch Property Details (re-runs automatically when auth state changes to unlock/lock via API)
  useEffect(() => {
    if (authLoading) return;

    let isMounted = true;
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/properties/${id}`);
        if (isMounted && res.data?.success) {
          setProperty(res.data.data);
        }
      } catch (err) {
        if (!isMounted) return;
        if (id.startsWith('ref-')) {
          const baseFallback = {
            _id: id,
            title: 'Modern 2BHK Apartment',
            propertyType: 'apartment',
            locality: 'Downtown',
            city: 'New York',
            state: 'NY',
            rent: 1200,
            bedrooms: 2,
            bathrooms: 2,
            area: 1100,
            areaUnit: 'sqft',
            furnishing: 'furnished',
            verification: 'verified',
            status: 'approved',
            featured: true,
            source: 'owner_submitted',
            images: fallbackGallery.map((url, i) => ({ url, alt: `Photo ${i + 1}` })),
            isRestricted: !isAuthenticated
          };

          if (isAuthenticated) {
            setProperty({
              ...baseFallback,
              description:
                'This modern 2BHK apartment is located in the heart of downtown, offering spacious living with modern amenities. The property is fully furnished and features a large living area, two bedrooms, and a well-equipped kitchen with high-end appliances, floor-to-ceiling windows, and ample storage space.',
              postalCode: '10001',
              address: '240 West Street, Downtown',
              deposit: 1200,
              availableFrom: new Date(),
              location: { coordinates: [-74.006, 40.7128] },
              amenities: ['wifi', 'air conditioning', 'parking', 'gym', 'laundry', 'elevator'],
              ownerId: { name: 'Verified Owner', role: 'owner' },
              contact: { method: 'inquiry', showPhone: false, showEmail: false }
            });
          } else {
            setProperty(baseFallback);
          }
        } else {
          setError(
            err.response?.data?.error?.message ||
              "The property you're looking for could not be found."
          );
          setProperty(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProperty();
    return () => {
      isMounted = false;
    };
  }, [id, isAuthenticated, authLoading]);

  const isUnlocked = Boolean(isAuthenticated && property && !property.isRestricted);

  // Mini Leaflet Map initialization (only when unlocked & coordinates available)
  useEffect(() => {
    if (!isUnlocked || !property || !property.location?.coordinates) return;

    const [lng, lat] = property.location.coordinates;
    const mapContainer = document.getElementById('property-mini-map');
    if (!mapContainer) return;

    mapContainer.innerHTML = '';

    const miniMap = L.map(mapContainer, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      touchZoom: false
    });

    const tileUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution = '&copy; OpenStreetMap contributors';

    L.tileLayer(tileUrl, { attribution, maxZoom: 18 }).addTo(miniMap);

    const icon = L.divIcon({
      className: 'rentogo-mini-map-pin',
      html: `<div style="background-color:#143D2B; color:#FFFFFF; width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 10px rgba(0,0,0,0.3); border:2.5px solid #FFFFFF;">📍</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 34]
    });

    L.marker([lat, lng], { icon }).addTo(miniMap);

    return () => {
      miniMap.remove();
    };
  }, [isUnlocked, property]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!isUnlocked) {
      openAuthModal('login');
      return;
    }
    if (!inquiryConsent) {
      setInquiryError('Please confirm consent to share your details with the listing owner/agent.');
      return;
    }
    try {
      setSubmittingInquiry(true);
      setInquiryError('');

      if (id.startsWith('ref-')) {
        setInquirySuccess(true);
        return;
      }

      const payload = {
        propertyId: property._id,
        name: inquiryName.trim(),
        email: inquiryEmail.trim(),
        phone: inquiryPhone.trim() || undefined,
        message: inquiryMessage.trim(),
        type: inquiryType,
        preferredVisitDate: inquiryType === 'visit' && preferredVisitDate ? preferredVisitDate : undefined
      };

      const res = await api.post('/inquiries', payload);
      if (res.data?.success) {
        setInquirySuccess(true);
      }
    } catch (err) {
      setInquiryError(
        err.response?.data?.error?.message || 'Failed to send message. Please try again.'
      );
    } finally {
      setSubmittingInquiry(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <div className="skeleton" style={{ height: 420, borderRadius: 16, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 36, width: '40%', marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 20, width: '60%' }} />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <h2>Property Not Found</h2>
        <p style={{ color: 'var(--ink-2)', margin: '12px 0 24px' }}>
          {error || "The property you're looking for doesn't exist."}
        </p>
        <Link to="/properties" className="btn btn-primary">
          Browse All Rentals
        </Link>
      </div>
    );
  }

  const favorited = isFavorite(property._id);
  const images =
    property.images && property.images.length > 0
      ? property.images
      : fallbackGallery.map((url, i) => ({ url, alt: `Photo ${i + 1}` }));

  // Ensure 5 images for the 1 large + 4 small grid layout
  const displayImages = [...images];
  while (displayImages.length < 5) {
    displayImages.push({
      url: fallbackGallery[displayImages.length % fallbackGallery.length],
      alt: 'Property photo'
    });
  }

  const generalLocation = [property.locality, property.city, property.state]
    .filter(Boolean)
    .join(', ');

  const fullAddress = [
    property.address,
    property.locality,
    property.city,
    property.state,
    property.postalCode
  ]
    .filter(Boolean)
    .join(', ');

  const ownerName = property.ownerId?.name || 'Verified Owner';
  const ownerRoleLabel = property.ownerId?.role === 'agent' ? 'Real Estate Agent' : 'Property Owner';
  const ownerPhone = property.contact?.phone || property.ownerId?.phone || null;
  const ownerEmail = property.contact?.email || property.ownerId?.email || null;

  const propertyTypeLabel = property.propertyType
    ? property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1)
    : 'Rental';

  const furnishingLabel = property.furnishing
    ? property.furnishing.charAt(0).toUpperCase() + property.furnishing.slice(1)
    : 'Furnished';

  const sourceLabel =
    property.source === 'agent_submitted' ? 'Agent Listed' : 'Owner Listed';

  return (
    <div className="property-detail-page-root">
      <div className="container">
        {/* Navigation Breadcrumb */}
        <div className="detail-breadcrumb">
          <Link to="/properties" className="back-link">
            <ArrowLeft size={16} /> Back to Search
          </Link>
          <span className="breadcrumb-divider">/</span>
          <span>{property.city}</span>
          {property.locality && (
            <>
              <span className="breadcrumb-divider">/</span>
              <span>{property.locality}</span>
            </>
          )}
        </div>

        {/* 1. PHOTO GALLERY (1 Large Hero + 4 Small Grid) */}
        <div className="detail-gallery-reference-grid">
          {/* Main Large Photo */}
          <div className="gallery-large-frame">
            <img
              src={displayImages[activeImageIndex]?.url || displayImages[0].url}
              alt={property.title}
              className="gallery-large-image"
            />
            {(property.verification === 'verified' || property.status === 'approved') && (
              <div className="detail-badge-verified">
                <Check size={12} strokeWidth={2.5} />
                <span>{property.verification === 'verified' ? 'Verified' : 'Approved'}</span>
              </div>
            )}

            {/* Favorite & Share Buttons */}
            <div className="gallery-floating-actions">
              <button
                type="button"
                className={`gallery-action-round-btn ${favorited ? 'favorited' : ''}`}
                onClick={() => toggleFavorite(property)}
                aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
              >
                <Heart
                  size={18}
                  fill={favorited ? '#DC2626' : 'none'}
                  stroke={favorited ? '#DC2626' : '#141C18'}
                  strokeWidth={1.8}
                />
              </button>
              <button
                type="button"
                className="gallery-action-round-btn"
                onClick={handleShare}
                aria-label="Share property link"
              >
                {copied ? <Check size={18} color="#143D2B" /> : <Share2 size={18} color="#141C18" />}
              </button>
            </div>
          </div>

          {/* 4 Small Photos Grid on the Right */}
          <div className="gallery-thumbs-quad-grid">
            {displayImages.slice(1, 5).map((img, idx) => {
              const actualIdx = idx + 1;
              const isLast = idx === 3;
              return (
                <div
                  key={idx}
                  className={`gallery-quad-cell ${activeImageIndex === actualIdx ? 'active-cell' : ''}`}
                  onClick={() => setActiveImageIndex(actualIdx)}
                >
                  <img src={img.url} alt={`Property view ${actualIdx}`} className="quad-thumb-image" />
                  {isLast && images.length > 5 && (
                    <div className="quad-more-overlay">
                      <span>+{images.length - 5} photos</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. MAIN DETAIL COLUMNS (Left 2/3 Content, Right 1/3 Sticky Contact/Unlock Card) */}
        <div className="detail-content-columns-layout">
          {/* LEFT COLUMN */}
          <div className="detail-primary-column">
            {/* Public Header Info: Title, Rent, Location (general for guests, full for logged in), Basic Specs */}
            <div className="detail-info-block">
              <h1 className="detail-property-title">{property.title}</h1>
              <div className="detail-price-numeral-row">
                <span className="detail-main-price tabular">{formatCurrency(property.rent)}</span>
                <span className="detail-main-period">/month</span>
              </div>
              <div className="detail-address-pin-row">
                <MapPin size={17} className="address-pin-icon" />
                <span>{isUnlocked ? fullAddress : generalLocation}</span>
                {!isUnlocked && (
                  <span className="detail-location-locked-pill">
                    <LockKeyhole size={12} aria-hidden="true" /> Exact address locked
                  </span>
                )}
              </div>

              {/* Key Basic Specs Row */}
              <div className="detail-specs-pill-row tabular">
                {property.bedrooms !== null && property.bedrooms !== undefined && (
                  <div className="spec-item-box">
                    <Bed size={17} className="spec-box-icon" />
                    <span>{property.bedrooms} {property.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}</span>
                  </div>
                )}
                {property.bathrooms !== null && property.bathrooms !== undefined && (
                  <div className="spec-item-box">
                    <Bath size={17} className="spec-box-icon" />
                    <span>{property.bathrooms} {property.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}</span>
                  </div>
                )}
                {property.area && (
                  <div className="spec-item-box">
                    <Maximize2 size={16} className="spec-box-icon" />
                    <span>{property.area} {property.areaUnit || 'sq ft'}</span>
                  </div>
                )}
                <div className="spec-item-box">
                  <Building size={16} className="spec-box-icon" />
                  <span>{furnishingLabel}</span>
                </div>
                <div className="spec-item-box">
                  <HomeIcon size={16} className="spec-box-icon" />
                  <span>{propertyTypeLabel}</span>
                </div>
              </div>
            </div>

            <hr className="detail-section-rule" />

            {!isUnlocked ? (
              /* GUEST RESTRICTED VIEW: Professional Login-Required Section */
              <section
                className="detail-unlock-section card"
                aria-labelledby="unlock-section-title"
              >
                <div className="unlock-section-top">
                  <div className="unlock-icon-badge" aria-hidden="true">
                    <LockKeyhole size={24} />
                  </div>
                  <div>
                    <span className="unlock-eyebrow">MEMBER ACCESS REQUIRED</span>
                    <h2 id="unlock-section-title" className="unlock-section-title">
                      Unlock Full Property Details
                    </h2>
                    <p className="unlock-section-desc">
                      Login or create an account to explore complete property information and connect directly with the property owner.
                    </p>
                  </div>
                </div>

                <div className="unlock-benefits-grid">
                  <div className="unlock-benefit-item">
                    <FileText size={17} className="unlock-benefit-icon" aria-hidden="true" />
                    <div>
                      <strong>Full Property Description</strong>
                      <span>Read complete layout, surroundings &amp; house details</span>
                    </div>
                  </div>
                  <div className="unlock-benefit-item">
                    <MapPin size={17} className="unlock-benefit-icon" aria-hidden="true" />
                    <div>
                      <strong>Complete Address &amp; Map</strong>
                      <span>View street address, PIN code &amp; exact map location</span>
                    </div>
                  </div>
                  <div className="unlock-benefit-item">
                    <Sparkles size={17} className="unlock-benefit-icon" aria-hidden="true" />
                    <div>
                      <strong>Amenities &amp; Specifications</strong>
                      <span>See all amenities, security deposit &amp; move-in date</span>
                    </div>
                  </div>
                  <div className="unlock-benefit-item">
                    <Phone size={17} className="unlock-benefit-icon" aria-hidden="true" />
                    <div>
                      <strong>Owner Info &amp; Direct Contact</strong>
                      <span>Unlock owner contact details &amp; schedule property visits</span>
                    </div>
                  </div>
                </div>

                <div className="unlock-section-actions">
                  <button
                    type="button"
                    className="btn btn-primary unlock-btn-primary"
                    onClick={() => openAuthModal('login')}
                  >
                    <LogIn size={16} aria-hidden="true" />
                    Login
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline unlock-btn-secondary"
                    onClick={() => openAuthModal('register')}
                  >
                    <UserPlus size={16} aria-hidden="true" />
                    Create Account
                  </button>
                </div>
              </section>
            ) : (
              /* AUTHENTICATED UNLOCKED VIEW: Full Property Details */
              <>
                {/* Amenities Section */}
                <div className="detail-amenities-section">
                  <h2 className="detail-section-title">Amenities</h2>
                  {property.amenities && property.amenities.length > 0 ? (
                    <div className="amenities-icon-grid">
                      {property.amenities.map((amenity, index) => (
                        <div key={`${amenity}-${index}`} className="amenity-icon-cell">
                          {getAmenityIcon(amenity)}
                          <span>{formatAmenityLabel(amenity)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="detail-about-paragraph">Standard residential amenities included.</p>
                  )}
                </div>

                <hr className="detail-section-rule" />

                {/* About This Property (Full Description) */}
                <div className="detail-about-section">
                  <h2 className="detail-section-title">About This Property</h2>
                  <p className="detail-about-paragraph">{property.description}</p>
                </div>

                <hr className="detail-section-rule" />

                {/* Deposit, Availability & Property Specifications */}
                <div className="detail-specs-summary-section">
                  <h2 className="detail-section-title">Property Specifications &amp; Terms</h2>
                  <div className="detail-deposit-availability-grid">
                    <div className="deposit-box">
                      <span className="deposit-label">Security Deposit</span>
                      <span className="deposit-value tabular">
                        {formatCurrency(property.deposit ?? property.rent)}
                      </span>
                    </div>
                    <div className="deposit-box">
                      <span className="deposit-label">Availability</span>
                      <span className="deposit-value">
                        {property.availableFrom ? formatDate(property.availableFrom) : 'Available Now'}
                      </span>
                    </div>
                    <div className="deposit-box">
                      <span className="deposit-label">Property Type</span>
                      <span className="deposit-value">{propertyTypeLabel}</span>
                    </div>
                    <div className="deposit-box">
                      <span className="deposit-label">Furnishing</span>
                      <span className="deposit-value">{furnishingLabel}</span>
                    </div>
                  </div>
                </div>

                <hr className="detail-section-rule" />

                {/* Complete Address & Location Map Section */}
                <div className="detail-map-section">
                  <div className="detail-map-header-row">
                    <h2 className="detail-section-title">Complete Address &amp; Location</h2>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress || property.city)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm btn-view-on-map"
                    >
                      View on Map
                    </a>
                  </div>
                  {property.location?.coordinates && (
                    <div id="property-mini-map" className="detail-mini-map-frame" />
                  )}
                  <div className="detail-map-caption">
                    <MapPin size={14} className="caption-pin-icon" />
                    <span>{fullAddress}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* RIGHT COLUMN: Sticky Contact Card (Locked for Guest, Unlocked for Member) */}
          <div className="detail-sidebar-column">
            {!isUnlocked ? (
              <div className="sticky-contact-card card locked-contact-card">
                <div className="locked-sidebar-badge">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <span>Owner Contact Protected</span>
                </div>
                <h3 className="contact-card-title">Unlock Full Property Details</h3>
                <p className="contact-card-subtitle">
                  Login or create an account to explore complete property information and connect directly with the property owner.
                </p>

                <div className="locked-sidebar-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-send-message"
                    onClick={() => openAuthModal('login')}
                  >
                    <LogIn size={16} aria-hidden="true" /> Login
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-request-visit"
                    onClick={() => openAuthModal('register')}
                  >
                    <UserPlus size={16} aria-hidden="true" /> Create Account
                  </button>
                </div>

                <hr className="contact-card-divider" />

                <div className="contact-trust-badges">
                  <div className="trust-badge-row">
                    <span className="trust-label">Listing Source</span>
                    <span className="trust-value">{sourceLabel}</span>
                  </div>
                  <div className="trust-badge-row">
                    <span className="trust-label">Verification Status</span>
                    <span className="trust-value-verified">
                      <CheckCircle2 size={14} color="#143D2B" />{' '}
                      {property.verification === 'verified' ? 'Verified' : 'Approved'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="sticky-contact-card card">
                {/* Owner Info & Contact Details */}
                <div className="owner-contact-header">
                  <div className="owner-avatar-circle" aria-hidden="true">
                    {ownerName.charAt(0).toUpperCase()}
                  </div>
                  <div className="owner-meta-info">
                    <div className="owner-name-line">{ownerName}</div>
                    <div className="owner-role-line">{ownerRoleLabel}</div>
                  </div>
                </div>

                {(ownerPhone || ownerEmail) ? (
                  <div className="owner-direct-contact-list">
                    {ownerPhone && (
                      <a href={`tel:${ownerPhone}`} className="owner-contact-pill">
                        <Phone size={15} aria-hidden="true" />
                        <span>{ownerPhone}</span>
                      </a>
                    )}
                    {ownerEmail && (
                      <a href={`mailto:${ownerEmail}`} className="owner-contact-pill">
                        <Mail size={15} aria-hidden="true" />
                        <span>{ownerEmail}</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="owner-inquiry-preference-note">
                    <User size={14} aria-hidden="true" />
                    <span>Connect directly with {ownerName} using the inquiry form below.</span>
                  </p>
                )}

                <hr className="contact-card-divider" />

                <h3 className="contact-card-title">Contact Owner</h3>
                <p className="contact-card-subtitle">
                  Send a message to the owner or agent for more details or to schedule a visit.
                </p>

                {inquirySuccess ? (
                  <div className="contact-success-state">
                    <CheckCircle2 size={40} color="#143D2B" />
                    <h4>Message Sent!</h4>
                    <p>The owner has received your message and will reply shortly.</p>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: '12px' }}
                      onClick={() => setInquirySuccess(false)}
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleInquirySubmit} className="contact-inquiry-form">
                    {inquiryError && <div className="contact-error-msg">{inquiryError}</div>}

                    <div className="contact-field-group">
                      <label htmlFor="inq-name">Your Name</label>
                      <input
                        id="inq-name"
                        type="text"
                        required
                        placeholder="Full name"
                        value={inquiryName}
                        onChange={(e) => setInquiryName(e.target.value)}
                        className="contact-text-input"
                      />
                    </div>

                    <div className="contact-field-group">
                      <label htmlFor="inq-email">Email Address</label>
                      <input
                        id="inq-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={inquiryEmail}
                        onChange={(e) => setInquiryEmail(e.target.value)}
                        className="contact-text-input"
                      />
                    </div>

                    <div className="contact-field-group">
                      <label htmlFor="inq-phone">Phone Number (Optional)</label>
                      <input
                        id="inq-phone"
                        type="tel"
                        placeholder="+91 98220 12345"
                        value={inquiryPhone}
                        onChange={(e) => setInquiryPhone(e.target.value)}
                        className="contact-text-input"
                      />
                    </div>

                    {inquiryType === 'visit' && (
                      <div className="contact-field-group">
                        <label htmlFor="inq-visit-date">
                          <Calendar size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
                          Preferred Visit Date
                        </label>
                        <input
                          id="inq-visit-date"
                          type="date"
                          value={preferredVisitDate}
                          onChange={(e) => setPreferredVisitDate(e.target.value)}
                          className="contact-text-input"
                        />
                      </div>
                    )}

                    <div className="contact-field-group">
                      <label htmlFor="inq-msg">Message</label>
                      <textarea
                        id="inq-msg"
                        rows={4}
                        required
                        value={inquiryMessage}
                        onChange={(e) => setInquiryMessage(e.target.value)}
                        className="contact-textarea-input"
                      />
                    </div>

                    <div className="form-consent-group" style={{ margin: '6px 0' }}>
                      <input
                        type="checkbox"
                        id="inq-consent"
                        required
                        checked={inquiryConsent}
                        onChange={(e) => setInquiryConsent(e.target.checked)}
                        aria-required="true"
                      />
                      <label htmlFor="inq-consent" className="form-consent-label" style={{ fontSize: '12px' }}>
                        I agree to share my name and contact details with this listing's owner/agent solely to respond to this rental inquiry, pursuant to the{' '}
                        <Link to="/privacy" target="_blank" rel="noopener noreferrer">
                          Privacy Policy
                        </Link>
                        .
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary btn-send-message"
                      disabled={submittingInquiry}
                    >
                      {submittingInquiry ? 'Sending...' : 'Send Rental Inquiry'}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline btn-request-visit"
                      onClick={() => {
                        setInquiryType((prev) => (prev === 'visit' ? 'message' : 'visit'));
                        setInquiryMessage(
                          inquiryType === 'visit'
                            ? "I'm interested in this property. Can you provide more details?"
                            : 'I would like to request an in-person visit for this property.'
                        );
                      }}
                    >
                      {inquiryType === 'visit' ? 'Switch to General Inquiry' : 'Request a Visit'}
                    </button>
                  </form>
                )}

                <hr className="contact-card-divider" />

                {/* Source & Verification Badges */}
                <div className="contact-trust-badges">
                  <div className="trust-badge-row">
                    <span className="trust-label">Listing Source</span>
                    <span className="trust-value">{sourceLabel}</span>
                  </div>
                  <div className="trust-badge-row">
                    <span className="trust-label">Verification Status</span>
                    <span className="trust-value-verified">
                      <CheckCircle2 size={14} color="#143D2B" />{' '}
                      {property.verification === 'verified' ? 'Verified' : 'Approved'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Login / Create Account Popup Modal */}
      <AuthPromptModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};

export default PropertyDetail;
