<div align="center">

# Our Little Universe

### #SOUL

**An interactive love letter, written in starlight.**

Four little worlds. Five hidden secrets. One heart at the centre of it all — built for you, and for hello, 2027.

</div>

---

## The idea

**Our Little Universe** is a personal gift disguised as a tiny galaxy. It is not a card you read once and close; it is a place to wander through. Memories drift past like polaroids, reasons hide inside little lights, firsts are strung together as constellations, and the future is something you get to add to.

The whole thing was made to say two simple things: *I love you*, and *hello, 2027*. **#SOUL** is stamped on every corner of it.

If you are reading this, you are probably my favourite person in the entire galaxy. Welcome to our little universe.

## The journey

| Stop | What waits there |
| --- | --- |
| **The opening** | A quiet invitation to come find me. |
| **The galaxy** | A hand-painted star map with four worlds in orbit, a sleeping heart at the centre, and secrets tucked between the stars. |
| **Memory Lane** | Floating photographs, each holding a moment worth keeping. Tap one to open the memory inside. |
| **The Little Things** | Little lights drifting like lanterns. Tap one to let a reason out — or ask for a random one. |
| **Our Firsts** | A glowing path of stars, one for every beginning that became part of our story. |
| **Tomorrowland** | Warm golden dream orbs full of plans we still get to make. You can add your own dreams too. |
| **The Heart of Our Universe** | Sleeping until all four worlds have been explored. When it wakes, it has something to tell you. |
| **Hello, 2027** | A sunrise, a final letter, and a button to read it all again. |

## Secrets among the stars

Five secrets hide in plain sight. The galaxy keeps count with a quiet **"secrets found"** counter — no pressure, just a reason to poke around.

- A wish that crosses the sky
- A hidden constellation puzzle that opens a whole sky of its own
- A love note adrift near the edge of the galaxy
- A voice from another galaxy
- A planet almost nobody notices

<details>
<summary><strong>How to find them (spoilers)</strong></summary>

1. **Shooting star** — catch the star as it streaks across the sky.
2. **The Constellation of Us** — tap the quiet cluster of stars above the heart, then connect seven of the ten scattered lights in the right order to draw the heart. A little hint button is there if you get stuck.
3. **A little love note** — open the floating envelope near the edge of the galaxy.
4. **A voice from another galaxy** — open the floating voice capsule.
5. **The invisible planet** — tap the tiny hidden planet floating in the galaxy.

</details>

## Make it yours

Almost everything personal lives in one file: [`lib/universe-content.ts`](lib/universe-content.ts). Every screen reads its words, images, colours, and sounds from there.

| What you want to change | Where it lives |
| --- | --- |
| Every word: intro, planet names, memories, reasons, firsts, dreams, letters, finale | `lib/universe-content.ts` |
| Planet glow colours and captions | `planets` in `lib/universe-content.ts` |
| Photos, polaroids, and planet artwork | `public/images/` |
| The voice note and its caption | `public/audio/voice-note.wav` and `surprises.voice.caption` |
| The constellation puzzle copy and hidden surprise | `surprises.constellation` in `lib/universe-content.ts` |
| The constellation's star positions and solution order | `lib/constellation-puzzle.ts` |
| Page title, description, theme colour, icons | `app/layout.tsx` |
| Colours, fonts, corners, reduced-motion rules | `app/globals.css` |
| Section labels and small UI text | `ui` in `lib/universe-content.ts` |

A few notes for personalising:

- **Photos** — swap the placeholder images in `public/images/` for your own, keeping the same filenames (or update the paths in `lib/universe-content.ts`).
- **Voice note** — replace `public/audio/voice-note.wav` with your recording, then update `surprises.voice.caption` so it no longer mentions the placeholder.
- **Constellation surprise** — after the heart is complete, the final button reveals `surprises.constellation.surprise`. Edit its title, message, caption, and signature in `lib/universe-content.ts`, and swap `public/images/constellation-surprise.png` for your own photo or illustration (or change the `image` path).
- **Finale year** — change `finale.year` in `lib/universe-content.ts`, plus the year written into `components/universe/Hello2027.tsx`, if you are celebrating a different year.
- **The #SOUL mark** — it already signs the opening (`intro.footer`) and the finale (`finale.signature`). Edit either string in `lib/universe-content.ts` to reword or move it.

