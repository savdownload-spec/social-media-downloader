'use client';

import { Section, SectionHeading } from '@/components/layout/Section';
import { Reveal } from '@/components/ui/Reveal';
import { ReviewMarquee } from '@/components/reviews/ReviewMarquee';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import { ReviewSummaryBadge } from '@/components/reviews/ReviewSummaryBadge';
import { Review } from '@/components/reviews/ReviewCard';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

type Props = {
  reviews: Review[];
  summary: { averageRating: number | null; reviewCount: number };
};

export function Testimonials({ reviews, summary }: Props) {

  return (
    <Section variant="default" id="testimonials">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <SectionHeading
          eyebrow="Loved by SavDown Users"
          title={
            <>
              Real feedback from people using <span className="text-gradient">SavDown</span> every day.
            </>
          }
          description=""
        />
        <ReviewSummaryBadge
          averageRating={summary?.averageRating ?? null}
          totalApproved={summary?.reviewCount ?? 0}
          className="mt-3"
        />
      </div>

      {/* ReviewMarquee itself renders nothing when reviews is empty, so no
          separate empty-state is needed here while the review system is new. */}
      <ReviewMarquee reviews={reviews} />

      <div className="mt-10 text-center">
        <Link
          href="/reviews"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-base font-semibold text-text bg-white dark:bg-card border border-border hover:border-primary/40 hover:bg-primary-light transition-all active:scale-[0.98]"
        >
          See All Reviews <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="mt-16 max-w-2xl mx-auto">
        <ReviewForm />
      </div>
    </Section>
  );
}
