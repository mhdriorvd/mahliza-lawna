import { useRef } from 'react';
import { useModalDialog } from '../hooks/useModalDialog';
import { sanitizeEmail, sanitizeWhatsappDigits } from '../utils/url';
import { ArrowUpRightIcon, CloseIcon, DocumentIcon, MailIcon, PhoneIcon } from './Icons';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
  email: string;
  whatsappNumber: string;
  fullName: string;
  onOpenAdmin: () => void;
}

export function CvModal({
  open,
  onClose,
  email,
  whatsappNumber,
  fullName,
  onOpenAdmin,
}: CvModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useModalDialog({
    open,
    dialogRef,
    initialFocusRef: closeButtonRef,
    onClose,
  });

  if (!open) return null;

  const safeEmail = sanitizeEmail(email);
  const safeWhatsapp = sanitizeWhatsappDigits(whatsappNumber);

  const emailSubject = encodeURIComponent(`CV Request for ${fullName}`);
  const emailBody = encodeURIComponent(
    `Hello ${fullName},\n\nI viewed your portfolio and would like to request your latest CV for a full-time opportunity.\n\nBest regards,`,
  );
  const waText = encodeURIComponent(
    `Hello ${fullName}, I viewed your portfolio and would like to request your latest CV.`,
  );

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#111C16]/70"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-white border border-[#DCDDCC] p-6 sm:p-8 shadow-[0_24px_64px_rgba(17,28,22,0.35)] text-[#1A1F25]"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#DEF4B4] text-[#1A1F25]">
            <DocumentIcon className="w-6 h-6" />
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close CV dialog"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#D8DAC8] text-[#1A1F25] hover:bg-[#F5F5EB] transition-colors"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <h2 id="cv-modal-title" className="mt-5 font-display font-extrabold text-2xl text-[#1A1F25]">
          Google Drive CV Link Not Configured Yet
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#47524C]">
          The direct Google Drive CV file link is being prepared. You can request the latest
          English CV directly through email or WhatsApp right now.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {safeEmail && (
            <a
              href={`mailto:${safeEmail}?subject=${emailSubject}&body=${emailBody}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] text-[#1A1F25] font-display font-bold text-sm px-4 min-h-[48px] transition-colors whitespace-nowrap"
            >
              <MailIcon className="w-4 h-4 shrink-0" />
              <span>Request via Email</span>
            </a>
          )}
          {safeWhatsapp && (
            <a
              href={`https://wa.me/${safeWhatsapp}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#16241C] hover:bg-[#22362B] text-[#F5F5EB] font-display font-bold text-sm px-4 min-h-[48px] transition-colors whitespace-nowrap"
            >
              <PhoneIcon className="w-4 h-4 shrink-0" />
              <span>Request via WhatsApp</span>
              <ArrowUpRightIcon className="w-4 h-4 shrink-0" />
            </a>
          )}
        </div>

        <div className="mt-6 pt-5 border-t border-[#E6E7D9] flex flex-wrap items-center justify-between gap-3 text-sm text-[#47524C]">
          <span>Portfolio owner? Paste your Google Drive link in the CMS.</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAdmin();
            }}
            className="inline-flex items-center min-h-[44px] font-semibold text-[#476208] underline underline-offset-4 hover:text-[#1A1F25]"
          >
            Open CMS Settings
          </button>
        </div>
      </div>
    </div>
  );
}
