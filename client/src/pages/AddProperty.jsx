import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Upload,
  X,
  Check,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Building2,
  Image as ImageIcon,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import L from 'leaflet';
import api from '../services/api.js';

export const AddProperty = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);

  // Form Fields
  // Step 1: Property Details
  const [title, setTitle] = useState('');
  const [propertyType, setPropertyType] = useState('apartment');
  const [description, setDescription] = useState('');
  const [bedrooms, setBedrooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('2');
  const [rent, setRent] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [deposit, setDeposit] = useState('');
  const [furnishing, setFurnishing] = useState('furnished');

  // Step 2: Location
  const [address, setAddress] = useState('');
  const [locality, setLocality] = useState('Dharampeth');
  const [city, setCity] = useState('Nagpur');
  const [postalCode, setPostalCode] = useState('440010');
  const [latitude, setLatitude] = useState(21.1458);
  const [longitude, setLongitude] = useState(79.0882);
  const [ownerCertified, setOwnerCertified] = useState(false);

  // Step 3: Photos
  const [images, setImages] = useState([
    { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80', alt: 'Living Room' }
  ]);
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Step 4: Amenities
  const availableAmenities = [
    'WiFi',
    'Air Conditioning',
    'Parking',
    'Gym',
    'Laundry',
    'Elevator',
    'Balcony',
    'Garden',
    'Power Backup',
    'Security / CCTV',
    'Pet Friendly'
  ];
  const [selectedAmenities, setSelectedAmenities] = useState(['WiFi', 'Air Conditioning', 'Parking', 'Gym', 'Laundry']);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Leaflet map reference for step 2
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (currentStep === 2 && mapContainerRef.current && !mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [latitude, longitude],
        zoom: 14
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      const marker = L.marker([latitude, longitude], { draggable: true }).addTo(map);
      marker.bindPopup('Drag pin to property location').openPopup();

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setLatitude(parseFloat(pos.lat.toFixed(5)));
        setLongitude(parseFloat(pos.lng.toFixed(5)));
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;
    }

    return () => {
      if (currentStep !== 2 && mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, [currentStep]);

  const toggleAmenity = (amenity) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const handleAddImageUrl = () => {
    if (imageUrlInput.trim()) {
      setImages([...images, { url: imageUrlInput.trim(), alt: `Photo ${images.length + 1}` }]);
      setImageUrlInput('');
    }
  };

  const handleRemoveImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!ownerCertified) {
      setErrorMsg('Please certify that you are the authorized owner or broker and agree to the Terms of Service.');
      return;
    }
    try {
      setSubmitting(true);
      setErrorMsg('');

      const parsedRent = Number(rent) || 18000;
      const payload = {
        title: title.trim() || 'Spacious 2BHK Apartment in Nagpur',
        description:
          description.trim() ||
          'Spacious modern apartment with natural light and updated fixtures.',
        propertyType,
        rent: parsedRent,
        deposit: Number(deposit) || parsedRent,
        address: address.trim() || `${locality}, ${city}`,
        locality: locality.trim(),
        city: city.trim(),
        state: 'Maharashtra',
        postalCode: postalCode.trim(),
        latitude,
        longitude,
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        area: 1100,
        areaUnit: 'sqft',
        furnishing,
        amenities: selectedAmenities.map((a) => a.toLowerCase()),
        images:
          images.length > 0
            ? images
            : [
                {
                  url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
                  alt: 'Living Room'
                }
              ]
      };

      const res = await api.post('/properties', payload);
      if (res.data?.success) {
        setSuccessMsg('Property submitted! It will appear in public search once approved.');
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      }
    } catch (err) {
      const details = err.response?.data?.error?.details;
      const detailText = Array.isArray(details)
        ? details.map((d) => d.message).join(' • ')
        : null;
      setErrorMsg(
        detailText || err.response?.data?.error?.message || 'Failed to submit listing.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stepsList = [
    { num: 1, title: 'Property Details' },
    { num: 2, title: 'Location' },
    { num: 3, title: 'Photos' },
    { num: 4, title: 'Amenities' },
    { num: 5, title: 'Review' }
  ];

  return (
    <div className="add-property-wizard-root">
      <div className="container">
        <div className="wizard-main-layout">
          {/* 1. LEFT STEPPER COLUMN */}
          <aside className="wizard-stepper-sidebar card">
            <div className="wizard-steps-list">
              {stepsList.map((step) => {
                const isActive = currentStep === step.num;
                const isCompleted = currentStep > step.num;

                return (
                  <div
                    key={step.num}
                    className={`stepper-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                    onClick={() => {
                      if (step.num < currentStep) setCurrentStep(step.num);
                    }}
                  >
                    <div className="step-num-badge">
                      {isCompleted ? <Check size={14} strokeWidth={3} /> : step.num}
                    </div>
                    <span className="step-title-label">{step.title}</span>
                  </div>
                );
              })}
            </div>

            {/* Architectural House Illustration */}
            <div className="stepper-illustration-box">
              <svg viewBox="0 0 160 120" fill="none" className="house-illustration-svg">
                <rect x="20" y="50" width="120" height="60" rx="4" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="1.5" />
                <path d="M10 55 L80 15 L150 55" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="65" y="75" width="30" height="35" rx="2" fill="var(--accent)" />
                <rect x="35" y="65" width="20" height="20" rx="2" fill="var(--surface)" stroke="var(--line)" />
                <rect x="105" y="65" width="20" height="20" rx="2" fill="var(--surface)" stroke="var(--line)" />
                <circle cx="88" cy="92" r="2" fill="#FFFFFF" />
              </svg>
              <p className="stepper-subtext">
                List your property and reach the right tenants.
              </p>
            </div>
          </aside>

          {/* 2. RIGHT FORM CONTAINER */}
          <main className="wizard-form-container card">
            <div className="wizard-header">
              <h1 className="wizard-title">List Your Property</h1>
              <p className="wizard-subtitle">
                Fill in the details below to list your property on Rentogo.
              </p>
            </div>

            {errorMsg && (
              <div className="wizard-alert-banner alert-danger">
                <AlertCircle size={18} />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="wizard-alert-banner alert-success">
                <CheckCircle2 size={18} />
                <span>{successMsg}</span>
              </div>
            )}

            {/* STEP 1: PROPERTY DETAILS */}
            {currentStep === 1 && (
              <div className="wizard-step-content">
                <h2 className="step-section-heading">Property Details</h2>

                <div className="form-group-wrap">
                  <label>Property Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Modern 2BHK Apartment"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="wizard-text-input"
                  />
                </div>

                <div className="form-group-wrap">
                  <label>Property Type *</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="wizard-select-input"
                  >
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="studio">Studio</option>
                    <option value="room">Room</option>
                    <option value="flat">Flat</option>
                  </select>
                </div>

                <div className="form-group-wrap">
                  <label>Description *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us about your property, light, views, and surroundings..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="wizard-textarea-input"
                  />
                </div>

                <div className="wizard-grid-4">
                  <div className="form-group-wrap">
                    <label>Bedrooms *</label>
                    <select
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      className="wizard-select-input"
                    >
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4+</option>
                    </select>
                  </div>

                  <div className="form-group-wrap">
                    <label>Bathrooms *</label>
                    <select
                      value={bathrooms}
                      onChange={(e) => setBathrooms(e.target.value)}
                      className="wizard-select-input"
                    >
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                    </select>
                  </div>

                  <div className="form-group-wrap">
                    <label>Monthly Rent *</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 1200"
                      value={rent}
                      onChange={(e) => setRent(e.target.value)}
                      className="wizard-text-input tabular"
                    />
                  </div>

                  <div className="form-group-wrap">
                    <label>Currency</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="wizard-select-input"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>
                </div>

                <div className="wizard-actions-bar">
                  <button
                    type="button"
                    className="btn btn-primary btn-wizard-next"
                    onClick={() => setCurrentStep(2)}
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: LOCATION */}
            {currentStep === 2 && (
              <div className="wizard-step-content">
                <h2 className="step-section-heading">Location Details</h2>

                <div className="form-group-wrap">
                  <label>Street Address / Building *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 120 West 42nd St, Apt 4B"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="wizard-text-input"
                  />
                </div>

                <div className="wizard-grid-3">
                  <div className="form-group-wrap">
                    <label>Locality / Neighborhood</label>
                    <input
                      type="text"
                      placeholder="e.g. Downtown"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      className="wizard-text-input"
                    />
                  </div>

                  <div className="form-group-wrap">
                    <label>City *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. New York"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="wizard-text-input"
                    />
                  </div>

                  <div className="form-group-wrap">
                    <label>Postal Code</label>
                    <input
                      type="text"
                      placeholder="e.g. 10001"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="wizard-text-input tabular"
                    />
                  </div>
                </div>

                <div className="form-group-wrap">
                  <label>Pin Location on Interactive Map</label>
                  <p className="field-sub-note">Drag the pin to ensure accurate mapping for renters.</p>
                  <div ref={mapContainerRef} className="wizard-map-frame" />
                </div>

                <div className="wizard-actions-bar space-between">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setCurrentStep(1)}
                  >
                    &larr; Back
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-wizard-next"
                    onClick={() => setCurrentStep(3)}
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: PHOTOS */}
            {currentStep === 3 && (
              <div className="wizard-step-content">
                <h2 className="step-section-heading">Property Photos</h2>
                <p className="field-sub-note">High-quality professional photography attracts 3x more tenants.</p>

                <div className="photo-add-bar">
                  <input
                    type="url"
                    placeholder="Enter image URL (e.g. from Unsplash or Cloudinary)..."
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    className="wizard-text-input"
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleAddImageUrl}
                  >
                    Add Photo
                  </button>
                </div>

                <div className="wizard-photos-preview-grid">
                  {images.map((img, idx) => (
                    <div key={idx} className="photo-preview-box">
                      <img src={img.url} alt={img.alt} />
                      <button
                        type="button"
                        className="photo-remove-btn"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label="Remove image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="wizard-actions-bar space-between">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setCurrentStep(2)}
                  >
                    &larr; Back
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-wizard-next"
                    onClick={() => setCurrentStep(4)}
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: AMENITIES */}
            {currentStep === 4 && (
              <div className="wizard-step-content">
                <h2 className="step-section-heading">Amenities & Features</h2>
                <p className="field-sub-note">Select all amenities available at this property.</p>

                <div className="amenities-selection-grid">
                  {availableAmenities.map((amenity) => {
                    const isSelected = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        className={`amenity-toggle-chip ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleAmenity(amenity)}
                      >
                        <span className="amenity-check-box">
                          {isSelected && <Check size={13} strokeWidth={3} />}
                        </span>
                        <span>{amenity}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="wizard-actions-bar space-between">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setCurrentStep(3)}
                  >
                    &larr; Back
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-wizard-next"
                    onClick={() => setCurrentStep(5)}
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: REVIEW */}
            {currentStep === 5 && (
              <div className="wizard-step-content">
                <h2 className="step-section-heading">Review & Confirm</h2>
                <p className="field-sub-note">Review your listing details before publishing.</p>

                <div className="review-summary-card">
                  <div className="review-row">
                    <span className="review-label">Title</span>
                    <span className="review-val">{title || 'Modern 2BHK Apartment'}</span>
                  </div>
                  <div className="review-row">
                    <span className="review-label">Type & Rent</span>
                    <span className="review-val">{propertyType.toUpperCase()} — {currency} {rent || 1200}/month</span>
                  </div>
                  <div className="review-row">
                    <span className="review-label">Location</span>
                    <span className="review-val">{address || 'Downtown'}, {city}</span>
                  </div>
                  <div className="review-row">
                    <span className="review-label">Layout</span>
                    <span className="review-val">{bedrooms} Bedrooms, {bathrooms} Bathrooms, {furnishing}</span>
                  </div>
                  <div className="review-row">
                    <span className="review-label">Amenities</span>
                    <span className="review-val">{selectedAmenities.join(', ')}</span>
                  </div>
                </div>

                <div className="form-consent-group" style={{ margin: '20px 0' }}>
                  <input
                    type="checkbox"
                    id="prop-owner-certify"
                    required
                    checked={ownerCertified}
                    onChange={(e) => setOwnerCertified(e.target.checked)}
                    aria-required="true"
                  />
                  <label htmlFor="prop-owner-certify" className="form-consent-label">
                    I certify that I am the authorized owner or broker of this property, that all listing details are truthful, and I agree to the <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms of Service</Link> and <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
                  </label>
                </div>

                <div className="wizard-actions-bar space-between">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setCurrentStep(4)}
                  >
                    &larr; Back
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-publish-listing"
                    disabled={submitting}
                    onClick={handleSubmit}
                  >
                    {submitting ? 'Publishing...' : 'Publish Rental Listing'}
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AddProperty;
