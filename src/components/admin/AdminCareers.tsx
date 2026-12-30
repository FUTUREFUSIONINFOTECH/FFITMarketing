import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Download,
  FileText,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ALL_CAREER_STATUSES, CAREERS_HR_EMAIL } from '../../data/seedData';
import {
  CareerApplication,
  CareerApplicationStatus,
  CareerEmailStatus,
  JobDepartment,
  JobVacancy,
} from '../../types';
import { downloadCSV, formatDate } from '../../utils/format';
import {
  buildCareerMailtoHref,
  downloadResumeAttachment,
  formatFileSize,
} from '../../utils/careerHelpers';

const EMPTY_VACANCY: Omit<JobVacancy, 'id' | 'postedDate'> = {
  title: '',
  department: 'Marketing',
  location: '',
  employmentType: 'Full-Time',
  experienceRequired: '1 – 3 Years',
  summary: '',
  active: true,
};

function statusTone(status: CareerApplicationStatus): string {
  switch (status) {
    case 'New':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'Shortlisted':
    case 'Interview Scheduled':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'Hired':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Rejected':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200';
  }
}

function emailTone(status: CareerEmailStatus): { label: string; cls: string } {
  if (status === 'sent') {
    return { label: 'Emailed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  if (status === 'failed') {
    return { label: 'Email Failed', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
  return { label: 'SMTP Pending', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
}

export const AdminCareers: React.FC = () => {
  const {
    careerApplications,
    jobVacancies,
    updateCareerApplication,
    deleteCareerApplication,
    saveJobVacancy,
    deleteJobVacancy,
    notify,
  } = useStore();

  const [tab, setTab] = useState<'applications' | 'vacancies'>('applications');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CareerApplicationStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [resendingId, setResendingId] = useState<string | null>(null);

  // Vacancy modal state
  const [vacancyModalOpen, setVacancyModalOpen] = useState(false);
  const [editingVacancyId, setEditingVacancyId] = useState<string | null>(null);
  const [vacancyDraft, setVacancyDraft] = useState<Omit<JobVacancy, 'id' | 'postedDate'>>(
    EMPTY_VACANCY
  );

  const selected = careerApplications.find((a) => a.id === selectedId) || null;

  const filteredApps = useMemo(() => {
    return careerApplications.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return `${a.id} ${a.fullName} ${a.email} ${a.contactNumber} ${a.designation} ${
          a.currentDesignation || ''
        } ${a.location}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [careerApplications, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: careerApplications.length,
      newCount: careerApplications.filter((a) => a.status === 'New').length,
      shortlisted: careerApplications.filter(
        (a) => a.status === 'Shortlisted' || a.status === 'Interview Scheduled'
      ).length,
      activeMarketingRoles: jobVacancies.filter((v) => v.active && v.department === 'Marketing')
        .length,
    };
  }, [careerApplications, jobVacancies]);

  const openAppDetail = (app: CareerApplication) => {
    setSelectedId(app.id);
    setNotesDraft(app.adminNotes || '');
  };

  const handleDownloadResume = (app: CareerApplication) => {
    const ok = downloadResumeAttachment(app.resume);
    if (!ok) {
      notify(
        'Resume file data is unavailable in browser storage. Please check the emailed copy or re-upload.',
        'error'
      );
    }
  };

  const handleResendEmail = async (app: CareerApplication) => {
    if (!app.resume.base64Data) {
      notify('Cannot resend: resume attachment data is missing from local storage.', 'error');
      return;
    }
    setResendingId(app.id);
    try {
      const resp = await fetch('/api/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: app.id,
          fullName: app.fullName,
          email: app.email,
          contactNumber: app.contactNumber,
          designation: app.designation,
          currentDesignation: app.currentDesignation || '',
          experience: app.experience,
          location: app.location,
          message: app.message || '',
          resume: app.resume,
        }),
      });
      const data = (await resp.json().catch(() => null)) as {
        emailStatus?: CareerEmailStatus;
        recipient?: string;
        notice?: string;
      } | null;

      const nextStatus: CareerEmailStatus = data?.emailStatus || 'failed';
      updateCareerApplication(app.id, { emailStatus: nextStatus });

      if (nextStatus === 'sent') {
        notify(`Application emailed to ${data?.recipient || CAREERS_HR_EMAIL}.`, 'success');
      } else {
        notify(
          data?.notice ||
            `SMTP is not configured on the server yet. Use "Open in Mail App" to send to ${CAREERS_HR_EMAIL}.`,
          'info'
        );
      }
    } catch {
      updateCareerApplication(app.id, { emailStatus: 'failed' });
      notify('Network error while trying to send email.', 'error');
    } finally {
      setResendingId(null);
    }
  };

  const handleExportCsv = () => {
    downloadCSV(
      'futurefusion-career-applications.csv',
      [
        'Application ID',
        'Date',
        'Full Name',
        'Email',
        'Contact Number',
        'Applying Designation',
        'Current Designation',
        'Experience',
        'Location',
        'Resume File',
        'Status',
        'Email Delivery',
        'Recipient Email',
        'Admin Notes',
      ],
      filteredApps.map((a) => [
        a.id,
        a.submittedDate,
        a.fullName,
        a.email,
        a.contactNumber,
        a.designation,
        a.currentDesignation || '',
        a.experience,
        a.location,
        a.resume.fileName,
        a.status,
        a.emailStatus,
        a.emailRecipient,
        a.adminNotes || '',
      ])
    );
  };

  const openNewVacancy = () => {
    setEditingVacancyId(null);
    setVacancyDraft(EMPTY_VACANCY);
    setVacancyModalOpen(true);
  };

  const openEditVacancy = (v: JobVacancy) => {
    setEditingVacancyId(v.id);
    setVacancyDraft({
      title: v.title,
      department: v.department,
      location: v.location,
      employmentType: v.employmentType,
      experienceRequired: v.experienceRequired,
      summary: v.summary,
      active: v.active,
    });
    setVacancyModalOpen(true);
  };

  const handleSaveVacancy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vacancyDraft.title.trim() || !vacancyDraft.location.trim()) return;
    const isNew = !editingVacancyId;
    const record: JobVacancy = {
      id: editingVacancyId || `job-${Date.now().toString().slice(-6)}`,
      postedDate: isNew
        ? new Date().toISOString().slice(0, 10)
        : jobVacancies.find((v) => v.id === editingVacancyId)?.postedDate ||
          new Date().toISOString().slice(0, 10),
      ...vacancyDraft,
      title: vacancyDraft.title.trim(),
      location: vacancyDraft.location.trim(),
      summary: vacancyDraft.summary.trim(),
    };
    saveJobVacancy(record, isNew);
    setVacancyModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d9488]">
            Recruitment &amp; HR
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Careers &amp; Candidate Applications
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review resumes submitted on the storefront Careers page. Forwarding email:{' '}
            <span className="font-mono font-semibold text-[#0c2c6b]">{CAREERS_HR_EMAIL}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setTab('applications')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'applications'
                  ? 'bg-[#0c2c6b] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Applications ({careerApplications.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('vacancies')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'vacancies'
                  ? 'bg-[#0c2c6b] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Vacancies ({jobVacancies.length})
            </button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ff-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Total Applications
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{stats.total}</p>
        </div>
        <div className="ff-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            New / Pending
          </p>
          <p className="text-2xl font-bold text-[#1543a8] mt-1 tabular-nums">{stats.newCount}</p>
        </div>
        <div className="ff-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Shortlisted / Interview
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
            {stats.shortlisted}
          </p>
        </div>
        <div className="ff-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Open Marketing Roles
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {stats.activeMarketingRoles}
          </p>
        </div>
      </div>

      {tab === 'applications' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Applications Table */}
          <div
            className={`ff-card overflow-hidden ${selected ? 'xl:col-span-7' : 'xl:col-span-12'}`}
          >
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, designation, email, city..."
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | CareerApplicationStatus)
                  }
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50"
                >
                  <option value="all">All Statuses</option>
                  {ALL_CAREER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredApps.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>

            {filteredApps.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <UserCheck className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No applications yet</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  When candidates submit their details and resume on the Customer Website Careers
                  page, they will appear here and trigger an email notification to{' '}
                  <span className="font-mono">{CAREERS_HR_EMAIL}</span>.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="ff-table-head">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Candidate</th>
                      <th className="px-4 py-3 font-semibold">Designation</th>
                      <th className="px-4 py-3 font-semibold">Resume</th>
                      <th className="px-4 py-3 font-semibold">Email Status</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredApps.map((app) => {
                      const eTone = emailTone(app.emailStatus);
                      const active = selectedId === app.id;
                      return (
                        <tr
                          key={app.id}
                          onClick={() => openAppDetail(app)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#f0f7ff]' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">{app.fullName}</p>
                            <p className="text-[11px] text-slate-500 font-mono">{app.id} · {formatDate(app.submittedDate)}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-800">{app.designation}</p>
                            <p className="text-[11px] text-slate-500">
                              {app.currentDesignation ? `Current: ${app.currentDesignation}` : app.experience}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownloadResume(app);
                              }}
                              className="inline-flex items-center gap-1 text-[#1543a8] hover:underline font-medium cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span className="max-w-[120px] truncate">{app.resume.fileName}</span>
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-semibold ${eTone.cls}`}>
                              {eTone.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-semibold ${statusTone(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Detail Panel */}
          {selected && (
            <div className="xl:col-span-5 ff-card p-5 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[11px] font-mono text-slate-500">{selected.id}</span>
                  <h2 className="text-lg font-bold text-slate-900">{selected.fullName}</h2>
                  <p className="text-xs font-medium text-[#1543a8]">{selected.designation}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close application details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{selected.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 font-mono">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{selected.contactNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{selected.location}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{selected.experience}</span>
                </div>
              </div>

              {selected.currentDesignation && (
                <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <span className="text-slate-500">Current Designation:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {selected.currentDesignation}
                  </span>
                </div>
              )}

              {selected.message && (
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Candidate Note
                  </p>
                  <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 whitespace-pre-wrap leading-relaxed">
                    {selected.message}
                  </p>
                </div>
              )}

              {/* Resume Box */}
              <div className="p-3.5 rounded-xl bg-[#f0f7ff] border border-[#1543a8]/20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-5 h-5 text-[#0c2c6b] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {selected.resume.fileName}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {formatFileSize(selected.resume.sizeBytes)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadResume(selected)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0c2c6b] text-white text-xs font-semibold hover:bg-[#1543a8] shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>

              {/* Email Delivery Actions */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    HR Copy ({selected.emailRecipient})
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                      emailTone(selected.emailStatus).cls
                    }`}
                  >
                    {emailTone(selected.emailStatus).label}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={resendingId === selected.id}
                    onClick={() => handleResendEmail(selected)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        resendingId === selected.id ? 'animate-spin' : ''
                      }`}
                    />
                    Resend via SMTP
                  </button>
                  <a
                    href={buildCareerMailtoHref(selected)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1543a8]/30 bg-[#f0f7ff] text-xs font-semibold text-[#0c2c6b] hover:bg-sky-100"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Open in Mail App
                  </a>
                </div>
              </div>

              {/* Status & Notes */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 block mb-1.5">
                    Review Status
                  </label>
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      updateCareerApplication(selected.id, {
                        status: e.target.value as CareerApplicationStatus,
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50"
                  >
                    {ALL_CAREER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 block mb-1.5">
                    Internal HR Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Add screening feedback, interview schedule, salary note..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      updateCareerApplication(selected.id, { adminNotes: notesDraft });
                      notify('HR notes saved.', 'success');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#059669] text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Save Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCareerApplication(selected.id);
                      setSelectedId(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Job Vacancies Management Tab */
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Manage Marketing, Sales, and Technical job openings visible on the Customer Careers
              page.
            </p>
            <button
              type="button"
              onClick={openNewVacancy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0c2c6b] text-white text-xs font-semibold hover:bg-[#1543a8] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Vacancy
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobVacancies.map((v) => (
              <div key={v.id} className="ff-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold uppercase">
                        {v.department}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                          v.active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {v.active ? 'Active' : 'Closed'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1.5">{v.title}</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditVacancy(v)}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0c2c6b] cursor-pointer"
                      aria-label={`Edit ${v.title}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteJobVacancy(v.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      aria-label={`Delete ${v.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-600">{v.summary}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                  <span>
                    {v.location} · {v.employmentType} · {v.experienceRequired}
                  </span>
                  <button
                    type="button"
                    onClick={() => saveJobVacancy({ ...v, active: !v.active }, false)}
                    className="font-semibold text-[#1543a8] hover:underline cursor-pointer"
                  >
                    {v.active ? 'Mark Closed' : 'Reopen Role'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vacancy Modal */}
      {vacancyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setVacancyModalOpen(false)}
        >
          <form
            onSubmit={handleSaveVacancy}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingVacancyId ? 'Edit Job Vacancy' : 'Post New Job Vacancy'}
              </h3>
              <button
                type="button"
                onClick={() => setVacancyModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close vacancy form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-700 block mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  value={vacancyDraft.title}
                  onChange={(e) => setVacancyDraft({ ...vacancyDraft, title: e.target.value })}
                  placeholder="e.g., Area Marketing Manager"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Department</label>
                <select
                  value={vacancyDraft.department}
                  onChange={(e) =>
                    setVacancyDraft({
                      ...vacancyDraft,
                      department: e.target.value as JobDepartment,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50"
                >
                  <option value="Marketing">Marketing</option>
                  <option value="Sales & BD">Sales &amp; BD</option>
                  <option value="Technical">Technical</option>
                  <option value="Operations">Operations</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Employment Type</label>
                <select
                  value={vacancyDraft.employmentType}
                  onChange={(e) =>
                    setVacancyDraft({
                      ...vacancyDraft,
                      employmentType: e.target.value as JobVacancy['employmentType'],
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Field Role">Field Role</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Location *</label>
                <input
                  type="text"
                  required
                  value={vacancyDraft.location}
                  onChange={(e) => setVacancyDraft({ ...vacancyDraft, location: e.target.value })}
                  placeholder="e.g., Chennai, Tamil Nadu"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Experience</label>
                <input
                  type="text"
                  value={vacancyDraft.experienceRequired}
                  onChange={(e) =>
                    setVacancyDraft({ ...vacancyDraft, experienceRequired: e.target.value })
                  }
                  placeholder="e.g., 1 – 3 Years"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-700 block mb-1">Role Summary</label>
                <textarea
                  rows={3}
                  value={vacancyDraft.summary}
                  onChange={(e) => setVacancyDraft({ ...vacancyDraft, summary: e.target.value })}
                  placeholder="Describe key responsibilities for this opening..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                />
              </div>
              <label className="sm:col-span-2 inline-flex items-center gap-2 text-slate-700 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={vacancyDraft.active}
                  onChange={(e) => setVacancyDraft({ ...vacancyDraft, active: e.target.checked })}
                />
                Visible as Active on Customer Careers page
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVacancyModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0c2c6b] text-white hover:bg-[#1543a8] cursor-pointer"
              >
                {editingVacancyId ? 'Save Changes' : 'Publish Vacancy'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
