interface FooterProps {
  footerTitle: string;
  footerSubtext: string;
  showNavLinks: boolean;
  showAdminLink: boolean;
  onNavigate: (selector: string) => void;
  onOpenAdmin: () => void;
}

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Personal', href: '#personal' },
  { label: 'Education', href: '#education' },
  { label: 'Experience', href: '#experience' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
] as const;

export function Footer({
  footerTitle,
  footerSubtext,
  showNavLinks,
  showAdminLink,
  onNavigate,
  onOpenAdmin,
}: FooterProps) {
  const hasRightNav = showNavLinks || showAdminLink;

  return (
    <footer
      data-theme-section="footer"
      className="on-dark bg-[var(--sec-bg,var(--t-dark-deep))] text-[var(--t-on-dark-muted)] border-t border-[var(--t-dark-border)]"
    >
      <div
        className={`mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-10 flex flex-col md:flex-row gap-6 ${
          hasRightNav
            ? 'items-start md:items-center justify-between'
            : 'items-center justify-center text-center'
        }`}
      >
        <div>
          {footerTitle.trim() && (
            <p className="whitespace-pre-line font-display font-extrabold text-base text-[var(--t-on-dark)]">
              {footerTitle}
            </p>
          )}
          {footerSubtext.trim() && (
            <p
              className={`${
                footerTitle.trim() ? 'mt-1' : ''
              } whitespace-pre-line text-xs leading-relaxed text-[var(--t-on-dark-muted)]`}
            >
              {footerSubtext}
            </p>
          )}
        </div>

        {hasRightNav && (
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
          >
            {showNavLinks &&
              FOOTER_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.href);
                  }}
                  className="inline-flex items-center min-h-[44px] px-1 text-sm font-medium text-[var(--t-on-dark-muted)] hover:text-[var(--t-accent)] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            {showAdminLink && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center min-h-[44px] px-1 text-sm font-semibold text-[var(--t-accent)] hover:underline underline-offset-4"
              >
                CMS Admin
              </button>
            )}
          </nav>
        )}
      </div>
    </footer>
  );
}
