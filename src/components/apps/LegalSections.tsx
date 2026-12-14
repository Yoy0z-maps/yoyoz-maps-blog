export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  links?: { label: string; url: string }[];
};

export type LegalDocument = {
  title: string;
  summary: string;
  announcedAt: string;
  effectiveAt: string;
  sections: LegalSection[];
};

/** Renders a legal document kept as data, inside AppPrivacyPage's article styles. */
export function LegalSections({ document }: { document: LegalDocument }) {
  return (
    <>
      <p>{document.summary}</p>
      {document.sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.bullets && (
            <ul>
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
          {section.links && (
            <ul>
              {section.links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}
