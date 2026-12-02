/**
 * Wording for the public /classify landing. Shared by the page
 * (ClassifyLanding.tsx) and the build-time prerender
 * (scripts/prerender-routes.ts), so what crawlers read and what visitors see
 * stay the same. Keep it plain data: the prerender runs in Node.
 */

export const CLASSIFY_LANDING = {
  heading: 'Classify Disease',
  subheading: 'An AI brief from a photo of your pet',
  intro:
    "Upload a clinical photo of a pet's skin, eye or other visible problem. Pawmed AI returns a structured brief: what it observed, possible conditions to consider, and suggested next steps to discuss with a veterinarian.",
  accountNote:
    'Decision support, not a diagnosis. A free account is needed to upload a photo.',
  steps: [
    {
      title: 'Upload a clear photo',
      detail:
        "Photograph the skin, eye or other visible problem in good light. Add the species, age and how long it's been going on.",
    },
    {
      title: 'Get a structured brief',
      detail:
        'Pawmed AI describes what it sees, lists possible conditions to consider and suggests next steps.',
    },
    {
      title: 'Take it to your vet',
      detail:
        'Share or download the brief so your veterinarian starts with an organised summary.',
    },
  ],
  photoTips: [
    'Use daylight or a bright lamp, and avoid flash glare.',
    'Fill the frame with the problem area, then add one wider shot for context.',
    'Hold still: a blurry photo makes the brief less reliable.',
    'Part the fur so the skin is visible.',
  ],
  limits:
    "The brief is decision support. It can't replace a physical examination, blurry or partial photos make it less reliable, and not every condition or species is supported yet.",
  urgent:
    'If your pet has trouble breathing, a severe injury or may have swallowed something toxic, skip the app and go to a vet clinic now.',
  questions: [
    {
      q: 'Can AI diagnose my pet from a photo?',
      a: 'No. A photo shows only the surface, so Pawmed AI suggests possibilities to discuss with a veterinarian; only a vet who examines your pet can diagnose it.',
    },
    {
      q: 'Who is it for?',
      a: 'Veterinary professionals who want a quick structured summary, veterinary students practising differential diagnosis, and pet owners preparing for a vet visit.',
    },
    {
      q: 'Which problems and animals does it cover?',
      a: 'It works best on visible problems such as skin, coat and eye changes. Not every condition or species is supported yet; the release notes list current limitations.',
    },
  ],
} as const
