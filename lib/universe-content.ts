/**
 * OUR LITTLE UNIVERSE — everything personal lives in this one file.
 *
 * Replace the placeholder photos in /public/images, the recording in
 * /public/audio, and any text below. Nothing else needs to change:
 * every screen reads its words, images and sounds from here.
 */

export type PlanetId = 'memory' | 'little' | 'firsts' | 'tomorrow'
export type SecretId = 'wish' | 'stars' | 'letter' | 'voice' | 'invisible' | 'proposal'

export type PlanetContent = {
  id: PlanetId
  index: string
  name: string
  description: string
  image: string
  /** Main glow + accent colours used across the galaxy and the planet's world. */
  aura: string
  accent: string
  /**

   * Small caption shown under the title inside the planet world.
   */
  kicks: string
}

export type Memory = {
  id: string
  title: string
  date: string
  description: string
  note: string
  image: string
}

export type Milestone = {
  id: string
  title: string
  date: string
  story: string
  image: string
}

export type Dream = {
  id: string
  title: string
  description: string
}

export const planetOrder: PlanetId[] = ['memory', 'little', 'firsts', 'tomorrow']

export const planets: Record<PlanetId, PlanetContent> = {
  memory: {
    id: 'memory',
    index: '01',
    name: 'Memory Lane',
    description: 'Little moments that became big memories.',
    image: '/images/planet-memory.png',
    aura: '#F4A8CF',
    accent: '#FFD59A',
    kicks: 'A little rose-coloured galaxy of things worth keeping.',
  },
  little: {
    id: 'little',
    index: '02',
    name: 'The Little Things',
    description: 'All the little things I adore about you.',
    image: '/images/planet-little.png',
    aura: '#C4A6FF',
    accent: '#F4A8CF',
    kicks: 'Soft lavender reasons, drifting like lanterns.',
  },
  firsts: {
    id: 'firsts',
    index: '03',
    name: 'Our Story',
    description: 'Every first that became a forever memory.',
    image: '/images/planet-firsts.png',
    aura: '#7DADFF',
    accent: '#C4A6FF',
    kicks: 'A constellation of beginnings, one star at a time.',
  },
  tomorrow: {
    id: 'tomorrow',
    index: '04',
    name: 'Tomorrowland',
    description: "All the things we haven't done yet.",
    image: '/images/planet-tomorrow.png',
    aura: '#FFD59A',
    accent: '#F4A8CF',
    kicks: 'A warm golden world of plans we still get to make.',
  },
}

export const personal = {
  /**
   * Secret word he can type anywhere on the keyboard (or double-tap "#SOUL")
   * to trigger a quiet shower of stars and a hidden note.
   */
  secretWord: 'soul',
  secretEasterEggTitle: 'You found the hidden #SOUL spark.',
  secretEasterEggMessage: 'Out of every word in every language, ours is still my favourite.',
}

export const wishJar = {
  eyebrow: 'Leave a wish for 2027',
  title: 'Seal a wish in the stars',
  subtitle: 'Write one thing you hope we do, feel, or chase together in 2027.',
  placeholder: 'I wish for us to...',
  saveLabel: 'Seal my wish ✨',
  editLabel: 'Write another wish',
  savedLabel: 'Sealed among the stars',
}

export const keepsake = {
  buttonLabel: 'Save keepsake postcard',
  downloadingLabel: 'Painting your postcard...',
  eyebrow: 'Our Little Universe · #SOUL',
  subtitle: 'For you, always — here is to 2027.',
}

export const intro = {
  eyebrow: 'A little something, just for you.',
  headlineLineOne: 'Out of all the places in this universe...',
  headlineLineTwo: 'I think my favourite place is wherever you are.',
  cta: 'Come find me ✨',
  footer: 'Made with love, somewhere in this universe. #SOUL',
}

export const galaxy = {
  title: 'Our Little Universe',
  hint: 'Choose a world to wander into.',
  heartName: 'The Heart of Our Universe',
  heartDescription: 'The little secret at the center of everything.',
  heartLockedHint: 'Still sleeping — visit all four worlds to wake it.',
  heartUnlockedNotice: 'The heart of our universe just woke up.',
  secretsHint: 'Little secrets are hiding between the stars.',
  discoveredLabel: 'secrets found',
}

export const heart = {
  lines: [
    'The universe is ridiculously big.',
    'There are billions of stars, countless galaxies, and so many places I have never seen.',
    'But somehow, in this enormous universe, I found you.',
    "And if I had to start over a thousand times, I'd still hope to find my way to you.",
  ],
  cta: 'One more year with you? ❤️',
  skip: 'Skip ahead',
}

