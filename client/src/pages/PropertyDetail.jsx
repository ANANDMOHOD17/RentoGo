import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Share2,
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Calendar,
  CheckCircle2,
  Phone,
  Mail,
  Send,
  ArrowLeft,
  ShieldCheck,
  Building,
  Check
} from 'lucide-react';
import L from 'leaflet';
import api from '../services/api.js';
import { formatCurrency, formatDate, getPropertyTypeLabel } from '../utils/formatters.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const PropertyDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Gallery Active Image
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Inquiry Form State
  const [inquiryName, setInquiryName] = useState(user ? user.name : '');
  const [inquiryEmail, setInquiryEmail] = useState(user ? user.email : '');
  const [inquiryPhone, setInquiryPhone] = useState(user ? user.phone || '' : '');
  const [inquiryMessage, setInquiryMessage] = useState('Hi, I am interested in this rental property and would like more details.');
  const [inquiryType, setInquiryType] = useState('message'); // 'message' | 'visit'
  const [preferredVisitDate, setPreferredVisitDate] = useState('');
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inquiryError, setInquiryError] = useState('');

  // Share link copied toast
  const [copied, setCopied] = useState(false);

  // Fetch Property Details
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/properties/${id}`);
        if (res.data.success) {
          setProperty(res.data.data);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Property not found or is currently not available publicly.');
        } else {
          setError('Failed to load property details. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  // Mini Leaflet Map initialization for Property Location (PRD DET-3)
  useEffect(() => {
    if (!property || !property.location?.coordinates) return;

    const [lng, lat] = property.location.coordinates;
    const mapContainer = document.getElementById('property-mini-map');
    if (!mapContainer) return;

    // Remove existing map if any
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

    // Custom Marker
    const icon = L.divIcon({
      className: 'rentogo-mini-map-pin',
      html: `<div style="background-color:#0F766E; color:#FFFFFF; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 10px rgba(0,0,0,0.3); border:2px solid #FFFFFF;">📍</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32]
    });

    L.marker([lat, lng], { icon }).addTo(miniMap);

    return () => {
      miniMap.remove();
    };
  }, [property]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmittingInquiry(true);
      setInquiryError('');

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
      if (res.data.success) {
        setInquirySuccess(true);
      }
    } catch (err) {
      setInquiryError(err.response?.data?.error?.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setSubmittingInquiry(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0' }}>
        <div className="skeleton" style={{ width: '100%', height: '420px', borderRadius: '16px', marginBottom: '2rem' }} />
        <div className="skeleton" style={{ width: '60%', height: '36px', marginBottom: '1rem' }} />
        <div className="skeleton" style={{ width: '40%', height: '24px' }} />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Rental Listing Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem' }}>
          {error || 'This property does not exist or may have been removed by its owner.'}
        </p>
        <Link to="/properties" className="btn btn-primary">
          <ArrowLeft size={16} /> Back to Search
        </Link>
      </div>
    );
  }

  const favorited = isFavorite(property._id);
  const images = property.images && property.images.length > 0
    ? property.images
    : [{ url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80', alt: 'Property' }];

  return (
    <div className="property-detail-root">
      <div className="container">
        {/* Navigation Breadcrumb */}
        <div className="detail-breadcrumb">
          <Link to="/properties" className="back-link">
            <ArrowLeft size={16} /> Back to Search
          </Link>
          <span className="breadcrumb-divider">/</span>
          <span>{property.city}</span>
          <span className="breadcrumb-divider">/</span>
          <span>{property.locality}</span>
        </div>

        {/* Gallery Section */}
        <div className="detail-gallery-grid">
          <div className="gallery-main-wrapper card">
            <img
              src={images[activeImageIndex]?.url || images[0].url}
              alt={images[activeImageIndex]?.alt || property.title}
              className="gallery-main-image"
            />
            {/* Gallery floating actions */}
            <div className="gallery-actions">
              <button
                type="button"
                className={`gallery-action-btn ${favorited ? 'favorited' : ''}`}
                onClick={() => toggleFavorite(property)}
                title={favorited ? 'Remove from favorites' : 'Save to favorites'}
              >
                <Heart size={20} fill={favorited ? '#EF4444' : 'none'} color={favorited ? '#EF4444' : 'currentColor'} />
              </button>
              <button
                type="button"
                className="gallery-action-btn"
                onClick={handleShare}
                title="Copy share link"
              >
                {copied ? <Check size={18} color="#15803D" /> : <Share2 size={18} />}
              </button>
            </div>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="gallery-thumbnails">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`thumbnail-btn ${activeImageIndex === idx ? 'active' : ''}`}
                  onClick={() => setActiveImageIndex(idx)}
                >
                  <img src={img.url} alt={img.alt || `Photo ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Two-Column Detail Layout */}
        <div className="detail-columns-layout">
          {/* Left Column: Details, Specifications, Amenities, Mini-Map */}
          <div className="detail-main-col">
            {/* Header info */}
            <div className="detail-header-block card">
              <div className="detail-badges-row">
                <span className="badge badge-owner">
                  {property.source === 'agent_submitted' ? 'Agent listing' : property.source === 'imported_licensed' ? 'Imported' : 'Owner listing'}
                </span>
                {property.verification === 'verified' && (
                  <span className="badge badge-verified">
                    <CheckCircle2 size={13} /> Verified
                  </span>
                )}
                <span className="badge badge-featured">
                  {getPropertyTypeLabel(property.propertyType)}
                </span>
              </div>

              <h1 className="detail-title">{property.title}</h1>

              <div className="detail-address-row">
                <MapPin size={18} className="location-icon" />
                <span>{property.address}, {property.locality}, {property.city}, {property.state} - {property.postalCode}</span>
              </div>

              {/* Price row */}
              <div className="detail-price-box">
                <div>
                  <span className="detail-price-amount">{formatCurrency(property.rent)}</span>
                  <span className="detail-price-period">/ month</span>
                </div>
                {property.deposit && (
                  <div className="detail-deposit-amount">
                    Deposit: <strong>{formatCurrency(property.deposit)}</strong>
                  </div>
                )}
              </div>

              {/* Key Specs Row */}
              <div className="detail-specs-grid">
                {property.bedrooms !== null && (
                  <div className="spec-card">
                    <Bed size={20} className="spec-icon" />
                    <div>
                      <div className="spec-value">{property.bedrooms} BHK</div>
                      <div className="spec-label">Bedrooms</div>
                    </div>
                  </div>
                )}
                {property.bathrooms !== null && (
                  <div className="spec-card">
                    <Bath size={20} className="spec-icon" />
                    <div>
                      <div className="spec-value">{property.bathrooms}</div>
                      <div className="spec-label">Bathrooms</div>
                    </div>
                  </div>
                )}
                {property.area && (
                  <div className="spec-card">
                    <Maximize2 size={20} className="spec-icon" />
                    <div>
                      <div className="spec-value">{property.area} {property.areaUnit}</div>
                      <div className="spec-label">Carpet Area</div>
                    </div>
                  </div>
                )}
                <div className="spec-card">
                  <Building size={20} className="spec-icon" />
                  <div>
                    <div className="spec-value">{property.furnishing || 'Not specified'}</div>
                    <div className="spec-label">Furnishing</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description Card */}
            <div className="detail-section-card card">
              <h2 className="section-heading">About this property</h2>
              <p className="detail-description-text">{property.description}</p>
              <div className="availability-date-tag">
                <Calendar size={16} />
                <span>Available From: <strong>{formatDate(property.availableFrom)}</strong></span>
              </div>
            </div>

            {/* Amenities Section */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="detail-section-card card">
                <h2 className="section-heading">Amenities & Features</h2>
                <div className="amenities-chips-grid">
                  {property.amenities.map((amenity, idx) => (
                    <div key={idx} className="amenity-chip">
                      <Check size={14} className="amenity-check" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location & Mini-Map */}
            <div className="detail-section-card card">
              <h2 className="section-heading">Location & Neighborhood</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                Exact stored geographic pin in {property.locality}, {property.city}.
              </p>
              <div id="property-mini-map" className="detail-mini-map-container" />
            </div>
          </div>

          {/* Right Column: Inquiry Form & Owner Contact Card */}
          <div className="detail-side-col">
            {/* Inquiry Form */}
            <div className="inquiry-box card">
              <h3 className="inquiry-title">Contact Property Owner</h3>
              <p className="inquiry-subtitle">Send a direct message or schedule an in-person property visit.</p>

              {inquirySuccess ? (
                <div className="inquiry-success-msg">
                  <CheckCircle2 size={36} color="#15803D" />
                  <h4>Inquiry Sent Successfully!</h4>
                  <p>The property owner has received your request and will contact you via email or phone.</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '1rem' }}
                    onClick={() => setInquirySuccess(false)}
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="inquiry-form">
                  {inquiryError && <div className="inquiry-error-banner">{inquiryError}</div>}

                  {/* Inquiry Type Tabs */}
                  <div className="inquiry-type-tabs">
                    <button
                      type="button"
                      className={`type-tab ${inquiryType === 'message' ? 'active' : ''}`}
                      onClick={() => setInquiryType('message')}
                    >
                      Send Message
                    </button>
                    <button
                      type="button"
                      className={`type-tab ${inquiryType === 'visit' ? 'active' : ''}`}
                      onClick={() => setInquiryType('visit')}
                    >
                      Request Visit
                    </button>
                  </div>

                  <div className="form-group">
                    <label>Your Name *</label>
                    <input
                      type="text"
                      required
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Your Email *</label>
                    <input
                      type="email"
                      required
                      value={inquiryEmail}
                      onChange={(e) => setInquiryEmail(e.target.value)}
                      placeholder="name@example.com"
                    />
                  </div>

                  <div className="form-group">
                    <label>Your Phone (Optional)</label>
                    <input
                      type="tel"
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      placeholder="+91 98220 12345"
                    />
                  </div>

                  {inquiryType === 'visit' && (
                    <div className="form-group">
                      <label>Preferred Visit Date</label>
                      <input
                        type="date"
                        value={preferredVisitDate}
                        onChange={(e) => setPreferredVisitDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label>Message *</label>
                    <textarea
                      rows={4}
                      required
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      placeholder="Ask questions about parking, move-in dates, deposit, etc."
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '0.5rem' }}
                    disabled={submittingInquiry}
                  >
                    <Send size={16} /> {submittingInquiry ? 'Sending...' : inquiryType === 'visit' ? 'Request Visit' : 'Send Inquiry'}
                  </button>
                </form>
              )}

              {/* Owner Direct Contact (Only if owner authorized showPhone/showEmail per PRD DET-5) */}
              {property.contact && (property.contact.phone || property.contact.email) && (
                <div className="direct-contact-box">
                  <div className="direct-contact-title">Direct Contact Info</div>
                  {property.contact.phone && (
                    <a href={`tel:${property.contact.phone}`} className="direct-contact-link">
                      <Phone size={15} /> {property.contact.phone}
                    </a>
                  )}
                  {property.contact.email && (
                    <a href={`mailto:${property.contact.email}`} className="direct-contact-link">
                      <Mail size={15} /> {property.contact.email}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;
