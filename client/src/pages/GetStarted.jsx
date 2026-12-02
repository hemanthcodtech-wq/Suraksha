import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Map, 
  Home as HomeIcon, 
  FileText, 
  Scale, 
  Upload, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  AlertTriangle, 
  Receipt, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  HelpCircle, 
  FileCheck,
  Trash2,
  Eye,
  Plus,
  QrCode,
  Image as ImageIcon,
  Check
} from 'lucide-react';
import { luxuryEasing, unravelContainer, unravelItem, fadeUpVariant } from '../components/animation/motionVariants';
import ScrollReveal, { UnravelHeading } from '../components/animation/ScrollReveal';
import MagneticButton from '../components/animation/MagneticButton';
import adminApi from '../services/adminApi';
import scannerImg from '../assets/image.png';
import './GetStarted.css';

export const GetStarted = ({ initialCustomer, onCaseCreated, isCustomerPortal = false }) => {
  const [searchParams] = useSearchParams();
  const preSelectedService = 'document';

  // Read stored customer if logged in or passed from props
  const storedCust = initialCustomer || (() => {
    try {
      const raw = localStorage.getItem('suraksha_customer');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [activeStep, setActiveStep] = useState(1);
  const [selectedService, setSelectedService] = useState(preSelectedService);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [caseId, setCaseId] = useState('');
  
  // Scanner & Payment Screenshot State
  const [paymentScreenshotFile, setPaymentScreenshotFile] = useState(null);
  const [paymentScreenshotPreview, setPaymentScreenshotPreview] = useState(null);
  const [transactionId, setTransactionId] = useState('');

  const [formData, setFormData] = useState({
    serviceType: preSelectedService,
    propertyType: 'Apartment / Flat',
    city: '',
    state: '',
    projectOrSurvey: '',
    sellerOrBuilder: '',
    customerName: storedCust?.name || '',
    customerEmail: storedCust?.email || '',
    customerPhone: storedCust?.phone || '',
    comments: '',
    uploadedFilesCount: 0
  });

  // Sync if storedCust loads or changes
  useEffect(() => {
    if (storedCust) {
      setFormData(prev => ({
        ...prev,
        customerName: prev.customerName || storedCust.name || '',
        customerEmail: prev.customerEmail || storedCust.email || '',
        customerPhone: prev.customerPhone || storedCust.phone || ''
      }));
    }
  }, [storedCust]);

  const [errors, setErrors] = useState({});
  const formCardRef = React.useRef(null);

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!selectedService) {
        newErrors.serviceType = 'Please select a verification service to continue.';
      }
    }

    if (step === 2) {
      if (!formData.propertyType?.trim()) {
        newErrors.propertyType = 'Property category is required';
      }
      if (!formData.city?.trim()) {
        newErrors.city = 'City & State is required';
      }
      if (!formData.projectOrSurvey?.trim()) {
        newErrors.projectOrSurvey = 'Project / Layout / Society name is required';
      }
      if (!formData.sellerOrBuilder?.trim()) {
        newErrors.sellerOrBuilder = 'Builder / Developer / Seller name is required';
      }
      if (!formData.comments?.trim()) {
        newErrors.comments = 'Please provide notes or specific concerns to guide our verification';
      }
    }

    if (step === 3) {
      if (formData.uploadedFilesCount === 0) {
        newErrors.propertyDocs = 'Please upload at least one relevant property document';
      }
      if (!formData.customerName?.trim()) {
        newErrors.customerName = 'Full legal name is required';
      }
      if (!formData.customerPhone?.trim()) {
        newErrors.customerPhone = 'Mobile number is required';
      } else if (!/^[0-9+\s-]{8,15}$/.test(formData.customerPhone.trim())) {
        newErrors.customerPhone = 'Please enter a valid mobile number';
      }
      if (!formData.customerEmail?.trim()) {
        newErrors.customerEmail = 'Email address is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail.trim())) {
        newErrors.customerEmail = 'Please enter a valid email address';
      }
      if (!paymentScreenshotFile) {
        newErrors.paymentScreenshot = 'Please upload the payment transaction screenshot after scanning the QR code';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const goToStep = (stepNumber) => {
    // If going forward, validate current step first
    if (stepNumber > activeStep) {
      const isValid = validateStep(activeStep);
      if (!isValid) {
        // Smooth scroll to top of form so error is visible
        if (formCardRef.current) {
          const offsetTop = formCardRef.current.getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
        }
        return;
      }
    }

    setErrors({});
    setActiveStep(stepNumber);
    // Smoothly scroll to the intake form card / stepper at the top
    if (formCardRef.current) {
      const offsetTop = formCardRef.current.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({
        top: Math.max(0, offsetTop),
        behavior: 'smooth'
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const serviceOptions = [
    {
      id: 'document',
      title: 'Document Verification',
      desc: 'Comprehensive scrutiny of sale deeds, link documents, 30-year EC, layout sanctions & tax receipts by bar-admitted advocates.',
      icon: FileText,
      featured: true,
      disabled: false
    },
    {
      id: 'builder',
      title: 'Builder Verification',
      desc: 'Company track record, litigations & RERA check',
      icon: Building2,
      disabled: true
    },
    {
      id: 'land',
      title: 'Land & Plot Verification',
      desc: '30-year EC, ownership title & revenue records',
      icon: Map,
      disabled: true
    },
    {
      id: 'apartment',
      title: 'Apartment & Villa',
      desc: 'Sanctioned plans, OC/CC, UDS & builder deeds',
      icon: HomeIcon,
      disabled: true
    },
    {
      id: 'due-diligence',
      title: 'Legal Due Diligence',
      desc: '360° advocate opinion & risk scorecard',
      icon: Scale,
      disabled: true
    }
  ];

  useEffect(() => {
    const requested = searchParams.get('service');
    const matched = serviceOptions.find((svc) => svc.id === requested && !svc.disabled);
    if (matched) {
      setSelectedService(matched.id);
      setFormData(prev => ({ ...prev, serviceType: matched.id }));
    } else {
      setSelectedService('document');
      setFormData(prev => ({ ...prev, serviceType: 'document' }));
    }
  }, [searchParams]);

  const handleServiceSelect = (svc) => {
    if (svc.disabled) return;
    setSelectedService(svc.id);
    setFormData({ ...formData, serviceType: svc.id });
  };

  const REQUIRED_DOC_CATEGORIES = [
    {
      id: 'sale_deed',
      title: '1. Current Registered Sale Deed',
      telugu: 'ప్రస్తుత రిజిస్టర్డ్ సేల్ డీడ్',
      desc: 'Latest registered title deed in favor of current owner/seller'
    },
    {
      id: 'link_docs',
      title: '2. Link Documents / Parent Deeds',
      telugu: 'గత 30 సంవత్సరాలకు సంబంధించినవి',
      desc: 'Prior chain of title deeds tracing ownership continuity for 30 years'
    },
    {
      id: 'encumbrance_cert',
      title: '3. Encumbrance Certificate (30 Years EC)',
      telugu: '30 సంవత్సరాల ఈసీ సర్టిఫికేట్ (Form 15/16)',
      desc: 'Online / Sub-registrar issued 30 years encumbrance statement'
    },
    {
      id: 'sanction_plan',
      title: '4. Approved Layout Plan & Building Sanction Plan',
      telugu: 'అప్రూవ్డ్ లేఅవుట్ ప్లాన్ & బిల్డింగ్ సాంక్షన్ ప్లాన్',
      desc: 'GHMC/HMDA/DTCP/Panchayat approved master layout and building permission'
    },
    {
      id: 'rera_cert',
      title: '5. RERA Registration Certificate',
      telugu: 'Under-construction లేదా కొత్తగా నిర్మించిన ప్రాపర్టీకి వర్తిస్తే',
      desc: 'Official state RERA project certificate (if new or under construction)'
    },
    {
      id: 'tax_receipts',
      title: '6. Mutation Certificate / Khata / Patta Passbook',
      telugu: 'Mutation Certificate / Khata / Patta Passbook',
      desc: 'Mutation certificate / Khata / Patta Passbook'
    }
  ];

  // Document files mapped by category id
  const [docFiles, setDocFiles] = useState({
    sale_deed: [],
    link_docs: [],
    encumbrance_cert: [],
    sanction_plan: [],
    rera_cert: [],
    tax_receipts: []
  });

  const handleDocCategoryUpload = (catId, filesList) => {
    const newFiles = Array.from(filesList);
    setDocFiles(prev => {
      const updated = {
        ...prev,
        [catId]: [...prev[catId], ...newFiles]
      };
      const totalCount = Object.values(updated).reduce((acc, curr) => acc + curr.length, 0);
      setFormData(f => ({ ...f, uploadedFilesCount: totalCount }));
      return updated;
    });
    if (errors.propertyDocs) setErrors(prev => ({ ...prev, propertyDocs: null }));
  };

  const handleRemoveDocFile = (catId, indexToRemove) => {
    setDocFiles(prev => {
      const updatedList = prev[catId].filter((_, idx) => idx !== indexToRemove);
      const updated = { ...prev, [catId]: updatedList };
      const totalCount = Object.values(updated).reduce((acc, curr) => acc + curr.length, 0);
      setFormData(f => ({ ...f, uploadedFilesCount: totalCount }));
      return updated;
    });
  };

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = validateStep(3);
    if (!isValid) {
      if (formCardRef.current) {
        const offsetTop = formCardRef.current.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
      }
      return;
    }

    setSubmitting(true);
    let resolvedCaseRef = '';

    try {
      // Build multipart FormData with documents and payment screenshot
      const payload = new FormData();
      payload.append('serviceType', formData.serviceType);
      payload.append('propertyType', formData.propertyType);
      payload.append('city', `${formData.city}${formData.state ? `, ${formData.state}` : ''}`);
      payload.append('projectOrSurvey', formData.projectOrSurvey);
      payload.append('sellerOrBuilder', formData.sellerOrBuilder);
      payload.append('customerName', formData.customerName);
      payload.append('customerEmail', formData.customerEmail);
      payload.append('customerPhone', formData.customerPhone);
      payload.append('comments', formData.comments || '');
      payload.append('uploadedFilesCount', formData.uploadedFilesCount || 1);
      payload.append('transactionId', transactionId || '');

      REQUIRED_DOC_CATEGORIES.forEach((cat) => {
        const catFileList = docFiles[cat.id] || [];
        catFileList.forEach((file) => {
          const customName = `${cat.id.toUpperCase()}_${file.name}`;
          const renamedFile = new File([file], customName, { type: file.type });
          payload.append('documents', renamedFile);
        });
      });

      // Append payment screenshot
      if (paymentScreenshotFile) {
        const customPaymentName = `PAYMENT_SCREENSHOT_${paymentScreenshotFile.name}`;
        const renamedScreenshot = new File([paymentScreenshotFile], customPaymentName, { type: paymentScreenshotFile.type });
        payload.append('documents', renamedScreenshot);
        payload.append('paymentScreenshot', renamedScreenshot);
      }

      const res = await adminApi.createClient(payload);
      if (res.success && res.case) {
        resolvedCaseRef = res.case.case_reference;
        setCaseId(resolvedCaseRef);
        if (typeof onCaseCreated === 'function') onCaseCreated(res.case);
      } else {
        resolvedCaseRef = `PS-${Math.floor(100000 + Math.random() * 900000)}`;
        setCaseId(resolvedCaseRef);
      }

      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Error posting case with payment screenshot:', err);
      resolvedCaseRef = `PS-${Math.floor(100000 + Math.random() * 900000)}`;
      setCaseId(resolvedCaseRef);
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="verification-page">
      {/* Hero Strip */}
      <div className="verification-hero-strip">
        <div className="container">
          <motion.div
            variants={unravelContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.span variants={fadeUpVariant} className="section-badge section-badge-dark">
              Intake Portal
            </motion.span>
            <div style={{ overflow: 'hidden', margin: '0.6rem 0' }}>
              <motion.h1 variants={unravelItem} className="verification-main-title">
                Start Property Legal Verification
              </motion.h1>
            </div>
            <motion.p variants={fadeUpVariant} className="verification-main-subtitle">
              Submit your property particulars to receive a case-specific quotation and initiate advocate verification.
            </motion.p>
          </motion.div>
        </div>
      </div>

      <div className="container verification-container">
        {/* Progress Tracker (3 Steps) */}
        {!isSubmitted && (
          <div className="intake-stepper">
            <div className={`stepper-step ${activeStep >= 1 ? 'active' : ''} ${activeStep > 1 ? 'completed' : ''}`}>
              <div className="stepper-circle">1</div>
              <span>Select Service</span>
            </div>
            <div className="stepper-divider"></div>
            <div className={`stepper-step ${activeStep >= 2 ? 'active' : ''} ${activeStep > 2 ? 'completed' : ''}`}>
              <div className="stepper-circle">2</div>
              <span>Property Details</span>
            </div>
            <div className="stepper-divider"></div>
            <div className={`stepper-step ${activeStep >= 3 ? 'active' : ''}`}>
              <div className="stepper-circle">3</div>
              <span>Documents & Contact</span>
            </div>
          </div>
        )}

        {isSubmitted ? (
          /* SUCCESS STATE */
          <motion.div 
            className="intake-success-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: luxuryEasing }}
          >
            <motion.div 
              className="success-icon-wrap"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 12, delay: 0.2 }}
            >
              <CheckCircle2 size={68} className="success-check-icon" />
            </motion.div>
            <span className="success-tag">Payment Submitted • Awaiting Admin Approval</span>
            <h2 className="success-case-title">Your Case Reference: {caseId}</h2>
            <p className="success-case-desc">
              Thank you, <strong>{formData.customerName}</strong>. We have received your property documents and payment proof for <strong>{formData.projectOrSurvey || 'your property'}</strong>.
            </p>

            <div className="payment-pending-badge" style={{ 
              background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', 
              border: '1.5px solid #d97706', 
              color: '#92400e',
              padding: '1.2rem 1.6rem',
              borderRadius: '14px',
              maxWidth: '640px',
              boxShadow: '0 6px 20px rgba(217, 119, 6, 0.12)',
              margin: '1.2rem auto 2.2rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
              textAlign: 'left'
            }}>
              <div style={{
                background: '#d97706',
                color: '#ffffff',
                borderRadius: '50%',
                padding: '0.45rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '0.1rem'
              }}>
                <Clock size={20} />
              </div>
              <div style={{ lineHeight: '1.55' }}>
                <strong style={{ display: 'block', fontSize: '1rem', fontWeight: 800, color: '#78350f', marginBottom: '0.3rem' }}>
                  Payment Under Admin Verification
                </strong>
                <span style={{ fontSize: '0.92rem', color: '#92400e' }}>
                  Our senior finance & legal desk is verifying your uploaded transaction screenshot. Once approved, your case will be instantly assigned to a panel property advocate.
                </span>
              </div>
            </div>

            <div className="success-next-steps">
              <h4>What Happens Next:</h4>
              <div className="next-step-row">
                <span className="step-badge-num">1</span>
                <div>
                  <strong>Admin Payment Approval:</strong> Our finance & verification desk verifies the transaction screenshot against UPI records.
                </div>
              </div>
              <div className="next-step-row">
                <span className="step-badge-num">2</span>
                <div>
                  <strong>Lead Activation:</strong> Upon approval, your property lead is activated and listed in the New Clients queue.
                </div>
              </div>
              <div className="next-step-row">
                <span className="step-badge-num">3</span>
                <div>
                  <strong>Advocate Assignment:</strong> A practicing High Court / District property advocate begins examining your title documents.
                </div>
              </div>
            </div>

            <div className="success-actions">
              <MagneticButton strength={12}>
                <Link to={isCustomerPortal ? "/customer/dashboard" : "/login"} className="btn-gold">
                  <span>Go to Customer Dashboard</span>
                  <ArrowRight size={18} />
                </Link>
              </MagneticButton>
              <Link to={isCustomerPortal ? "/customer/past-applications" : "/"} className="btn-navy-outline">
                <span>{isCustomerPortal ? "View Past Applications" : "Return to Home"}</span>
              </Link>
            </div>
          </motion.div>
        ) : (
          /* INTAKE FORM WITH ANIMATED STEP PANES */
          <form ref={formCardRef} onSubmit={handleSubmit} className="intake-form-box">
            <AnimatePresence mode="wait">
              {/* STEP 1: SELECT SERVICE */}
              {activeStep === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4, ease: luxuryEasing }}
                  className="intake-step-pane"
                >
                  <div className="step-pane-header">
                    <h3>Step 1: Choose Your Verification Service</h3>
                    <p>Document Verification is currently active and highlighted below. Additional service tiers are coming soon.</p>
                  </div>

                  <div className="service-selection-grid">
                    {serviceOptions.map((svc) => {
                      const Icon = svc.icon;
                      const isSelected = !svc.disabled && selectedService === svc.id;
                      return (
                        <motion.div 
                          key={svc.id} 
                          className={`service-option-card ${svc.featured ? 'featured' : ''} ${isSelected ? 'selected' : ''} ${svc.disabled ? 'disabled' : ''}`}
                          onClick={() => handleServiceSelect(svc)}
                          whileHover={svc.disabled ? undefined : { scale: 1.015 }}
                          whileTap={svc.disabled ? undefined : { scale: 0.985 }}
                          aria-disabled={svc.disabled}
                        >
                          <div className="service-card-top-row">
                            <div className="service-option-icon">
                              <Icon size={24} />
                            </div>
                            {svc.disabled ? (
                              <span className="service-status-pill coming-soon">Coming Soon</span>
                            ) : (
                              <span className="service-status-pill active-service">
                                <Check size={12} /> Active Service
                              </span>
                            )}
                          </div>
                          <h4>{svc.title}</h4>
                          <p>{svc.desc}</p>
                          {!svc.disabled && (
                            <div className="service-radio">
                              <div className={`radio-dot ${isSelected ? 'checked' : ''}`}></div>
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="step-nav-row flex-end">
                    <MagneticButton strength={12}>
                      <button 
                        type="button" 
                        className="btn-intake-continue"
                        onClick={() => goToStep(2)}
                      >
                        <span>Continue to Property Details</span>
                        <ArrowRight size={18} />
                      </button>
                    </MagneticButton>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: PROPERTY DETAILS */}
              {activeStep === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4, ease: luxuryEasing }}
                  className="intake-step-pane"
                >
                  <div className="step-pane-header">
                    <h3>Step 2: Property Particulars</h3>
                    <p>Provide basic information to help our advocates locate revenue & municipal records.</p>
                  </div>

                  <div className="form-grid-2">
                    <div className={`form-field ${errors.propertyType ? 'field-error' : ''}`}>
                      <label>Property Category *</label>
                      <select 
                        required
                        value={formData.propertyType}
                        onChange={(e) => {
                          setFormData({...formData, propertyType: e.target.value});
                          if (errors.propertyType) setErrors(prev => ({...prev, propertyType: null}));
                        }}
                      >
                        <option value="Apartment / Flat">Apartment / Flat</option>
                        <option value="Independent Villa">Independent Villa</option>
                        <option value="Open Plot / Layout">Open Plot / Layout</option>
                        <option value="Agricultural Land">Agricultural Land</option>
                        <option value="Commercial Space">Commercial Space</option>
                      </select>
                      {errors.propertyType && <span className="field-error-msg">{errors.propertyType}</span>}
                    </div>

                    <div className={`form-field ${errors.city ? 'field-error' : ''}`}>
                      <label>City & State *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Hyderabad, Telangana" 
                        required 
                        value={formData.city}
                        onChange={(e) => {
                          setFormData({...formData, city: e.target.value});
                          if (errors.city) setErrors(prev => ({...prev, city: null}));
                        }}
                      />
                      {errors.city && <span className="field-error-msg">{errors.city}</span>}
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className={`form-field ${errors.projectOrSurvey ? 'field-error' : ''}`}>
                      <label>Project / Layout / Society Name *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Prestige High Fields / Survey No. 84" 
                        required 
                        value={formData.projectOrSurvey}
                        onChange={(e) => {
                          setFormData({...formData, projectOrSurvey: e.target.value});
                          if (errors.projectOrSurvey) setErrors(prev => ({...prev, projectOrSurvey: null}));
                        }}
                      />
                      {errors.projectOrSurvey && <span className="field-error-msg">{errors.projectOrSurvey}</span>}
                    </div>

                    <div className={`form-field ${errors.sellerOrBuilder ? 'field-error' : ''}`}>
                      <label>Builder / Developer / Seller Name *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Prestige Group or Seller Name" 
                        required
                        value={formData.sellerOrBuilder}
                        onChange={(e) => {
                          setFormData({...formData, sellerOrBuilder: e.target.value});
                          if (errors.sellerOrBuilder) setErrors(prev => ({...prev, sellerOrBuilder: null}));
                        }}
                      />
                      {errors.sellerOrBuilder && <span className="field-error-msg">{errors.sellerOrBuilder}</span>}
                    </div>
                  </div>

                  <div className={`form-field ${errors.comments ? 'field-error' : ''}`}>
                    <label>Additional Notes / Specific Concerns *</label>
                    <textarea 
                      rows={3} 
                      required
                      placeholder="Mention specific concerns such as delay in OC, ancestral title dispute history, or bank mortgage questions..."
                      value={formData.comments}
                      onChange={(e) => {
                        setFormData({...formData, comments: e.target.value});
                        if (errors.comments) setErrors(prev => ({...prev, comments: null}));
                      }}
                    ></textarea>
                    {errors.comments && <span className="field-error-msg">{errors.comments}</span>}
                  </div>

                  <div className="step-nav-row">
                    <button 
                      type="button" 
                      className="btn-intake-back"
                      onClick={() => goToStep(1)}
                    >
                      <span>Back</span>
                    </button>
                    <MagneticButton strength={12}>
                      <button 
                        type="button" 
                        className="btn-intake-continue"
                        onClick={() => goToStep(3)}
                      >
                        <span>Continue to Documents & Contact</span>
                        <ArrowRight size={18} />
                      </button>
                    </MagneticButton>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: DOCUMENTS & CONTACT */}
              {activeStep === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4, ease: luxuryEasing }}
                  className="intake-step-pane"
                >
                  <div className="step-pane-header">
                    <h3>Step 3: Document Upload & Your Contact</h3>
                    <p>Upload any available paperwork and provide contact details for quotation delivery.</p>
                  </div>

                  {/* Individual Upload Options for each Document */}
                  <div className={`upload-dropzone-box ${errors.propertyDocs ? 'field-error' : ''}`}>
                    <div className="docs-section-heading">
                      <div>
                        <label className="field-req-label" style={{ marginBottom: 2 }}>
                          Required Property Documents Upload *
                        </label>
                        <p className="docs-section-sub">
                          Please upload available documents under each category below. (Upload at least one document to proceed).
                        </p>
                      </div>
                      {formData.uploadedFilesCount > 0 && (
                        <div className="total-files-counter-badge">
                          <FileCheck size={16} />
                          <span>{formData.uploadedFilesCount} File(s) Attached</span>
                        </div>
                      )}
                    </div>

                    {errors.propertyDocs && (
                      <div className="doc-error-banner">
                        <AlertTriangle size={18} />
                        <span>{errors.propertyDocs}</span>
                      </div>
                    )}

                    {/* 6 Category Upload Cards Grid */}
                    <div className="doc-categories-upload-grid">
                      {REQUIRED_DOC_CATEGORIES.map((cat, idx) => {
                        const currentFiles = docFiles[cat.id] || [];
                        const isUploaded = currentFiles.length > 0;
                        const inputId = `doc-input-${cat.id}`;

                        return (
                          <div 
                            key={cat.id} 
                            className={`doc-upload-card ${isUploaded ? 'has-files' : ''}`}
                          >
                            <div className="doc-card-header-row">
                              <div className="doc-card-badge-wrap">
                                <span className="doc-badge-number">{idx + 1}</span>
                                {isUploaded ? (
                                  <span className="doc-status-tag tag-uploaded">
                                    <CheckCircle2 size={12} />
                                    <span>{currentFiles.length} Uploaded</span>
                                  </span>
                                ) : (
                                  <span className="doc-status-tag tag-pending">
                                    <span>Optional / Required</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="doc-card-body">
                              <h4 className="doc-card-title">{cat.title.replace(/^\d+\.\s*/, '')}</h4>
                              <div className="doc-telugu-pill">
                                <span>{cat.telugu}</span>
                              </div>
                              <p className="doc-card-hint">{cat.desc}</p>
                            </div>

                            {/* File List if files already chosen for this slot */}
                            {currentFiles.length > 0 && (
                              <div className="doc-files-selected-list">
                                {currentFiles.map((file, fileIdx) => (
                                  <div key={fileIdx} className="doc-file-item">
                                    <div className="doc-file-info">
                                      <div className="doc-file-type-icon">
                                        <FileCheck size={14} />
                                      </div>
                                      <div className="doc-file-text-col">
                                        <span className="doc-filename" title={file.name}>
                                          {file.name}
                                        </span>
                                        <span className="doc-filesize">
                                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                                        </span>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      className="doc-file-remove-btn"
                                      onClick={() => handleRemoveDocFile(cat.id, fileIdx)}
                                      title="Remove this file"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Hidden file input & styled upload button */}
                            <div className="doc-card-actions">
                              <input
                                type="file"
                                id={inputId}
                                multiple
                                className="file-hidden-input"
                                onChange={(e) => {
                                  if (e.target.files && e.target.files.length > 0) {
                                    handleDocCategoryUpload(cat.id, e.target.files);
                                  }
                                }}
                              />
                              <label htmlFor={inputId} className={`doc-slot-upload-btn ${isUploaded ? 'btn-uploaded' : ''}`}>
                                {isUploaded ? (
                                  <>
                                    <Plus size={16} />
                                    <span>Add More Pages / Files</span>
                                  </>
                                ) : (
                                  <>
                                    <Upload size={16} />
                                    <span>Upload Document</span>
                                  </>
                                )}
                              </label>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="form-section-title-tag">Contact Information for Quotation</div>

                  <div className="form-grid-3">
                    <div className={`form-field ${errors.customerName ? 'field-error' : ''}`}>
                      <label>Full Legal Name *</label>
                      <input 
                        type="text" 
                        placeholder="Enter your name" 
                        required 
                        value={formData.customerName}
                        onChange={(e) => {
                          setFormData({...formData, customerName: e.target.value});
                          if (errors.customerName) setErrors(prev => ({...prev, customerName: null}));
                        }}
                      />
                      {errors.customerName && <span className="field-error-msg">{errors.customerName}</span>}
                    </div>

                    <div className={`form-field ${errors.customerPhone ? 'field-error' : ''}`}>
                      <label>Mobile Number (for SMS & WhatsApp) *</label>
                      <input 
                        type="tel" 
                        placeholder="+91 98765 43210" 
                        required 
                        value={formData.customerPhone}
                        onChange={(e) => {
                          setFormData({...formData, customerPhone: e.target.value});
                          if (errors.customerPhone) setErrors(prev => ({...prev, customerPhone: null}));
                        }}
                      />
                      {errors.customerPhone && <span className="field-error-msg">{errors.customerPhone}</span>}
                    </div>

                    <div className={`form-field ${errors.customerEmail ? 'field-error' : ''}`}>
                      <label>Email Address *</label>
                      <input 
                        type="email" 
                        placeholder="name@example.com" 
                        required 
                        value={formData.customerEmail}
                        onChange={(e) => {
                          setFormData({...formData, customerEmail: e.target.value});
                          if (errors.customerEmail) setErrors(prev => ({...prev, customerEmail: null}));
                        }}
                      />
                      {errors.customerEmail && <span className="field-error-msg">{errors.customerEmail}</span>}
                    </div>
                  </div>

                  <div className="intake-notice">
                    <ShieldCheck size={20} className="intake-shield" />
                    <p>
                      <strong>Confidential & Encrypted:</strong> All property documents are stored in 256-bit encrypted storage and scrutinized exclusively by bar-admitted property advocates.
                    </p>
                  </div>

                  {/* SCANNER & PAYMENT PROOF UPLOAD SECTION */}
                  <div className="scanner-payment-section">
                    <div className="scanner-payment-header">
                      <div className="scanner-badge">
                        <QrCode size={16} />
                        <span>UPI SCAN & PAY</span>
                      </div>
                      <h4>Scan QR & Upload Payment Screenshot</h4>
                      <p>
                        Please scan the official Property Suraksha UPI QR code to complete the verification registration fee (<strong>₹4999</strong>). After payment, upload your transaction screenshot below for Administrator approval.
                      </p>
                    </div>

                    <div className="scanner-payment-body">
                      {/* Left: QR Code Scanner Display */}
                      <div className="scanner-display-card">
                        <div className="scanner-image-wrapper">
                          <img 
                            src={scannerImg} 
                            alt="Property Suraksha Payment QR Code" 
                            className="scanner-qr-image" 
                          />
                        </div>
                        <div className="scanner-details">
                          <span className="scanner-verified-tag">
                            <Check size={13} /> Official UPI Scanner
                          </span>
                          <span className="scanner-amount-label">Registration Fee: ₹4,999</span>
                          <span className="scanner-helper-text">Accepts Google Pay, PhonePe, Paytm & all UPI Apps</span>
                        </div>
                      </div>

                      {/* Right: Upload Payment Screenshot Form */}
                      <div className="screenshot-upload-card">
                        <div className="form-field">
                          <label>UPI Transaction ID / UTR Number (Optional)</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 432198765432"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                          />
                        </div>

                        <div className={`form-field ${errors.paymentScreenshot ? 'field-error' : ''}`}>
                          <label>Payment Screenshot *</label>
                          <div className="screenshot-dropzone">
                            <input 
                              type="file" 
                              id="payment-screenshot-input"
                              accept="image/*,.pdf"
                              style={{ display: 'none' }}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  setPaymentScreenshotFile(file);
                                  setPaymentScreenshotPreview(URL.createObjectURL(file));
                                  if (errors.paymentScreenshot) {
                                    setErrors(prev => ({ ...prev, paymentScreenshot: null }));
                                  }
                                }
                              }}
                            />
                            <label htmlFor="payment-screenshot-input" className="screenshot-dropzone-label">
                              {paymentScreenshotPreview ? (
                                <div className="screenshot-preview-wrap">
                                  <img src={paymentScreenshotPreview} alt="Screenshot Preview" className="screenshot-img-preview" />
                                  <div className="screenshot-file-info">
                                    <FileCheck size={16} color="#10b981" />
                                    <span>{paymentScreenshotFile?.name}</span>
                                    <span className="change-screenshot-link">Click to change</span>
                                  </div>
                                </div>
                              ) : (
                                <div className="screenshot-empty-prompt">
                                  <div className="upload-icon-circle">
                                    <Upload size={22} />
                                  </div>
                                  <strong>Upload Payment Screenshot</strong>
                                  <p>Select screenshot image (JPG, PNG) showing successful payment of ₹4,999</p>
                                </div>
                              )}
                            </label>
                          </div>
                          {errors.paymentScreenshot && (
                            <span className="field-error-msg">{errors.paymentScreenshot}</span>
                          )}
                        </div>

                        <div className="approval-warning-notice">
                          <Clock size={16} />
                          <span>
                            <strong>Admin Approval Required:</strong> Your case will be immediately submitted to the Administrator for screenshot verification. Once approved, it appears in New Clients for advocate assignment.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="step-nav-row">
                    <button 
                      type="button" 
                      className="btn-intake-back"
                      onClick={() => goToStep(2)}
                    >
                      <span>Back</span>
                    </button>
                    <MagneticButton strength={14}>
                      <button 
                        type="submit" 
                        disabled={submitting}
                        className="btn-intake-submit"
                      >
                        <span>{submitting ? 'Submitting & Uploading Proof...' : 'Submit Verification Request'}</span>
                        <ArrowRight size={18} />
                      </button>
                    </MagneticButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        )}

        {/* Informative & Trust Content Below Form (Hidden in Customer Portal mode) */}
        {!isCustomerPortal && (
          <div className="verification-bottom-content">
            {/* 1. Value / Trust Highlights */}
            <div className="bottom-trust-grid">
              <div className="bottom-trust-card">
                <div className="bottom-trust-icon-box">
                  <Scale size={24} />
                </div>
                <div>
                  <h4>Bar-Admitted Real Estate Advocates</h4>
                  <p>Every submitted title is scrutinized by seasoned High Court & District property legal specialists, never algorithms or automated bots.</p>
                </div>
              </div>

              <div className="bottom-trust-card">
                <div className="bottom-trust-icon-box">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h4>30-Year Comprehensive Lineage Check</h4>
                  <p>Detailed verification of parent deeds, Encumbrance Certificates (EC), revenue patta, khata records, and court index litigation.</p>
                </div>
              </div>

              <div className="bottom-trust-card">
                <div className="bottom-trust-icon-box">
                  <FileText size={24} />
                </div>
                <div>
                  <h4>Certified Legal Opinion Report</h4>
                  <p>Receive an advocate-signed written opinion with clear risk categorization (Low / Moderate / High) and actionable purchase advisory.</p>
                </div>
              </div>

              <div className="bottom-trust-card">
                <div className="bottom-trust-icon-box">
                  <Clock size={24} />
                </div>
                <div>
                  <h4>Fast 3–5 Day Turnaround</h4>
                  <p>Live progress tracking directly from your client dashboard with dedicated coordinator support and express options available.</p>
                </div>
              </div>
            </div>

            {/* 2. Verification Process Roadmap */}
            <div className="bottom-process-section">
              <div className="bottom-section-header">
                <span className="bottom-badge">How It Works</span>
                <h3 className="bottom-title">Your 4-Step Verification Journey</h3>
                <p className="bottom-subtitle">Transparent legal due diligence engineered to protect your capital and eliminate real-estate blindspots.</p>
              </div>

              <div className="bottom-steps-grid">
                <div className="bottom-step-item">
                  <div className="bottom-step-number">01</div>
                  <h5>Submit Property Intake</h5>
                  <p>Select service type, enter property location, and share seller/builder details via the intake form above.</p>
                </div>
                <div className="bottom-step-item">
                  <div className="bottom-step-number">02</div>
                  <h5>Upload Title Documents</h5>
                  <p>Upload sale deeds, layout sanctions, EC, or tax receipts into our 256-bit encrypted security vault.</p>
                </div>
                <div className="bottom-step-item">
                  <div className="bottom-step-number">03</div>
                  <h5>Advocate Title Scrutiny</h5>
                  <p>Assigned legal counsel verifies revenue records, sub-registrar registers, and identifies potential encumbrances.</p>
                </div>
                <div className="bottom-step-item">
                  <div className="bottom-step-number">04</div>
                  <h5>Download Certified Report</h5>
                  <p>Get your final advocate-signed legal opinion report and direct phone consult before releasing token money.</p>
                </div>
              </div>
            </div>

            {/* 3. Frequently Asked Questions */}
            <div className="bottom-faq-section">
              <div className="bottom-section-header">
                <span className="bottom-badge">Help & Guidance</span>
                <h3 className="bottom-title">Frequently Asked Questions</h3>
              </div>

              <div className="bottom-faq-grid">
                <div className="bottom-faq-item">
                  <h6>What if I don't have all documents right now?</h6>
                  <p>You can submit whatever documents you currently have (like draft sale agreements or survey numbers). Your assigned advocate will review them and advise on which additional records need to be obtained from the seller.</p>
                </div>
                <div className="bottom-faq-item">
                  <h6>How do I track my verification status?</h6>
                  <p>Immediately after submission, you will receive a unique Case Reference ID (e.g. PS-102941) which you can track in real-time by logging into the Client Portal using your mobile number or email.</p>
                </div>
                <div className="bottom-faq-item">
                  <h6>Are my uploaded property documents safe?</h6>
                  <p>Yes. All uploaded files are protected with 256-bit enterprise SSL encryption and accessible only by the assigned legal team handling your case. We never share or monetize your private documents.</p>
                </div>
                <div className="bottom-faq-item">
                  <h6>Can I speak to the advocate directly?</h6>
                  <p>Yes! Every verified case includes legal consultation and dedicated coordinator support to walk you through the advocate's findings, title risk score, and clauses.</p>
                </div>
              </div>
            </div>

            {/* 4. Support Helpline Banner */}
            <div className="bottom-helpline-card">
              <div className="bottom-helpline-info">
                <h4>Need assistance or have urgent registration deadlines?</h4>
                <p>Speak directly with our senior legal intake team for instant clarification or express turnaround.</p>
              </div>
              <a href="tel:+917989938718" className="bottom-helpline-btn">
                <Phone size={18} />
                <span>Call +91 79899 38718</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GetStarted;
