import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Mail,
  MapPin,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CAREERS_HR_EMAIL } from '../../data/seedData';
import { CareerApplication, CareerEmailStatus, JobDepartment, JobVacancy } from '../../types';
import {
  buildCareerMailtoHref,
  downloadResumeAttachment,
  formatFileSize,
  readFileAsBase64,
  validateResumeFile,
} from '../../utils/careerHelpers';

const OTHER_ROLE_VALUE = '__other__';

const EXPERIENCE_OPTIONS = [
  'Fresher (0 – 1 Year)',
  '1 – 2 Years',
  '2 – 4 Years',
  '4 – 6 Years',
  '6+ Years',
];

export const CareersPage: React.FC = () => {
  const { jobVacancies, currentCustomer, submitCareerApplication, notify } = useStore();
  const formRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeVacancies = useMemo(
    () => jobVacancies.filter((v) => v.active),
    [jobVacancies]
  );

  const [deptFilter, setDeptFilter] = useState<'All' | JobDepartment>('All');
  const filteredVacancies = useMemo(
    () =>
      deptFilter === 'All'
        ? activeVacancies
        : activeVacancies.filter((v) => v.department === deptFilter),
    [activeVacancies, deptFilter]
  );

  const [selectedRole, setSelectedRole] = useState<string>(
    activeVacancies[0]?.title || OTHER_ROLE_VALUE
  );
  const [customRole, setCustomRole] = useState('');
  const [fullName, setFullName] = useState(currentCustomer?.fullName || '');
  const [email, setEmail] = useState(currentCustomer?.email || '');
  const [contactNumber, setContactNumber] = useState(currentCustomer?.mobile || '');
  const [currentDesignation, setCurrentDesignation] = useState('');
  const [experience, setExperience] = useState(EXPERIENCE_OPTIONS[1]);
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeError, setResumeError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<CareerApplication | null>(null);

  const handleApplyVacancy = (vacancy: JobVacancy) => {
    setSelectedRole(vacancy.title);
    setCustomRole('');
    setLastSubmitted(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFileSelect = (file: File | null) => {
    setResumeError('');
    if (!file) {
      setResumeFile(null);
      return;
    }
    const err = validateResumeFile(file);
    if (err) {
      setResumeFile(null);
      setResumeError(err);
      return;
    }
    setResumeFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0] || null;
    handleFileSelect(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const designation =
      selectedRole === OTHER_ROLE_VALUE ? customRole.trim() : selectedRole.trim();

    if (!fullName.trim() || fullName.trim().length < 2) {
      setSubmitError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (contactNumber.replace(/[^\d]/g, '').length < 7) {
      setSubmitError('Please enter a valid contact number.');
      return;
    }
    if (!designation) {
      setSubmitError('Please select or enter the designation you are applying for.');
      return;
    }
    if (!location.trim()) {
      setSubmitError('Please enter your current city or location.');
      return;
    }
    if (!resumeFile) {
      setResumeError('Please attach your resume (PDF, DOC, or DOCX, max 5 MB).');
      return;
    }

    setSubmitting(true);
    try {
      const base64Data = await readFileAsBase64(resumeFile);
      const id = `APP-${Date.now().toString().slice(-6)}`;
      const today = new Date().toISOString().slice(0, 10);

      let emailStatus: CareerEmailStatus = 'pending_smtp';
      let recipient = CAREERS_HR_EMAIL;

      try {
        const resp = await fetch('/api/careers/apply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id,
            fullName: fullName.trim(),
            email: email.trim(),
            contactNumber: contactNumber.trim(),
            designation,
            currentDesignation: currentDesignation.trim(),
            experience,
            location: location.trim(),
            message: message.trim(),
            resume: {
              fileName: resumeFile.name,
              mimeType: resumeFile.type,
              sizeBytes: resumeFile.size,
              base64Data,
            },
          }),
        });

        if (resp.ok) {
          const data = (await resp.json()) as {
            emailStatus?: CareerEmailStatus;
            recipient?: string;
          };
          if (data.emailStatus) emailStatus = data.emailStatus;
          if (data.recipient) recipient = data.recipient;
        } else {
          const errData = (await resp.json().catch(() => null)) as { error?: string } | null;
          if (errData?.error) {
            setSubmitError(errData.error);
            setSubmitting(false);
            return;
          }
          emailStatus = 'failed';
        }
      } catch {
        emailStatus = 'failed';
      }

      const application: CareerApplication = {
        id,
        submittedDate: today,
        fullName: fullName.trim(),
        email: email.trim(),
        contactNumber: contactNumber.trim(),
        designation,
        currentDesignation: currentDesignation.trim() || undefined,
        experience,
        location: location.trim(),
        message: message.trim() || undefined,
        resume: {
          fileName: resumeFile.name,
          mimeType: resumeFile.type || 'application/pdf',
          sizeBytes: resumeFile.size,
          base64Data,
        },
        status: 'New',
        emailStatus,
        emailRecipient: recipient,
      };

      submitCareerApplication(application);
      setLastSubmitted(application);

      if (emailStatus === 'sent') {
        notify(`Application ${id} submitted and emailed to ${recipient}.`, 'success');
      } else {
        notify(`Application ${id} saved and sent to the Admin Console.`, 'info');
      }

      setCurrentDesignation('');
      setLocation('');
      setMessage('');
      setCustomRole('');
      setResumeFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f7f9fc] min-h-full">
      {/* Page Hero */}
      <div className="bg-white border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d9488]">
              Join FutureFusion Marketing
            </p>
            <h1 className="text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
              Careers &amp; Marketing Vacancies
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl leading-relaxed">
              Explore open marketing, sales, and EV infrastructure roles across India. Submit your
              profile, current designation, and resume directly to our recruitment team.
            </p>
          </div>
          <div className="inline-flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#f0f7ff] border border-[#1543a8]/20 text-xs text-[#0c2c6b] shrink-0">
            <Mail className="w-4 h-4 text-[#1543a8] shrink-0" />
            <div>
              <p className="font-semibold">HR &amp; Recruitment Desk</p>
              <p className="font-mono text-[11px] text-slate-700">{CAREERS_HR_EMAIL}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Open Vacancies */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Open Positions</h2>
              <p className="text-xs text-slate-500">
                {activeVacancies.length} active opening{activeVacancies.length === 1 ? '' : 's'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Marketing', 'Sales & BD', 'Technical'] as const).map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDeptFilter(dept)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    deptFilter === dept
                      ? 'bg-[#0c2c6b] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-[#1543a8]/40'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredVacancies.length === 0 ? (
              <div className="ff-card p-6 text-center space-y-2">
                <Briefcase className="w-7 h-7 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  No active openings in {deptFilter}
                </p>
                <p className="text-xs text-slate-500">
                  You can still submit your resume using the &ldquo;Other Marketing / General
                  Role&rdquo; option in the form.
                </p>
              </div>
            ) : (
              filteredVacancies.map((vacancy) => {
                const isSelected = selectedRole === vacancy.title;
                return (
                  <div
                    key={vacancy.id}
                    className={`ff-card p-5 space-y-3 transition-all ${
                      isSelected ? 'ring-2 ring-[#1543a8]/40 border-[#1543a8]/50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${
                            vacancy.department === 'Marketing'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : vacancy.department === 'Sales & BD'
                              ? 'bg-sky-50 text-sky-700 border border-sky-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {vacancy.department}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1.5">
                          {vacancy.title}
                        </h3>
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                        {vacancy.employmentType}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{vacancy.summary}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0d9488]" />
                        {vacancy.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#1543a8]" />
                        {vacancy.experienceRequired}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-400">
                        Posted {vacancy.postedDate}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleApplyVacancy(vacancy)}
                        className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0c2c6b] text-white hover:bg-[#1543a8] cursor-pointer"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Application Form */}
        <div ref={formRef} className="lg:col-span-7 ff-card overflow-hidden scroll-mt-28">
          <div className="h-1 ff-brand-accent-line" />
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Submit Your Application</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Fill in your details and attach your resume (PDF, DOC, or DOCX — max 5 MB). Your
                application goes to our Admin Console and{' '}
                <span className="font-mono text-slate-700">{CAREERS_HR_EMAIL}</span>.
              </p>
            </div>

            {lastSubmitted && (
              <div
                className={`p-4 rounded-xl border space-y-2.5 text-xs ${
                  lastSubmitted.emailStatus === 'sent'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-sky-50 border-sky-200 text-slate-800'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      lastSubmitted.emailStatus === 'sent' ? 'text-emerald-600' : 'text-[#1543a8]'
                    }`}
                  />
                  <div className="space-y-1">
                    <p className="font-bold text-sm">
                      Application {lastSubmitted.id} Received
                    </p>
                    <p>
                      Thank you, <strong>{lastSubmitted.fullName}</strong>. Your application for{' '}
                      <strong>{lastSubmitted.designation}</strong> and resume (
                      {lastSubmitted.resume.fileName}) are now displayed in our recruitment Admin
                      Console.
                    </p>
                    {lastSubmitted.emailStatus === 'sent' ? (
                      <p className="font-medium text-emerald-800">
                        A copy with your attached resume has been emailed to{' '}
                        <span className="font-mono">{lastSubmitted.emailRecipient}</span>.
                      </p>
                    ) : (
                      <p className="text-slate-700">
                        Direct email delivery to{' '}
                        <span className="font-mono font-semibold">
                          {lastSubmitted.emailRecipient}
                        </span>{' '}
                        is awaiting server SMTP setup. You can also send it directly from your email
                        app using the button below.
                      </p>
                    )}
                  </div>
                </div>
                {lastSubmitted.emailStatus !== 'sent' && (
                  <div className="flex flex-wrap gap-2 pl-6 pt-1">
                    <a
                      href={buildCareerMailtoHref(lastSubmitted)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0c2c6b] text-white font-semibold hover:bg-[#1543a8]"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Email {lastSubmitted.emailRecipient}
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadResumeAttachment(lastSubmitted.resume)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Attached Copy
                    </button>
                  </div>
                )}
              </div>
            )}

            {submitError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Kavitha Sundaram"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Email ID *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Contact Number *
                </label>
                <input
                  type="tel"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Current City / Location *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Chennai, Tamil Nadu"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Applying Designation / Vacancy *
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                >
                  {activeVacancies.map((v) => (
                    <option key={v.id} value={v.title}>
                      {v.title} ({v.department})
                    </option>
                  ))}
                  <option value={OTHER_ROLE_VALUE}>
                    Other Marketing / General Role (Specify below)
                  </option>
                </select>
              </div>

              {selectedRole === OTHER_ROLE_VALUE && (
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Specify Designation / Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    placeholder="e.g., Regional Marketing Coordinator"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Current Designation / Role
                </label>
                <input
                  type="text"
                  value={currentDesignation}
                  onChange={(e) => setCurrentDesignation(e.target.value)}
                  placeholder="e.g., Senior Sales Executive / Fresher"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Total Experience *
                </label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                >
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Resume Upload */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Attach Resume (PDF, DOC, DOCX — Max 5 MB) *
              </label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                  dragActive
                    ? 'border-[#1543a8] bg-[#f0f7ff]'
                    : resumeError
                    ? 'border-rose-300 bg-rose-50/40'
                    : 'border-slate-300 bg-slate-50/70 hover:border-[#1543a8]/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                  className="hidden"
                  id="career-resume-input"
                />
                {resumeFile ? (
                  <div className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-left">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-5 h-5 text-[#1543a8] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {resumeFile.name}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {formatFileSize(resumeFile.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResumeFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      aria-label="Remove resume file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="career-resume-input"
                    className="flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-6 h-6 text-[#1543a8]" />
                    <span className="text-xs font-semibold text-slate-800">
                      Click to upload resume or drag and drop
                    </span>
                    <span className="text-[11px] text-slate-500">
                      PDF, DOC, or DOCX up to 5 MB
                    </span>
                  </label>
                )}
              </div>
              {resumeError && (
                <p className="text-xs text-rose-600 mt-1.5 font-medium">{resumeError}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Brief Note / Key Achievements (Optional)
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your marketing experience, preferred territory, or notice period..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold ff-brand-gradient text-white rounded-xl hover:opacity-95 shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting Application...' : 'Submit Application & Resume'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
