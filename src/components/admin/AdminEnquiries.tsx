import React, { useState } from 'react';
import {
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ALL_ENQUIRY_STATUSES } from '../../data/seedData';
import { EnquiryFollowUp, EnquiryStatus, EvStationEnquiry } from '../../types';
import { downloadCSV, formatDate, formatINR } from '../../utils/format';

const STAFF_OPTIONS = [
  'Unassigned',
  'Pradeep Kumar (Senior EV Consultant)',
  'Divya Krishnan (Sales Executive)',
  'Arun Prakash (Infrastructure Engineer)',
  'Vikram Nair (Super Admin)',
];

export const AdminEnquiries: React.FC = () => {
  const { enquiries, currentAdmin, updateEnquiryRecord, saveEnquiryQuotation, notify } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = enquiries.find((e) => e.id === selectedId) || null;

  const [followUpStatus, setFollowUpStatus] = useState<EnquiryStatus>('Contacted');
  const [followUpChannel, setFollowUpChannel] =
    useState<EnquiryFollowUp['channel']>('Phone Call');
  const [assignedStaff, setAssignedStaff] = useState<string>(STAFF_OPTIONS[1]);
  const [remarks, setRemarks] = useState('');
  const [nextDate, setNextDate] = useState('2027-01-05');

  // Quotation form
  const [showQuoteBuilder, setShowQuoteBuilder] = useState(false);
  const [quote, setQuote] = useState({
    equipmentCost: 985000,
    electricalInfraCost: 120000,
    installationCost: 55000,
    civilWorkCost: 65000,
    cablingAndProtectionCost: 75000,
    transportCost: 25000,
    notes: 'Includes charger supply, Type-B switchgear, civil foundation, and on-site commissioning.',
    validUntil: '2027-01-31',
  });

  const openEnquiry = (enq: EvStationEnquiry) => {
    setSelectedId(enq.id);
    setFollowUpStatus(enq.status);
    setAssignedStaff(enq.assignedStaff);
    setRemarks('');
    setShowQuoteBuilder(false);
    if (enq.quotation) {
      setQuote({
        equipmentCost: enq.quotation.equipmentCost,
        electricalInfraCost: enq.quotation.electricalInfraCost,
        installationCost: enq.quotation.installationCost,
        civilWorkCost: enq.quotation.civilWorkCost,
        cablingAndProtectionCost: enq.quotation.cablingAndProtectionCost,
        transportCost: enq.quotation.transportCost,
        notes: enq.quotation.notes,
        validUntil: enq.quotation.validUntil,
      });
    }
  };

  const filtered = enquiries.filter((e) => {
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return `${e.id} ${e.fullName} ${e.companyName || ''} ${e.city} ${e.state} ${e.propertyType}`
        .toLowerCase()
        .includes(q);
    }
    return true;
  });

  const handleExport = () => {
    downloadCSV(
      'futurefusion-ev-enquiries.csv',
      [
        'Enquiry ID',
        'Date',
        'Customer Name',
        'Mobile',
        'Email',
        'Applicant Type',
        'Ownership',
        'Property Type',
        'City',
        'Area Type',
        'State',
        'PIN Code',
        'Available Area',
        'Petrol Bunk Experience',
        'Aadhaar No.',
        'PAN No.',
        'GSTIN',
        'Units',
        'Capacity',
        'Assigned Staff',
        'Status',
        'Estimated Cost (INR)',
      ],
      filtered.map((e) => [
        e.id,
        e.submittedDate,
        e.fullName,
        e.mobile,
        e.email,
        e.applicantType,
        e.ownershipType,
        e.propertyType,
        e.city,
        e.areaClassification,
        e.state,
        e.pinCode,
        `${e.availableArea} ${e.areaUnit}`,
        e.petrolBunkExperience === 'Yes' ? `Yes (${e.petrolBunkDetails || 'Details provided'})` : 'No',
        e.aadhaarNumber || '',
        e.panNumber || '',
        e.hasGst === 'Yes' ? e.gstNumber || 'Yes' : 'No',
        e.unitsRequired,
        e.preferredCapacity,
        e.assignedStaff,
        e.status,
        e.estimatedCost || '',
      ])
    );
    notify('Exported EV station enquiries CSV.', 'info');
  };

  const quoteSubtotal =
    quote.equipmentCost +
    quote.electricalInfraCost +
    quote.installationCost +
    quote.civilWorkCost +
    quote.cablingAndProtectionCost +
    quote.transportCost;
  const quoteGst = Math.round(quoteSubtotal * 0.18);
  const quoteTotal = quoteSubtotal + quoteGst;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            EV Charging Station Enquiries ({enquiries.length})
          </h2>
          <p className="text-xs text-slate-500">
            Verify site feasibility, assign sales executives, schedule inspections, log follow-ups, and issue commercial quotations.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 bg-white text-slate-800 rounded-lg hover:bg-slate-50 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Enquiry ID, Applicant, City, Property..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All 16 Pipeline Statuses</option>
          {ALL_ENQUIRY_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Enquiries Table */}
      <div className="ff-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="ff-table-head text-left">
              <th className="py-3 px-4 font-semibold">Enquiry ID / Date</th>
              <th className="py-3 px-4 font-semibold">Applicant</th>
              <th className="py-3 px-4 font-semibold">Property &amp; Location</th>
              <th className="py-3 px-4 font-semibold">Requirement</th>
              <th className="py-3 px-4 font-semibold">Assigned Staff</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((enq) => (
              <tr key={enq.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono">
                  <p className="font-semibold text-slate-900">{enq.id}</p>
                  <p className="text-slate-500">{formatDate(enq.submittedDate)}</p>
                </td>
                <td className="py-3 px-4">
                  <p className="font-semibold text-slate-900">{enq.fullName}</p>
                  <p className="text-slate-500">
                    {enq.applicantType} · {enq.mobile}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Petrol Bunk Exp:{' '}
                    <span className={enq.petrolBunkExperience === 'Yes' ? 'text-[#059669] font-semibold' : ''}>
                      {enq.petrolBunkExperience}
                    </span>
                  </p>
                </td>
                <td className="py-3 px-4 text-slate-700">
                  <p className="font-medium text-slate-900">
                    {enq.propertyType} ({enq.ownershipType})
                  </p>
                  <p className="text-slate-500">
                    {enq.city} ({enq.areaClassification}), {enq.state} – {enq.pinCode} · {enq.availableArea} {enq.areaUnit}
                  </p>
                </td>
                <td className="py-3 px-4 text-slate-700">
                  <p className="font-medium text-slate-900">
                    {enq.unitsRequired} unit(s) · {enq.chargerTypeRequired}
                  </p>
                  <p className="text-slate-500 truncate max-w-[180px]">{enq.preferredCapacity}</p>
                </td>
                <td className="py-3 px-4 text-slate-600">{enq.assignedStaff}</td>
                <td className="py-3 px-4">
                  <span
                    className={`font-semibold ${
                      enq.status === 'New'
                        ? 'text-[#1543a8]'
                        : enq.status === 'Approved' || enq.status === 'Converted to Project'
                        ? 'text-emerald-700'
                        : enq.status === 'Rejected'
                        ? 'text-rose-700'
                        : 'text-slate-800'
                    }`}
                  >
                    {enq.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => openEnquiry(enq)}
                    className="text-[#1543a8] hover:text-[#0d9488] font-semibold cursor-pointer transition-colors"
                  >
                    Verify &amp; Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Full Enquiry Verification, Follow-Up & Quotation Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-slate-200 max-w-4xl w-full p-6 space-y-6 shadow-xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-mono text-[#1543a8] font-semibold">
                  {selected.id} · Submitted {formatDate(selected.submittedDate)} · {selected.status}
                </p>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {selected.fullName}
                  {selected.companyName ? ` — ${selected.companyName}` : ''}
                </h3>
                <p className="text-xs text-slate-500">
                  {selected.applicantType} · {selected.propertyType} · {selected.city} ({selected.areaClassification}),{' '}
                  {selected.district}, {selected.state} – {selected.pinCode}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${selected.mobile}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call
                </a>
                <button
                  type="button"
                  onClick={() =>
                    notify(`WhatsApp acknowledgement queued for +91 ${selected.mobile}.`, 'info')
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-emerald-300 rounded-lg text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => notify(`Email sent to ${selected.email}.`, 'info')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Site & Technical Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-bold text-slate-900">Contact &amp; Experience</p>
                <p>Mobile: +91 {selected.mobile}</p>
                {selected.alternateMobile && <p>Alt: +91 {selected.alternateMobile}</p>}
                <p className="break-all">Email: {selected.email}</p>
                <p className="pt-1 border-t border-slate-200">
                  Petrol Bunk Exp:{' '}
                  <strong className={selected.petrolBunkExperience === 'Yes' ? 'text-[#059669]' : 'text-slate-700'}>
                    {selected.petrolBunkExperience}
                  </strong>
                </p>
                {selected.petrolBunkExperience === 'Yes' && selected.petrolBunkDetails && (
                  <p className="text-slate-600">{selected.petrolBunkDetails}</p>
                )}
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-bold text-slate-900">Property &amp; Area</p>
                <p>Ownership: {selected.ownershipType}</p>
                <p>Type: {selected.propertyType}</p>
                <p>Area Class: <strong>{selected.areaClassification}</strong></p>
                <p>
                  Land: {selected.totalLandArea} / Avail: {selected.availableArea}{' '}
                  {selected.areaUnit}
                </p>
                <p>PIN Code: <span className="font-mono font-semibold">{selected.pinCode}</span></p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-bold text-slate-900">Electrical &amp; Charger Spec</p>
                <p>
                  <strong>{selected.unitsRequired}</strong> × {selected.preferredCapacity}
                </p>
                <p>Usage: {selected.intendedUsage}</p>
                <p>3-Phase Available: {selected.threePhaseAvailable}</p>
                <p>Power: {selected.availablePowerCapacity || selected.electricalConnection}</p>
                <p>Budget: {selected.estimatedBudget}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#f0f7ff] border border-[#0284c7]/25 space-y-1.5">
                <p className="font-bold text-[#0c2c6b] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0d9488]" />
                  <span>KYC &amp; Tax Verification</span>
                </p>
                <p>
                  Aadhaar:{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {selected.aadhaarNumber || 'Not provided'}
                  </span>
                </p>
                <p>
                  PAN:{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {selected.panNumber || 'Not provided'}
                  </span>
                </p>
                <p>
                  GST:{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {selected.hasGst === 'Yes' ? selected.gstNumber || 'Registered' : 'Not registered'}
                  </span>
                </p>
                {selected.businessRegistration && (
                  <p className="font-mono text-[11px] text-slate-700">
                    Reg: {selected.businessRegistration}
                  </p>
                )}
              </div>
            </div>

            {/* Uploaded Site Photos, Videos & KYC Documents */}
            <div className="space-y-2.5 text-xs">
              <p className="font-bold text-slate-900">
                Uploaded Site Photos, Videos &amp; Documents ({selected.documents.length})
              </p>
              {selected.documents.length === 0 ? (
                <p className="text-slate-500">No media or KYC documents uploaded with this enquiry yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {selected.documents.map((doc) => {
                    const isVideo =
                      doc.category === 'Site Video' || doc.fileType.startsWith('video/');
                    const isImage = doc.fileType.startsWith('image/');
                    return (
                      <div
                        key={doc.id}
                        className="p-3 border border-slate-200 rounded-xl bg-slate-50 space-y-2"
                      >
                        {isVideo && doc.previewUrl && (
                          <video
                            src={doc.previewUrl}
                            controls
                            className="w-full max-h-40 rounded-lg bg-slate-900"
                          />
                        )}
                        {isImage && doc.previewUrl && (
                          <img
                            src={doc.previewUrl}
                            alt={doc.name}
                            className="w-full h-32 object-cover rounded-lg border border-slate-200 bg-white"
                          />
                        )}
                        <div className="flex items-start gap-2">
                          {isVideo ? (
                            <Film className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
                          ) : isImage ? (
                            <ImageIcon className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
                          ) : (
                            <FileText className="w-4 h-4 text-[#1543a8] shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{doc.name}</p>
                            <p className="text-slate-500 font-mono text-[11px]">
                              {doc.category} ·{' '}
                              {doc.fileSizeKB >= 1024
                                ? `${(doc.fileSizeKB / 1024).toFixed(1)} MB`
                                : `${doc.fileSizeKB} KB`}
                            </p>
                            {isVideo && !doc.previewUrl && (
                              <p className="text-[11px] text-[#0284c7] mt-0.5">
                                Demo video metadata attached
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Status Update & Follow-up Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateEnquiryRecord({
                  enquiryId: selected.id,
                  status: followUpStatus,
                  assignedStaff,
                  followUp: remarks.trim()
                    ? {
                        staff: currentAdmin.name,
                        channel: followUpChannel,
                        statusAfter: followUpStatus,
                        remarks: remarks.trim(),
                        nextFollowUpDate: nextDate || undefined,
                      }
                    : undefined,
                });
                setRemarks('');
              }}
              className="p-4 border border-slate-200 rounded-xl space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-900">Update Verification Status &amp; Log Follow-Up</p>
                <button
                  type="button"
                  onClick={() => setShowQuoteBuilder((v) => !v)}
                  className="text-[#1543a8] hover:text-[#0d9488] font-semibold cursor-pointer"
                >
                  {showQuoteBuilder ? 'Hide Quotation Builder' : 'Prepare / Send Quotation'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Pipeline Status</label>
                  <select
                    value={followUpStatus}
                    onChange={(e) => setFollowUpStatus(e.target.value as EnquiryStatus)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    {ALL_ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Assigned Staff</label>
                  <select
                    value={assignedStaff}
                    onChange={(e) => setAssignedStaff(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    {STAFF_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Channel</label>
                  <select
                    value={followUpChannel}
                    onChange={(e) =>
                      setFollowUpChannel(e.target.value as EnquiryFollowUp['channel'])
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Phone Call">Phone Call</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                    <option value="Site Visit">Site Visit</option>
                    <option value="Internal Note">Internal Note</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">
                    Verification / Follow-Up Remarks
                  </label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Record transformer load check, customer call summary, or inspection outcome..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Next Follow-Up</label>
                  <input
                    type="date"
                    value={nextDate}
                    onChange={(e) => setNextDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] transition-colors cursor-pointer"
                >
                  Save Status &amp; Follow-Up
                </button>
              </div>
            </form>

            {/* Commercial Quotation Builder */}
            {showQuoteBuilder && (
              <div className="p-5 rounded-xl bg-[#f0f7ff] border border-[#0284c7]/25 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-900">Commercial EV Station Quotation Builder</p>
                  <span className="font-mono font-bold text-[#0c2c6b] text-sm">
                    Grand Total (incl. 18% GST): {formatINR(quoteTotal)}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    ['equipmentCost', 'Charger Equipment (INR)'],
                    ['electricalInfraCost', 'Electrical Infra (INR)'],
                    ['installationCost', 'Installation (INR)'],
                    ['civilWorkCost', 'Civil Foundation (INR)'],
                    ['cablingAndProtectionCost', 'Cabling & Protection'],
                    ['transportCost', 'Transport (INR)'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className="font-semibold text-slate-700 block mb-1">{label}</label>
                      <input
                        type="number"
                        value={quote[key as keyof typeof quote] as number}
                        onChange={(e) =>
                          setQuote({ ...quote, [key]: Number(e.target.value) })
                        }
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-mono"
                      />
                    </div>
                  ))}
                  <div className="col-span-2 sm:col-span-3">
                    <label className="font-semibold text-slate-700 block mb-1">Scope &amp; Commercial Notes</label>
                    <input
                      type="text"
                      value={quote.notes}
                      onChange={(e) => setQuote({ ...quote, notes: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      saveEnquiryQuotation(selected.id, {
                        ...quote,
                        gstAmount: quoteGst,
                        totalEstimatedCost: quoteTotal,
                        preparedBy: currentAdmin.name,
                        sentToCustomer: false,
                      })
                    }
                    className="px-4 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Save Draft Quotation
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      saveEnquiryQuotation(selected.id, {
                        ...quote,
                        gstAmount: quoteGst,
                        totalEstimatedCost: quoteTotal,
                        preparedBy: currentAdmin.name,
                        sentToCustomer: true,
                      });
                      setShowQuoteBuilder(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold ff-brand-gradient text-white rounded-lg hover:opacity-95 shadow-sm cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Quotation to Customer</span>
                  </button>
                </div>
              </div>
            )}

            {/* Existing Follow-Up History */}
            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-900">
                Communication &amp; Verification Log ({selected.followUps.length})
              </p>
              {selected.followUps.length === 0 ? (
                <p className="text-slate-500">No follow-ups logged yet.</p>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {selected.followUps.map((f) => (
                    <div key={f.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {f.channel} → {f.statusAfter}{' '}
                          <span className="font-normal text-slate-500">by {f.staff}</span>
                        </p>
                        <p className="text-slate-600 mt-0.5">{f.remarks}</p>
                      </div>
                      <div className="font-mono text-slate-500 shrink-0 sm:text-right">
                        <p>{formatDate(f.date)}</p>
                        {f.nextFollowUpDate && <p>Next: {formatDate(f.nextFollowUpDate)}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
