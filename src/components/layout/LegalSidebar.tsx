'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface LegalSidebarProps {
  sections: Array<{
    id: string;
    icon: ReactNode;
    title: string;
  }>;
}

export function LegalSidebar({ sections }: LegalSidebarProps) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -66%' }
    );

    sections.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [sections]);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="sticky top-24 hidden md:block">
      <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-4">
        On this page
      </h3>
      <ul className="space-y-1">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={(e) => handleClick(e, section.id)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                activeId === section.id
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-text-muted hover:text-text hover:bg-card-hover'
              )}
            >
              <span className="w-4 h-4 shrink-0">{section.icon}</span>
              <span className="line-clamp-2">{section.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
