/**
 * Format currency in Indian Rupees (INR) with en-IN formatting
 */
export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

/**
 * Compact currency for map marker pills (e.g. ₹28k, ₹1.4L)
 */
export const formatCompactPrice = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  if (amount >= 100000) {
    const inLakhs = (amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 1);
    return `₹${inLakhs}L`;
  }
  if (amount >= 1000) {
    const inThousands = Math.round(amount / 1000);
    return `₹${inThousands}k`;
  }
  return `₹${amount}`;
};

/**
 * Format dates
 */
export const formatDate = (dateString) => {
  if (!dateString) return 'Available Now';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return 'Available Now';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

/**
 * Format property type
 */
export const getPropertyTypeLabel = (type) => {
  const map = {
    apartment: 'Apartment',
    flat: 'Flat',
    house: 'Independent House',
    studio: 'Studio',
    room: 'Room'
  };
  return map[type] || type || 'Property';
};