## Built with

- **Next.js 16** (App Router) and **React 19** with **TypeScript**
- **Tailwind CSS v4** with semantic design tokens in `app/globals.css`
- **Framer Motion** for scene transitions, the warp effect, and gentle reveals
- **shadcn/ui** (Base UI) and **lucide-react** for controls
- **Web Audio API** for the generative soundtrack and little chimes — no music files to host
- **Vercel Analytics** in production

## Getting started

You will need Node.js 20.9+ and pnpm (the version is pinned in `package.json`).

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). For a production build:

```bash
pnpm build
pnpm start
```

No environment variables are required.

## Project map

```text
app/
  layout.tsx                 fonts, metadata, viewport, analytics
  page.tsx                   the phase machine: intro -> galaxy -> planet -> heart -> finale
  globals.css                theme tokens, fonts, keyframes, reduced-motion rules
components/
  universe/
    Intro.tsx                the opening invitation
    Galaxy.tsx               the star map: orbiting planets, heart, secrets
    PlanetScene.tsx          shared frame for each world
    MemoryLane.tsx           floating polaroids
    LittleThings.tsx         lanterns of reasons
    OurFirsts.tsx            constellation of milestones
    Tomorrowland.tsx         dream orbs + add-a-dream modal
    HeartFinale.tsx          the heart's message
    Hello2027.tsx            the sunrise finale
    SecretObjects.tsx        note, voice capsule, and invisible planet objects
    ShootingStar.tsx         the wish that crosses the sky
    ConstellationPuzzle.tsx  full-screen connect-the-stars puzzle and secret surprise
    constellation/
      ConstellationBackdrop.tsx  nebula, twinkling starfield, floating particles
      CursorTrail.tsx       delicate glowing pointer trail
      PuzzleBoard.tsx       interactive stars, luminous lines, heart celebration
    surprises/
      Constellation.tsx      the quiet discovery cluster (and its completed heart)
      SurpriseModals.tsx     wish, love note, voice, and invisible planet modals
    Planet.tsx               reusable painted planet
    CosmicCanvas.tsx         starfield + nebula backdrop
    Overlay.tsx              accessible modal shell
    AudioControls.tsx        music + sound toggles
    GlowButton.tsx           the signature glowing button
  ui/                        shadcn base components
lib/
  universe-content.ts        every word, image, sound, and colour (start here)
  constellation-puzzle.ts    constellation star coordinates, solution, and hint wording
  use-universe-progress.ts   explored worlds, secrets, dreams, constellation completion
  ambient-audio.ts           Web Audio pads, bells, and chimes
  use-universe.ts            external-store hook for audio state
  colors.ts                  small colour helpers
  utils.ts                   class-name helper
public/
  images/                    planet, memory, first, and finale artwork
  audio/voice-note.wav       your voice note
next.config.mjs              image settings + security headers
```

## Little details worth knowing

- **Progress is saved per device.** Explored worlds, found secrets (including a completed constellation puzzle), constellation stars, custom dreams, and the heart notice are stored in `localStorage` under `our-little-universe:progress:v1`. Clearing site data resets the journey, which is also a nice way to experience it fresh.
- **Sound never autoplays.** The generative soundtrack starts after the first tap or key press, and only if it was left on. Music and sound-effect preferences live under `our-little-universe:audio`.
- **Made to be comfortable.** Every interactive element is a real button with a label, motion respects `prefers-reduced-motion`, and the galaxy switches from an orbiting desktop layout to a simple list on small screens.
- **One file to make it ours.** If you only open one file to personalise this, open `lib/universe-content.ts`. **#SOUL**
- **Deploying.** Push this repository to GitHub and import it into Vercel, or use Publish from v0. No configuration needed.

## The #SOUL note

This is not a template with our names typed in. It is ours: our mornings, our inside jokes, our firsts, our someday-plans, and a voice note left somewhere near the edge of the galaxy.

If you found your way here, take your time. Visit all four worlds. Wake the heart. Say hello to 2027.

<div align="center">

**#SOUL**

*Made with love, somewhere in this universe.*

</div>
