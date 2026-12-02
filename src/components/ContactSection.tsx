import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PortfolioContent } from '../types/cms';
import { sanitizeEmail, sanitizeHttpUrl, sanitizeWhatsappDigits } from '../utils/url';
import {
  ArrowUpRightIcon,
  CheckIcon,
  DocumentIcon,
  MailIcon,
  PhoneIcon,
} from './Icons';

gsap.registerPlugin(ScrollTrigger);

interface ContactSectionProps {
  contact: PortfolioContent['contact'];
  fullName: string;
  cvDriveUrl: string;
  cvButtonLabel: string;
  onOpenCv: () => void;
}

interface FormErrors {
  name?: string;
  company?: string;
  message?: string;
}

export function ContactSection({
  contact,
  fullName,
  cvDriveUrl,
  cvButtonLabel,
  onOpenCv,
}: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [roleTopic, setRoleTopic] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.contact-reveal', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
        });
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const safeEmail = sanitizeEmail(contact.email);
  const safeWhatsapp = sanitizeWhatsappDigits(contact.whatsappNumber);
  const safeCvUrl = sanitizeHttpUrl(cvDriveUrl);
  const safeInstagramUrl = sanitizeHttpUrl(contact.instagramUrl);
  const safeLinkedinUrl = sanitizeHttpUrl(contact.linkedinUrl);

  const handleCopyEmail = async () => {
    if (!safeEmail) return;
    try {
      await navigator.clipboard.writeText(safeEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${safeEmail}`;
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter your name so Mahliza knows who is reaching out.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please add a short message (at least 10 characters) about the role or inquiry.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildFormattedText = () => {
    const senderLine = company.trim() ? `${name.trim()} (${company.trim()})` : name.trim();
    const roleLine = roleTopic.trim() ? `Role / Topic: ${roleTopic.trim()}\n` : '';
    return `Hello ${fullName},\n\nMy name is ${senderLine}.\n${roleLine}\n${message.trim()}`;
  };

  const handleSubmitChannel = (channel: 'whatsapp' | 'email') => {
    if (!validateForm()) {
      setSubmittedNotice(null);
      return;
    }

    const body = buildFormattedText();
    if (channel === 'whatsapp') {
      if (!safeWhatsapp) {
        setSubmittedNotice('WhatsApp number is not configured yet. Please use Email instead.');
        return;
      }
      const url = `https://wa.me/${safeWhatsapp}?text=${encodeURIComponent(body)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      setSubmittedNotice('Opened WhatsApp with your formatted message ready to send.');
    } else {
      if (!safeEmail) {
        setSubmittedNotice('Email address is not configured yet. Please use WhatsApp instead.');
        return;
      }
      const subject = roleTopic.trim()
        ? `Hiring Inquiry: ${roleTopic.trim()}`
        : `Full-Time Role Inquiry for ${fullName}`;
      window.location.href = `mailto:${safeEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setSubmittedNotice('Opened your email app with your formatted message.');
    }
  };

  const handleCopyFormattedMessage = async () => {
    if (!validateForm()) return;
    try {
      await navigator.clipboard.writeText(buildFormattedText());
      setCopiedMessage(true);
      setSubmittedNotice('Message copied to clipboard. You can paste it into any email or chat app.');
      window.setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      setSubmittedNotice('Clipboard access was blocked by the browser. Use Email or WhatsApp above.');
    }
  };

  const hasCvUrl = Boolean(safeCvUrl);

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="on-dark relative bg-[#16241C] text-[#F5F5EB] rounded-t-[2.25rem] sm:rounded-t-[3.25rem] py-16 sm:py-22 lg:py-28 overflow-hidden"
    >
      {/* Subtle orbital arc repeating the Hero motif without overpowering text */}
      <svg
        viewBox="0 0 900 420"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-[620px] max-w-none opacity-20"
      >
        <ellipse
          cx="450"
          cy="210"
          rx="400"
          ry="165"
          transform="rotate(-12 450 210)"
          stroke="#BFF16A"
          strokeWidth="1.4"
        />
      </svg>

      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Direct recruiter channels */}
          <div className="lg:col-span-6">
            <p className="contact-reveal font-display font-bold text-xs tracking-[0.14em] uppercase text-[#BFF16A]">
              05 / {contact.sectionLabel}
            </p>
            <h2 className="contact-reveal mt-3 font-display font-extrabold tracking-[-0.025em] leading-[1.08] text-[clamp(2rem,4.4vw,3.35rem)] text-[#F5F5EB]">
              {contact.heading}
            </h2>
            <p className="contact-reveal mt-5 max-w-[48ch] text-[15.5px] leading-[1.7] text-[#C8D4CC]">
              {contact.intro}
            </p>

            <div className="contact-reveal mt-7">
              {hasCvUrl ? (
                <a
                  href={safeCvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] active:scale-[0.98] text-[#1A1F25] font-display font-bold text-sm px-6 min-h-[50px] transition-all"
                >
                  <DocumentIcon className="w-4 h-4" />
                  <span>{cvButtonLabel}</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCv}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] active:scale-[0.98] text-[#1A1F25] font-display font-bold text-sm px-6 min-h-[50px] transition-all"
                >
                  <DocumentIcon className="w-4 h-4" />
                  <span>{cvButtonLabel}</span>
                </button>
              )}
            </div>

            <div className="contact-reveal mt-9 space-y-3.5">
              {safeEmail && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1E3127] border border-[#2C4437] p-4">
                  <a
                    href={`mailto:${safeEmail}`}
                    className="flex items-center gap-3.5 min-h-[44px] text-[#F5F5EB] hover:text-[#BFF16A] transition-colors"
                  >
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#273E32] text-[#BFF16A] shrink-0">
                      <MailIcon className="w-5 h-5" />
                    </span>
                    <div>
                      <span className="block text-xs text-[#C8D4CC]">Email</span>
                      <span className="font-semibold text-sm sm:text-base break-all">
                        {safeEmail}
                      </span>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#273E32] hover:bg-[#324F40] text-[#F5F5EB] text-xs font-semibold px-4 min-h-[44px] transition-colors"
                  >
                    {copiedEmail ? (
                      <>
                        <CheckIcon className="w-4 h-4 text-[#BFF16A]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <span>Copy email</span>
                    )}
                  </button>
                </div>
              )}

              {safeWhatsapp && (
                <a
                  href={`https://wa.me/${safeWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#1E3127] hover:bg-[#243B2F] border border-[#2C4437] p-4 text-[#F5F5EB] transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#273E32] text-[#BFF16A] shrink-0">
                      <PhoneIcon className="w-5 h-5" />
                    </span>
                    <div>
                      <span className="block text-xs text-[#C8D4CC]">WhatsApp / Phone</span>
                      <span className="font-semibold text-sm sm:text-base">
                        {contact.phoneDisplay}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRightIcon className="w-4 h-4 text-[#BFF16A] shrink-0" />
                </a>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {safeInstagramUrl && (
                  <a
                    href={safeInstagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#1E3127] hover:bg-[#243B2F] border border-[#2C4437] p-4 text-[#F5F5EB] transition-colors"
                  >
                    <div>
                      <span className="block text-xs text-[#C8D4CC]">Instagram</span>
                      <span className="font-semibold text-sm">{contact.instagramHandle}</span>
                    </div>
                    <ArrowUpRightIcon className="w-4 h-4 text-[#BFF16A] shrink-0" />
                  </a>
                )}

                {safeLinkedinUrl ? (
                  <a
                    href={safeLinkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#1E3127] hover:bg-[#243B2F] border border-[#2C4437] p-4 text-[#F5F5EB] transition-colors"
                  >
                    <div>
                      <span className="block text-xs text-[#C8D4CC]">LinkedIn</span>
                      <span className="font-semibold text-sm">
                        {contact.linkedinHandle.trim() || 'mahlizalahwa'}
                      </span>
                    </div>
                    <ArrowUpRightIcon className="w-4 h-4 text-[#BFF16A] shrink-0" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title="Tambahkan LinkedIn Profile URL di CMS"
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#1E3127] border border-[#2C4437] p-4 text-left text-[#F5F5EB] cursor-default"
                  >
                    <div>
                      <span className="block text-xs text-[#C8D4CC]">LinkedIn</span>
                      <span className="font-semibold text-sm">
                        {contact.linkedinHandle.trim() || 'mahlizalahwa'}
                      </span>
                    </div>
                    <ArrowUpRightIcon className="w-4 h-4 text-[#BFF16A] shrink-0" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Solid white form card for maximum readability and WCAG AA contrast */}
          <div className="contact-reveal lg:col-span-6">
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitChannel('whatsapp');
              }}
              className="rounded-3xl bg-white text-[#1A1F25] p-6 sm:p-8 shadow-[0_24px_60px_rgba(9,16,12,0.32)]"
            >
              <h3 className="font-display font-extrabold text-2xl text-[#1A1F25]">
                Send an Interview or Hiring Message
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#47524C]">
                Fill in the details below and choose WhatsApp or Email to send your pre-formatted
                message immediately.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-semibold text-[#1A1F25]">
                    Your Name <span className="text-[#9E2A2B]" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className={`mt-1.5 w-full rounded-xl border bg-[#FAF9F2] px-4 min-h-[48px] text-[15px] text-[#1A1F25] placeholder:text-[#5E6963] transition-colors ${
                      errors.name ? 'border-[#9E2A2B]' : 'border-[#CFD2BF] focus:border-[#476208]'
                    }`}
                  />
                  {errors.name && (
                    <p id="contact-name-error" role="alert" className="mt-1.5 text-xs font-semibold text-[#9E2A2B]">
                      Error: {errors.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-company" className="block text-sm font-semibold text-[#1A1F25]">
                      Company / Organization
                    </label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Optional"
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] focus:border-[#476208] bg-[#FAF9F2] px-4 min-h-[48px] text-[15px] text-[#1A1F25] placeholder:text-[#5E6963]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-role" className="block text-sm font-semibold text-[#1A1F25]">
                      Role or Topic
                    </label>
                    <input
                      id="contact-role"
                      name="role"
                      type="text"
                      value={roleTopic}
                      onChange={(e) => setRoleTopic(e.target.value)}
                      placeholder="e.g. Operations Coordinator"
                      className="mt-1.5 w-full rounded-xl border border-[#CFD2BF] focus:border-[#476208] bg-[#FAF9F2] px-4 min-h-[48px] text-[15px] text-[#1A1F25] placeholder:text-[#5E6963]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-[#1A1F25]">
                    Message <span className="text-[#9E2A2B]" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Share role details, interview schedule, or questions..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    className={`mt-1.5 w-full rounded-xl border bg-[#FAF9F2] p-4 text-[15px] text-[#1A1F25] placeholder:text-[#5E6963] resize-y ${
                      errors.message ? 'border-[#9E2A2B]' : 'border-[#CFD2BF] focus:border-[#476208]'
                    }`}
                  />
                  {errors.message && (
                    <p id="contact-message-error" role="alert" className="mt-1.5 text-xs font-semibold text-[#9E2A2B]">
                      Error: {errors.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 rounded-full bg-[#BFF16A] hover:bg-[#ACE44E] active:scale-[0.98] text-[#1A1F25] font-display font-bold text-sm px-5 min-h-[50px] transition-all"
                >
                  <span>Send via WhatsApp</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitChannel('email')}
                  className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 rounded-full bg-[#16241C] hover:bg-[#22362B] active:scale-[0.98] text-[#F5F5EB] font-display font-bold text-sm px-5 min-h-[50px] transition-all"
                >
                  <span>Open in Email</span>
                </button>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleCopyFormattedMessage()}
                  className="inline-flex items-center min-h-[44px] text-xs font-semibold text-[#476208] hover:text-[#1A1F25] underline underline-offset-4 px-1"
                >
                  {copiedMessage ? 'Formatted message copied' : 'Copy formatted message instead'}
                </button>
              </div>

              {submittedNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#DEF4B4] px-4 py-3 text-sm font-semibold text-[#1A1F25]"
                >
                  <CheckIcon className="w-5 h-5 text-[#476208] shrink-0 mt-0.5" />
                  <span>{submittedNotice}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
