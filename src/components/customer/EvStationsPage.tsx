import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  FileText,
  Film,
  Image as ImageIcon,
  Info,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { INDIAN_STATES } from '../../data/seedData';
import { EnquiryDocument, EvStationEnquiry } from '../../types';
import { formatINR } from '../../utils/format';
import { MediaImage } from '../MediaImage';

const CAPACITY_PRICES: Record<string, { label: string; unitCost: number; isDc: boolean }> = {
  '7.4 kW AC': { label: '7.4 kW AC Wallbox', unitCost: 36900, isDc: false },
  '22 kW AC': { label: '22 kW 3-Phase AC Charger', unitCost: 64500, isDc: false },
  '30 kW DC': { label: '30 kW Compact DC Fast Charger', unitCost: 575000, isDc: true },
  '60 kW DC': { label: '60 kW Dual-Gun CCS2 DC Tower', unitCost: 985000, isDc: true },
  '120 kW DC': { label: '120 kW Highway Ultra-Fast DC', unitCost: 1840000, isDc: true },
};

export const EvStationsPage: React.FC = () => {
  const { submitEvEnquiry, notify, setPortal, setAdminView } = useStore();

  // Interactive Investment Calculator State
  const [calcCapacity, setCalcCapacity] = useState<string>('60 kW DC');
  const [calcUnits, setCalcUnits] = useState<number>(2);
  const [calcAreaSqft, setCalcAreaSqft] = useState<number>(2500);
  const [calcLocation, setCalcLocation] = useState<'Highway' | 'Metro / Urban' | 'Tier-2 / Town'>(
    'Highway'
  );
  const [calcHasTransformer, setCalcHasTransformer] = useState<'Yes' | 'No'>('Yes');

  const estimate = useMemo(() => {
    const spec = CAPACITY_PRICES[calcCapacity] || CAPACITY_PRICES['60 kW DC'];
    const equipment = spec.unitCost * calcUnits;
    const electricalInfra =
      calcHasTransformer === 'Yes'
        ? (spec.isDc ? 85000 : 22000) * calcUnits
        : (spec.isDc ? 290000 : 75000) + (spec.isDc ? 65000 : 18000) * calcUnits;
    const installation = (spec.isDc ? 45000 : 8500) * calcUnits;
    const civilWork =
      (spec.isDc ? 55000 : 12000) * calcUnits + (calcLocation === 'Highway' ? 40000 : 15000);
    const wiringCabling =
      (spec.isDc ? 42000 : 9500) * calcUnits + Math.min(60000, Math.round(calcAreaSqft * 4));
    const protection = (spec.isDc ? 38000 : 14500) * calcUnits;
    const transport =
      (spec.isDc ? 18000 : 3500) * calcUnits + (calcLocation === 'Tier-2 / Town' ? 12000 : 5000);
    const subtotal =
      equipment +
      electricalInfra +
      installation +
      civilWork +
      wiringCabling +
      protection +
      transport;
    const gst = Math.round(subtotal * 0.18);
    const total = subtotal + gst;
    return {
      equipment,
      electricalInfra,
      installation,
      civilWork,
      wiringCabling,
      protection,
      transport,
      subtotal,
      gst,
      total,
    };
  }, [calcCapacity, calcUnits, calcAreaSqft, calcLocation, calcHasTransformer]);

  // Multi-Step Enquiry Form State
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<EvStationEnquiry | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    alternateMobile: '',
    email: '',
    applicantType: 'Property Owner' as EvStationEnquiry['applicantType'],
    companyName: '',
    businessRegistration: '',
    contactPerson: '',
    designation: '',
    petrolBunkExperience: 'No' as 'Yes' | 'No',
    petrolBunkDetails: '',
    ownershipType: 'Own Property' as EvStationEnquiry['ownershipType'],
    propertyType: 'Highway Property' as EvStationEnquiry['propertyType'],
    areaClassification: 'City' as EvStationEnquiry['areaClassification'],
    totalLandArea: '4000',
    availableArea: '1800',
    areaUnit: 'Square Feet' as EvStationEnquiry['areaUnit'],
    address: '',
    street: '',
    city: '',
    district: '',
    state: 'Tamil Nadu',
    pinCode: '',
    googleMapsUrl: '',
    chargerTypeRequired: 'Both AC and DC' as EvStationEnquiry['chargerTypeRequired'],
    intendedUsage: 'Public Charging' as EvStationEnquiry['intendedUsage'],
    unitsRequired: 2,
    preferredCapacity: '60 kW DC',
    parkingSlots: 6,
    electricalConnection: 'Three-Phase Commercial LT / HT',
    availablePowerCapacity: '',
    threePhaseAvailable: 'Yes' as EvStationEnquiry['threePhaseAvailable'],
    expectedInstallationDate: '2027-03-01',
    estimatedBudget: '₹15,00,000 – ₹25,00,000',
    additionalRequirements: '',
    aadhaarNumber: '',
    panNumber: '',
    hasGst: 'No' as 'Yes' | 'No',
    gstNumber: '',
  });
  const [documents, setDocuments] = useState<EnquiryDocument[]>([]);
  const [docCategory, setDocCategory] = useState<EnquiryDocument['category']>('Property Photo');

  const isCorporateApplicant =
    form.applicantType === 'Company' ||
    form.applicantType === 'Partnership Firm' ||
    form.applicantType === 'Commercial Establishment';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const allowedImageOrDoc = ['image/jpeg', 'image/png', 'application/pdf'];
    const allowedVideo = ['video/mp4', 'video/webm', 'video/quicktime'];
    const newDocs: EnquiryDocument[] = [];

    for (const file of files) {
      const isVideo = allowedVideo.includes(file.type) || /\.(mp4|webm|mov)$/i.test(file.name);
      const isImage = file.type.startsWith('image/') && allowedImageOrDoc.includes(file.type);
      const isAllowed = allowedImageOrDoc.includes(file.type) || isVideo;

      if (!isAllowed) {
        notify(`${file.name}: Only JPG, PNG, PDF, MP4, WebM, or MOV files are supported.`, 'error');
        continue;
      }
      const maxBytes = isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;
      if (file.size > maxBytes) {
        notify(
          `${file.name}: Must be ${isVideo ? '25 MB' : '5 MB'} or less.`,
          'error'
        );
        continue;
      }

      const previewUrl = isImage || isVideo ? URL.createObjectURL(file) : undefined;
      newDocs.push({
        id: `doc-${Date.now().toString().slice(-5)}-${Math.random().toString(36).slice(2, 5)}`,
        name: file.name,
        category: isVideo ? 'Site Video' : docCategory,
        fileType: file.type || (isVideo ? 'video/mp4' : 'application/octet-stream'),
        fileSizeKB: Math.max(12, Math.round(file.size / 1024)),
        uploadedAt: new Date().toISOString().slice(0, 10),
        previewUrl,
      });
    }

    if (newDocs.length > 0) {
      setDocuments((prev) => [...prev, ...newDocs]);
      notify(`Attached ${newDocs.length} file(s) successfully.`);
    }
    e.target.value = '';
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.mobile.trim() || !form.email.trim()) {
      notify('Please complete your personal contact information in Step 1.', 'error');
      setStep(1);
      return;
    }
    if (!form.address.trim() || !form.city.trim() || !form.pinCode.trim()) {
      notify('Please complete the property address, city, and PIN code in Step 2.', 'error');
      setStep(2);
      return;
    }
    const created = submitEvEnquiry({
      ...form,
      gstNumber: form.hasGst === 'Yes' ? form.gstNumber : '',
      documents,
      estimatedCost: estimate.total,
    });
    setSubmittedEnquiry(created);
    const vp = document.getElementById('monitor-screen-viewport');
    vp?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const applyCalculatorToForm = () => {
    setForm((prev) => ({
      ...prev,
      unitsRequired: calcUnits,
      preferredCapacity: calcCapacity,
      chargerTypeRequired: CAPACITY_PRICES[calcCapacity]?.isDc ? 'DC Fast Charger' : 'AC Charger',
      availableArea: String(calcAreaSqft),
      estimatedBudget: formatINR(estimate.total),
    }));
    const el = document.getElementById('ev-enquiry-form');
    el?.scrollIntoView({ behavior: 'smooth' });
    notify('Calculator selection copied into the enquiry form.', 'info');
  };

  return (
    <div>
      {/* 1. Dedicated EV Station Landing Hero */}
      <section className="ff-brand-bar text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 space-y-5 flex flex-col justify-center">
            <p className="text-xs font-semibold text-emerald-200 tracking-wide">
              FutureFusion EV Infrastructure Partnerships · Own, Rental &amp; Apartment Sites
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight tracking-tight">
              Start Your Own EV Charging Station with FutureFusion Marketing
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
              Partner with us to build high-utilization AC and DC fast charging stations on highway
              plots, petrol pumps, apartments, hotels, shopping complexes, commercial yards, or
              leased parking properties across India.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#ev-enquiry-form"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-white text-[#0c2c6b] rounded-lg hover:bg-slate-100 transition-colors shadow-sm"
              >
                <span>Submit EV Station Enquiry</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#investment-calculator"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-white/35 text-white rounded-lg hover:bg-white/10 transition-colors"
              >
                <Calculator className="w-4 h-4" />
                <span>Estimate Investment</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[240px] rounded-xl overflow-hidden border border-white/20 shadow-lg">
              <MediaImage
                src="heroEvHub"
                alt="Commercial EV Fast Charging Station Setup"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Partnership Models & 4-Step Installation Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12 border-b border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl border border-slate-200 bg-white space-y-2">
            <Building2 className="w-5 h-5 text-[#1543a8]" />
            <h2 className="text-base font-bold text-slate-900">Own Property Partnership</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Full turnkey ownership for highway plazas, petrol pumps, resorts, and commercial land
              owners seeking recurring EV charging revenue.
            </p>
          </div>
          <div className="p-6 rounded-xl border border-slate-200 bg-white space-y-2">
            <FileText className="w-5 h-5 text-[#0d9488]" />
            <h2 className="text-base font-bold text-slate-900">Rental &amp; Leased Properties</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Operate EV charging bays on rented or leased commercial parking spaces with structured
              landlord NOC and load-sanction guidance.
            </p>
          </div>
          <div className="p-6 rounded-xl border border-slate-200 bg-white space-y-2">
            <CheckCircle2 className="w-5 h-5 text-[#059669]" />
            <h2 className="text-base font-bold text-slate-900">End-to-End Commissioning</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Electrical load survey, Type-B switchgear, civil plinths, OCPP billing setup, and
              preventive maintenance under one accountable team.
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-5">4-Step Station Deployment Process</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              ['01. Enquiry & Property Review', 'Submit site location, land area, and charger requirement online.'],
              ['02. Technical Site Inspection', 'Our engineer inspects 3-phase power load, transformer capacity, and bay layout.'],
              ['03. Feasibility & Quotation', 'Receive an itemized commercial quotation covering hardware, electrical, and civil work.'],
              ['04. Installation & Go-Live', 'Delivery, civil foundation, switchgear commissioning, and operator handover.'],
            ].map(([title, desc]) => (
              <div key={title} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive Estimated Investment Calculator (§5.6) */}
      <section id="investment-calculator" className="bg-slate-50 border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              EV Charging Station Estimated Investment Calculator
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Configure charger capacity, unit count, and site electrical readiness to view an
              itemized indicative project budget in INR.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 p-6 rounded-xl bg-white border border-slate-200 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Charger Capacity &amp; Type
                </label>
                <select
                  value={calcCapacity}
                  onChange={(e) => setCalcCapacity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {Object.entries(CAPACITY_PRICES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label} ({formatINR(v.unitCost)} / unit)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>Number of Charging Units</span>
                  <span className="font-mono tabular-nums text-[#1543a8]">{calcUnits} Unit(s)</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={calcUnits}
                  onChange={(e) => setCalcUnits(Number(e.target.value))}
                  className="w-full accent-[#1543a8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Available Area (Sq. Ft.)
                  </label>
                  <input
                    type="number"
                    min={200}
                    step={100}
                    value={calcAreaSqft}
                    onChange={(e) => setCalcAreaSqft(Math.max(200, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Installation Location
                  </label>
                  <select
                    value={calcLocation}
                    onChange={(e) =>
                      setCalcLocation(e.target.value as 'Highway' | 'Metro / Urban' | 'Tier-2 / Town')
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Highway">Highway Corridor</option>
                    <option value="Metro / Urban">Metro / Urban Hub</option>
                    <option value="Tier-2 / Town">Tier-2 / Town</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Existing 3-Phase / Transformer Infrastructure Available?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Yes', 'No'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setCalcHasTransformer(opt)}
                      className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                        calcHasTransformer === opt
                          ? 'bg-[#f0f7ff] border-[#1543a8] text-[#0c2c6b]'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {opt === 'Yes' ? 'Yes, Existing Supply' : 'No, New Sanction Needed'}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={applyCalculatorToForm}
                className="w-full py-2.5 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] transition-colors cursor-pointer"
              >
                Use This Configuration in Enquiry Form
              </button>
            </div>

            <div className="lg:col-span-7 p-6 rounded-xl bg-white border border-slate-200 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs font-medium text-slate-500">Indicative Project Investment</p>
                  <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                    {formatINR(estimate.total)}
                  </p>
                </div>
                <p className="text-xs font-mono text-slate-500">
                  {calcUnits} × {calcCapacity} · {calcLocation}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-xs">
                {[
                  ['1. EV Charger Equipment Cost', estimate.equipment],
                  ['2. Electrical Infrastructure Cost', estimate.electricalInfra],
                  ['3. Installation & Commissioning', estimate.installation],
                  ['4. Civil Foundation & Markings', estimate.civilWork],
                  ['5. Armored Wiring & Cabling', estimate.wiringCabling],
                  ['6. Switchgear & Protection Equipment', estimate.protection],
                  ['7. Freight & Transportation', estimate.transport],
                  ['8. Applicable GST (18%)', estimate.gst],
                ].map(([label, val]) => (
                  <div
                    key={label as string}
                    className="flex justify-between py-1.5 border-b border-slate-100"
                  >
                    <span className="text-slate-600">{label}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {formatINR(val as number)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <p>
                  Displayed investment is indicative and subject to site inspection, equipment
                  selection, electrical requirements and final commercial approval.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Multi-Step EV Station Enquiry Form (§5.2–§5.5 & §5.7) */}
      <section id="ev-enquiry-form" className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
        {submittedEnquiry ? (
          <div className="p-8 rounded-xl border border-emerald-200 bg-emerald-50 space-y-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-mono font-semibold text-emerald-800">
                  Enquiry ID: {submittedEnquiry.id} · Status: New Enquiry
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  EV Charging Station Enquiry Submitted
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Thank you for your interest in FutureFusion Marketing EV Charging Solutions. Our
                  team will review your enquiry and contact you.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-white border border-emerald-200 text-xs">
              <div>
                <span className="text-slate-500 block">Applicant &amp; Fuel Exp.</span>
                <span className="font-semibold text-slate-900">
                  {submittedEnquiry.fullName} · Petrol Bunk Exp: {submittedEnquiry.petrolBunkExperience}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Location &amp; Area Type</span>
                <span className="font-semibold text-slate-900">
                  {submittedEnquiry.city}, {submittedEnquiry.state} – {submittedEnquiry.pinCode} ({submittedEnquiry.areaClassification})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Property &amp; Requirement</span>
                <span className="font-semibold text-slate-900">
                  {submittedEnquiry.unitsRequired} × {submittedEnquiry.preferredCapacity} · {submittedEnquiry.propertyType}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Media &amp; KYC Files</span>
                <span className="font-semibold text-slate-900 font-mono">
                  {submittedEnquiry.documents.length} file(s) attached
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setPortal('admin');
                  setAdminView('enquiries');
                  const vp = document.getElementById('monitor-screen-viewport');
                  vp?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 text-xs font-semibold ff-brand-gradient text-white rounded-lg hover:opacity-95 cursor-pointer"
              >
                Review Live in Admin Website
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedEnquiry(null);
                  setStep(1);
                }}
                className="px-4 py-2 text-xs font-semibold border border-slate-300 bg-white text-slate-800 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Submit Another Enquiry
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Apply for an EV Charging Station
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Complete the 4-step feasibility form below. Enquiries sync directly to our Admin
                Verification Team.
              </p>
            </div>

            {/* Stepper */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { num: 1, label: '1. Applicant & Experience' },
                { num: 2, label: '2. Property & Area' },
                { num: 3, label: '3. Charger Units & Power' },
                { num: 4, label: '4. Videos, Photos & KYC' },
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
                  className={`py-2.5 px-3 text-xs font-semibold rounded-lg border text-left transition-colors cursor-pointer ${
                    step === s.num
                      ? 'ff-brand-gradient text-white border-transparent shadow-sm'
                      : step > s.num
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSubmitForm}
              className="p-6 sm:p-8 ff-card space-y-6"
            >
              {step === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <h3 className="text-base font-bold text-slate-900">Personal &amp; Applicant Information</h3>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="e.g. Rajesh Kannan"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Applicant Type *</label>
                    <select
                      value={form.applicantType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          applicantType: e.target.value as EvStationEnquiry['applicantType'],
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {[
                        'Individual',
                        'Company',
                        'Partnership Firm',
                        'Property Owner',
                        'Investor',
                        'Commercial Establishment',
                      ].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Alternate Mobile (Optional)
                    </label>
                    <input
                      type="tel"
                      value={form.alternateMobile}
                      onChange={(e) => setForm({ ...form, alternateMobile: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.in"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>

                  {isCorporateApplicant && (
                    <>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Company / Firm Name
                        </label>
                        <input
                          type="text"
                          value={form.companyName}
                          onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          GSTIN / Business Registration (Optional)
                        </label>
                        <input
                          type="text"
                          value={form.businessRegistration}
                          onChange={(e) =>
                            setForm({ ...form, businessRegistration: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Contact Person
                        </label>
                        <input
                          type="text"
                          value={form.contactPerson}
                          onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Designation
                        </label>
                        <input
                          type="text"
                          value={form.designation}
                          onChange={(e) => setForm({ ...form, designation: e.target.value })}
                          placeholder="Director / Partner / Operations Manager"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </>
                  )}

                  <div className="sm:col-span-2 pt-2 border-t border-slate-100 space-y-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                        Previous Petrol Bunk / Fuel Station Experience? *
                      </label>
                      <div className="grid grid-cols-2 gap-3 max-w-md">
                        {(['Yes', 'No'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setForm({ ...form, petrolBunkExperience: opt })}
                            className={`py-2 px-3 text-xs font-semibold rounded-lg border cursor-pointer ${
                              form.petrolBunkExperience === opt
                                ? 'bg-[#f0f7ff] border-[#1543a8] text-[#0c2c6b]'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {opt === 'Yes' ? 'Yes, I Have Experience' : 'No Prior Experience'}
                          </button>
                        ))}
                      </div>
                    </div>
                    {form.petrolBunkExperience === 'Yes' && (
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Experience Details (Years, Brand / Highway / Location)
                        </label>
                        <input
                          type="text"
                          value={form.petrolBunkDetails}
                          onChange={(e) => setForm({ ...form, petrolBunkDetails: e.target.value })}
                          placeholder="e.g. 6 years operating IOCL petrol bunk on NH-44, Salem"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <h3 className="text-base font-bold text-slate-900">Property &amp; Location Details</h3>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Property Ownership Type *
                    </label>
                    <select
                      value={form.ownershipType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          ownershipType: e.target.value as EvStationEnquiry['ownershipType'],
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {[
                        'Own Property',
                        'Rental Property',
                        'Leased Property',
                        'Company-Owned Property',
                      ].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Property Type *
                    </label>
                    <select
                      value={form.propertyType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          propertyType: e.target.value as EvStationEnquiry['propertyType'],
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {[
                        'Commercial Land',
                        'Apartment / Complex',
                        'Residential Property',
                        'Highway Property',
                        'Petrol Pump',
                        'Shopping Complex',
                        'Hotel / Restaurant',
                        'Parking Area',
                        'Industrial Property',
                        'Other',
                      ].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Location Area Classification (City / Town / Village) *
                    </label>
                    <div className="grid grid-cols-3 gap-3 max-w-lg">
                      {(['City', 'Town', 'Village'] as const).map((area) => (
                        <button
                          key={area}
                          type="button"
                          onClick={() => setForm({ ...form, areaClassification: area })}
                          className={`py-2 px-3 text-xs font-semibold rounded-lg border cursor-pointer ${
                            form.areaClassification === area
                              ? 'bg-[#f0f7ff] border-[#1543a8] text-[#0c2c6b]'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Total Land Area
                      </label>
                      <input
                        type="text"
                        value={form.totalLandArea}
                        onChange={(e) => setForm({ ...form, totalLandArea: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Available Area
                      </label>
                      <input
                        type="text"
                        value={form.availableArea}
                        onChange={(e) => setForm({ ...form, availableArea: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Unit</label>
                      <select
                        value={form.areaUnit}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            areaUnit: e.target.value as EvStationEnquiry['areaUnit'],
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="Square Feet">Square Feet</option>
                        <option value="Square Metres">Square Metres</option>
                        <option value="Acres">Acres</option>
                      </select>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Property Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Plot / Survey No., Highway or Building Name"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Street / Corridor"
                    value={form.street}
                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Village / Town / City *"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="District *"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <select
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="6-Digit PIN Code *"
                    value={form.pinCode}
                    onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                  <input
                    type="url"
                    placeholder="Google Maps Location URL (Optional)"
                    value={form.googleMapsUrl}
                    onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <h3 className="text-base font-bold text-slate-900">
                      EV Charging Station &amp; Electrical Requirements
                    </h3>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Type of Charging Station
                    </label>
                    <select
                      value={form.chargerTypeRequired}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          chargerTypeRequired: e.target
                            .value as EvStationEnquiry['chargerTypeRequired'],
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="AC Charger">AC Charger</option>
                      <option value="DC Fast Charger">DC Fast Charger</option>
                      <option value="Both AC and DC">Both AC and DC</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Intended Usage
                    </label>
                    <select
                      value={form.intendedUsage}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          intendedUsage: e.target.value as EvStationEnquiry['intendedUsage'],
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {[
                        'Public Charging',
                        'Commercial Charging',
                        'Private Charging',
                        'Fleet Charging',
                        'Highway Charging',
                      ].map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Number of Charging Units
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={form.unitsRequired}
                      onChange={(e) => setForm({ ...form, unitsRequired: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Preferred Charger Capacity
                    </label>
                    <input
                      type="text"
                      value={form.preferredCapacity}
                      onChange={(e) => setForm({ ...form, preferredCapacity: e.target.value })}
                      placeholder="e.g. 60 kW DC + 22 kW AC"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Parking Slots Available
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={form.parkingSlots}
                      onChange={(e) => setForm({ ...form, parkingSlots: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Three-Phase Connection Available?
                    </label>
                    <select
                      value={form.threePhaseAvailable}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          threePhaseAvailable: e.target
                            .value as EvStationEnquiry['threePhaseAvailable'],
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                      <option value="Unknown">Unknown</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Available Electrical Connection / Power (kW / kVA)
                    </label>
                    <input
                      type="text"
                      value={form.availablePowerCapacity}
                      onChange={(e) =>
                        setForm({ ...form, availablePowerCapacity: e.target.value })
                      }
                      placeholder="e.g. 100 kVA Transformer"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Expected Installation Date
                    </label>
                    <input
                      type="date"
                      value={form.expectedInstallationDate}
                      onChange={(e) =>
                        setForm({ ...form, expectedInstallationDate: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Estimated Budget
                    </label>
                    <input
                      type="text"
                      value={form.estimatedBudget}
                      onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Additional Requirements
                    </label>
                    <textarea
                      rows={3}
                      value={form.additionalRequirements}
                      onChange={(e) =>
                        setForm({ ...form, additionalRequirements: e.target.value })
                      }
                      placeholder="Solar canopy, fleet billing RFID, signage, or lease NOC support..."
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Site Photos, Site Videos &amp; KYC / GST Verification
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Enter your identity &amp; tax details and upload site photos, walkthrough
                      videos (MP4/WebM/MOV · Max 25 MB), and supporting documents (JPG/PNG/PDF · Max 5 MB).
                    </p>
                  </div>

                  {/* KYC & GST Identification Numbers */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Aadhaar Card Number
                      </label>
                      <input
                        type="text"
                        value={form.aadhaarNumber}
                        onChange={(e) => setForm({ ...form, aadhaarNumber: e.target.value })}
                        placeholder="XXXX XXXX 1234"
                        maxLength={14}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        PAN Card Number
                      </label>
                      <input
                        type="text"
                        value={form.panNumber}
                        onChange={(e) =>
                          setForm({ ...form, panNumber: e.target.value.toUpperCase() })
                        }
                        placeholder="ABCDE1234F"
                        maxLength={10}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                        GST Registered?
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['Yes', 'No'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setForm({ ...form, hasGst: opt })}
                            className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                              form.hasGst === opt
                                ? 'bg-[#f0f7ff] border-[#1543a8] text-[#0c2c6b]'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {opt === 'Yes' ? 'Yes, GST Registered' : 'No GST'}
                          </button>
                        ))}
                      </div>
                    </div>
                    {form.hasGst === 'Yes' && (
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          GSTIN Number
                        </label>
                        <input
                          type="text"
                          value={form.gstNumber}
                          onChange={(e) =>
                            setForm({ ...form, gstNumber: e.target.value.toUpperCase() })
                          }
                          placeholder="33ABCDE1234F1Z5"
                          maxLength={15}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono uppercase"
                        />
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#f0f7ff] border border-[#0284c7]/25 flex items-start gap-2.5 text-xs text-[#0c2c6b]">
                    <ShieldCheck className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
                    <p>
                      Uploaded site photos, walkthrough videos, Aadhaar, PAN, GST, and registration
                      proofs are used strictly for authorized EV station site feasibility and KYC
                      verification inside the FutureFusion Admin Portal.
                    </p>
                  </div>

                  {/* Upload Controls */}
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={docCategory}
                      onChange={(e) =>
                        setDocCategory(e.target.value as EnquiryDocument['category'])
                      }
                      className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Property Photo">Property Photo (JPG/PNG)</option>
                      <option value="Site Image">Site Image (JPG/PNG)</option>
                      <option value="Site Video">Site Walkthrough Video (MP4/WebM/MOV)</option>
                      <option value="Aadhaar Card">Aadhaar Card Copy</option>
                      <option value="PAN Card">PAN Card Copy</option>
                      <option value="GST Certificate">GST Certificate</option>
                      <option value="Business Registration">Business Registration Proof</option>
                      <option value="Ownership / Lease Proof">Ownership / Lease Proof</option>
                      <option value="Site Layout">Site Layout / Drawing</option>
                      <option value="Location Document">Location Document</option>
                    </select>

                    <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold ff-brand-gradient text-white rounded-lg hover:opacity-95 cursor-pointer shadow-sm">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo / Video / KYC Doc</span>
                      <input
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.pdf,.mp4,.webm,.mov"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Uploaded Files & Inline Previews */}
                  {documents.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {documents.map((doc) => {
                        const isVideo =
                          doc.category === 'Site Video' || doc.fileType.startsWith('video/');
                        const isImage = doc.fileType.startsWith('image/');
                        return (
                          <div
                            key={doc.id}
                            className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5 text-xs"
                          >
                            {isVideo && doc.previewUrl && (
                              <video
                                src={doc.previewUrl}
                                controls
                                className="w-full max-h-44 rounded-lg bg-slate-900"
                              />
                            )}
                            {isImage && doc.previewUrl && (
                              <img
                                src={doc.previewUrl}
                                alt={doc.name}
                                className="w-full h-36 object-cover rounded-lg border border-slate-200 bg-white"
                              />
                            )}
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 min-w-0">
                                {isVideo ? (
                                  <Film className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
                                ) : isImage ? (
                                  <ImageIcon className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
                                ) : (
                                  <FileText className="w-4 h-4 text-[#1543a8] shrink-0 mt-0.5" />
                                )}
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-900 truncate">{doc.name}</p>
                                  <p className="text-slate-500 font-mono">
                                    {doc.category} ·{' '}
                                    {doc.fileSizeKB >= 1024
                                      ? `${(doc.fileSizeKB / 1024).toFixed(1)} MB`
                                      : `${doc.fileSizeKB} KB`}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (doc.previewUrl) URL.revokeObjectURL(doc.previewUrl);
                                  setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
                                }}
                                className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                                aria-label="Remove file"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
                  className="px-4 py-2 text-xs font-semibold border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Previous Step
                </button>

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                    className="px-5 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] transition-colors cursor-pointer"
                  >
                    Continue to Step {step + 1}
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm font-semibold ff-brand-gradient text-white rounded-lg hover:opacity-95 shadow-sm cursor-pointer"
                  >
                    Submit EV Station Enquiry
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </section>
    </div>
  );
};
