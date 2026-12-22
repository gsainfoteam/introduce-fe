import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import DarkLogo from "src/assets/logos/logo-dark.svg?react";
import WhiteLogo from "src/assets/logos/logo-white.svg?react";
import { projects } from "src/store/projects";
import cn from "src/utils/cn";

export interface FooterProps {
  mode?: "dark" | "light";
}

const Footer = ({ mode = "light" }: FooterProps) => {
  const { t } = useTranslation();
  const dark = mode === "dark";
  const Logo = dark ? DarkLogo : WhiteLogo;

  const linkStyle = cn(
    "inline-flex items-center gap-1 min-h-11 min-[640px]:min-h-10 tracking-tight rounded-sm hover:underline underline-offset-4 focus-visible:outline-offset-4 [&>svg]:shrink-0",
    dark
      ? "text-neutral-300 hover:text-white"
      : "text-neutral-600 hover:text-dark",
  );

  return (
    <footer
      className={cn(
        "w-full border-t py-7 min-[640px]:py-8 text-sm md:text-[15px] print:hidden",
        dark
          ? "bg-dark text-white border-neutral-700"
          : "bg-white text-dark border-neutral-200",
      )}
    >
      <div className="content grid gap-6 min-[640px]:grid-cols-2 min-[900px]:grid-cols-[2fr_3fr]">
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-5 min-[640px]:flex-col min-[640px]:items-start min-[640px]:mb-auto min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-start">
            <Logo
              className="h-9 -ml-1.5 my-0.5"
              aria-label="Infoteam"
              role="img"
            />
            <a href="mailto:contact@gistory.me" className={linkStyle}>
              contact@gistory.me
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 text-[13px] min-[640px]:text-sm">
            <Link to="/bylaws" className={linkStyle} viewTransition>
              {t("bylaws.title")}
            </Link>
            <a
              href="https://terms.gistory.me/"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                linkStyle,
                "before:h-3 before:w-px before:bg-current before:opacity-25 before:mr-2",
              )}
            >
              {t("footer.terms")}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
          <p
            className={cn(
              "text-xs mt-1 min-[640px]:mt-0 min-[640px]:flex min-[640px]:items-center min-[640px]:min-h-10",
              dark ? "text-neutral-400" : "text-neutral-500",
            )}
          >
            © {new Date().getFullYear()} Infoteam. All rights reserved.
          </p>
        </div>

        <section
          className={cn(
            "border-t pt-5 min-[640px]:border-0 min-[640px]:pt-0",
            dark ? "border-neutral-700" : "border-neutral-200",
          )}
        >
          <h3 className="flex items-center font-semibold text-[15px] md:text-base leading-6 tracking-tight mb-1 min-[640px]:mb-0 min-[640px]:min-h-10">
            {t("footer.services")}
          </h3>
          <ul className="grid grid-cols-2 gap-x-3 min-[900px]:grid-cols-[repeat(3,1fr)_max-content]">
            {projects.map(({ id, href }) => (
              <li key={id} className="flex">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkStyle}
                >
                  {t(`projectsPage.${id}` as const)}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </footer>
  );
};

export default Footer;
