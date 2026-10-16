import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Upload, X, Check, AlertCircle, Info, Sparkles } from 'lucide-react';
import L from 'leaflet';
import api from '../services/api.js';
import { ALLOWED_AMENITIES } from '../utils/constants.js';

// Maharashtra default center for pin placement
const MAHARASHTRA_CENTER = [19.7515, 75.7139];

export const AddProperty = () => {
  const navigate = useNavigate();

  // Basic Info
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [propertyType, setPropertyType] = useState('flat');
  const [rent, setRent] = useState('');
  const [deposit, setDeposit] = useState('');

  // Location Info
  const [address, setAddress] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('Nagpur');
  const [state, setState] = useState('Maharashtra');
  const [postalCode, setPostalCode] = useState('');

  // Coordinates
  const [latitude, setLatitude] = useState(21.1458);
  const [longitude, setLongitude] = useState(79.0882);
  const [geocodingInProgress, setGeocodingInProgress] = useState(false);

  // Specifications
  const [bedrooms, setBedrooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('2');
  const [area, setArea] = useState('1100');
  const [areaUnit, setAreaUnit] = useState('sqft');
  const [furnishing, setFurnishing] = useState('semi-furnished');
  const [availableFrom, setAvailableFrom] = useState('');

  // Amenities
  const [selectedAmenities, setSelectedAmenities] = useState(['parking', 'lift', 'water supply 24x7', 'security/CCTV']);

  // Images
  const [images, setImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Contact preferences
  const [showPhone, setShowPhone] = useState(true);
  const [showEmail, setShowEmail] = useState(false);
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Leaflet Interactive Pin Confirmation
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  // Initialize Draggable Marker Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [latitude, longitude],
      zoom: 13
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const marker = L.marker([latitude, longitude], {
      draggable: true
    }).addTo(map);

    marker.bindPopup('Drag this pin to the exact location of your property').openPopup();

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      setLatitude(parseFloat(pos.lat.toFixed(6)));
      setLongitude(parseFloat(pos.lng.toFixed(6)));
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update marker position when lat/lng changes
  const updateMapMarker = (lat, lng) => {
    if (mapInstanceRef.current && markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      mapInstanceRef.current.setView([lat, lng], 14);
    }
  };

  // Suggest coordinates via Geocoding Proxy (ADD-2)
  const handleSuggestCoordinates = async () => {
    const query = `${locality ? locality + ', ' : ''}${city}, Maharashtra`;
    try {
      setGeocodingInProgress(true);
      const res = await api.get(`/geocode?q=${encodeURIComponent(query)}`);
      if (res.data.success && res.data.data.length > 0) {
        const topResult = res.data.data[0];
        setLatitude(topResult.lat);
        setLongitude(topResult.lng);
        updateMapMarker(topResult.lat, topResult.lng);
      }
    } catch (err) {
      console.warn('Geocoding lookup failed:', err);
    } finally {
      setGeocodingInProgress(false);
    }
  };

  const toggleAmenity = (amenity) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  // Image Upload Handler
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    try {
      setUploadingImages(true);
      setErrorMsg('');

      const formData = new FormData();
      files.forEach((file) => formData.append('images', file));

      const res = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        setImages((prev) => [...prev, ...res.data.data]);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error?.message || 'Failed to upload image. Please check file type & size (max 5MB).');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImages((prev) => [
      ...prev,
      { url: imageUrlInput.trim(), alt: 'Property photograph' }
    ]);
    setImageUrlInput('');
  };

  const removeImage = (indexToRemove) => {
    setImages(images.filter((_, idx) => idx !== indexToRemove));
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (images.length === 0) {
      setErrorMsg('Please upload or provide at least 1 image for your property listing.');
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        title: title.trim(),
        description: description.trim(),
        propertyType,
        rent: parseInt(rent, 10),
        deposit: deposit ? parseInt(deposit, 10) : null,
        address: address.trim(),
        locality: locality.trim(),
        city: city.trim(),
        state: 'Maharashtra',
        postalCode: postalCode.trim(),
        latitude,
        longitude,
        bedrooms: bedrooms ? parseInt(bedrooms, 10) : null,
        bathrooms: bathrooms ? parseInt(bathrooms, 10) : null,
        area: area ? parseInt(area, 10) : null,
        areaUnit,
        furnishing,
        amenities: selectedAmenities,
        images,
        availableFrom: availableFrom || null,
        contact: {
          showPhone,
          showEmail,
          phone: contactPhone.trim() || undefined,
          email: contactEmail.trim() || undefined
        }
      };

      const res = await api.post('/properties', payload);

      if (res.data.success) {
        setSuccessMsg('Your property listing has been submitted successfully and is now pending review by Rentogo moderation staff.');
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error?.message || 'Failed to submit property listing. Please review all fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="add-property-root">
      <div className="container" style={{ maxWidth: '860px', padding: '3rem 1.5rem' }}>
        <div className="form-header">
          <span className="section-subtitle">Property Submission</span>
          <h1 className="page-title">List Your Rental Property</h1>
          <p className="page-desc">
            Submit your rental home with genuine stored coordinates and high-quality photographs. All new submissions are reviewed by Rentogo staff before going live.
          </p>
        </div>

        {errorMsg && (
          <div className="form-alert-banner alert-danger">
            <AlertCircle size={20} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="form-alert-banner alert-success">
            <Check size={20} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="add-property-form">
          {/* Section 1: Basic Information */}
          <div className="form-section card">
            <h2 className="form-section-title">1. Basic Property Information</h2>

            <div className="form-group">
              <label>Listing Title *</label>
              <input
                type="text"
                required
                minLength={10}
                maxLength={120}
                placeholder="e.g. Spacious 2 BHK Garden-Facing Flat in Dharampeth"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <span className="field-hint">Between 10 and 120 characters</span>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label>Property Category *</label>
                <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
                  <option value="flat">Flat</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">Independent House / Villa</option>
                  <option value="studio">Studio Apartment</option>
                  <option value="room">Private Room</option>
                </select>
              </div>

              <div className="form-group">
                <label>Monthly Rent (INR ₹) *</label>
                <input
                  type="number"
                  required
                  min={500}
                  max={10000000}
                  placeholder="e.g. 24000"
                  value={rent}
                  onChange={(e) => setRent(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label>Security Deposit (INR ₹)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="e.g. 50000 (optional)"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Available From Date</label>
                <input
                  type="date"
                  value={availableFrom}
                  onChange={(e) => setAvailableFrom(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Detailed Description *</label>
              <textarea
                rows={5}
                required
                maxLength={5000}
                placeholder="Describe rooms, ventilation, natural light, society rules, water timing, nearby landmarks, metro connectivity..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Section 2: Address & Interactive Map Confirmation (ADD-2, ADD-3) */}
          <div className="form-section card">
            <h2 className="form-section-title">2. Location & Map Pin Confirmation</h2>
            <p className="form-section-desc">
              Search your locality and city, then drag the map pin to confirm your property's exact coordinates.
            </p>

            <div className="form-group">
              <label>Street Address / Building Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Flat 302, Verde Greens, Lane 7"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="form-row-3">
              <div className="form-group">
                <label>Locality / Neighborhood *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dharampeth"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>City *</label>
                <select value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="Nagpur">Nagpur</option>
                  <option value="Pune">Pune</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Thane">Thane</option>
                  <option value="Nashik">Nashik</option>
                  <option value="Chhatrapati Sambhajinagar">Chhatrapati Sambhajinagar</option>
                  <option value="Navi Mumbai">Navi Mumbai</option>
                </select>
              </div>

              <div className="form-group">
                <label>PIN Code *</label>
                <input
                  type="text"
                  required
                  pattern="^[1-9][0-9]{5}$"
                  placeholder="e.g. 440010"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleSuggestCoordinates}
              disabled={geocodingInProgress}
              style={{ marginBottom: '1rem' }}
            >
              <Sparkles size={15} /> {geocodingInProgress ? 'Finding Coordinates...' : 'Auto-locate on Map via Address'}
            </button>

            {/* Draggable Map */}
            <div className="pin-map-wrapper">
              <div ref={mapContainerRef} className="pin-map-container" />
              <div className="coords-readout">
                Pin Coordinates: <strong>{latitude.toFixed(5)}, {longitude.toFixed(5)}</strong>
                <span style={{ marginLeft: '0.5rem', color: 'var(--text-muted)' }}>(Drag marker to adjust)</span>
              </div>
            </div>
          </div>

          {/* Section 3: Specifications & Amenities */}
          <div className="form-section card">
            <h2 className="form-section-title">3. Specifications & Amenities</h2>

            <div className="form-row-4">
              <div className="form-group">
                <label>Bedrooms</label>
                <select value={bedrooms} onChange={(e) => setBedrooms(e.target.value)}>
                  <option value="0">0 (Room / Studio)</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4 BHK</option>
                  <option value="5">5+ BHK</option>
                </select>
              </div>

              <div className="form-group">
                <label>Bathrooms</label>
                <select value={bathrooms} onChange={(e) => setBathrooms(e.target.value)}>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4+</option>
                </select>
              </div>

              <div className="form-group">
                <label>Area</label>
                <input
                  type="number"
                  min={50}
                  placeholder="e.g. 1150"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Unit</label>
                <select value={areaUnit} onChange={(e) => setAreaUnit(e.target.value)}>
                  <option value="sqft">sqft</option>
                  <option value="sqm">sqm</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Furnishing Status</label>
              <select value={furnishing} onChange={(e) => setFurnishing(e.target.value)}>
                <option value="unfurnished">Unfurnished</option>
                <option value="semi-furnished">Semi-Furnished</option>
                <option value="furnished">Fully Furnished</option>
              </select>
            </div>

            <div className="form-group">
              <label>Select Amenities (Controlled Vocabulary)</label>
              <div className="amenities-selection-grid">
                {ALLOWED_AMENITIES.map((amenity) => (
                  <label key={amenity} className="amenity-checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                    />
                    <span>{amenity}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Section 4: Photographs */}
          <div className="form-section card">
            <h2 className="form-section-title">4. Property Photographs</h2>
            <p className="form-section-desc">Upload high-quality JPG, PNG, or WebP photos (up to 5MB each, max 10 photos).</p>

            <div className="upload-controls">
              <label className="btn btn-secondary upload-file-btn">
                <Upload size={16} /> {uploadingImages ? 'Uploading...' : 'Choose Files to Upload'}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  disabled={uploadingImages}
                  style={{ display: 'none' }}
                />
              </label>

              <div className="url-add-row">
                <input
                  type="url"
                  placeholder="Or paste an image URL (e.g. Unsplash URL)..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                />
                <button type="button" className="btn btn-outline btn-sm" onClick={handleAddImageUrl}>
                  Add URL
                </button>
              </div>
            </div>

            {/* Images Preview Grid */}
            {images.length > 0 && (
              <div className="uploaded-images-grid">
                {images.map((img, idx) => (
                  <div key={idx} className="preview-image-card">
                    <img src={img.url} alt={`Property ${idx + 1}`} />
                    <button
                      type="button"
                      className="remove-img-btn"
                      onClick={() => removeImage(idx)}
                      title="Remove image"
                    >
                      <X size={14} />
                    </button>
                    {idx === 0 && <span className="cover-badge">Cover Photo</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 5: Owner Contact Preferences */}
          <div className="form-section card">
            <h2 className="form-section-title">5. Privacy & Contact Preferences</h2>
            <p className="form-section-desc">
              By default, prospective tenants contact you through the Rentogo inquiry form. You can optionally display your phone number or email publicly.
            </p>

            <div className="form-group checkbox-group">
              <label className="switch-label">
                <input
                  type="checkbox"
                  checked={showPhone}
                  onChange={(e) => setShowPhone(e.target.checked)}
                />
                <span>Display phone number publicly on property detail page</span>
              </label>
              {showPhone && (
                <input
                  type="tel"
                  placeholder="Phone number to display (e.g. +91 98221 54321)"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  style={{ marginTop: '0.5rem' }}
                />
              )}
            </div>

            <div className="form-group checkbox-group">
              <label className="switch-label">
                <input
                  type="checkbox"
                  checked={showEmail}
                  onChange={(e) => setShowEmail(e.target.checked)}
                />
                <span>Display email address publicly on property detail page</span>
              </label>
              {showEmail && (
                <input
                  type="email"
                  placeholder="Email address to display"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  style={{ marginTop: '0.5rem' }}
                />
              )}
            </div>
          </div>

          {/* Submit Action */}
          <div className="form-actions-bar">
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting || uploadingImages}
              style={{ width: '100%' }}
            >
              {submitting ? 'Submitting Property Listing...' : 'Submit Property for Moderation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProperty;