export const memoryLane = {
  title: 'Some moments deserve their own little galaxy.',
  subtitle: 'Tap a floating photograph to open the memory inside.',
  memories: [
    {
      id: 'm1',
      title: 'A Night to Remember',
      date: 'Memory 01',
      description: 'Our most special Qawwali night.',
      note: "I'd live this one again.",
      image: '/images/memory-lane-1.jpg',
    },
    {
      id: 'm2',
      title: 'Where We Found the Words',
      date: 'Memory 02',
      description:
        'A familiar place that became special when we finally shared what was in our hearts.',
      note: 'I keep this one in my pocket.',
      image: '/images/memory-lane-2.jpg',
    },
    {
      id: 'm3',
      title: 'Our First Ride Together',
      date: 'Memory 03',
      description: 'The beginning of our little adventures, one bus journey at a time.',
      note: 'My favourite kind of journey.',
      image: '/images/memory-lane-3.jpg',
    },
    {
      id: 'm4',
      title: 'A Place Called Ours',
      date: 'Memory 04',
      description: 'Those beautiful days when we got to share the little things, every single day.',
      note: 'You, always.',
      image: '/images/memory-lane-4.jpg',
    },
  ] satisfies Memory[],
}

export const littleThings = {
  title: "It's the little things, always.",
  subtitle: 'Tap a little light to let a reason out.',
  randomLabel: 'Give me a random reason',
  messages: [
    "The way ordinary days feel special just because you're in them.",
    "How safe and easy everything feels when it's just us.",
    "How you're part of so many of my firsts, and somehow, discovering new things feels even more special because I get to experience them with you.",
    'The way you ragebait me just to watch me get annoyed, and then laugh about it. I may get angry, but honestly, I love hearing you laugh.',
    "How sometimes you just know what I'm feeling, even before I manage to put it into words. (Sometimes, chapri. Not always.)",
    'How a part of me I never knew was looking for a home somehow seems to have found one in you.',
    'How even the versions of myself I struggle to love are met with a kind of love from you that makes them a little easier to accept.',
    'The way you love me through your actions, in all the little things you do that say more than words ever could.',
  ],
}

export const ourFirsts = {
  title: 'Every beginning gave us something beautiful.',
  subtitle: 'Follow the glowing path — every star holds a chapter of our story.',
  milestones: [
    {
      id: 'f1',
      title: 'The First Hello',
      date: 'Chapter 01',
      story:
        'Sunlight through the classroom window, two voices talking effortlessly, and the quiet beginning of everything I never knew I was waiting for.',
      image: '/images/first-chapter-1.jpg',
    },
    {
      id: 'f2',
      title: 'Our First Date',
      date: 'Chapter 02',
      story:
        'Two bowls of ice cream, easy laughter across a small wooden table, and the sweetest feeling that hours with you pass in seconds.',
      image: '/images/first-chapter-2.jpg',
    },
    {
      id: 'f3',
      title: 'The Long-Awaited Moment',
      date: 'Chapter 03',
      story:
        'Warm fairy lights, dressed-up smiles, and that unforgettable moment when waiting finally turned into standing right beside you.',
      image: '/images/first-chapter-3.jpg',
    },
    {
      id: 'f4',
      title: 'Closer Than Ever',
      date: 'Chapter 04',
      story:
        'Long evening shadows stretching down a quiet street, our fingers intertwined, saying everything without needing a single word.',
      image: '/images/first-chapter-4.jpg',
    },
    {
      id: 'f5',
      title: 'Through It All, Together',
      date: 'Chapter 05',
      story:
        'Cool night air, cozy hoodies, and your gentle hand tucking my hair back — proving that home is wherever we stand together.',
      image: '/images/first-chapter-5.jpg',
    },
    {
      id: 'f6',
      title: 'A Little Forever',
      date: 'Chapter 06',
      story:
        'Bright afternoon light, smiling side by side, and the quiet certainty that every chapter ahead of us only gets brighter from here.',
      image: '/images/first-chapter-6.jpg',
    },
  ] satisfies Milestone[],
}

export const tomorrowland = {
  title: 'Our next little adventures.',
  description: 'We still have so many little worlds to explore.',
  subtitle: 'Tap a little world to see what we are dreaming of doing next.',
  addLabel: 'Add another dream ✨',
  dreamPlaceholderTitle: 'Give your dream a name',
  dreamPlaceholderDescription: 'What would it look like, feel like, taste like?',
  dreams: [
    {
      id: 'd1',
      title: 'A little getaway, somewhere far away from everything, with just us.',
      description: '',
    },
    {
      id: 'd2',
      title: 'Living together again, under the same roof, making a home out of ordinary days.',
      description: '',
    },
    {
      id: 'd3',
      title:
        '365 more little adventures — Sufi nights, evening walks, spontaneous night bike rides, and everything in between.',
      description: '',
    },
    {
      id: 'd4',
      title:
        'A day at an adventure park, trying all the rides and probably screaming our lungs out.',
      description: '',
    },
    {
      id: 'd5',
      title: 'A late-night car drive, with no particular destination and no hurry to get back.',
      description: '',
    },
    {
      id: 'd6',
      title:
        'And hey, I still have points left on my Smash card, so maybe a little Smash date toooo!',
      description: '',
    },
  ] satisfies Dream[],
}

