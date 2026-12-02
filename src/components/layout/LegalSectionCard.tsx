import type { LegalSection } from '@/lib/legal-parser';

interface LegalSectionCardProps {
  section: LegalSection;
}

export function LegalSectionCard({ section }: LegalSectionCardProps) {
  return (
    <section
      id={section.id}
      className="relative scroll-mt-24 rounded-2xl border border-primary/20 border-l-4 border-l-primary bg-card p-6 md:p-8 shadow-soft overflow-hidden"
    >
      {/* Large section number background */}
      <div className="absolute top-4 right-4 text-8xl font-bold text-primary/5 select-none pointer-events-none">
        {section.number}
      </div>
      
      {/* Icon container */}
      <div className="relative z-10 mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {section.icon}
      </div>
      
      {/* Title */}
      <h2 className="relative z-10 text-2xl md:text-3xl font-bold tracking-tight text-text mb-4">
        {section.title}
      </h2>
      
      {/* Content blocks */}
      <div className="relative z-10 space-y-4">
        {section.blocks.map((block, index) => {
          if (block.type === 'paragraph') {
            return (
              <p key={index} className="text-sm leading-7 text-text-muted">
                {block.text}
              </p>
            );
          }
          
          if (block.type === 'subheading') {
            return (
              <h3 key={index} className="text-lg font-bold text-text pt-2">
                {block.text}
              </h3>
            );
          }
          
          if (block.type === 'list') {
            return (
              <ul key={index} className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-muted marker:text-primary">
                {block.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            );
          }
          
          if (block.type === 'table') {
            return (
              <div key={index} className="overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-primary/10">
                      {block.headers.map((header, i) => (
                        <th key={i} className="px-4 py-3 text-left font-semibold text-primary">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-card' : 'bg-surface/50'}>
                        {row.map((cell, j) => (
                          <td key={j} className="px-4 py-3 text-text-muted">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          
          if (block.type === 'custom') {
            return <div key={index}>{block.content}</div>;
          }
          
          return null;
        })}
      </div>
    </section>
  );
}
