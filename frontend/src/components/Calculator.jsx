import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator as CalculatorIcon,
  Info,
  MapPin,
  PanelTop,
  Phone,
  User,
  Wallet,
  Zap,
  TrendingUp,
  Sun,
  Building2,
  Home,
  CalendarClock,
  Mail,
  Share2,
  Download,
  Leaf,
  Award,
  Loader2,
  Check,
  CheckCircle,
} from "lucide-react";
import SectionHeading from "./SectionHeading";
import WhatsAppIcon from "./WhatsAppIcon";
import {
  sectionMotion,
  staggerContainer,
  staggerItem,
  hoverLift,
} from "../utils/motion";
import {
  calculateSolarEstimate,
  emailSolarReport,
  API_URL,
} from "../utils/api";
import { BRAND_INFO } from "../config/siteConfig";
import { calculateSolar } from "../utils/solarCalculator";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function formatNum(value, decimals = 1) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: decimals,
  }).format(value);
}

function formatCompactINR(value) {
  const num = Number(value) || 0;
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(1).replace(/\.0$/, "")}Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1).replace(/\.0$/, "")}L`;
  }
  if (num >= 1000) {
    return `₹${Math.round(num / 1000)}K`;
  }
  return `₹${Math.round(num)}`;
}

export default function Calculator() {
  const [type, setType] = useState("residential"); // 'residential' | 'commercial'
  const [inputMode, setInputMode] = useState("bill"); // 'bill' | 'units' | 'area'

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    cityPincode: "",
    inputValue: "",
    state: "Gujarat",
  });

  const [errors, setErrors] = useState({});
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // Track focused field for active styling states
  const [focusedField, setFocusedField] = useState(null);
  const [hoveredYear, setHoveredYear] = useState(null);

  // Email & PDF report send states
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState(null);
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [pdfError, setPdfError] = useState(null);

  // Live Recalculation
  const results = useMemo(() => {
    return calculateSolar({
      inputMode,
      inputValue: parseFloat(formData.inputValue) || 0,
      customerType: type,
      pincode: formData.cityPincode,
    });
  }, [inputMode, formData.inputValue, type, formData.cityPincode]);

  // Premium consistent styling constants
  const labelStyle = {
    fontWeight: 700,
    fontSize: "0.78rem",
    color: "var(--muted)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    marginBottom: "6px",
    display: "block",
  };

  const getInputStyle = (fieldName) => {
    const hasError = !!errors[fieldName];
    const isFocused = focusedField === fieldName;
    return {
      width: "100%",
      height: "46px",
      paddingLeft: "38px",
      paddingRight: "12px",
      borderRadius: "var(--r-md)",
      border: hasError
        ? "1.5px solid #e11d48"
        : isFocused
          ? "1.5px solid var(--primary)"
          : "1.5px solid var(--border)",
      background: "var(--surface)",
      outline: "none",
      fontWeight: 600,
      fontSize: "0.92rem",
      color: "var(--fg)",
      transition: "border-color 0.18s, box-shadow 0.18s",
      boxShadow: isFocused ? "0 0 0 3px rgba(0, 80, 88, 0.12)" : "none",
    };
  };

  const getMainInputStyle = () => {
    const hasError = !!errors.inputValue;
    const isFocused = focusedField === "inputValue";
    return {
      border: hasError
        ? "1.5px solid #e11d48"
        : isFocused
          ? "1.5px solid var(--primary)"
          : "1.5px solid var(--border)",
      boxShadow: isFocused ? "0 0 0 3px rgba(0, 80, 88, 0.12)" : "none",
      transition: "border-color 0.18s, box-shadow 0.18s",
      height: "46px",
    };
  };

  const validateAllFields = () => {
    const localErrors = {};
    let firstInvalidId = null;

    // Validate Input Value
    const valInput = Number(formData.inputValue);
    if (formData.inputValue === "") {
      localErrors.inputValue = "This field is required.";
      if (!firstInvalidId) firstInvalidId = "calcInput";
    } else if (
      !Number.isFinite(valInput) ||
      Number.isNaN(valInput) ||
      valInput <= 0
    ) {
      localErrors.inputValue = "Please enter a valid positive number.";
      if (!firstInvalidId) firstInvalidId = "calcInput";
    }

    // Validate Name
    if (!formData.name.trim()) {
      localErrors.name = "Name is required.";
      if (!firstInvalidId) firstInvalidId = "calcName";
    }

    // Validate Phone
    if (!formData.phone.trim()) {
      localErrors.phone = "Phone number is required.";
      if (!firstInvalidId) firstInvalidId = "calcPhone";
    } else if (!/^\+?[0-9\s-]{10,15}$/.test(formData.phone.trim())) {
      localErrors.phone = "Please enter a valid phone number.";
      if (!firstInvalidId) firstInvalidId = "calcPhone";
    }

    // Validate Email
    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      localErrors.email = "Please enter a valid email address.";
      if (!firstInvalidId) firstInvalidId = "calcEmail";
    }

    // Validate City/Pincode
    if (!formData.cityPincode.trim()) {
      localErrors.cityPincode = "City or pincode is required.";
      if (!firstInvalidId) firstInvalidId = "calcCity";
    }

    setErrors(localErrors);
    return { isValid: Object.keys(localErrors).length === 0, firstInvalidId };
  };

  const handleFieldChange = (field) => (e) => {
    const val =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: val }));

    // Perform dynamic validation only after the user has attempted submission once
    if (wasSubmitted) {
      // Small timeout to allow state updates
      setTimeout(() => {
        const errorsCheck = {};
        const valInput = Number(
          field === "inputValue" ? val : formData.inputValue,
        );
        const nameVal = String(field === "name" ? val : formData.name);
        const phoneVal = String(field === "phone" ? val : formData.phone);
        const emailVal = String(field === "email" ? val : formData.email);
        const cityVal = String(
          field === "cityPincode" ? val : formData.cityPincode,
        );

        if (field === "inputValue") {
          if (val === "") errorsCheck.inputValue = "This field is required.";
          else if (!Number.isFinite(valInput) || valInput <= 0)
            errorsCheck.inputValue = "Must be greater than zero.";
        }
        if (field === "name") {
          if (!nameVal.trim()) errorsCheck.name = "Name is required.";
        }
        if (field === "phone") {
          if (!phoneVal.trim()) errorsCheck.phone = "Phone number is required.";
          else if (!/^\+?[0-9\s-]{10,15}$/.test(phoneVal.trim()))
            errorsCheck.phone = "Please enter a valid phone number.";
        }
        if (field === "email") {
          if (
            emailVal.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal.trim())
          )
            errorsCheck.email = "Please enter a valid email address.";
        }
        if (field === "cityPincode") {
          if (!cityVal.trim())
            errorsCheck.cityPincode = "City or pincode is required.";
        }

        setErrors((prev) => ({ ...prev, [field]: errorsCheck[field] || "" }));
      }, 0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setWasSubmitted(true);

    const { isValid, firstInvalidId } = validateAllFields();

    if (!isValid) {
      if (firstInvalidId) {
        const el = document.getElementById(firstInvalidId);
        if (el) {
          el.focus();
          // Scroll smoothly to invalid element if needed
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const payload = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      pincode: formData.cityPincode,
      state: formData.state,
      monthlyElectricityBill: parseFloat(formData.inputValue),
      inputValue: parseFloat(formData.inputValue),
      inputMode: inputMode,
      electricityRate: 8.4,
      customerType: type,
    };

    const result = await calculateSolarEstimate(payload);

    if (result.success) {
      setLoading(false);
      setSuccess(true);
      // Play satisfying success animation before loading dashboard
      setTimeout(() => {
        setSubmitted(true);
        setSuccess(false);
      }, 1200);
    } else {
      setLoading(false);
      setSubmitError(
        "Unable to sync calculation online. Displaying local report.",
      );
      setSuccess(true);
      setTimeout(() => {
        setSubmitted(true);
        setSuccess(false);
      }, 1200);
    }
  };

  const handleEmailReport = async () => {
    setEmailSending(true);
    setEmailSent(false);
    setEmailError(null);

    const payload = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      pincode: formData.cityPincode,
      state: formData.state,
      inputMode: inputMode,
      inputValue: parseFloat(formData.inputValue),
      electricityRate: 8.4,
      customerType: type,
    };

    const result = await emailSolarReport(payload);
    setEmailSending(false);

    if (result.success) {
      setEmailSent(true);
    } else {
      setEmailError(result.error || "Failed to dispatch email report.");
    }
  };

  const handleDownloadPdf = async () => {
    if (!results) return;
    setPdfDownloading(true);
    setPdfError(null);

    try {
      const response = await fetch(pdfDownloadUrl);
      if (!response.ok) {
        throw new Error(`Failed to generate PDF (${response.status})`);
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `Atish_Renewables_Solar_Report_${results.plantSizeKw}kW.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setPdfError(err.message || "Unable to download PDF report right now.");
    } finally {
      setPdfDownloading(false);
    }
  };

  const hasResults = results !== null;

  // Default Result Cards shown BEFORE form submission
  const resultCards = hasResults
    ? [
        {
          label: "System Size",
          value: `${formatNum(results.plantSizeKw)} kW`,
          icon: PanelTop,
          accent: "primary",
        },
        {
          label: "Net Investment",
          value: formatINR(results.netCost),
          icon: Wallet,
          accent: "neutral",
        },
        {
          label: "Monthly Generation",
          value: `${formatNum(results.monthlyGenerationKw, 0)} units`,
          icon: Sun,
          accent: "neutral",
        },
        {
          label: "Monthly Savings",
          value: formatINR(results.monthlySavings),
          icon: Zap,
          accent: "primary",
        },
        {
          label: "Annual Savings",
          value: formatINR(results.yearlySavings),
          icon: TrendingUp,
          accent: "accent",
        },
        {
          label: "Payback Period",
          value: `${formatNum(results.paybackPeriodYears)} yrs`,
          icon: CalendarClock,
          accent: "accent",
        },
      ]
    : [];

  // Chart configuration for post-submission dashboard
  const chartWidth = 560;
  const chartHeight = 270;
  const paddingLeft = 64;
  const paddingRight = 24;
  const paddingTop = 26;
  const paddingBottom = 38;
  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;

  const totalYears = 30;
  const yearlySavingsVal = Math.max(0, Number(results?.yearlySavings) || 0);
  const maxSavings = Math.max(0, Number(results?.lifetimeSavings) || 0);
  const netCostVal = Math.max(0, Number(results?.netCost) || 0);
  const chartMax = Math.max(maxSavings, netCostVal, 1) * 1.15;

  const getChartY = (val) =>
    chartHeight - paddingBottom - (val / chartMax) * graphHeight;
  const getChartX = (yr) => paddingLeft + (yr / totalYears) * graphWidth;

  const investmentY = results
    ? getChartY(netCostVal)
    : chartHeight - paddingBottom;

  const paybackYears = Number(results?.paybackPeriodYears) || 0;
  const hasPaybackPoint =
    results && paybackYears > 0 && paybackYears <= totalYears;
  const paybackX = hasPaybackPoint ? getChartX(paybackYears) : 0;
  const paybackY = hasPaybackPoint
    ? getChartY(yearlySavingsVal * paybackYears)
    : 0;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((step) => ({
    step,
    value: chartMax * step,
    y: chartHeight - paddingBottom - graphHeight * step,
  }));

  const xTicks = [0, 6, 12, 18, 24, 30];

  const savingsSeries = [];
  if (results) {
    for (let yr = 0; yr <= totalYears; yr++) {
      const savings = yearlySavingsVal * yr;
      savingsSeries.push({
        yr,
        savings,
        netGain: savings - netCostVal,
        x: getChartX(yr),
        y: getChartY(savings),
      });
    }
  }
  const savingsPath =
    savingsSeries.length > 0
      ? `M ${savingsSeries.map((pt) => `${pt.x},${pt.y}`).join(" L ")}`
      : "";
  const areaPath =
    savingsSeries.length > 0
      ? `${savingsPath} L ${paddingLeft + graphWidth} ${chartHeight - paddingBottom} L ${paddingLeft} ${chartHeight - paddingBottom} Z`
      : "";

  const activePoint =
    hoveredYear !== null && savingsSeries[hoveredYear]
      ? savingsSeries[hoveredYear]
      : savingsSeries[totalYears] || null;

  // WhatsApp template content
  const shareMessage = results
    ? `*Solar Estimation Report*\n` +
      `Atish Renewables\n\n` +
      `*Customer:* ${formData.name}\n` +
      `*System Size:* ${results.plantSizeKw.toFixed(1)} kW\n` +
      `*Total Project Cost:* ₹${Math.round(results.netCost).toLocaleString("en-IN")}\n` +
      `*Monthly Savings:* ₹${Math.round(results.monthlySavings).toLocaleString("en-IN")}\n` +
      `*Yearly Savings:* ₹${Math.round(results.yearlySavings).toLocaleString("en-IN")}\n` +
      `*Lifetime Savings (30 yrs):* ₹${Math.round(results.lifetimeSavings).toLocaleString("en-IN")}\n` +
      `*Payback Period:* ${results.paybackPeriodYears.toFixed(1)} years\n` +
      `*ROI:* ${results.roi.toFixed(1)}%\n\n` +
      `Generate your solar assessment report at Atish Renewables.`
    : "";

  const whatsappUrl = `https://wa.me/${BRAND_INFO.whatsappNumber}?text=${encodeURIComponent(shareMessage)}`;

  // Download URL
  const pdfDownloadUrl = results
    ? `${API_URL}/solar/download-pdf?` +
      new URLSearchParams({
        inputMode,
        inputValue: formData.inputValue,
        electricityRate: "8.4",
        customerType: type,
        pincode: formData.cityPincode,
        state: formData.state,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
      }).toString()
    : "#";

  return (
    <motion.section className="section" {...sectionMotion}>
      <div className="container">
        <SectionHeading
          eyebrow="Calculator"
          title="Estimate your solar savings instantly"
          copy="Enter your details below to calculate plant size, generation, financials, and environmental offset metrics."
        />

        <AnimatePresence mode="wait">
          {!submitted || !hasResults ? (
            <motion.div
              key="calculator-inputs"
              className="calc-layout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* ── Left: Input panel ── */}
              <motion.div className="form-card calc-input-card" {...hoverLift}>
                {/* Type toggle */}
                <div
                  className="calc-type-toggle"
                  role="group"
                  aria-label="Installation type"
                >
                  <button
                    type="button"
                    className={`calc-type-btn${type === "residential" ? " calc-type-btn--active" : ""}`}
                    onClick={() => setType("residential")}
                    aria-pressed={type === "residential"}
                  >
                    <Home size={16} aria-hidden="true" />
                    Residential
                  </button>
                  <button
                    type="button"
                    className={`calc-type-btn${type === "commercial" ? " calc-type-btn--active" : ""}`}
                    onClick={() => setType("commercial")}
                    aria-pressed={type === "commercial"}
                  >
                    <Building2 size={16} aria-hidden="true" />
                    Commercial
                  </button>
                </div>

                {/* Input Mode Toggle */}
                <div className="field">
                  <span id="calcInputModeLabel" style={labelStyle}>
                    Input Method
                  </span>
                  <div
                    className="calc-type-toggle"
                    role="group"
                    aria-labelledby="calcInputModeLabel"
                    style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: 0 }}
                  >
                    <button
                      type="button"
                      className={`calc-type-btn${inputMode === "bill" ? " calc-type-btn--active" : ""}`}
                      onClick={() => {
                        setInputMode("bill");
                        setFormData((prev) => ({ ...prev, inputValue: "" }));
                        if (wasSubmitted)
                          setErrors((prev) => ({ ...prev, inputValue: "" }));
                      }}
                      style={{
                        padding: "8px 4px",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                      }}
                    >
                      Bill (₹)
                    </button>
                    <button
                      type="button"
                      className={`calc-type-btn${inputMode === "units" ? " calc-type-btn--active" : ""}`}
                      onClick={() => {
                        setInputMode("units");
                        setFormData((prev) => ({ ...prev, inputValue: "" }));
                        if (wasSubmitted)
                          setErrors((prev) => ({ ...prev, inputValue: "" }));
                      }}
                      style={{
                        padding: "8px 4px",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                      }}
                    >
                      Units (kWh)
                    </button>
                    <button
                      type="button"
                      className={`calc-type-btn${inputMode === "area" ? " calc-type-btn--active" : ""}`}
                      onClick={() => {
                        setInputMode("area");
                        setFormData((prev) => ({ ...prev, inputValue: "" }));
                        if (wasSubmitted)
                          setErrors((prev) => ({ ...prev, inputValue: "" }));
                      }}
                      style={{
                        padding: "8px 4px",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                      }}
                    >
                      Area (Sq Ft)
                    </button>
                  </div>
                </div>

                {/* Dynamic Main Input */}
                <div className="field">
                  <label htmlFor="calcInput" style={labelStyle}>
                    {inputMode === "bill" && "Monthly Electricity Bill"}
                    {inputMode === "units" && "Monthly Electricity Consumption"}
                    {inputMode === "area" && "Rooftop Area Available"}
                  </label>
                  <div className="calc-input-wrap" style={getMainInputStyle()}>
                    <span
                      className="calc-input-prefix"
                      aria-hidden="true"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      {inputMode === "bill" && "₹"}
                      {inputMode === "units" && "kWh"}
                      {inputMode === "area" && "ft²"}
                    </span>
                    <input
                      id="calcInput"
                      type="number"
                      min="0"
                      placeholder={
                        inputMode === "bill"
                          ? "e.g. 5000"
                          : inputMode === "units"
                            ? "e.g. 600"
                            : "e.g. 500"
                      }
                      value={formData.inputValue}
                      onChange={handleFieldChange("inputValue")}
                      onFocus={() => setFocusedField("inputValue")}
                      onBlur={() => setFocusedField(null)}
                      className="calc-bill-input"
                      aria-required="true"
                      aria-invalid={Boolean(errors.inputValue)}
                      aria-describedby={
                        errors.inputValue ? "calcInputError" : undefined
                      }
                    />
                  </div>
                  {errors.inputValue && (
                    <span
                      id="calcInputError"
                      role="alert"
                      style={{
                        color: "#e11d48",
                        fontSize: "0.75rem",
                        marginTop: 4,
                        display: "block",
                        fontWeight: 600,
                      }}
                    >
                      {errors.inputValue}
                    </span>
                  )}
                </div>

                <hr className="calc-divider" />

                {/* Contact Form Details */}
                <form onSubmit={handleSubmit} noValidate>
                  <p
                    className="calc-contact-heading"
                    style={{
                      fontSize: "0.92rem",
                      fontWeight: 800,
                      color: "var(--primary-strong)",
                    }}
                  >
                    Get a Free Site Survey &amp; Report
                  </p>
                  <div className="calc-contact-grid">
                    <div className="field">
                      <label htmlFor="calcName" style={labelStyle}>
                        Name
                      </label>
                      <div style={{ position: "relative" }}>
                        <User
                          size={16}
                          className="calc-field-icon"
                          aria-hidden="true"
                        />
                        <input
                          id="calcName"
                          required
                          placeholder="Your name"
                          value={formData.name}
                          onChange={handleFieldChange("name")}
                          onFocus={() => setFocusedField("name")}
                          onBlur={() => setFocusedField(null)}
                          style={getInputStyle("name")}
                          aria-required="true"
                        />
                      </div>
                      {errors.name && (
                        <span
                          style={{
                            color: "#e11d48",
                            fontSize: "0.72rem",
                            marginTop: 4,
                            display: "block",
                            fontWeight: 600,
                          }}
                        >
                          {errors.name}
                        </span>
                      )}
                    </div>

                    <div className="field">
                      <label htmlFor="calcPhone" style={labelStyle}>
                        Phone
                      </label>
                      <div style={{ position: "relative" }}>
                        <Phone
                          size={16}
                          className="calc-field-icon"
                          aria-hidden="true"
                        />
                        <input
                          id="calcPhone"
                          required
                          type="tel"
                          placeholder="98765 XXXXX"
                          value={formData.phone}
                          onChange={handleFieldChange("phone")}
                          onFocus={() => setFocusedField("phone")}
                          onBlur={() => setFocusedField(null)}
                          style={getInputStyle("phone")}
                          aria-required="true"
                        />
                      </div>
                      {errors.phone && (
                        <span
                          style={{
                            color: "#e11d48",
                            fontSize: "0.72rem",
                            marginTop: 4,
                            display: "block",
                            fontWeight: 600,
                          }}
                        >
                          {errors.phone}
                        </span>
                      )}
                    </div>

                    <div className="field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="calcEmail" style={labelStyle}>
                        Email Address (Optional)
                      </label>
                      <div style={{ position: "relative" }}>
                        <Mail
                          size={16}
                          className="calc-field-icon"
                          aria-hidden="true"
                        />
                        <input
                          id="calcEmail"
                          type="email"
                          placeholder="name@example.com"
                          value={formData.email}
                          onChange={handleFieldChange("email")}
                          onFocus={() => setFocusedField("email")}
                          onBlur={() => setFocusedField(null)}
                          style={getInputStyle("email")}
                        />
                      </div>
                      {errors.email && (
                        <span
                          style={{
                            color: "#e11d48",
                            fontSize: "0.72rem",
                            marginTop: 4,
                            display: "block",
                            fontWeight: 600,
                          }}
                        >
                          {errors.email}
                        </span>
                      )}
                    </div>

                    <div className="field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="calcCity" style={labelStyle}>
                        City / Pincode
                      </label>
                      <div style={{ position: "relative" }}>
                        <MapPin
                          size={16}
                          className="calc-field-icon"
                          aria-hidden="true"
                        />
                        <input
                          id="calcCity"
                          required
                          placeholder="e.g. Vadodara / 390020"
                          value={formData.cityPincode}
                          onChange={handleFieldChange("cityPincode")}
                          onFocus={() => setFocusedField("cityPincode")}
                          onBlur={() => setFocusedField(null)}
                          style={getInputStyle("cityPincode")}
                          aria-required="true"
                        />
                      </div>
                      {errors.cityPincode && (
                        <span
                          style={{
                            color: "#e11d48",
                            fontSize: "0.72rem",
                            marginTop: 4,
                            display: "block",
                            fontWeight: 600,
                          }}
                        >
                          {errors.cityPincode}
                        </span>
                      )}
                    </div>
                  </div>

                  <p
                    style={{
                      margin: "12px 0 0",
                      fontSize: "0.74rem",
                      color: "var(--muted)",
                      lineHeight: 1.45,
                    }}
                  >
                    Estimates are indicative. By generating a report, you
                    acknowledge our{" "}
                    <Link
                      to="/privacy-policy"
                      style={{
                        color: "var(--primary)",
                        fontWeight: 700,
                        textDecoration: "underline",
                      }}
                    >
                      Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/terms-and-conditions"
                      style={{
                        color: "var(--primary)",
                        fontWeight: 700,
                        textDecoration: "underline",
                      }}
                    >
                      Terms &amp; Conditions
                    </Link>
                    .
                  </p>

                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={loading || success}
                    style={{
                      width: "100%",
                      marginTop: 20,
                      height: "46px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      opacity: loading || success ? 0.75 : 1,
                      cursor: loading || success ? "not-allowed" : "pointer",
                    }}
                  >
                    {loading ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            repeat: Infinity,
                            duration: 1,
                            ease: "linear",
                          }}
                          style={{
                            display: "inline-flex",
                            width: 16,
                            height: 16,
                          }}
                        >
                          <Loader2 size={16} />
                        </motion.div>
                        <span>Generating Report…</span>
                      </>
                    ) : success ? (
                      <>
                        <motion.div
                          initial={{ scale: 0.6 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring" }}
                          style={{ display: "inline-flex" }}
                        >
                          <CheckCircle size={18} style={{ color: "#fff" }} />
                        </motion.div>
                        <span>Success! Opening Dashboard…</span>
                      </>
                    ) : (
                      <>
                        <CalculatorIcon size={16} aria-hidden="true" />
                        <span>Generate Full Report</span>
                      </>
                    )}
                  </button>

                  {submitError && (
                    <p
                      className="calc-hint"
                      style={{
                        marginTop: 10,
                        color: "#e11d48",
                        fontWeight: 600,
                      }}
                    >
                      <Info size={13} aria-hidden="true" />
                      {submitError}
                    </p>
                  )}
                </form>
              </motion.div>

              {/* ── Right: Results panel ── */}
              <div className="calc-results-panel">
                <AnimatePresence mode="wait">
                  {hasResults ? (
                    <motion.div
                      key="results"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    >
                      <div className="calc-results-header">
                        <h3
                          className="calc-results-title"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 4,
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.78rem",
                              textTransform: "uppercase",
                              letterSpacing: "0.1em",
                              color: "var(--muted)",
                              fontWeight: 800,
                            }}
                          >
                            Live Estimate
                          </span>
                          <span
                            style={{ fontWeight: 800, color: "var(--primary)" }}
                          >
                            {type === "residential"
                              ? "Residential"
                              : "Commercial"}{" "}
                            System
                          </span>
                        </h3>
                        <span className="calc-results-badge">
                          {formatNum(results.plantSizeKw)} kW recommended
                        </span>
                      </div>

                      <motion.div
                        className="calc-results-grid"
                        variants={staggerContainer}
                        initial="hidden"
                        animate="show"
                      >
                        {resultCards.map((card) => {
                          const Icon = card.icon;
                          return (
                            <motion.article
                              key={card.label}
                              className={`panel calc-result-card calc-result-card--${card.accent}`}
                              variants={staggerItem}
                              style={{ border: "1px solid var(--border)" }}
                            >
                              <div
                                className="calc-result-icon-wrap"
                                aria-hidden="true"
                              >
                                <Icon size={18} />
                              </div>
                              <div className="calc-result-label">
                                {card.label}
                              </div>
                              <div className="calc-result-value">
                                {card.value}
                              </div>
                            </motion.article>
                          );
                        })}
                      </motion.div>

                      <p className="calc-disclaimer">
                        <Info size={13} aria-hidden="true" />
                        Estimates use ₹8.40/unit tariff. Full submission unlocks
                        visual charts, payback tables, and PDF options.
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      className="calc-empty-state"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Sun
                        size={48}
                        className="calc-empty-icon"
                        aria-hidden="true"
                        style={{ color: "var(--primary)", opacity: 0.5 }}
                      />
                      <p className="calc-empty-title">
                        Enter your details to calculate
                      </p>
                      <p className="calc-empty-sub">
                        Your solar investment metrics and savings will appear
                        here instantly.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            /* ─── Production Ready Dashboard Report View (Post-Submission) ─── */
            <motion.div
              key="calculator-dashboard"
              className="form-card"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              style={{
                maxWidth: "1040px",
                margin: "0 auto",
                padding: "28px",
                display: "flex",
                flexDirection: "column",
                gap: 24,
              }}
            >
              {/* Dashboard Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 16,
                  borderBottom: "2px solid var(--border)",
                  paddingBottom: 20,
                }}
              >
                <div>
                  <h3
                    style={{
                      fontSize: "1.4rem",
                      fontWeight: 800,
                      margin: 0,
                      color: "var(--primary)",
                    }}
                  >
                    Atish Renewables
                  </h3>
                  <p
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--muted)",
                      margin: "4px 0 0 0",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    SOLAR ASSESSMENT REPORT
                  </p>
                </div>
                <div style={{ textAlign: "left" }}>
                  <p
                    style={{
                      fontSize: "0.88rem",
                      fontWeight: 800,
                      margin: 0,
                      color: "var(--fg)",
                    }}
                  >
                    Customer Information
                  </p>
                  <p
                    style={{
                      fontSize: "0.82rem",
                      color: "var(--muted)",
                      margin: "4px 0 0 0",
                      lineHeight: 1.4,
                    }}
                  >
                    <strong>{formData.name}</strong> ({formData.phone})<br />
                    {formData.email && <>{formData.email} | </>}
                    {results.location !== "default"
                      ? `${results.location} - `
                      : ""}
                    {formData.cityPincode}
                  </p>
                </div>
              </div>

              {submitError && (
                <div
                  role="status"
                  style={{
                    padding: "10px 14px",
                    borderRadius: "var(--r-md)",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    background: "rgba(245, 158, 11, 0.1)",
                    color: "#92400e",
                    border: "1px solid rgba(245, 158, 11, 0.35)",
                  }}
                >
                  {submitError}
                </div>
              )}

              {/* Recommendation summary row */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 140px), 1fr))",
                  gap: 16,
                }}
              >
                <div
                  className="panel"
                  style={{
                    padding: "16px",
                    borderRadius: "var(--r-md)",
                    textAlign: "center",
                    border: "1px solid var(--border)",
                  }}
                >
                  <PanelTop
                    size={20}
                    style={{
                      color: "var(--primary)",
                      marginBottom: 8,
                      display: "inline-block",
                    }}
                  />
                  <p
                    style={{
                      fontSize: "0.72rem",
                      textTransform: "uppercase",
                      color: "var(--muted)",
                      fontWeight: 800,
                      margin: 0,
                    }}
                  >
                    System Size
                  </p>
                  <p
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: 800,
                      margin: "4px 0 0 0",
                      color: "var(--primary-strong)",
                    }}
                  >
                    {results.plantSizeKw} kW
                  </p>
                </div>
                <div
                  className="panel"
                  style={{
                    padding: "16px",
                    borderRadius: "var(--r-md)",
                    textAlign: "center",
                    border: "1px solid var(--border)",
                  }}
                >
                  <Wallet
                    size={20}
                    style={{
                      color: "var(--primary)",
                      marginBottom: 8,
                      display: "inline-block",
                    }}
                  />
                  <p
                    style={{
                      fontSize: "0.72rem",
                      textTransform: "uppercase",
                      color: "var(--muted)",
                      fontWeight: 800,
                      margin: 0,
                    }}
                  >
                    Total Project Cost
                  </p>
                  <p
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: 800,
                      margin: "4px 0 0 0",
                      color: "var(--primary-strong)",
                    }}
                  >
                    {formatINR(results.netCost)}
                  </p>
                </div>
                <div
                  className="panel"
                  style={{
                    padding: "16px",
                    borderRadius: "var(--r-md)",
                    textAlign: "center",
                    border: "1px solid var(--border)",
                  }}
                >
                  <TrendingUp
                    size={20}
                    style={{
                      color: "var(--accent-ink)",
                      marginBottom: 8,
                      display: "inline-block",
                    }}
                  />
                  <p
                    style={{
                      fontSize: "0.72rem",
                      textTransform: "uppercase",
                      color: "var(--muted)",
                      fontWeight: 800,
                      margin: 0,
                    }}
                  >
                    Payback Period
                  </p>
                  <p
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: 800,
                      margin: "4px 0 0 0",
                      color: "var(--accent-ink)",
                    }}
                  >
                    {results.paybackPeriodYears.toFixed(1)} Years
                  </p>
                </div>
                <div
                  className="panel"
                  style={{
                    padding: "16px",
                    borderRadius: "var(--r-md)",
                    textAlign: "center",
                    border: "1px solid var(--border)",
                  }}
                >
                  <Award
                    size={20}
                    style={{
                      color: "var(--primary)",
                      marginBottom: 8,
                      display: "inline-block",
                    }}
                  />
                  <p
                    style={{
                      fontSize: "0.72rem",
                      textTransform: "uppercase",
                      color: "var(--muted)",
                      fontWeight: 800,
                      margin: 0,
                    }}
                  >
                    System ROI
                  </p>
                  <p
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: 800,
                      margin: "4px 0 0 0",
                      color: "var(--primary-strong)",
                    }}
                  >
                    {results.roi.toFixed(0)}%
                  </p>
                </div>
              </div>

              {/* Financial Breakdowns & Visual SVG Chart */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
                  gap: 24,
                  marginTop: 8,
                }}
              >
                {/* Cost and Subsidy breakdown */}
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <h4
                    style={{
                      fontSize: "1rem",
                      fontWeight: 800,
                      margin: 0,
                      color: "var(--primary)",
                    }}
                  >
                    Financial Valuation
                  </h4>

                  <div
                    className="panel"
                    style={{
                      padding: "16px",
                      borderRadius: "var(--r-lg)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      border: "1px solid var(--border)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.95rem",
                        fontWeight: 800,
                      }}
                    >
                      <span style={{ color: "var(--primary-strong)" }}>
                        Total Project Cost:
                      </span>
                      <span style={{ color: "var(--primary-strong)" }}>
                        {formatINR(results.netCost)}
                      </span>
                    </div>
                    <hr
                      style={{
                        border: "none",
                        borderTop: "1px solid var(--border)",
                        margin: "4px 0",
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.88rem",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        Monthly Bill Savings:
                      </span>
                      <strong style={{ color: "var(--fg)" }}>
                        {formatINR(results.monthlySavings)}
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.88rem",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        Yearly Bill Savings:
                      </span>
                      <strong style={{ color: "var(--fg)" }}>
                        {formatINR(results.yearlySavings)}
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.88rem",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        30-Year Cumulative Savings:
                      </span>
                      <strong style={{ color: "var(--primary-strong)" }}>
                        {formatINR(results.lifetimeSavings)}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Return Curve (SVG Chart) */}
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 8,
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "1rem",
                        fontWeight: 800,
                        margin: 0,
                        color: "var(--primary)",
                      }}
                    >
                      30-Year Cumulative Returns Curve
                    </h4>
                    {activePoint && (
                      <span
                        style={{
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "var(--muted)",
                        }}
                      >
                        Yr {activePoint.yr}:{" "}
                        <strong style={{ color: "var(--primary-strong)" }}>
                          {formatINR(activePoint.savings)}
                        </strong>
                      </span>
                    )}
                  </div>

                  <div
                    className="panel"
                    style={{
                      padding: "14px",
                      borderRadius: "var(--r-lg)",
                      background: "#ffffff",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      border: "1px solid var(--border)",
                    }}
                  >
                    <svg
                      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                      role="img"
                      aria-label={`30-year solar savings chart showing ${formatINR(results.lifetimeSavings)} cumulative savings against ${formatINR(results.netCost)} net cost, with payback in ${results.paybackPeriodYears.toFixed(1)} years.`}
                      style={{
                        width: "100%",
                        height: "auto",
                        display: "block",
                        overflow: "visible",
                      }}
                      onMouseLeave={() => setHoveredYear(null)}
                    >
                      <title>
                        30-Year Solar Cumulative Savings vs Net Cost
                      </title>
                      <defs>
                        <linearGradient
                          id="calcSavingsGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#005058"
                            stopOpacity="0.24"
                          />
                          <stop
                            offset="100%"
                            stopColor="#005058"
                            stopOpacity="0.02"
                          />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Grid Lines & Y-Axis Ticks */}
                      {yTicks.map(({ step, value, y }) => (
                        <g key={step}>
                          <line
                            x1={paddingLeft}
                            y1={y}
                            x2={chartWidth - paddingRight}
                            y2={y}
                            stroke={step === 0 ? "#cfd8dc" : "#eef2f3"}
                            strokeWidth={step === 0 ? "1.5" : "1"}
                          />
                          <text
                            x={paddingLeft - 8}
                            y={y}
                            fontSize="10.5"
                            fontWeight="700"
                            fill="#4a5b61"
                            textAnchor="end"
                            dominantBaseline="middle"
                          >
                            {formatCompactINR(value)}
                          </text>
                        </g>
                      ))}

                      {/* Shaded Area under Savings Curve */}
                      {areaPath && (
                        <path d={areaPath} fill="url(#calcSavingsGrad)" />
                      )}

                      {/* Net Cost Horizontal Dashed Line */}
                      <line
                        x1={paddingLeft}
                        y1={investmentY}
                        x2={chartWidth - paddingRight}
                        y2={investmentY}
                        stroke="#f59e0b"
                        strokeWidth="2"
                        strokeDasharray="6,4"
                      />

                      {/* Payback Break-Even Marker */}
                      {hasPaybackPoint && (
                        <g>
                          <line
                            x1={paybackX}
                            y1={paybackY}
                            x2={paybackX}
                            y2={chartHeight - paddingBottom}
                            stroke="#12b04a"
                            strokeWidth="1.5"
                            strokeDasharray="4,3"
                          />
                          <circle
                            cx={paybackX}
                            cy={paybackY}
                            r="4.5"
                            fill="#12b04a"
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                          <text
                            x={Math.min(
                              Math.max(paybackX, paddingLeft + 44),
                              chartWidth - paddingRight - 44,
                            )}
                            y={Math.max(paddingTop + 10, paybackY - 12)}
                            fontSize="10"
                            fontWeight="800"
                            fill="#12b04a"
                            textAnchor="middle"
                          >
                            {`Payback (${paybackYears.toFixed(1)}y)`}
                          </text>
                        </g>
                      )}

                      {/* Savings Curve Line */}
                      {savingsPath && (
                        <path
                          d={savingsPath}
                          fill="none"
                          stroke="#005058"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}

                      {/* Milestone & Interactive Hover Indicator */}
                      {activePoint && (
                        <g>
                          <line
                            x1={activePoint.x}
                            y1={paddingTop}
                            x2={activePoint.x}
                            y2={chartHeight - paddingBottom}
                            stroke="rgba(0, 80, 88, 0.2)"
                            strokeWidth="1"
                          />
                          <circle
                            cx={activePoint.x}
                            cy={activePoint.y}
                            r="4.5"
                            fill="#005058"
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                        </g>
                      )}

                      {/* X-Axis Ticks & Labels */}
                      {xTicks.map((yr) => {
                        const x = getChartX(yr);
                        return (
                          <g key={yr}>
                            <line
                              x1={x}
                              y1={chartHeight - paddingBottom}
                              x2={x}
                              y2={chartHeight - paddingBottom + 4}
                              stroke="#cfd8dc"
                              strokeWidth="1.5"
                            />
                            <text
                              x={x}
                              y={chartHeight - paddingBottom + 18}
                              fontSize="10.5"
                              fontWeight="700"
                              fill="#4a5b61"
                              textAnchor="middle"
                            >
                              {`Yr ${yr}`}
                            </text>
                          </g>
                        );
                      })}

                      {/* Interactive Hover Hit Columns for Years 0..30 */}
                      {savingsSeries.map((pt) => {
                        const colW = graphWidth / totalYears;
                        return (
                          <rect
                            key={pt.yr}
                            x={pt.x - colW / 2}
                            y={paddingTop}
                            width={colW}
                            height={graphHeight}
                            fill="transparent"
                            style={{ cursor: "crosshair" }}
                            onMouseEnter={() => setHoveredYear(pt.yr)}
                            onFocus={() => setHoveredYear(pt.yr)}
                            onKeyDown={(e) => {
                              if (e.key === "ArrowRight") {
                                e.preventDefault();
                                setHoveredYear(Math.min(totalYears, pt.yr + 1));
                              } else if (e.key === "ArrowLeft") {
                                e.preventDefault();
                                setHoveredYear(Math.max(0, pt.yr - 1));
                              }
                            }}
                            tabIndex={0}
                            role="button"
                            aria-label={`Year ${pt.yr}: Cumulative savings ${formatINR(pt.savings)}`}
                          />
                        );
                      })}
                    </svg>

                    {/* Clean Chart Legend */}
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "center",
                        gap: "14px",
                        paddingTop: 6,
                        borderTop: "1px solid var(--border)",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: "var(--muted)",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            width: 14,
                            height: 3,
                            borderRadius: 2,
                            background: "#005058",
                            display: "inline-block",
                          }}
                        />
                        Cumulative Savings
                      </span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            width: 14,
                            borderTop: "2px dashed #f59e0b",
                            display: "inline-block",
                          }}
                        />
                        Net Cost ({formatCompactINR(netCostVal)})
                      </span>
                      {hasPaybackPoint && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            color: "#12b04a",
                          }}
                        >
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: "#12b04a",
                              display: "inline-block",
                            }}
                          />
                          Break-even ({paybackYears.toFixed(1)} yrs)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Environmental Benefits & Score */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
                  gap: 24,
                }}
              >
                {/* Environmental stats */}
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <h4
                    style={{
                      fontSize: "1rem",
                      fontWeight: 800,
                      margin: 0,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      color: "var(--primary)",
                    }}
                  >
                    <Leaf
                      size={18}
                      style={{ color: "var(--success, #25d366)" }}
                    />
                    Environmental Metrics (Annual Offset)
                  </h4>

                  <div
                    className="panel"
                    style={{
                      padding: "16px",
                      borderRadius: "var(--r-lg)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      border: "1px solid var(--border)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: "0.88rem",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        CO₂ Emissions Displaced:
                      </span>
                      <strong style={{ color: "var(--fg)" }}>
                        {formatNum(results.co2ReductionKg, 0)} kg
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: "0.88rem",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        Equivalent Trees Planted:
                      </span>
                      <strong style={{ color: "var(--fg)" }}>
                        {formatNum(results.treesPlanted, 0)} Trees
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: "0.88rem",
                      }}
                    >
                      <span style={{ color: "var(--muted)" }}>
                        Carbon Offsetting Value:
                      </span>
                      <strong style={{ color: "var(--fg)" }}>
                        {formatNum(results.carbonOffsetTonnes, 2)} Tonnes
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Score and recommendations */}
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <h4
                    style={{
                      fontSize: "1rem",
                      fontWeight: 800,
                      margin: 0,
                      color: "var(--primary)",
                    }}
                  >
                    Green Sustainability Rating
                  </h4>

                  <div
                    className="panel"
                    style={{
                      padding: "16px",
                      borderRadius: "var(--r-lg)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                      justifyContent: "center",
                      border: "1px solid var(--border)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: "0.9rem",
                          color: "var(--muted)",
                        }}
                      >
                        Green Index Score:
                      </span>
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: "1.2rem",
                          color: "var(--primary-strong)",
                        }}
                      >
                        {results.environmentalScore} / 100
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div
                      style={{
                        width: "100%",
                        height: "10px",
                        background: "var(--surface-alt)",
                        borderRadius: "99px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${results.environmentalScore}%`,
                          height: "100%",
                          background:
                            "linear-gradient(90deg, var(--primary), #25d366)",
                          borderRadius: "99px",
                        }}
                      />
                    </div>

                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.78rem",
                        color: "var(--muted)",
                        lineHeight: 1.4,
                      }}
                    >
                      Installing this system will displace carbon-intensive grid
                      energy, reducing fossil-fuel consumption over its 30-year
                      lifetime.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action and Sharing Panel */}
              <div
                style={{
                  borderTop: "2px solid var(--border)",
                  paddingTop: 20,
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 16,
                }}
              >
                {/* Reset button */}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData((prev) => ({ ...prev, inputValue: "" }));
                    setEmailSent(false);
                    setEmailError(null);
                    setWasSubmitted(false);
                    setHoveredYear(null);
                    setPdfError(null);
                    setSubmitError(null);
                  }}
                  style={{
                    minWidth: "140px",
                    height: "46px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  Edit Specifications
                </button>

                {/* Share/Actions block */}
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                    flex: "1 1 auto",
                    justifyContent: "flex-end",
                  }}
                >
                  {/* WhatsApp */}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                    style={{
                      borderColor: "#25d366",
                      color: "#12b04a",
                      background: "rgba(37, 211, 102, 0.08)",
                      height: "46px",
                      flex: "1 1 auto",
                      justifyContent: "center",
                      minWidth: "150px",
                    }}
                  >
                    <WhatsAppIcon size={16} />
                    WhatsApp Summary
                  </a>

                  {/* Email report */}
                  {formData.email && (
                    <button
                      type="button"
                      onClick={handleEmailReport}
                      disabled={emailSending}
                      className="btn btn-secondary"
                      style={{
                        borderColor: "var(--primary)",
                        color: "var(--primary)",
                        height: "46px",
                        flex: "1 1 auto",
                        justifyContent: "center",
                        minWidth: "150px",
                      }}
                    >
                      {emailSent ? (
                        <Check size={16} aria-hidden="true" />
                      ) : (
                        <Mail size={16} aria-hidden="true" />
                      )}
                      {emailSending
                        ? "Sending PDF…"
                        : emailSent
                          ? "Email Dispatched"
                          : "Email PDF Report"}
                    </button>
                  )}

                  {/* PDF Download */}
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={pdfDownloading}
                    className="btn btn-primary"
                    style={{
                      height: "46px",
                      flex: "1 1 auto",
                      justifyContent: "center",
                      minWidth: "160px",
                      opacity: pdfDownloading ? 0.8 : 1,
                      cursor: pdfDownloading ? "wait" : "pointer",
                    }}
                  >
                    {pdfDownloading ? (
                      <Loader2 size={16} aria-hidden="true" />
                    ) : (
                      <Download size={16} aria-hidden="true" />
                    )}
                    {pdfDownloading ? "Generating PDF…" : "Download PDF Report"}
                  </button>
                </div>
              </div>

              <p className="calc-disclaimer" style={{ margin: 0 }}>
                <Info
                  size={14}
                  aria-hidden="true"
                  style={{ flexShrink: 0, marginTop: 2 }}
                />
                <span>
                  Indicative estimates based on standardized generation
                  assumptions (4.8 kWh/kW/day, ₹8.40/unit tariff, 30-year
                  horizon). Actual pricing, savings, and subsidies depend on
                  physical site survey, roof structure, shading, utility
                  tariffs, and equipment selection.
                </span>
              </p>

              {/* Email & PDF Feedback Alerts */}
              {(emailSent || emailError || pdfError) && (
                <div
                  role="status"
                  style={{
                    padding: "12px 16px",
                    borderRadius: "var(--r-md)",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    background:
                      emailSent && !emailError && !pdfError
                        ? "rgba(37, 211, 102, 0.08)"
                        : "rgba(225, 29, 72, 0.08)",
                    color:
                      emailSent && !emailError && !pdfError
                        ? "#12b04a"
                        : "#e11d48",
                    border: `1.5px solid ${emailSent && !emailError && !pdfError ? "rgba(37, 211, 102, 0.25)" : "rgba(225, 29, 72, 0.25)"}`,
                  }}
                >
                  {emailSent &&
                    "Your solar assessment report has been sent to your email address."}
                  {emailError && `Failed to email report: ${emailError}`}
                  {pdfError && `Failed to download PDF: ${pdfError}`}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