export const surprises = {
  shootingStar: {
    title: 'You caught a shooting star.',
    message:
      'If I could make one wish for 2027, it would be to make a thousand more memories with you.',
    hint: 'A star is crossing the sky...',
  },
  constellation: {
    title: 'The Constellation of Us',
    hint: 'Some of these stars are not quite what they seem. Follow the quiet glow.',
    hintShort: 'Some stars are waiting',
    message: 'Even the stars found their way to each other.',
    closeLabel: 'Return to the galaxy',
    intro: {
      eyebrow: 'A hidden constellation',
      message: "Somewhere among these stars, there's a little something waiting for you.",
      supporting: 'Connect the stars and discover what the universe has been hiding.',
      cta: "Let's find it ✨",
    },
    puzzleHeading: 'Connect the little lights.',
    guidance: "Follow the little lights. They're trying to tell you something.",
    hintLabel: 'Little hint',
    resetLabel: 'Start over',
    wrongFeedback: 'Not that one — follow the little lights.',
    hintFeedback: 'One little light is glowing in {position}.',
    solvedEyebrow: 'Found, in the stars',
    solvedLines: [
      'Look at that. Even the stars found their way to each other.',
      "Maybe we're just two little stars in an enormous universe, but I'm glad our paths crossed.",
    ],
    surprise: {
      eyebrow: 'A little surprise',
      button: 'Discover your little surprise 💗',
      hideLabel: 'Tuck it back into the stars',
      title: 'Just the Two of Us',
      message:
        "The car rides we had at night, the songs, the moments, and all the little things we did. They might seem funny, but they're memories I'll always hold close. So many little moments, yet so unforgettable.",
      caption: '',
      image: '/images/constellation-surprise-car.jpg',
      imageAlt:
        'A couple smiling together inside a car at night with warm streetlights glowing outside.',
      signature: "Let's meet ASAP",
    },
  },
  letter: {
    title: 'A little love note',
    subtitle: 'Found drifting near the edge of the galaxy.',
    salutation: 'To you, my favourite person,',
    body: [
      'I have tried to write this a dozen times, and every version feels too small for how much you mean to me.',
      'Thank you for the laughter on ordinary days, for the way you make everything feel a little lighter, and for being my favourite person to come home to.',
      'You know me in a way that still surprises me. Being loved by you feels like finding a whole warm planet in the middle of nowhere.',
      'Whatever this new year brings, I hope it brings more of us.',
    ],
    signature: 'Always, me',
  },
  voice: {
    title: 'A voice from another galaxy',
    subtitle: 'A tiny message, transmitted across the stars just for you.',
    src: '/audio/voice-note.wav',
    caption: '',
  },
  invisible: {
    title: 'You found the invisible planet.',
    message:
      'Almost nobody notices it floating there. I like to think it is because it was always meant for you — the quiet, hidden little world where all my favourite feelings for you live.',
  },
  proposal: {
    eyebrow: 'A secret promise by the sea',
    title: 'Under the same sky, forever.',
    subtitle: 'A quiet little dream, made of moonlight, waves, and pure love.',
    message:
      "A little glimpse of a moment we haven't lived yet... but perhaps one day, we'll look back and smile at how it all began. Until then, let this be our little preview of forever.",
    signature: 'Forever yours. #SOUL',
  },
  secretKeeper: {
    eyebrow: '6 of 6 secrets discovered',
    title: 'Secret Keeper.',
    message:
      'You found every single secret I hid for you among the stars. I guess you really do know my heart — thank you for wandering slowly enough to notice all the little things.',
    signature: 'Always, endlessly yours. #SOUL',
  },
}

export const resetJourney = {
  label: 'Start completely fresh',
  prompt: 'Reset all explored worlds, secrets, and wishes?',
  confirm: 'Yes, start fresh',
  cancel: 'Keep my journey',
}

export const finale = {
  year: '2027',
  headline: "Here's to another year of us.",
  supporting:
    'More memories. More silly moments. More adventures. More reasons to love you.',
  letterHeading: 'One thing I want you to know before this year ends...',
  letter: [
    'Before this year closes, I want you to know how much lighter everything feels with you in it.',
    'Thank you for the laughter, the patience, and the small ordinary evenings that somehow became my favourite part of every week.',
    "I don't know what 2027 will look like, and I don't need to — as long as there is a little more of us in it.",
    'Here is to another year of inside jokes, long talks, beautiful nights, and a universe that still feels like ours.',
  ],
  signature: 'Forever our little universe. ✨ #SOUL',
  replayLabel: 'Read that again',
  restartLabel: 'Return to the beginning',
}

/** Small UI labels that do not need personalizing. */
export const ui = {
  backToGalaxy: 'Back to the galaxy',
  explored: 'Explored',
  explore: 'Explore',
  locked: 'Sleeping',
  memory: 'Memory',
  of: 'of',
  close: 'Close',
  randomReason: 'Give me a random reason',
  anotherReason: 'One more reason',
  addDream: 'Add another dream ✨',
  saveDream: 'Send it to Tomorrowland',
  cancel: 'Not yet',
  play: 'Play',
  pause: 'Pause',
  muted: 'Sound is off',
  musicOff: 'Ambient music is off',
  musicOn: 'Pause ambient music',
  sfxOn: 'Mute little sounds',
  sfxOff: 'Play little sounds',
  wish: {
    title: 'Your wish is sealed.',
  },
  enterGalaxy: 'Enter our universe',
}
