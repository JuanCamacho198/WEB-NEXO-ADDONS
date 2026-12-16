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
  'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg bg-accent px-7 text-base font-semibold whitespace-nowrap text-accent-ink outline-accent transition hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-4 active:translate-y-px active:bg-accent';

/** `quietLink` without its colour, for other backgrounds. */
export const underlinedLink =
  'inline-flex min-h-11 items-center rounded-sm underline decoration-text-muted underline-offset-4 outline-accent transition-colors hover:text-text-primary hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 active:text-accent';

/** Any action that is not the main one. */
export const quietLink = `${underlinedLink} text-text-secondary`;
