import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Printer } from "lucide-react";
import { useTranslation } from "react-i18next";
import Footer from "src/components/common/footer";
import Navbar from "src/components/common/navbar";

import bylaws from "./document.json";

const { adopted, amended, chapters, source } = bylaws;

const BylawsPage = () => {
  const { t } = useTranslation();

  return (
    <>
      <div className="sticky top-0 z-10 print:hidden">
        <Navbar />
      </div>
      <main className="content text-dark pt-10 pb-20 md:pt-14 print:py-0">
        <header className="flex items-end justify-between gap-3 border-b border-border pb-7">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              {t("bylaws.title")}
            </h1>
            <p className="mt-4 flex flex-wrap gap-x-5 text-sm text-neutral-600">
              <span>
                {t("bylaws.adopted")}{" "}
                <time dateTime={adopted}>{adopted.replaceAll("-", ".")}</time>
              </span>
              <span>
                {t("bylaws.amended")}{" "}
                <time dateTime={amended}>{amended.replaceAll("-", ".")}</time>
              </span>
            </p>
          </div>
          <button
            type="button"
            className="flex items-center gap-2 p-2 rounded-lg cursor-pointer text-sm text-neutral-600 hover:bg-neutral-100 print:hidden"
            aria-label={t("bylaws.print")}
            onClick={() => window.print()}
          >
            <Printer size={18} aria-hidden="true" />
            <span className="hidden sm:inline">{t("bylaws.print")}</span>
          </button>
        </header>
        <div className="md:grid md:grid-cols-[210px_1fr] md:gap-14 md:items-start mt-8 md:mt-10 print:block">
          <aside className="md:sticky md:top-24 mb-9 border-b pb-6 border-border md:border-0 print:hidden">
            <h2 className="font-bold mb-3">{t("bylaws.contents")}</h2>
            <ul
              lang="ko"
              className="grid grid-cols-2 md:grid-cols-1 text-sm md:text-base"
            >
              {chapters.map(({ id, title }) => (
                <li key={id}>
                  <Link
                    to="/bylaws"
                    hash={id}
                    className="block py-2 text-neutral-600 hover:text-dark hover:underline underline-offset-4"
                  >
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
            <a
              href={source}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-sm text-neutral-600 hover:underline underline-offset-4"
            >
              {t("bylaws.source")}
              <ArrowUpRight size={14} aria-hidden="true" className="shrink-0" />
            </a>
          </aside>
          <article lang="ko" className="space-y-12 break-keep">
            {chapters.map(({ id, title, articles }) => (
              <section key={id} id={id} className="scroll-mt-24">
                <h2 className="text-2xl font-bold break-after-avoid">
                  {title}
                </h2>
                {articles.map((article) => (
                  <div key={article.title} className="mt-7">
                    <h3 className="text-lg font-semibold break-after-avoid">
                      {article.title}
                    </h3>
                    {article.paragraphs.map((paragraph, index) => (
                      <p
                        key={index}
                        className="mt-2 leading-7 text-neutral-700"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ))}
              </section>
            ))}
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default BylawsPage;
