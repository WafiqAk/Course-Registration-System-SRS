/**
 * Validation helper for public registration
 */
function validateRegistrationApply(data = {}) {
  const errors = {};

  // Full name
  if (!data.full_name || typeof data.full_name !== 'string' || data.full_name.trim().length < 3) {
    errors.full_name = 'Full name is required (minimum 3 characters).';
  } else if (data.full_name.trim().length > 150) {
    errors.full_name = 'Full name must not exceed 150 characters.';
  } else if (!/[a-zA-Z]/.test(data.full_name.trim())) {
    errors.full_name = 'Full name must contain letters.';
  }

  // Email
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
  if (!data.email || typeof data.email !== 'string' || !emailRegex.test(data.email.trim()) || data.email.trim().includes('..')) {
    errors.email = 'A valid email address is required (e.g., student@example.com).';
  } else if (data.email.trim().length > 255) {
    errors.email = 'Email address must not exceed 255 characters.';
  }

  // Password
  if (!data.password || typeof data.password !== 'string' || data.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (data.password.length > 128) {
    errors.password = 'Password must not exceed 128 characters.';
  }

  // Phone number (Sri Lankan mobile formats: 07XXXXXXXX, +947XXXXXXXX, 00947XXXXXXXX)
  const phoneRegex = /^(?:(?:\+|00)94|0)?7[0-9]{8}$/;
  if (!data.phone_number || typeof data.phone_number !== 'string' || !phoneRegex.test(data.phone_number.replace(/[\s-]/g, ''))) {
    errors.phone_number = 'A valid Sri Lankan mobile number is required (e.g., 0771234567).';
  }

  // WhatsApp number (optional, validated if provided)
  if (data.whatsapp_number && typeof data.whatsapp_number === 'string' && data.whatsapp_number.trim().length > 0) {
    if (!phoneRegex.test(data.whatsapp_number.replace(/[\s-]/g, ''))) {
      errors.whatsapp_number = 'WhatsApp number must be a valid Sri Lankan mobile number (e.g., 0771234567).';
    }
  }

  // Home address (optional, max 255 chars)
  if (data.home_address && typeof data.home_address === 'string' && data.home_address.trim().length > 0) {
    if (data.home_address.trim().length < 2) {
      errors.home_address = 'Home town / city must be at least 2 characters.';
    } else if (data.home_address.trim().length > 255) {
      errors.home_address = 'Home town / city must not exceed 255 characters.';
    }
  }

  // Batch ID
  if (!data.batch_id || typeof data.batch_id !== 'string' || data.batch_id.trim().length === 0) {
    errors.batch_id = 'Please select a course batch.';
  }

  // Date of birth (optional)
  if (data.date_of_birth) {
    const dob = new Date(data.date_of_birth);
    const today = new Date();
    const minAgeDate = new Date(today.getFullYear() - 5, today.getMonth(), today.getDate());
    const maxAgeDate = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate());
    if (isNaN(dob.getTime())) {
      errors.date_of_birth = 'Invalid date of birth format.';
    } else if (dob > today) {
      errors.date_of_birth = 'Date of birth cannot be in the future.';
    } else if (dob > minAgeDate || dob < maxAgeDate) {
      errors.date_of_birth = 'Please enter a valid date of birth (age between 5 and 120 years).';
    }
  }

  // Gender (optional)
  if (data.gender && !['male', 'female', 'other'].includes(data.gender.toLowerCase())) {
    errors.gender = 'Gender must be male, female, or other.';
  }

  // Student photo (optional in API for backward compatibility, validated if provided)
  if (data.photo !== undefined && data.photo !== null && data.photo !== '') {
    if (
      typeof data.photo !== 'string' ||
      !/^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(data.photo)
    ) {
      errors.photo = 'Student photo must be a valid JPG, PNG, or WEBP image.';
    }
  }

  // Student Course Agreement checkbox
  if (data.agreement_accepted !== undefined && data.agreement_accepted !== true) {
    errors.agreement_accepted = 'You must read and accept the Student Course Agreement & Declaration.';
  }

  // How did you find us?
  if (data.discovery_sources !== undefined && data.discovery_sources !== null) {
    if (!Array.isArray(data.discovery_sources)) {
      errors.discovery_sources = 'Invalid selection for How did you find us.';
    } else if (
      data.discovery_sources.includes('Other (please specify)') &&
      data.discovery_other !== undefined &&
      typeof data.discovery_other === 'string' &&
      data.discovery_other.trim().length > 255
    ) {
      errors.discovery_other = 'Other source specification must not exceed 255 characters.';
    }
  }

  return { errors };
}

module.exports = {
  validateRegistrationApply,
};
