import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { Button, Input, Select, StatusBadge, Spinner, Modal } from '../components/ui';
import courseApi from '../features/courses/api/courseApi';
import registrationApi from '../features/registration/api/registrationApi';
import { processStudentPhoto } from '../utils/imageHelper';
import {
  STUDENT_AGREEMENT_INTRO,
  STUDENT_AGREEMENT_POINTS,
  STUDENT_DECLARATION_TEXT,
  DISCOVERY_OPTIONS,
} from '../core/constants/agreement';
import {
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  Send,
  CheckCircle,
  ArrowRight,
  Copy,
  Check,
  AlertTriangle,
  Printer,
  Calendar,
  Camera,
  Upload,
  Trash2,
  FileText,
} from 'lucide-react';

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialCourse = searchParams.get('course') || '';
  const initialBatch = searchParams.get('batch') || '';

  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    whatsapp: '',
    address: '',
    dob: '',
    gender: 'male',
    photo: '',
    courseId: initialCourse,
    batchId: initialBatch,
    agreementAccepted: false,
    discoverySources: [],
    discoveryOther: '',
  });

  const [clientErrors, setClientErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [agreementModalOpen, setAgreementModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [assignedNumber, setAssignedNumber] = useState('');
  const [copied, setCopied] = useState(false);

  // Load active courses from backend
  useEffect(() => {
    async function loadCatalog() {
      try {
        setLoadingCatalog(true);
        const data = await courseApi.getCourses();
        setCourses(data);

        // Pre-select course if specified, or first course
        const targetCourseId = initialCourse || (data.length > 0 ? data[0].id : '');
        if (targetCourseId) {
          setFormData((prev) => ({ ...prev, courseId: targetCourseId }));
          // Fetch open batches for this course
          const openBatches = await courseApi.getCourseBatches(targetCourseId);
          setBatches(openBatches);
          if (initialBatch && openBatches.some((b) => b.id === initialBatch)) {
            setFormData((prev) => ({ ...prev, batchId: initialBatch }));
          } else if (openBatches.length > 0) {
            setFormData((prev) => ({ ...prev, batchId: openBatches[0].id }));
          }
        }
      } catch (err) {
        console.error('Failed to load courses for registration:', err);
      } finally {
        setLoadingCatalog(false);
      }
    }

    loadCatalog();
  }, [initialCourse, initialBatch]);

  // Handle course change: reload batches
  const handleCourseChange = async (newCourseId) => {
    setFormData((prev) => ({ ...prev, courseId: newCourseId, batchId: '' }));
    try {
      const openBatches = await courseApi.getCourseBatches(newCourseId);
      setBatches(openBatches);
      if (openBatches.length > 0) {
        setFormData((prev) => ({ ...prev, batchId: openBatches[0].id }));
      }
    } catch (err) {
      console.error('Failed to fetch batches for course:', err);
    }
  };

  const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
  const PHONE_REGEX = /^(?:(?:\+|00)94|0)?7[0-9]{8}$/;

  const validateField = (field, value, currentForm = formData) => {
    switch (field) {
      case 'fullName': {
        const trimmed = (value || '').trim();
        if (!trimmed || trimmed.length < 3) return 'Full name must be at least 3 characters.';
        if (trimmed.length > 150) return 'Full name must not exceed 150 characters.';
        if (!/[a-zA-Z]/.test(trimmed)) return 'Full name must contain letters.';
        return null;
      }
      case 'address': {
        const trimmed = (value || '').trim();
        if (trimmed.length > 0 && trimmed.length < 2) return 'Home town / city must be at least 2 characters.';
        if (trimmed.length > 255) return 'Home town / city must not exceed 255 characters.';
        return null;
      }
      case 'phone': {
        const cleaned = (value || '').replace(/[\s-]/g, '');
        if (!cleaned || !PHONE_REGEX.test(cleaned)) {
          return 'Valid Sri Lankan mobile number required (e.g. 0771234567 or +94771234567).';
        }
        return null;
      }
      case 'whatsapp': {
        const cleaned = (value || '').replace(/[\s-]/g, '');
        if (cleaned.length > 0 && !PHONE_REGEX.test(cleaned)) {
          return 'WhatsApp number must be a valid Sri Lankan mobile number (e.g. 0771234567).';
        }
        return null;
      }
      case 'dob': {
        if (!value) return null;
        const selected = new Date(value);
        const today = new Date();
        const minAgeDate = new Date(today.getFullYear() - 5, today.getMonth(), today.getDate());
        const maxAgeDate = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate());
        if (isNaN(selected.getTime())) return 'Invalid date of birth format.';
        if (selected > today) return 'Date of birth cannot be in the future.';
        if (selected > minAgeDate || selected < maxAgeDate) {
          return 'Please enter a valid date of birth (age between 5 and 120 years).';
        }
        return null;
      }
      case 'email': {
        const trimmed = (value || '').trim();
        if (!trimmed || !EMAIL_REGEX.test(trimmed) || trimmed.includes('..')) {
          return 'Please enter a valid email address (e.g. student@example.com).';
        }
        if (trimmed.length > 255) return 'Email address must not exceed 255 characters.';
        return null;
      }
      case 'password': {
        if (!value || value.length < 8) return 'Password must be at least 8 characters long.';
        if (value.length > 128) return 'Password must not exceed 128 characters.';
        return null;
      }
      case 'batchId':
        return !value ? 'Please select an open batch.' : null;
      case 'photo':
        return !value ? 'Please upload a passport-size or clear photo of the student.' : null;
      case 'agreementAccepted':
        return !value ? 'You must read and agree to the Student Course Agreement & Declaration.' : null;
      case 'discoverySources':
        return !value || value.length === 0 ? 'Please select at least one option for how you found us.' : null;
      case 'discoveryOther':
        if (currentForm.discoverySources?.includes('Other (please specify)')) {
          const trimmed = (value || '').trim();
          if (!trimmed) return 'Please specify how you found us.';
          if (trimmed.length > 255) return 'Specification must not exceed 255 characters.';
        }
        return null;
      default:
        return null;
    }
  };

  const handleFieldBlur = (field) => {
    const err = validateField(field, formData[field]);
    setClientErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateClientForm = () => {
    const fields = [
      'fullName',
      'address',
      'phone',
      'whatsapp',
      'dob',
      'email',
      'password',
      'batchId',
      'photo',
      'agreementAccepted',
      'discoverySources',
      'discoveryOther',
    ];
    const errors = {};
    for (const field of fields) {
      const err = validateField(field, formData[field]);
      if (err) errors[field] = err;
    }

    setClientErrors(errors);
    if (Object.keys(errors).length > 0) {
      setServerError('Please review and fix the highlighted fields below.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }
    return true;
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setPhotoProcessing(true);
      const dataUrl = await processStudentPhoto(file);
      setFormData((prev) => ({ ...prev, photo: dataUrl }));
      setClientErrors((prev) => ({ ...prev, photo: null }));
    } catch (err) {
      setClientErrors((prev) => ({ ...prev, photo: err.message || 'Invalid photo file.' }));
    } finally {
      setPhotoProcessing(false);
      e.target.value = '';
    }
  };

  const handleDiscoveryToggle = (option) => {
    setFormData((prev) => {
      const exists = prev.discoverySources.includes(option);
      const nextSources = exists
        ? prev.discoverySources.filter((item) => item !== option)
        : [...prev.discoverySources, option];
      return {
        ...prev,
        discoverySources: nextSources,
        discoveryOther: nextSources.includes('Other (please specify)') ? prev.discoveryOther : '',
      };
    });
    if (clientErrors.discoverySources || clientErrors.discoveryOther) {
      setClientErrors((prev) => ({ ...prev, discoverySources: null, discoveryOther: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateClientForm()) {
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        full_name: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone_number: formData.phone.trim(),
        whatsapp_number: formData.whatsapp.trim() || null,
        home_address: formData.address.trim() || null,
        date_of_birth: formData.dob || null,
        gender: formData.gender || null,
        photo: formData.photo || null,
        agreement_accepted: formData.agreementAccepted,
        discovery_sources: formData.discoverySources,
        discovery_other: formData.discoverySources.includes('Other (please specify)')
          ? formData.discoveryOther.trim() || null
          : null,
        batch_id: formData.batchId,
      };

      const response = await registrationApi.apply(payload);
      setAssignedNumber(response.registration_number);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Registration failed:', err);
      if (err.details && typeof err.details === 'object') {
        setClientErrors(err.details);
        const detailedList = Object.entries(err.details)
          .map(([field, msg]) => `${field.replace(/_/g, ' ')}: ${msg}`)
          .join('; ');
        setServerError(err.message ? `${err.message}: ${detailedList}` : detailedList);
      } else {
        setServerError(
          err.message || 'Registration failed. Please check your inputs and try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (assignedNumber) {
      navigator.clipboard.writeText(assignedNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const selectedCourseObj = courses.find((c) => c.id === formData.courseId);
  const selectedBatchObj = batches.find((b) => b.id === formData.batchId);

  return (
    <div style={{ background: 'var(--bg)', color: 'var(--text-main)', minHeight: '100vh' }}>
      <Navbar />

      <main className="llc-container py-10 sm:py-12">
        {!submitted ? (
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
            <div className="eyebrow">
              Direct Student Intake · 2026
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none text-[#182B5E]">
              One Form. <span className="text-[#D9381E]">Instant Seat</span>.
            </h1>
            <p className="text-base text-[#5A6B8C] font-semibold">
              Select your course and batch. An account and your tracking number are generated in one atomic step.
            </p>
          </div>
        ) : (
          <div className="text-center max-w-2xl mx-auto mb-6 space-y-2 no-print">
            <div className="eyebrow-green">
              Application Confirmed · 2026
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-none text-[#182B5E]">
              Admission <span className="text-[#D9381E]">Receipt & Tracking</span>
            </h1>
            <p className="text-sm sm:text-base text-[#5A6B8C] font-semibold">
              Your registration has been securely processed. Keep this confirmation safe.
            </p>
          </div>
        )}

        {submitted ? (
          /* Official 1-Page Printable Admission Receipt */
          <div className="printable-receipt max-w-2xl mx-auto bg-white border-[3px] border-[#182B5E] shadow-[8px_8px_0px_0px_#182B5E] p-6 sm:p-8 space-y-5">
            {/* Official Institutional Letterhead Header */}
            <div className="flex items-center justify-between border-b-2 border-[#182B5E] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/llc-logo.png"
                  alt="Language Learning Campus Logo"
                  className="w-12 h-12 object-contain border-2 border-[#182B5E] bg-white p-0.5"
                />
                <div>
                  <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-[#182B5E] leading-tight">
                    Language Learning Campus
                  </h3>
                  <p className="text-[10px] font-bold text-[#D9381E] uppercase tracking-wider">
                    Kalmunai · Official Admission Voucher
                  </p>
                </div>
              </div>
              <div className="text-right text-[11px] text-[#5A6B8C] font-semibold leading-tight">
                <div>Academic Cycle: <strong className="text-[#182B5E]">2026</strong></div>
                <div>Issued: <strong className="text-[#182B5E]">{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</strong></div>
              </div>
            </div>

            {/* Screen Banner Icon & Heading */}
            <div className="text-center space-y-2">
              <div
                className="w-12 h-12 flex items-center justify-center mx-auto"
                style={{
                  backgroundColor: '#116530',
                  border: '3px solid #182B5E',
                  boxShadow: '3px 3px 0px 0px #182B5E',
                  color: '#FFFFFF'
                }}
              >
                <CheckCircle size={28} color="#FFFFFF" strokeWidth={2.5} />
              </div>

              <div>
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#116530] bg-[#DCFCE7] px-3 py-0.5 border border-[#116530]">
                  Application Confirmed
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#182B5E] mt-1.5">
                  Registration Successfully Submitted
                </h2>
                <p className="text-xs font-semibold text-[#5A6B8C]">
                  Keep this registration voucher safe for all campus admission and bursar inquiries.
                </p>
              </div>
            </div>

            {/* Registration Reference Box & Details Ledger */}
            <div className="border-2 border-[#182B5E] bg-[#F7F9FC] p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-[#182B5E]">
                <div className="flex items-center gap-4">
                  {formData.photo && (
                    <img
                      src={formData.photo}
                      alt="Student"
                      className="w-16 h-20 object-cover border-2 border-[#182B5E] bg-white shrink-0"
                    />
                  )}
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#5A6B8C] block">
                      Registration Reference Number
                    </span>
                    <div className="font-mono text-2xl sm:text-3xl font-black text-[#182B5E] tracking-tight">
                      {assignedNumber}
                    </div>
                  </div>
                </div>
                <div className="no-print">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleCopy}
                    iconLeading={copied ? <Check size={16} /> : <Copy size={16} />}
                  >
                    {copied ? 'Copied!' : 'Copy Number'}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Student Full Name:</span>
                  <span className="font-black text-[#182B5E] text-sm">{formData.fullName}</span>
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Registered Email:</span>
                  <span className="font-black text-[#182B5E] text-sm">{formData.email}</span>
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Contact Mobile:</span>
                  <span className="font-black text-[#182B5E] text-sm">{formData.phone}</span>
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">WhatsApp / Alt Phone:</span>
                  <span className="font-black text-[#182B5E] text-sm">{formData.whatsapp || 'Not Provided'}</span>
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Selected Course:</span>
                  <span className="font-black text-[#182B5E] text-sm">{selectedCourseObj?.name || 'Selected Course'}</span>
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Assigned Batch & Schedule:</span>
                  <span className="font-black text-[#182B5E] text-sm">{selectedBatchObj?.batch_name || 'Assigned Batch'}</span>
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Town / City Address:</span>
                  <span className="font-black text-[#182B5E] text-sm">{formData.address || 'Kalmunai, Sri Lanka'}</span>
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Date of Birth & Gender:</span>
                  <span className="font-black text-[#182B5E] text-sm">
                    {formData.dob || 'Not Provided'} ({formData.gender ? formData.gender.toUpperCase() : 'N/A'})
                  </span>
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Initial Status:</span>
                  <StatusBadge status="PENDING" size="sm" />
                </div>
                <div>
                  <span className="font-bold text-[#5A6B8C] block uppercase text-[10px]">Intake Year:</span>
                  <span className="font-black text-[#182B5E] text-sm">2026 Academic Cycle</span>
                </div>
              </div>
            </div>

            {/* Next Steps Guidance */}
            <div className="border-l-4 border-[#182B5E] bg-[#EEF2F6] p-3 text-xs font-semibold text-[#182B5E] space-y-0.5">
              <p className="font-black uppercase tracking-wider text-[11px]">Next Steps: Account Verification & Review</p>
              <p className="text-[#5A6B8C] text-[11px] leading-relaxed">
                A verification link has been sent to <strong>{formData.email}</strong>. Once verified, log in to your Student Dashboard to track admission review and download official payment vouchers.
              </p>
            </div>

            {/* Official Stamp & Signatures (Print-Only) */}
            <div className="print-only hidden items-end justify-between pt-5 border-t-2 border-[#182B5E] text-xs">
              <div className="space-y-5">
                <div className="border-b border-[#182B5E] w-48"></div>
                <p className="font-bold uppercase text-[9px] text-[#5A6B8C]">Student Signature & Date</p>
              </div>
              <div className="text-center text-[9px] text-[#5A6B8C] font-mono leading-tight">
                <div className="font-bold text-[#182B5E]">AUTHENTICATED ADMISSION VOUCHER</div>
                <div>REF: {assignedNumber}</div>
                <div>LANGUAGE LEARNING CAMPUS · KALMUNAI</div>
              </div>
              <div className="space-y-3 text-right">
                <div className="border border-dashed border-[#182B5E] w-32 h-12 flex items-center justify-center text-[8px] font-black text-[#5A6B8C] uppercase">
                  Registrar's Seal
                </div>
                <p className="font-bold uppercase text-[9px] text-[#5A6B8C]">Authorized Officer</p>
              </div>
            </div>

            {/* Action Buttons (Screen-Only) */}
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2 no-print">
              <Button
                variant="outline"
                size="md"
                onClick={handlePrint}
                iconLeading={<Printer size={16} />}
              >
                Print Official Receipt
              </Button>
              <Link to="/login">
                <Button
                  variant="primary"
                  size="md"
                  iconTrailing={<ArrowRight size={16} />}
                >
                  Log In to Student Portal
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          /* Day 12 Registration Form */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="max-w-3xl mx-auto bg-white border-[3px] border-[#182B5E] shadow-[8px_8px_0px_0px_#182B5E] p-6 sm:p-10 space-y-8"
          >
            {serverError && (
              <div className="border-[3px] border-[#D9381E] bg-[#FEE2E2] p-4 shadow-[4px_4px_0px_0px_#D9381E] flex items-start gap-3">
                <AlertTriangle size={20} className="text-[#D9381E] flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-black uppercase tracking-wider text-[#D9381E]">Application Submission Notice</p>
                  <p className="font-bold text-[#182B5E] mt-0.5">{serverError}</p>
                </div>
              </div>
            )}

            {/* Step 1: Course & Batch Selection */}
            <div className="space-y-4">
              <div className="pb-2 border-b-2 border-[#182B5E] flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wider text-[#182B5E]">
                  1. Program & Batch Selection
                </h2>
                <span className="text-xs font-bold text-[#D9381E] uppercase">Required</span>
              </div>

              {loadingCatalog ? (
                <div className="p-6 text-center space-y-2">
                  <Spinner size="md" variant="navy" />
                  <p className="text-xs font-bold text-[#5A6B8C]">Loading Courses & Batches...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Course / Discipline"
                    required
                    value={formData.courseId}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    options={courses.map((c) => ({
                      value: c.id,
                      label: `${c.name} (${c.duration || 'Flexible'})`,
                    }))}
                  />

                  <Select
                    label="Open Batch Schedule"
                    required
                    value={formData.batchId}
                    onChange={(e) => {
                      setFormData({ ...formData, batchId: e.target.value });
                      if (clientErrors.batchId) setClientErrors({ ...clientErrors, batchId: null });
                    }}
                    error={clientErrors.batchId}
                    options={
                      batches.length > 0
                        ? batches.map((b) => ({
                          value: b.id,
                          label: `${b.batch_name} — ${b.schedule || 'Flexible'}`,
                        }))
                        : [{ value: '', label: 'No open batches currently', disabled: true }]
                    }
                    hint="Seats allocated sequentially in order of registration"
                  />
                </div>
              )}
            </div>

            {/* Step 2: Personal Profile */}
            <div className="space-y-4">
              <div className="pb-2 border-b-2 border-[#182B5E] flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wider text-[#182B5E]">
                  2. Personal & Contact Profile
                </h2>
                <span className="text-xs font-bold text-[#5A6B8C] uppercase">Student Profile</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  required
                  placeholder="e.g. Mohamed Fairozeamed "
                  value={formData.fullName}
                  error={clientErrors.fullName}
                  onChange={(e) => {
                    setFormData({ ...formData, fullName: e.target.value });
                    if (clientErrors.fullName) setClientErrors({ ...clientErrors, fullName: null });
                  }}
                  onBlur={() => handleFieldBlur('fullName')}
                  iconLeading={<User size={16} />}
                />
                <Input
                  label="Home Town / City"
                  placeholder="e.g. Kalmunai, Sri Lanka"
                  value={formData.address}
                  error={clientErrors.address || clientErrors.home_address}
                  onChange={(e) => {
                    setFormData({ ...formData, address: e.target.value });
                    if (clientErrors.address || clientErrors.home_address) {
                      setClientErrors({ ...clientErrors, address: null, home_address: null });
                    }
                  }}
                  onBlur={() => handleFieldBlur('address')}
                  iconLeading={<MapPin size={16} />}
                />
                <Input
                  label="Mobile Phone"
                  required
                  placeholder="0771234567"
                  value={formData.phone}
                  error={clientErrors.phone || clientErrors.phone_number}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value });
                    if (clientErrors.phone || clientErrors.phone_number) {
                      setClientErrors({ ...clientErrors, phone: null, phone_number: null });
                    }
                  }}
                  onBlur={() => handleFieldBlur('phone')}
                  iconLeading={<Phone size={16} />}
                />
                <Input
                  label="WhatsApp Number (Optional)"
                  placeholder="0771234567"
                  value={formData.whatsapp}
                  error={clientErrors.whatsapp || clientErrors.whatsapp_number}
                  onChange={(e) => {
                    setFormData({ ...formData, whatsapp: e.target.value });
                    if (clientErrors.whatsapp || clientErrors.whatsapp_number) {
                      setClientErrors({ ...clientErrors, whatsapp: null, whatsapp_number: null });
                    }
                  }}
                  onBlur={() => handleFieldBlur('whatsapp')}
                  iconLeading={<Phone size={16} />}
                />
                <Input
                  type="date"
                  label="Date of Birth (Optional)"
                  value={formData.dob}
                  max={new Date().toISOString().split('T')[0]}
                  error={clientErrors.dob || clientErrors.date_of_birth}
                  onChange={(e) => {
                    setFormData({ ...formData, dob: e.target.value });
                    if (clientErrors.dob || clientErrors.date_of_birth) {
                      setClientErrors({ ...clientErrors, dob: null, date_of_birth: null });
                    }
                  }}
                  onBlur={() => handleFieldBlur('dob')}
                  iconLeading={<Calendar size={16} />}
                />
                <Select
                  label="Gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' },
                  ]}
                />
              </div>

              {/* Student Passport / Simple Photo Upload */}
              <div className="pt-2">
                <label className="block text-xs font-black uppercase tracking-wider text-[#182B5E] mb-2">
                  Student Photo (Passport Size / Simple Photo) <span className="text-[#D9381E]">*</span>
                </label>
                <div
                  className={`border-2 ${
                    clientErrors.photo ? 'border-[#D9381E] bg-[#FEF2F2]' : 'border-[#182B5E] bg-[#F7F9FC]'
                  } p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4`}
                >
                  <div className="w-24 h-28 border-2 border-[#182B5E] bg-white flex items-center justify-center overflow-hidden shrink-0">
                    {formData.photo ? (
                      <img
                        src={formData.photo}
                        alt="Student preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center px-2 text-[#5A6B8C]">
                        <Camera size={24} className="mx-auto mb-1" />
                        <span className="text-[10px] font-bold uppercase block leading-tight">
                          No Photo
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <p className="text-xs font-bold text-[#182B5E]">
                      Upload a clear passport-size or simple portrait photo of the student.
                    </p>
                    <p className="text-[11px] font-semibold text-[#5A6B8C]">
                      Accepted formats: JPG, PNG, or WEBP. Automatically resized for your student profile.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#182B5E] text-white text-xs font-black uppercase tracking-wider cursor-pointer hover:bg-[#D9381E] transition-colors">
                        <Upload size={14} />
                        <span>{photoProcessing ? 'Processing...' : formData.photo ? 'Change Photo' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handlePhotoChange}
                          disabled={photoProcessing}
                          className="hidden"
                        />
                      </label>
                      {formData.photo && (
                        <button
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, photo: '' }))}
                          className="inline-flex items-center gap-1 px-3 py-2 border-2 border-[#182B5E] bg-white text-[#D9381E] text-xs font-black uppercase tracking-wider hover:bg-[#FEE2E2] transition-colors"
                        >
                          <Trash2 size={14} />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {clientErrors.photo && (
                  <p className="text-xs font-bold text-[#D9381E] mt-1.5">{clientErrors.photo}</p>
                )}
              </div>
            </div>

            {/* Step 3: Portal Account Creation */}
            <div className="space-y-4">
              <div className="pb-2 border-b-2 border-[#182B5E] flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wider text-[#182B5E]">
                  3. Student Portal Account
                </h2>
                <span className="text-xs font-bold text-[#5A6B8C] uppercase">For Tracking Status</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  type="email"
                  label="Email Address"
                  required
                  placeholder="student@example.com"
                  value={formData.email}
                  error={clientErrors.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (clientErrors.email) setClientErrors({ ...clientErrors, email: null });
                  }}
                  onBlur={() => handleFieldBlur('email')}
                  iconLeading={<Mail size={16} />}
                />
                <Input
                  type="password"
                  label="Choose Password"
                  required
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  error={clientErrors.password}
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value });
                    if (clientErrors.password) setClientErrors({ ...clientErrors, password: null });
                  }}
                  onBlur={() => handleFieldBlur('password')}
                  iconLeading={<Lock size={16} />}
                />
              </div>
            </div>

            {/* Step 4: Student Course Agreement & Declaration */}
            <div className="space-y-4">
              <div className="pb-2 border-b-2 border-[#182B5E] flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wider text-[#182B5E]">
                  4. Student Course Agreement &amp; Declaration
                </h2>
                <span className="text-xs font-bold text-[#D9381E] uppercase">Required</span>
              </div>

              <div
                className={`border-2 ${
                  clientErrors.agreementAccepted ? 'border-[#D9381E] bg-[#FEF2F2]' : 'border-[#182B5E] bg-[#F7F9FC]'
                } p-4 space-y-2`}
              >
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.agreementAccepted}
                    onChange={(e) => {
                      setFormData({ ...formData, agreementAccepted: e.target.checked });
                      if (clientErrors.agreementAccepted) {
                        setClientErrors({ ...clientErrors, agreementAccepted: null });
                      }
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#182B5E] border-2 border-[#182B5E] shrink-0 cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-[#182B5E] leading-relaxed">
                    I have read, understood, and agree to the{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setAgreementModalOpen(true);
                      }}
                      className="text-[#D9381E] font-black underline hover:text-[#182B5E] inline-flex items-center gap-1"
                    >
                      <FileText size={13} />
                      <span>Student Course Agreement &amp; Declaration</span>
                    </button>
                    . <span className="text-[#D9381E]">*</span>
                  </span>
                </label>
                <p className="text-[11px] font-semibold text-[#5A6B8C] pl-7">
                  Click the link above to review all 14 campus terms and the official declaration before submitting.
                </p>
              </div>
              {clientErrors.agreementAccepted && (
                <p className="text-xs font-bold text-[#D9381E]">{clientErrors.agreementAccepted}</p>
              )}
            </div>

            {/* Step 5: How Did You Find Us? */}
            <div className="space-y-4">
              <div className="pb-2 border-b-2 border-[#182B5E] flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wider text-[#182B5E]">
                  5. How Did You Find Us? <span className="text-[#D9381E]">*</span>
                </h2>
                <span className="text-xs font-bold text-[#D9381E] uppercase">Required</span>
              </div>

              <div
                className={`border-2 ${
                  clientErrors.discoverySources ? 'border-[#D9381E] bg-[#FEF2F2]' : 'border-[#182B5E] bg-[#F7F9FC]'
                } p-4 space-y-3`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DISCOVERY_OPTIONS.map((option) => {
                    const checked = formData.discoverySources.includes(option);
                    return (
                      <label
                        key={option}
                        className={`flex items-center gap-3 p-3 border-2 cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#182B5E] bg-white shadow-[3px_3px_0px_0px_#182B5E]'
                            : 'border-[#182B5E]/30 bg-white hover:border-[#182B5E]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleDiscoveryToggle(option)}
                          className="w-4 h-4 accent-[#182B5E] shrink-0 cursor-pointer"
                        />
                        <span className="text-xs font-bold text-[#182B5E]">{option}</span>
                      </label>
                    );
                  })}
                </div>

                {formData.discoverySources.includes('Other (please specify)') && (
                  <div className="pt-1">
                    <Input
                      label="Please specify how you found us"
                      required
                      placeholder="e.g. Campus banner, newspaper, seminar..."
                      value={formData.discoveryOther}
                      error={clientErrors.discoveryOther}
                      onChange={(e) => {
                        setFormData({ ...formData, discoveryOther: e.target.value });
                        if (clientErrors.discoveryOther) {
                          setClientErrors({ ...clientErrors, discoveryOther: null });
                        }
                      }}
                    />
                  </div>
                )}
              </div>
              {clientErrors.discoverySources && (
                <p className="text-xs font-bold text-[#D9381E]">{clientErrors.discoverySources}</p>
              )}
            </div>

            {/* Submit Bar */}
            <div className="pt-4 border-t-2 border-[#182B5E] flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs font-bold text-[#5A6B8C]">
                Submitting atomically reserves your seat and generates your tracking number.
              </p>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={submitting}
                iconTrailing={submitting ? <Spinner size="sm" variant="white" /> : <Send size={15} />}
                className="w-full sm:w-auto"
              >
                {submitting ? 'Processing Application...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        )}
      </main>

      {/* Student Course Agreement & Declaration Policy Modal */}
      <Modal
        isOpen={agreementModalOpen}
        onClose={() => setAgreementModalOpen(false)}
        title="Student Course Agreement"
        description="Language Learning Campus Pvt Ltd · Official Policy & Declaration"
        size="lg"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAgreementModalOpen(false)}
            >
              Close
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setFormData((prev) => ({ ...prev, agreementAccepted: true }));
                setClientErrors((prev) => ({ ...prev, agreementAccepted: null }));
                setAgreementModalOpen(false);
              }}
            >
              I Agree &amp; Accept
            </Button>
          </>
        }
      >
        <div className="space-y-5 text-xs sm:text-sm leading-relaxed">
          <p className="font-bold text-[#182B5E] bg-[#F7F9FC] border-l-4 border-[#D9381E] p-3">
            {STUDENT_AGREEMENT_INTRO}
          </p>

          <ol className="space-y-2.5 pl-5 list-decimal text-[#182B5E] font-medium">
            {STUDENT_AGREEMENT_POINTS.map((point, index) => (
              <li key={index} className="pl-1">
                {point}
              </li>
            ))}
          </ol>

          <div className="border-2 border-[#182B5E] bg-[#F7F9FC] p-4 space-y-2">
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#D9381E]">
              Declaration
            </h3>
            <p className="font-semibold text-[#182B5E]">
              {STUDENT_DECLARATION_TEXT}
            </p>
          </div>
        </div>
      </Modal>

      <Footer />
    </div>
  );
}
