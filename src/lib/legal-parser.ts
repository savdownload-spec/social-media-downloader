import type { ReactNode } from 'react';
import {
  Database, Settings, Share2, Shield, Lock, Cookie, Users, Mail, Bell, FileText,
  AlertTriangle, CreditCard, DollarSign, XCircle, User, Copyright, AlertCircle,
  Clock, Package, Zap, CheckCircle, Key, Coins, Phone, BarChart3, ListOrdered,
  Scale, ShoppingCart,
} from 'lucide-react';

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'custom'; content: ReactNode };

export interface LegalSection {
  id: string;
  number: string;
  icon: ReactNode;
  title: string;
  blocks: ContentBlock[];
}

/**
 * Assign an appropriate icon to a section based on title keywords.
 */
export function assignSectionIcon(title: string, index: number): ReactNode {
  const lowerTitle = title.toLowerCase();
  const iconProps = { className: 'w-5 h-5' };

  // Match keywords to icons
  if (lowerTitle.includes('information') || lowerTitle.includes('collect') || lowerTitle.includes('data')) {
    return <Database {...iconProps} />;
  }
  if (lowerTitle.includes('use') || lowerTitle.includes('process') || lowerTitle.includes('purpose')) {
    return <Settings {...iconProps} />;
  }
  if (lowerTitle.includes('share') || lowerTitle.includes('disclose') || lowerTitle.includes('third')) {
    return <Share2 {...iconProps} />;
  }
  if (lowerTitle.includes('rights') || lowerTitle.includes('choices') || lowerTitle.includes('privacy')) {
    return <Shield {...iconProps} />;
  }
  if (lowerTitle.includes('security') || lowerTitle.includes('protect') || lowerTitle.includes('safe')) {
    return <Lock {...iconProps} />;
  }
  if (lowerTitle.includes('cookies') || lowerTitle.includes('tracking')) {
    return <Cookie {...iconProps} />;
  }
  if (lowerTitle.includes('children') || lowerTitle.includes('age')) {
    return <Users {...iconProps} />;
  }
  if (lowerTitle.includes('contact') || lowerTitle.includes('questions') || lowerTitle.includes('support')) {
    return <Mail {...iconProps} />;
  }
  if (lowerTitle.includes('changes') || lowerTitle.includes('updates')) {
    return <Bell {...iconProps} />;
  }
  if (lowerTitle.includes('terms') || lowerTitle.includes('agreement') || lowerTitle.includes('acceptance')) {
    return <FileText {...iconProps} />;
  }
  if (lowerTitle.includes('liability') || lowerTitle.includes('disclaimer') || lowerTitle.includes('limitation')) {
    return <AlertTriangle {...iconProps} />;
  }
  if (lowerTitle.includes('subscription') || lowerTitle.includes('payment') || lowerTitle.includes('billing')) {
    return <CreditCard {...iconProps} />;
  }
  if (lowerTitle.includes('refund') || lowerTitle.includes('return') || lowerTitle.includes('money')) {
    return <DollarSign {...iconProps} />;
  }
  if (lowerTitle.includes('service') || lowerTitle.includes('delivery') || lowerTitle.includes('shipping')) {
    return <Package {...iconProps} />;
  }
  if (lowerTitle.includes('cancellation') || lowerTitle.includes('terminate') || lowerTitle.includes('cancel')) {
    return <XCircle {...iconProps} />;
  }
  if (lowerTitle.includes('account') || lowerTitle.includes('user') || lowerTitle.includes('registration')) {
    return <User {...iconProps} />;
  }
  if (lowerTitle.includes('intellectual') || lowerTitle.includes('copyright') || lowerTitle.includes('dmca')) {
    return <Copyright {...iconProps} />;
  }
  if (lowerTitle.includes('notice') || lowerTitle.includes('takedown') || lowerTitle.includes('complaint')) {
    return <AlertCircle {...iconProps} />;
  }
  if (lowerTitle.includes('time') || lowerTitle.includes('processing') || lowerTitle.includes('delay')) {
    return <Clock {...iconProps} />;
  }
  if (lowerTitle.includes('activation') || lowerTitle.includes('access') || lowerTitle.includes('key')) {
    return <Key {...iconProps} />;
  }
  if (lowerTitle.includes('credit') || lowerTitle.includes('coins') || lowerTitle.includes('balance')) {
    return <Coins {...iconProps} />;
  }
  if (lowerTitle.includes('phone') || lowerTitle.includes('call')) {
    return <Phone {...iconProps} />;
  }
  if (lowerTitle.includes('analytics') || lowerTitle.includes('marketing') || lowerTitle.includes('advertising')) {
    return <BarChart3 {...iconProps} />;
  }
  if (lowerTitle.includes('submit') || lowerTitle.includes('steps') || lowerTitle.includes('how to')) {
    return <ListOrdered {...iconProps} />;
  }
  if (lowerTitle.includes('law') || lowerTitle.includes('governing') || lowerTitle.includes('jurisdiction')) {
    return <Scale {...iconProps} />;
  }
  if (lowerTitle.includes('purchase') || lowerTitle.includes('buy') || lowerTitle.includes('transaction')) {
    return <ShoppingCart {...iconProps} />;
  }
  if (lowerTitle.includes('digital') || lowerTitle.includes('instant') || lowerTitle.includes('immediate')) {
    return <Zap {...iconProps} />;
  }
  if (lowerTitle.includes('confirmation') || lowerTitle.includes('verified') || lowerTitle.includes('confirmed')) {
    return <CheckCircle {...iconProps} />;
  }

  // Default fallback
  return <FileText {...iconProps} />;
}

/**
 * Generate a URL-safe ID from a section title.
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/**
 * Parse markdown-style policy content into structured sections.
 * Sections are marked by `## Title` and contain blocks of text, subheadings, and lists.
 */
export function parsePolicyContent(content: string): LegalSection[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const sections: LegalSection[] = [];
  let currentSection: { title: string; blocks: ContentBlock[] } | null = null;
  let index = 0;

  const pushCurrentSection = () => {
    if (currentSection && (currentSection.title || currentSection.blocks.length)) {
      const sectionNumber = sections.length + 1;
      sections.push({
        id: slugify(currentSection.title),
        number: sectionNumber.toString().padStart(2, '0'),
        icon: assignSectionIcon(currentSection.title, sectionNumber - 1),
        title: currentSection.title,
        blocks: currentSection.blocks,
      });
    }
  };

  while (index < lines.length) {
    const line = lines[index].trim();
    
    // Skip empty lines
    if (!line) {
      index += 1;
      continue;
    }

    // New section heading
    if (line.startsWith('## ')) {
      pushCurrentSection();
      currentSection = { title: line.slice(3).trim(), blocks: [] };
      index += 1;
      continue;
    }

    // No current section yet, skip
    if (!currentSection) {
      index += 1;
      continue;
    }

    // Subheading
    if (line.startsWith('### ')) {
      currentSection.blocks.push({ type: 'subheading', text: line.slice(4).trim() });
      index += 1;
      continue;
    }

    // List items
    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith('- ')) {
        items.push(lines[index].trim().slice(2).trim());
        index += 1;
      }
      currentSection.blocks.push({ type: 'list', items });
      continue;
    }

    // Paragraph
    const paragraph: string[] = [];
    while (index < lines.length) {
      const next = lines[index].trim();
      if (!next || next.startsWith('## ') || next.startsWith('### ') || next.startsWith('- ')) {
        break;
      }
      paragraph.push(next);
      index += 1;
    }
    if (paragraph.length > 0) {
      currentSection.blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
    }
  }

  pushCurrentSection();
  return sections;
}
