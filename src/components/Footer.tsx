interface FooterProps {
  fullName: string;
  credentials: string;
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

export function Footer({ fullName, credentials, onNavigate, onOpenAdmin }: FooterProps) {
  return (
    <footer className="on-dark bg-[#111C16] text-[#C8D4CC] border-t border-[#213328]">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-display font-extrabold text-base text-[#F5F5EB]">
            {fullName}, {credentials}
          </p>
          <p className="mt-1 text-xs text-[#C8D4CC]">
            &copy; {new Date().getFullYear()} {fullName}. Portfolio content managed via built-in CMS.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.href);
              }}
              className="text-sm font-medium text-[#C8D4CC] hover:text-[#BFF16A] py-2 transition-colors"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-sm font-semibold text-[#BFF16A] hover:underline underline-offset-4 py-2"
          >
            CMS Admin
          </button>
        </nav>
      </div>
    </footer>
  );
}
