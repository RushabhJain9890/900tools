import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact 900 Tools',
  description: 'Reach the 900 Tools and AnantGrow team for feedback or partnerships.',
};

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'tools@anantgrow.com';
  const formUrl = process.env.NEXT_PUBLIC_CONTACT_FORM_URL ?? 'https://www.anantgrow.com/contact';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-heading text-3xl font-extrabold text-ivory">Contact</h1>
      <p className="text-sm text-muted leading-relaxed">
        Found a bug, want to suggest a new utility, or interested in custom digital solutions from AnantGrow?
      </p>
      <div className="rounded-2xl border hairline-border bg-surface p-6 space-y-3 text-sm">
        <p className="text-ivory">
          Email:{' '}
          <a href={`mailto:${email}`} className="text-gold hover:underline">
            {email}
          </a>
        </p>
        <p className="text-ivory">
          Agency Contact:{' '}
          <a href={formUrl} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
            {formUrl}
          </a>
        </p>
        <p className="text-xs text-muted leading-relaxed">
        Cookies are used only to save your favorite choices—no other data is saved in cookies, and all cookies are stored locally on your browser, never on our servers.
      </p>
    </div>
      <p className="text-xs text-muted leading-relaxed">
        Cookies are used only to save your favorite choices—no other data is saved in cookies, and all cookies are stored locally on your browser, never on our servers.
      </p>
    </div>
  );
}
