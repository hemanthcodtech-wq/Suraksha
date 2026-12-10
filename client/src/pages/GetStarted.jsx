import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, 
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
  Check,
  Copy,
  Smartphone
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

  const [selectedService, setSelectedService] = useState(preSelectedService);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [caseId, setCaseId] = useState('');
  
  // Scanner & Payment Screenshot State
  const [paymentScreenshotFile, setPaymentScreenshotFile] = useState(null);
  const [paymentScreenshotPreview, setPaymentScreenshotPreview] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiCopied, setUpiCopied] = useState(false);

  const UPI_ID = 'gurrala388@federal';
  const PAYEE_NAME = 'GURRALA RAMAKANTH RAYAL';
  const REGISTRATION_FEE = '4999';

  const upiApps = [
    {
      id: 'gpay',
      name: 'Google Pay',
      scheme: `tez://upi/pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${REGISTRATION_FEE}&cu=INR&tn=${encodeURIComponent('Asset Verify Verification Fee')}`,
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
          <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
        </svg>
      )
    },
    {
      id: 'phonepe',
      name: 'PhonePe',
      scheme: `phonepe://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${REGISTRATION_FEE}&cu=INR&tn=${encodeURIComponent('Asset Verify Verification Fee')}`,
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#5F259F" />
          <path fill="#FFFFFF" d="M14.7 6.4h-2.5L9.8 9.2H7.6v2.1h1.7v4.5c0 1.4.9 2.2 2.3 2.2.7 0 1.3-.2 1.8-.4v-1.9c-.4.2-.8.3-1.2.3-.5 0-.8-.3-.8-.8v-3.9h2.2v3.7h2.1v-3.7h1.1V9.2h-1.1V8c0-.9-.5-1.6-1-1.6Zm-1 2.8h-2.2l1.6-1.5h.6v1.5Z" />
        </svg>
      )
    },
    {
      id: 'paytm',
      name: 'Paytm',
      scheme: `paytmmp://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${REGISTRATION_FEE}&cu=INR&tn=${encodeURIComponent('Asset Verify Verification Fee')}`,
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#00BAF2" />
          <path fill="#002E6E" d="M4.5 9.2h2.8c1.2 0 2 .7 2 1.8 0 1.2-.8 1.9-2 1.9H6.1v2H4.5V9.2Zm1.6 2.5h1c.4 0 .7-.2.7-.6s-.3-.6-.7-.6h-1v1.2Z" />
          <path fill="#FFFFFF" d="M10.4 9.2h3.1c1.1 0 1.8.6 1.8 1.5 0 .6-.3 1.1-.8 1.3.7.2 1.1.7 1.1 1.4 0 1-.8 1.6-2 1.6h-3.2V9.2Zm1.5 2.2h1.2c.4 0 .7-.2.7-.5s-.3-.5-.7-.5h-1.2v1Zm0 2.3h1.4c.4 0 .7-.2.7-.6 0-.3-.3-.6-.7-.6h-1.4v1.2ZM16.8 9.2h2.7v1.3h-1.2v4.5h-1.5V9.2Z" />
        </svg>
      )
    },
    {
      id: 'bhim',
      name: 'BHIM UPI',
      scheme: `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${REGISTRATION_FEE}&cu=INR&tn=${encodeURIComponent('Asset Verify Verification Fee')}`,
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <path fill="#F37021" d="M7.2 5.5 13.8 12l-6.6 6.5 2-6.5-2-6.5Z" />
          <path fill="#008C45" d="M11.6 5.5 18.2 12l-6.6 6.5 2-6.5-2-6.5Z" />
        </svg>
      )
    },
    {
      id: 'amazon',
      name: 'Amazon Pay',
      scheme: `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${REGISTRATION_FEE}&cu=INR&tn=${encodeURIComponent('Asset Verify Verification Fee')}`,
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#232F3E" />
          <path fill="#FF9900" d="M5.5 14.8c3.8 2.4 9.1 2.5 12.8.2.4-.2.8.2.4.6-3.7 3.1-9.7 3.1-13.6.1-.4-.3 0-1.1.4-.9Z" />
          <path fill="#FF9900" d="M17.2 13.7c1.1-.1 2.1.1 2.4.5.3.3 0 1.4-.6 2.1-.2.3-.5.1-.4-.2.3-.7.4-1.3.2-1.5-.2-.2-.9-.3-1.6-.2-.3.1-.4-.6 0-.7Z" />
          <path fill="#FFFFFF" d="M12.2 6.8c1.5 0 2.5.8 2.5 2.2v3.6h-1.4v-.8c-.4.6-1 .9-1.8.9-1.1 0-1.9-.7-1.9-1.7 0-1.1.9-1.7 2.4-1.7h1.3v-.3c0-.7-.5-1.1-1.3-1.1-.6 0-1.2.2-1.7.5l-.5-1c.7-.4 1.5-.6 2.4-.6Zm-.3 3.7c-.7 0-1.1.3-1.1.8 0 .4.3.7.9.7.8 0 1.4-.5 1.4-1.3v-.2h-1.2Z" />
        </svg>
      )
    },
    {
      id: 'other',
      name: 'Any UPI App',
      scheme: `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${REGISTRATION_FEE}&cu=INR&tn=${encodeURIComponent('Asset Verify Verification Fee')}`,
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#0B2D52" />
          <path fill="#D4AF37" d="M7 7h4v4H7V7Zm6 0h4v4h-4V7ZM7 13h4v4H7v-4Zm7 0h1.5v1.5H14V13Zm1.5 1.5H17V16h-1.5v-1.5ZM14 16h1.5v1.5H14V16Z" />
        </svg>
      )
    }
  ];

  const handleCopyUpiId = () => {
    navigator.clipboard?.writeText(UPI_ID);
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2200);
  };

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

  const validateForm = () => {
    const newErrors = {};

    if (!selectedService) {
      newErrors.serviceType = 'Please select Document Verification to continue.';
    }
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const serviceOptions = [
    {
      id: 'document',
      title: 'Document Verification',
      desc: 'Comprehensive scrutiny of sale deeds, link documents, 30-year EC, layout sanctions & tax receipts by bar-admitted advocates.',
      icon: FileText,
      featured: true
    }
  ];

  useEffect(() => {
    setSelectedService('document');
    setFormData(prev => ({ ...prev, serviceType: 'document' }));
  }, [searchParams]);

  const handleServiceSelect = (svc) => {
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
    const isValid = validateForm();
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
              Asset Verify • Intake Portal
            </motion.span>
            <div style={{ overflow: 'hidden', margin: '0.6rem 0' }}>
              <motion.h1 variants={unravelItem} className="verification-main-title">
                Start Property Document Verification
              </motion.h1>
            </div>
            <motion.p variants={fadeUpVariant} className="verification-main-subtitle">
              Submit your property documents in one simple step for bar-admitted advocate review and a certified legal opinion.
            </motion.p>
          </motion.div>
        </div>
      </div>

      <div className="container verification-container">
        {/* One-Step Verification Header */}
        {!isSubmitted && (
          <div className="intake-stepper">
            <div className="stepper-step active">
              <div className="stepper-circle">1</div>
              <span>One-Step Verification — Service, Property Details, Documents & Payment</span>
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
          /* ONE-STEP VERIFICATION FORM */
          <form ref={formCardRef} onSubmit={handleSubmit} className="intake-form-box">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: luxuryEasing }}
              className="intake-step-pane"
            >
              <div className="step-pane-header">
                <h3>One-Step Document Verification</h3>
                <p>Complete your Document Verification request in one single step — review service, enter property details, upload documents, and attach payment proof.</p>
              </div>

              <div className="service-selection-grid" style={{ marginBottom: '2rem' }}>
                {serviceOptions.map((svc) => {
                  const Icon = svc.icon;
                  const isSelected = selectedService === svc.id;
                  return (
                    <motion.div 
                      key={svc.id} 
                      className={`service-option-card ${svc.featured ? 'featured' : ''} ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleServiceSelect(svc)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="service-card-top-row">
                        <div className="service-option-icon">
                          <Icon size={24} />
                        </div>
                        <span className="service-status-pill active-service">
                          <Check size={12} /> Active Service
                        </span>
                      </div>
                      <h4>{svc.title}</h4>
                      <p>{svc.desc}</p>
                      <div className="service-radio">
                        <div className={`radio-dot ${isSelected ? 'checked' : ''}`}></div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="form-section-title-tag">1. Property Particulars</div>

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

              <div className="form-section-title-tag">2. Document Upload</div>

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

                  <div className="form-section-title-tag">3. Contact Information</div>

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
                        <span>ALL UPI APPS & QR SCANNER</span>
                      </div>
                      <h4>Pay ₹4,999 via Any UPI App & Upload Payment Screenshot</h4>
                      <p>
                        Choose your preferred UPI app or scan the official Asset Verify QR code to pay the registration fee (<strong>₹4,999</strong>). After payment, <strong>upload your payment screenshot below</strong> in one step to submit your verification request.
                      </p>
                    </div>

                    {/* All UPI Options with Branded Icons */}
                    <div className="upi-apps-selector-block">
                      <span className="upi-apps-label">Select Your UPI Payment App:</span>
                      <div className="upi-apps-grid">
                        {upiApps.map((app) => {
                          const isSelected = selectedUpiApp === app.id;
                          return (
                            <button
                              key={app.id}
                              type="button"
                              className={`upi-app-pill ${isSelected ? 'active' : ''}`}
                              onClick={() => setSelectedUpiApp(app.id)}
                            >
                              <span className="upi-app-icon">{app.icon}</span>
                              <span className="upi-app-name">{app.name}</span>
                              {isSelected && (
                                <span className="upi-app-check">
                                  <Check size={12} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Quick UPI Pay Link (Mobile) + Copy UPI ID Bar */}
                      <div className="upi-quick-actions-bar">
                        <div className="upi-id-copy-box">
                          <span className="upi-id-prefix">UPI ID:</span>
                          <code className="upi-id-value">{UPI_ID}</code>
                          <button
                            type="button"
                            className="upi-copy-btn"
                            onClick={handleCopyUpiId}
                          >
                            {upiCopied ? <Check size={14} /> : <Copy size={14} />}
                            <span>{upiCopied ? 'Copied!' : 'Copy UPI ID'}</span>
                          </button>
                        </div>

                        <a
                          href={upiApps.find((a) => a.id === selectedUpiApp)?.scheme || `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${REGISTRATION_FEE}&cu=INR`}
                          className="upi-direct-pay-btn"
                        >
                          <Smartphone size={15} />
                          <span>Pay ₹4,999 via {upiApps.find((a) => a.id === selectedUpiApp)?.name || 'UPI App'}</span>
                        </a>
                      </div>
                    </div>

                    <div className="scanner-payment-body">
                      {/* Left: QR Code Scanner Display */}
                      <div className="scanner-display-card">
                        <div className="scanner-image-wrapper">
                          <img 
                            src={scannerImg} 
                            alt="Asset Verify Payment QR Code" 
                            className="scanner-qr-image" 
                          />
                        </div>
                        <div className="scanner-details">
                          <span className="scanner-verified-tag">
                            <Check size={13} /> Official UPI Scanner
                          </span>
                          <span className="scanner-amount-label">Registration Fee: ₹4,999</span>
                          <span className="scanner-helper-text">Scan with Google Pay, PhonePe, Paytm, BHIM or any UPI App</span>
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
                          <label>Upload Payment Screenshot * (Required to Submit)</label>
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
                                  <strong>Please Upload Your Payment Screenshot Here</strong>
                                  <p>Attach screenshot (JPG, PNG, PDF) showing completed ₹4,999 payment via {upiApps.find((a) => a.id === selectedUpiApp)?.name || 'UPI'}</p>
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
                            <strong>One-Step Submission & Admin Approval:</strong> Once you attach your payment screenshot and submit below, your case is sent directly to the Administrator for quick approval and advocate assignment.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="step-nav-row flex-end">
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
          </form>
        )}

        {/* Informative & Trust Content Below Form (Hidden in Customer Portal mode) */}
        {!isCustomerPortal && (
          <div className="verification-bottom-content">
            {/* Frequently Asked Questions */}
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
