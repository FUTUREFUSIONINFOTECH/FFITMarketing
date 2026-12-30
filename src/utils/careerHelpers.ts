import { CareerApplication, CareerResumeAttachment } from '../types';

export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx'] as const;
export const ALLOWED_RESUME_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeDownloadFilename(name: string): string {
  const cleaned = name.replace(/[/\\:*?"<>|\r\n]+/g, '_').replace(/_{2,}/g, '_').trim();
  return cleaned.slice(0, 120) || 'resume.pdf';
}

export function validateResumeFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_RESUME_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!hasAllowedExt) {
    return 'Please attach a PDF, DOC, or DOCX resume file.';
  }
  if (file.type && !ALLOWED_RESUME_MIME_TYPES.includes(file.type as (typeof ALLOWED_RESUME_MIME_TYPES)[number])) {
    return 'Unsupported file type. Only PDF, DOC, or DOCX files are accepted.';
  }
  if (file.size === 0) {
    return 'The selected file is empty.';
  }
  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return 'Resume file size must be 5 MB or less.';
  }
  return null;
}

export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read the attached file.'));
    reader.readAsDataURL(file);
  });
}

export function downloadResumeAttachment(resume: CareerResumeAttachment): boolean {
  if (!resume.base64Data) return false;
  try {
    const clean = resume.base64Data.includes(',')
      ? resume.base64Data.slice(resume.base64Data.indexOf(',') + 1)
      : resume.base64Data;
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const safeMime = ALLOWED_RESUME_MIME_TYPES.includes(
      resume.mimeType as (typeof ALLOWED_RESUME_MIME_TYPES)[number]
    )
      ? resume.mimeType
      : 'application/octet-stream';
    const blob = new Blob([bytes], { type: safeMime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = sanitizeDownloadFilename(resume.fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function buildCareerMailtoHref(app: CareerApplication): string {
  const subject = `Career Application: ${app.designation} — ${app.fullName} (${app.id})`;
  const body = [
    `Hello HR Team,`,
    ``,
    `Please find the career application details below (please attach the resume file: ${app.resume.fileName}):`,
    ``,
    `Application ID: ${app.id}`,
    `Full Name: ${app.fullName}`,
    `Email ID: ${app.email}`,
    `Contact Number: ${app.contactNumber}`,
    `Applying Designation: ${app.designation}`,
    `Current Designation: ${app.currentDesignation || 'Not specified'}`,
    `Experience: ${app.experience}`,
    `Location: ${app.location}`,
    `Resume File: ${app.resume.fileName} (${formatFileSize(app.resume.sizeBytes)})`,
    ``,
    `Message:`,
    app.message || 'N/A',
  ].join('\n');

  return `mailto:${encodeURIComponent(app.emailRecipient)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}
