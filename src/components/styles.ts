// Class strings shared by several pages, so a button, a link or a title looks
// the same on all of them. Callers add width, margins and alignment only.

export const pageTitle =
  'font-serif text-4xl leading-none font-bold tracking-tight text-balance text-text-primary sm:text-5xl lg:text-6xl';

export const pageIntro =
  'mt-4 max-w-prose text-base leading-relaxed text-pretty text-text-secondary lg:text-lg';

export const sectionTitle =
  'font-serif text-2xl leading-tight font-bold tracking-tight text-balance text-text-primary lg:text-3xl';

/** The main action. One per view. */
export const solidButton =
  'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg bg-accent px-7 text-base font-semibold whitespace-nowrap text-accent-ink outline-accent transition hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-4 active:translate-y-px active:bg-accent disabled:cursor-wait disabled:opacity-70';

/** `quietLink` without its colour, for other backgrounds. */
export const underlinedLink =
  'inline-flex min-h-11 items-center rounded-sm underline decoration-text-muted underline-offset-4 outline-accent transition-colors hover:text-text-primary hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 active:text-accent';

/** Any action that is not the main one. */
export const quietLink = `${underlinedLink} text-text-secondary`;

/** A secondary action drawn as a button, for when the main one is elsewhere. */
export const ghostButton =
  'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-text-muted/70 bg-surface-1 px-6 text-base font-semibold text-text-primary outline-accent transition-colors hover:border-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-70';

export const fieldLabel = 'block font-semibold text-text-primary';
export const fieldHint = 'mt-1 text-sm leading-relaxed text-text-muted';
export const fieldError = 'mt-1 text-sm leading-relaxed text-accent-soft';
export const fieldControl =
  'min-h-12 w-full rounded-lg border border-text-muted/70 bg-surface-1 px-4 py-2.5 text-base text-text-primary scheme-dark outline-accent transition-colors hover:border-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 aria-[invalid=true]:border-accent aria-[invalid=true]:border-2';
