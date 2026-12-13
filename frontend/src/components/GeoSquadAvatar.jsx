import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

/**
 * Geo-Squad — 11 Interactive Flat-Geometric Bauhaus SVG Mascots for ASIK!
 * One unique mascot per official Telkom University politeness category (1–11):
 *
 *  01 sapa    Kapsul         Mint     — Kesopanan positif
 *  02 rama    Awan           Sky      — Kesopanan negatif
 *  03 sindir  Segitiga       Cobalt   — Sarkastik
 *  04 cemooh  Berlian        Rose     — Menghina
 *  05 ironi   Slab miring    Periwinkle — Ironi
 *  06 bentak  Bintang-blob   Merah    — Memarahi
 *  07 tegur   Blok persegi   Amber    — Teguran
 *  08 cerca   Trapesium      Magenta  — Kritik berlebihan
 *  09 provo   Api            Oranye   — Provokatif
 *  10 keluh   Tetesan        Violet   — Keluhan/emosional
 *  11 ulang   Blob 3 bukit   Pink     — Bahasa berulang
 *
 * Motion: transformBox 'view-box' anchors, interruptible springs, fine-pointer gaze tracking,
 * poke squash-and-stretch with speech bubble, staggered natural blinking, prefers-reduced-motion safe.
 */

export const GEO_SQUAD_MEMBERS = [
  {
    id: 'sapa', code: 1, name: 'Sapa', tagline: 'Ramah & Hangat', defaultMood: 'happy',
    blinkDelay: 0.3, blinkDuration: 4.1,
    bodyColor: '#1CE3C8', cheekColor: '#12C5AD', sparkColor: '#1CE3C8', lightBg: '#DFFBF5', darkBg: '#133A3B',
    greetings: ['Hai! Yuk jaga bahasa santun!', 'Senang bisa nemenin kamu!', 'Sapaan hangat bikin adem!'],
  },
  {
    id: 'rama', code: 2, name: 'Rama', tagline: 'Santun & Formal', defaultMood: 'calm',
    blinkDelay: 1.5, blinkDuration: 4.7,
    bodyColor: '#7DD3FC', cheekColor: '#4EB8EE', sparkColor: '#38BDF8', lightBg: '#E6F5FE', darkBg: '#182F52',
    greetings: ['Mohon maaf, boleh izin bertanya?', 'Tenang, kita baca pelan-pelan.', 'Permisi, siap menganalisis!'],
  },
  {
    id: 'sindir', code: 3, name: 'Sindir', tagline: 'Kritis & Jeli', defaultMood: 'sarcastic',
    blinkDelay: 2.4, blinkDuration: 5.1,
    bodyColor: '#3B5BFF', cheekColor: '#2945D9', sparkColor: '#6F6EFF', lightBg: '#E7ECFF', darkBg: '#1C2658',
    greetings: ['Hmm, yakin itu bukan sarkas?', 'Mataku jeli baca sindiran lho.', 'Pujian yang kebalik itu ketahuan!'],
  },
  {
    id: 'cemooh', code: 4, name: 'Cemooh', tagline: 'Merendahkan', defaultMood: 'sneer',
    blinkDelay: 1.1, blinkDuration: 4.9,
    bodyColor: '#F43F5E', cheekColor: '#BE123C', sparkColor: '#F43F5E', lightBg: '#FFE4EA', darkBg: '#431A2B',
    greetings: ['Hehe, hinaan itu melukai lho.', 'Serangan pribadi? No thanks.', 'Kata kasar tidak bikin kamu menang.'],
  },
  {
    id: 'ironi', code: 5, name: 'Ironi', tagline: 'Pura-pura Heran', defaultMood: 'eyeroll',
    blinkDelay: 2.0, blinkDuration: 5.4,
    bodyColor: '#6F6EFF', cheekColor: '#5251DB', sparkColor: '#6F6EFF', lightBg: '#EAEAFF', darkBg: '#25255E',
    greetings: ['Oh, "layanan prioritas" ya...', 'Katanya sih begitu. Katanya.', 'Realitanya beda dari janji nih.'],
  },
  {
    id: 'bentak', code: 6, name: 'Bentak', tagline: 'Meledak-ledak', defaultMood: 'shout',
    blinkDelay: 0.7, blinkDuration: 3.9,
    bodyColor: '#EF4444', cheekColor: '#B91C1C', sparkColor: '#EF4444', lightBg: '#FEE2E2', darkBg: '#471C1F',
    greetings: ['HEI! Turunkan nadanya dong!', 'Marah-marah bikin capek sendiri.', 'Tarik napas dulu, yuk!'],
  },
  {
    id: 'tegur', code: 7, name: 'Tegur', tagline: 'Lurus & Tegas', defaultMood: 'stern',
    blinkDelay: 1.7, blinkDuration: 4.6,
    bodyColor: '#FBBF24', cheekColor: '#D99A06', sparkColor: '#F59E0B', lightBg: '#FEF3C7', darkBg: '#473A15',
    greetings: ['Tolong dijaga sikapnya ya.', 'Teguran boleh, asal sopan.', 'Aturan itu ada alasannya.'],
  },
  {
    id: 'cerca', code: 8, name: 'Cerca', tagline: 'Kritik Berlebihan', defaultMood: 'harsh',
    blinkDelay: 2.7, blinkDuration: 5.0,
    bodyColor: '#C026D3', cheekColor: '#8E1AA0', sparkColor: '#C026D3', lightBg: '#FAE8FF', darkBg: '#3A1A47',
    greetings: ['Kritik boleh, menghakimi jangan.', '"Gagal total"? Coba kasih solusi.', 'Kritik konstruktif lebih didengar.'],
  },
  {
    id: 'provo', code: 9, name: 'Provo', tagline: 'Suka Memancing', defaultMood: 'taunt',
    blinkDelay: 0.5, blinkDuration: 4.3,
    bodyColor: '#F97316', cheekColor: '#C2540A', sparkColor: '#F97316', lightBg: '#FFEDD5', darkBg: '#472A15',
    greetings: ['Ayo ribut! ...eh, jangan deh.', 'Pancingan bikin suasana panas.', 'Tantangan itu bukan diskusi!'],
  },
  {
    id: 'keluh', code: 10, name: 'Keluh', tagline: 'Lagi Capek', defaultMood: 'sad',
    blinkDelay: 1.3, blinkDuration: 5.6,
    bodyColor: '#A855F7', cheekColor: '#7E2DD0', sparkColor: '#A855F7', lightBg: '#F3E8FF', darkBg: '#33205A',
    greetings: ['Capek ya? Aku ngerti kok.', 'Boleh curhat, tapi pelan-pelan.', 'Keluhanmu penting, nadanya jaga ya.'],
  },
  {
    id: 'ulang', code: 11, name: 'Ulang', tagline: 'Heboh Berulang', defaultMood: 'dizzy',
    blinkDelay: 0.9, blinkDuration: 3.8,
    bodyColor: '#EC4899', cheekColor: '#BE2A74', sparkColor: '#EC4899', lightBg: '#FCE7F3', darkBg: '#471A36',
    greetings: ['WOY WOY WOY?! Pusing aku!', 'Hurufnya panjang bangeeet!!!', 'Tanda seru sebanyak itu? Kaget!'],
  },
]

export const GEO_SQUAD_MAP = Object.fromEntries(GEO_SQUAD_MEMBERS.map((m) => [m.id, m]))
export const GEO_SQUAD_BY_CODE = Object.fromEntries(GEO_SQUAD_MEMBERS.map((m) => [m.code, m]))

export const MOOD_LABELS = {
  happy: { label: 'Ramah & Hangat', short: 'Santun Positif' },
  calm: { label: 'Santun & Formal', short: 'Santun Formal' },
  thinking: { label: 'Sedang Menyimak...', short: 'Memindai' },
  sarcastic: { label: 'Sarkastik', short: 'Menyindir' },
  sneer: { label: 'Menghina / Merendahkan', short: 'Menghina' },
  eyeroll: { label: 'Ironi', short: 'Ironis' },
  shout: { label: 'Memarahi / Membentak', short: 'Memarahi' },
  stern: { label: 'Teguran Tegas', short: 'Menegur' },
  harsh: { label: 'Kritik Berlebihan', short: 'Menghakimi' },
  taunt: { label: 'Provokatif / Memancing', short: 'Memancing' },
  sad: { label: 'Keluhan / Emosional', short: 'Mengeluh' },
  dizzy: { label: 'Bahasa Berulang', short: 'Berulang / !!!' },
  surprised: { label: 'Kaget', short: 'Tegang / !!!' },
  grumpy: { label: 'Kesal', short: 'Berisiko Tinggi' },
}

const MOOD_POKE_LINES = {
  happy: 'Asik! Nadanya ramah banget!',
  calm: 'Sip, terkesan sopan dan rapi.',
  thinking: 'Hmm... lagi kubaca nih!',
  sarcastic: 'Eh, kok ada bau sindiran ya?',
  sneer: 'Hmph, kata-katanya merendahkan.',
  eyeroll: 'Ironis banget, ya kan?',
  shout: 'Waduh, nadanya membentak!',
  stern: 'Tegas, tapi tetap dijaga ya.',
  harsh: 'Kritiknya terlalu pedas nih.',
  taunt: 'Ini mancing keributan, nih!',
  sad: 'Duh, kedengarannya capek banget.',
  dizzy: 'Pusing! Ada pengulangan heboh!',
  surprised: 'Waduh! Agak ngegas nih!',
  grumpy: 'Aduh, kalimatnya tajam banget!',
}

/** Each of the 11 official categories maps 1:1 to its own mascot + signature mood. */
export function getGeoReactionForCode(categoryCode) {
  const member = GEO_SQUAD_BY_CODE[Number(categoryCode)] || GEO_SQUAD_BY_CODE[2]
  return { characterId: member.id, mood: member.defaultMood }
}

/** Picks a stand-in mascot for a generic mood (used while typing, before the model answers). */
export function getCharacterForMood(mood) {
  switch (mood) {
    case 'happy': return 'sapa'
    case 'sarcastic': return 'sindir'
    case 'surprised': return 'ulang'
    case 'grumpy': return 'bentak'
    default: return 'rama'
  }
}

/** Lightweight live typing mood preview (before the backend model runs). */
export function inferLiveTypingMood(text) {
  const raw = String(text || '').trim()
  if (!raw) return 'calm'

  const letters = raw.replace(/[^a-zA-Z]/g, '')
  const upperLetters = raw.replace(/[^A-Z]/g, '')
  const capsRatio = letters.length >= 6 ? upperLetters.length / letters.length : 0

  if (/\b(tolol|bodoh|goblok|anjing|anjir|bacot|bangsat|otak|sampah|diam kamu)\b/i.test(raw)) {
    return 'grumpy'
  }
  if (capsRatio >= 0.65 || /!{2,}|\?!|!\?/.test(raw)) return 'surprised'
  if (/🙃|🙂|hebat banget ya|keren banget ya|bagus deh|terserah/i.test(raw)) return 'sarcastic'
  if (/\b(terima kasih|makasih|mohon maaf|permisi|izin|tolong bantu|semangat)\b|🙏/i.test(raw)) {
    return 'happy'
  }
  return 'thinking'
}

const SIZE_MAP = { xs: 36, sm: 48, md: 68, lg: 92, xl: 112 }

const SPRING_PLAYFUL = { type: 'spring', duration: 0.44, bounce: 0.28 }
const SPRING_GAZE = { stiffness: 260, damping: 24, mass: 0.5 }
const EASE_OUT_UI = [0.23, 1, 0.32, 1]
const INK = '#1A2347'

/* ───────────────────────── Bodies: 11 unique silhouettes ───────────────────────── */

const BODIES = {
  sapa: { d: 'M 27 122 V 56 A 33 33 0 0 1 93 56 V 122 Z', cheeks: [38, 82, 78] },
  rama: {
    d: 'M 10 122 L 10 78 C 8 64, 21 53, 33 54 C 37 36, 51 28, 62 32 C 74 28, 86 38, 89 53 C 102 52, 113 64, 110 79 L 110 122 Z',
    cheeks: [38, 82, 82],
  },
  sindir: { d: 'M 10 122 L 49 32 C 54 21, 66 21, 71 32 L 110 122 Z', cheeks: [40, 80, 82] },
  // Berlian — rotated square with rounded joins
  cemooh: { d: 'M 60 26 L 108 76 L 60 126 L 12 76 Z', join: 10, cheeks: [36, 84, 80] },
  // Slab miring — leaning parallelogram
  ironi: { d: 'M 22 122 L 36 44 Q 38 32 50 32 L 92 32 Q 104 32 102 44 L 88 122 Z', cheeks: [40, 84, 82] },
  // Bintang-blob — scalloped starburst
  bentak: {
    d: 'M 16 122 C 12 106, 18 96, 14 86 C 10 75, 22 66, 22 55 C 22 43, 36 42, 43 33 C 51 23, 64 25, 72 33 C 81 26, 94 34, 96 47 C 106 54, 107 67, 100 78 C 107 88, 104 104, 98 122 Z',
    cheeks: [38, 82, 83],
  },
  // Blok persegi
  tegur: { d: 'M 18 122 V 46 Q 18 30 34 30 H 86 Q 102 30 102 46 V 122 Z', cheeks: [36, 84, 80] },
  // Trapesium — wide top
  cerca: { d: 'M 16 38 H 104 L 94 124 H 26 Z', join: 9, cheeks: [38, 82, 82] },
  // Api
  provo: {
    d: 'M 60 14 C 66 34, 96 44, 98 76 C 100 102, 84 124, 60 124 C 36 124, 20 102, 22 76 C 24 56, 40 52, 44 34 C 50 40, 54 28, 60 14 Z',
    cheeks: [36, 84, 82],
  },
  // Tetesan
  keluh: {
    d: 'M 60 18 C 74 40, 104 60, 104 88 C 104 110, 84 124, 60 124 C 36 124, 16 110, 16 88 C 16 60, 46 40, 60 18 Z',
    cheeks: [34, 86, 86],
  },
  // Blob tiga bukit
  ulang: {
    d: 'M 14 122 V 68 C 12 52, 28 44, 38 52 C 40 34, 54 28, 62 34 C 72 28, 88 34, 86 52 C 98 44, 110 54, 106 68 V 122 Z',
    cheeks: [34, 86, 80],
  },
}

function CharacterBody({ characterId, color, cheekColor }) {
  const body = BODIES[characterId] || BODIES.rama
  const [lx, rx, cy] = body.cheeks
  return (
    <g>
      <path
        d={body.d}
        fill={color}
        stroke={body.join ? color : undefined}
        strokeWidth={body.join || undefined}
        strokeLinejoin={body.join ? 'round' : undefined}
      />
      <circle cx={lx} cy={cy} r="7" fill={cheekColor} opacity="0.5" />
      <circle cx={rx} cy={cy} r="7" fill={cheekColor} opacity="0.5" />
    </g>
  )
}

/* ───────────────────────── Faces: 14 moods ───────────────────────── */

function Eyes({ cy = 64, r = 10.5, pr = 5.8, px = 47.5, pupilX, pupilY, shine = true }) {
  const lx = 47
  const rx = 73
  return (
    <>
      <circle cx={lx} cy={cy} r={r} fill="#FFFFFF" />
      <circle cx={rx} cy={cy} r={r} fill="#FFFFFF" />
      <motion.g style={{ x: pupilX, y: pupilY }}>
        <circle cx={px} cy={cy} r={pr} fill={INK} />
        <circle cx={px + 26} cy={cy} r={pr} fill={INK} />
        {shine && (
          <>
            <circle cx={px + 2} cy={cy - 2.5} r="1.7" fill="#FFFFFF" opacity="0.85" />
            <circle cx={px + 28} cy={cy - 2.5} r="1.7" fill="#FFFFFF" opacity="0.85" />
          </>
        )}
      </motion.g>
    </>
  )
}

function CharacterFace({ mood, member, reduceMotion, pupilX, pupilY, isPoked }) {
  const blinkStyle = { transformOrigin: '60px 64px', transformBox: 'view-box' }
  const blinkAnimate = reduceMotion || isPoked ? { scaleY: 1 } : { scaleY: [1, 1, 0.08, 1, 1] }
  const blinkTransition = {
    duration: member.blinkDuration,
    delay: member.blinkDelay,
    times: [0, 0.46, 0.49, 0.53, 1],
    repeat: Infinity,
    ease: 'easeInOut',
  }

  if (isPoked) {
    return (
      <g>
        <path d="M 39 65 Q 47 57 55 65" stroke={INK} strokeWidth="3.8" strokeLinecap="round" fill="none" />
        <path d="M 63 68 A 10 10 0 0 1 83 68 Z" fill="#FFFFFF" />
        <path d="M 67 68 A 6 6 0 0 1 79 68 Z" fill={INK} />
        <path d="M 49 75 Q 60 73 71 75 C 71 87, 49 87, 49 75 Z" fill={INK} />
        <path d="M 55 82 Q 60 85 65 82" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
    )
  }

  switch (mood) {
    case 'happy':
      return (
        <g>
          <motion.g style={blinkStyle} animate={blinkAnimate} transition={blinkTransition}>
            <path d="M 38 68 A 10 10 0 0 1 58 68 Z" fill="#FFFFFF" />
            <path d="M 62 68 A 10 10 0 0 1 82 68 Z" fill="#FFFFFF" />
            <motion.g style={{ x: pupilX, y: pupilY }}>
              <path d="M 42 68 A 6 6 0 0 1 54 68 Z" fill={INK} />
              <path d="M 66 68 A 6 6 0 0 1 78 68 Z" fill={INK} />
            </motion.g>
          </motion.g>
          <path d="M 50 76 Q 60 74 70 76 C 70 86, 50 86, 50 76 Z" fill={INK} />
          <path d="M 55 82 Q 60 85 65 82" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      )

    case 'calm':
      return (
        <g>
          <motion.g style={blinkStyle} animate={blinkAnimate} transition={blinkTransition}>
            <Eyes pupilX={pupilX} pupilY={pupilY} />
          </motion.g>
          <path d="M 51 77 C 51 87, 69 87, 69 77 Z" fill={INK} />
          <rect x="57" y="77" width="2.6" height="3.6" rx="0.8" fill="#FFFFFF" />
          <rect x="60.6" y="77" width="2.6" height="3.6" rx="0.8" fill="#FFFFFF" />
        </g>
      )

    case 'thinking':
      return (
        <g>
          <circle cx="47" cy="64" r="10.5" fill="#FFFFFF" />
          <circle cx="73" cy="64" r="10.5" fill="#FFFFFF" />
          <motion.g
            animate={reduceMotion ? undefined : { x: [-3.2, 3.2, -3.2], y: [-1, 0.5, -1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="47" cy="63" r="5.5" fill={INK} />
            <circle cx="73" cy="63" r="5.5" fill={INK} />
            <circle cx="48.8" cy="61" r="1.6" fill="#FFFFFF" opacity="0.85" />
            <circle cx="74.8" cy="61" r="1.6" fill="#FFFFFF" opacity="0.85" />
          </motion.g>
          <path d="M 54 81 Q 60 79 66 81" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      )

    case 'sarcastic':
      return (
        <g>
          <line x1="41" y1="53" x2="53" y2="53" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <motion.line
            x1="67" y1="51" x2="79" y2="49" stroke={INK} strokeWidth="3.2" strokeLinecap="round"
            animate={reduceMotion ? undefined : { y: [0, -1.5, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path d="M 37 62 H 57 A 10 10 0 0 1 37 62 Z" fill="#FFFFFF" />
          <path d="M 63 62 H 83 A 10 10 0 0 1 63 62 Z" fill="#FFFFFF" />
          <motion.g style={{ x: pupilX }}>
            <path d="M 46 62 H 56 A 5 5 0 0 1 46 62 Z" fill={INK} />
            <path d="M 72 62 H 82 A 5 5 0 0 1 72 62 Z" fill={INK} />
          </motion.g>
          <path d="M 53 79 Q 62 83 68 74" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      )

    case 'sneer': // Menghina — narrow eyes, slanted brows, fanged smirk
      return (
        <g>
          <line x1="39" y1="54" x2="55" y2="58" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <line x1="81" y1="54" x2="65" y2="58" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M 37 66 H 57 A 10 9 0 0 0 37 66 Z" fill="#FFFFFF" />
          <path d="M 63 66 H 83 A 10 9 0 0 0 63 66 Z" fill="#FFFFFF" />
          <motion.g style={{ x: pupilX }}>
            <circle cx="49" cy="65" r="4.6" fill={INK} />
            <circle cx="71" cy="65" r="4.6" fill={INK} />
          </motion.g>
          <path d="M 48 79 Q 60 76 74 74 Q 70 88 56 84 Q 50 83 48 79 Z" fill={INK} />
          <path d="M 63 76 L 66 82 L 69 75 Z" fill="#FFFFFF" />
        </g>
      )

    case 'eyeroll': // Ironi — pupils roll upward, one brow raised, flat mouth
      return (
        <g>
          <line x1="39" y1="52" x2="55" y2="52" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <motion.line
            x1="65" y1="50" x2="81" y2="46" stroke={INK} strokeWidth="3.2" strokeLinecap="round"
            animate={reduceMotion ? undefined : { y: [0, -2, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle cx="47" cy="65" r="10.5" fill="#FFFFFF" />
          <circle cx="73" cy="65" r="10.5" fill="#FFFFFF" />
          <motion.g
            animate={reduceMotion ? { x: 0 } : { x: [-3, 3.5, -3] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="47" cy="59" r="5" fill={INK} />
            <circle cx="73" cy="59" r="5" fill={INK} />
          </motion.g>
          <path d="M 52 82 Q 60 80 68 83" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      )

    case 'shout': // Memarahi — furious brows + wide open mouth with teeth
      return (
        <g>
          <circle cx="47" cy="65" r="9.5" fill="#FFFFFF" />
          <circle cx="73" cy="65" r="9.5" fill="#FFFFFF" />
          <circle cx="48" cy="66" r="5" fill={INK} />
          <circle cx="72" cy="66" r="5" fill={INK} />
          <line x1="37" y1="50" x2="56" y2="59" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <line x1="83" y1="50" x2="64" y2="59" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <motion.g
            style={{ transformOrigin: '60px 80px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [1, 1.18, 1], scaleX: [1, 1.05, 1] }}
            transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M 46 76 H 74 C 74 92, 46 92, 46 76 Z" fill={INK} />
            <rect x="50" y="76" width="20" height="4.4" rx="1.2" fill="#FFFFFF" />
            <ellipse cx="60" cy="87" rx="6" ry="2.8" fill="#FB7185" />
          </motion.g>
        </g>
      )

    case 'stern': // Teguran — straight heavy brows, steady eyes, flat mouth
      return (
        <g>
          <line x1="38" y1="53" x2="56" y2="53" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
          <line x1="64" y1="53" x2="82" y2="53" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
          <motion.g style={blinkStyle} animate={blinkAnimate} transition={blinkTransition}>
            <Eyes cy={65} r={9.6} pr={5.2} px={47} pupilX={pupilX} pupilY={pupilY} shine={false} />
          </motion.g>
          <line x1="52" y1="82" x2="68" y2="82" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
        </g>
      )

    case 'harsh': // Kritik berlebihan — squinting judge, wavy "tsk" mouth
      return (
        <g>
          <line x1="39" y1="52" x2="55" y2="55" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <line x1="65" y1="50" x2="81" y2="54" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M 36 66 H 58 A 11 8 0 0 0 36 66 Z" fill="#FFFFFF" />
          <path d="M 62 66 H 84 A 11 8 0 0 0 62 66 Z" fill="#FFFFFF" />
          <motion.g style={{ x: pupilX }}>
            <path d="M 43 66 H 53 A 5 4.4 0 0 0 43 66 Z" fill={INK} />
            <path d="M 67 66 H 77 A 5 4.4 0 0 0 67 66 Z" fill={INK} />
          </motion.g>
          <motion.path
            d="M 46 83 Q 51 77 56 83 T 66 83 T 74 80"
            stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none"
            animate={reduceMotion ? undefined : { y: [0, -1.2, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    case 'taunt': // Provokatif — mischievous eyes, tongue-out grin
      return (
        <g>
          <line x1="40" y1="52" x2="55" y2="56" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="66" y1="49" x2="81" y2="48" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <motion.g style={blinkStyle} animate={blinkAnimate} transition={blinkTransition}>
            <Eyes cy={64} r={10} pr={5.2} px={49} pupilX={pupilX} pupilY={pupilY} />
          </motion.g>
          <path d="M 48 76 Q 60 73 72 76 C 72 90, 48 90, 48 76 Z" fill={INK} />
          <motion.path
            d="M 56 82 H 66 V 88 Q 66 94 61 94 Q 56 94 56 88 Z"
            fill="#FB7185"
            style={{ transformOrigin: '61px 82px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [1, 1.16, 1] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    case 'sad': // Keluhan — worried brows, glossy eyes, wobbly frown, falling tears
      return (
        <g>
          <line x1="38" y1="56" x2="55" y2="50" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="82" y1="56" x2="65" y2="50" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <motion.g style={blinkStyle} animate={blinkAnimate} transition={blinkTransition}>
            <Eyes cy={66} r={10.5} pr={6.2} px={47} pupilX={pupilX} pupilY={pupilY} />
            <circle cx="45" cy="63" r="2.2" fill="#FFFFFF" />
            <circle cx="71" cy="63" r="2.2" fill="#FFFFFF" />
          </motion.g>
          <motion.path
            d="M 52 86 Q 56 80 60 84 Q 64 88 68 82"
            stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none"
            animate={reduceMotion ? undefined : { y: [0, 0.8, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M 40 74 Q 37 80 40 83 Q 43 80 40 74 Z"
            fill="#7DD3FC"
            animate={reduceMotion ? { opacity: 0.9 } : { y: [0, 11], opacity: [0.95, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeIn', repeatDelay: 0.4 }}
          />
          <motion.path
            d="M 80 74 Q 77 80 80 83 Q 83 80 80 74 Z"
            fill="#7DD3FC"
            animate={reduceMotion ? { opacity: 0.9 } : { y: [0, 11], opacity: [0.95, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeIn', repeatDelay: 0.4, delay: 0.8 }}
          />
        </g>
      )

    case 'dizzy': // Bahasa berulang — spinning spiral eyes, wobbly mouth
      return (
        <g>
          {[47, 73].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy="64" r="10.8" fill="#FFFFFF" />
              <motion.g
                style={{ transformOrigin: `${cx}px 64px`, transformBox: 'view-box' }}
                animate={reduceMotion ? undefined : { rotate: i === 0 ? 360 : -360 }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
              >
                <path
                  d={`M ${cx} 64 a 1.6 1.6 0 0 1 1.6 -1.6 a 3.4 3.4 0 0 1 3.4 3.4 a 5.4 5.4 0 0 1 -5.4 5.4 a 7.4 7.4 0 0 1 -7.4 -7.4`}
                  stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none"
                />
              </motion.g>
            </g>
          ))}
          <motion.path
            d="M 49 82 Q 54 76 59 82 T 71 82"
            stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none"
            animate={reduceMotion ? undefined : { x: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    case 'surprised':
      return (
        <g>
          <circle cx="47" cy="64" r="10.8" fill="#FFFFFF" />
          <circle cx="73" cy="64" r="10.8" fill="#FFFFFF" />
          <motion.g style={{ x: pupilX, y: pupilY }}>
            <circle cx="47" cy="63.5" r="4.6" fill={INK} />
            <circle cx="73" cy="63.5" r="4.6" fill={INK} />
            <circle cx="48.5" cy="61.8" r="1.5" fill="#FFFFFF" />
            <circle cx="74.5" cy="61.8" r="1.5" fill="#FFFFFF" />
          </motion.g>
          <motion.ellipse
            cx="60" cy="81" rx="4.2" ry="6.2" fill={INK}
            style={{ transformOrigin: '60px 81px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [1, 1.12, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    default: // grumpy
      return (
        <g>
          <circle cx="47" cy="67" r="10" fill="#FFFFFF" />
          <circle cx="73" cy="67" r="10" fill="#FFFFFF" />
          <motion.g style={{ x: pupilX, y: pupilY }}>
            <circle cx="48.5" cy="67" r="5.4" fill={INK} />
            <circle cx="71.5" cy="67" r="5.4" fill={INK} />
          </motion.g>
          <line x1="39" y1="53" x2="55" y2="60" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <line x1="81" y1="53" x2="65" y2="60" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M 52 84 Q 60 76 68 84" stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        </g>
      )
  }
}

/* ───────────────────────── Emotion sparks ───────────────────────── */

const SPARK_KIND = {
  surprised: 'dash', dizzy: 'dash', stern: 'dash',
  happy: 'drops-left', taunt: 'drops-left',
  grumpy: 'drops-hot', shout: 'drops-hot', sneer: 'drops-hot', harsh: 'drops-hot',
}

function EmotionSparks({ mood, color, isDark, reduceMotion, pokeCount }) {
  const kind = SPARK_KIND[mood] || 'drops-right'
  const sparkAnim = reduceMotion ? undefined : { y: [0, -2.5, 0], opacity: [0.82, 1, 0.82] }
  const sparkTransition = { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
  const burstProps =
    !reduceMotion && pokeCount > 0
      ? { initial: { scale: 1.25, opacity: 1 }, animate: { scale: 1, opacity: 0.95 }, transition: SPRING_PLAYFUL }
      : {}

  const dashColor = isDark ? '#F7FCFF' : '#1A2347'
  const origin = kind === 'dash' || kind === 'drops-left' ? '28px 36px' : '92px 35px'

  return (
    <motion.g
      key={`sparks-${kind}-${pokeCount}`}
      style={{ transformOrigin: origin, transformBox: 'view-box' }}
      {...burstProps}
    >
      <motion.g animate={sparkAnim} transition={sparkTransition}>
        {kind === 'dash' && (
          <>
            <line x1="25" y1="36" x2="31" y2="42" stroke={dashColor} strokeWidth="2.8" strokeLinecap="round" />
            <line x1="33" y1="29" x2="36" y2="37" stroke={dashColor} strokeWidth="2.8" strokeLinecap="round" />
            <line x1="20" y1="45" x2="28" y2="47" stroke={dashColor} strokeWidth="2.8" strokeLinecap="round" />
          </>
        )}
        {kind === 'drops-left' && (
          <>
            <ellipse cx="28" cy="34" rx="2.6" ry="4.6" transform="rotate(-24 28 34)" fill={color} />
            <ellipse cx="36" cy="28" rx="2.2" ry="4" transform="rotate(-6 36 28)" fill={color} />
            <ellipse cx="22" cy="43" rx="2.2" ry="3.8" transform="rotate(-52 22 43)" fill={color} />
          </>
        )}
        {kind === 'drops-hot' && (
          <>
            <ellipse cx="89" cy="30" rx="2.4" ry="4.5" transform="rotate(14 89 30)" fill={color} />
            <ellipse cx="96" cy="36" rx="2.5" ry="4.5" transform="rotate(42 96 36)" fill={color} />
            <ellipse cx="98" cy="45" rx="2" ry="3.6" transform="rotate(72 98 45)" fill={color} />
          </>
        )}
        {kind === 'drops-right' && (
          <>
            <ellipse cx="83" cy="27" rx="2.2" ry="4.2" transform="rotate(8 83 27)" fill={color} />
            <ellipse cx="91" cy="32" rx="2.3" ry="4.2" transform="rotate(34 91 32)" fill={color} />
            <ellipse cx="95" cy="40" rx="2" ry="3.5" transform="rotate(64 95 40)" fill={color} />
          </>
        )}
      </motion.g>
    </motion.g>
  )
}

/* ───────────────────────── Component ───────────────────────── */

export default function GeoSquadAvatar({
  character,
  categoryCode,
  mood,
  size = 'md',
  isDark = false,
  selected = false,
  interactive,
  clickable,
  speechBubble,
  className = '',
  title,
}) {
  const prefersReducedMotion = useReducedMotion()
  const clipId = useId()
  const containerRef = useRef(null)
  const pokeTimeoutRef = useRef(null)

  const px = typeof size === 'number' ? size : SIZE_MAP[size] || SIZE_MAP.md
  const isInteractive = interactive ?? px >= 64
  const isClickable = clickable ?? isInteractive

  const [isPoked, setIsPoked] = useState(false)
  const [pokeCount, setPokeCount] = useState(0)
  const [pokeBubbleText, setPokeBubbleText] = useState(null)

  const reaction = categoryCode != null ? getGeoReactionForCode(categoryCode) : null
  const resolvedCharId = character || reaction?.characterId || 'rama'
  const member = GEO_SQUAD_MAP[resolvedCharId] || GEO_SQUAD_MAP.rama
  const resolvedMood = mood || reaction?.mood || member.defaultMood

  const rawPupilX = useMotionValue(0)
  const rawPupilY = useMotionValue(0)
  const rawBodyX = useMotionValue(0)
  const rawBodyRotate = useMotionValue(0)

  const pupilX = useSpring(rawPupilX, SPRING_GAZE)
  const pupilY = useSpring(rawPupilY, SPRING_GAZE)
  const bodyX = useSpring(rawBodyX, SPRING_GAZE)
  const bodyRotate = useSpring(rawBodyRotate, SPRING_GAZE)

  useEffect(() => {
    if (!isInteractive || prefersReducedMotion) {
      rawPupilX.set(0)
      rawPupilY.set(0)
      rawBodyX.set(0)
      rawBodyRotate.set(0)
      return undefined
    }

    const supportsFineHover =
      typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!supportsFineHover) return undefined

    const handlePointerMove = (e) => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const dx = e.clientX - (rect.left + rect.width / 2)
      const dy = e.clientY - (rect.top + rect.height / 2)

      if (Math.hypot(dx, dy) > 420) {
        rawPupilX.set(0)
        rawPupilY.set(0)
        rawBodyX.set(0)
        rawBodyRotate.set(0)
        return
      }

      const normX = Math.max(-1, Math.min(1, dx / 220))
      const normY = Math.max(-1, Math.min(1, dy / 220))
      rawPupilX.set(normX * 3.4)
      rawPupilY.set(normY * 2.4)
      rawBodyX.set(normX * 2.2)
      rawBodyRotate.set(normX * 2.8)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [isInteractive, prefersReducedMotion, rawPupilX, rawPupilY, rawBodyX, rawBodyRotate])

  useEffect(() => () => pokeTimeoutRef.current && clearTimeout(pokeTimeoutRef.current), [])

  const triggerPoke = () => {
    if (!isClickable) return
    setIsPoked(true)
    setPokeCount((c) => c + 1)

    const pool = member.greetings || []
    const line =
      MOOD_POKE_LINES[resolvedMood] && pokeCount % 2 === 1
        ? MOOD_POKE_LINES[resolvedMood]
        : pool[pokeCount % pool.length] || MOOD_POKE_LINES[resolvedMood]
    setPokeBubbleText(line)

    if (pokeTimeoutRef.current) clearTimeout(pokeTimeoutRef.current)
    pokeTimeoutRef.current = setTimeout(() => {
      setIsPoked(false)
      setPokeBubbleText(null)
    }, 1700)
  }

  const innerBg = isDark ? member.darkBg : member.lightBg
  const outerRing = isDark ? '#232E59' : '#FFFFFF'
  const borderStroke = selected
    ? isDark ? '#1CE3C8' : '#3B5BFF'
    : isDark ? 'rgba(255,255,255,0.16)' : '#D6E5F2'

  const accessibleLabel =
    title ||
    `${member.name} — ${MOOD_LABELS[resolvedMood]?.label || member.tagline}${isClickable ? ' (klik untuk menyapa)' : ''}`

  const getBodyMotion = () => {
    if (prefersReducedMotion) return { scaleX: 1, scaleY: 1, y: 0, rotate: 0 }
    if (isPoked) return { scaleX: [1, 1.12, 0.94, 1.03, 1], scaleY: [1, 0.88, 1.07, 0.98, 1], y: [0, 3, -5, 0] }
    switch (resolvedMood) {
      case 'happy':
      case 'taunt':
        return { scaleY: [1, 1.035, 1], scaleX: [1, 0.975, 1], y: [0, -2, 0] }
      case 'thinking':
        return { scaleY: [1, 1.02, 1], y: [0, -1.5, 0], rotate: [-1.5, 1.5, -1.5] }
      case 'sarcastic':
      case 'eyeroll':
        return { rotate: [2, 3.5, 2], scaleY: [1, 1.015, 1] }
      case 'sneer':
      case 'harsh':
        return { rotate: [-2, -3.2, -2], scaleY: [1, 1.015, 1] }
      case 'surprised':
        return { scaleY: [1.06, 0.98, 1.02, 1], scaleX: [0.95, 1.02, 0.99, 1], y: [-3, 1, 0] }
      case 'dizzy':
        return { rotate: [-4, 4, -4], y: [0, -1.5, 0] }
      case 'shout':
        return { scaleY: [1, 1.05, 1], scaleX: [1, 1.04, 1], x: [-1.5, 1.5, -1.5] }
      case 'grumpy':
        return { x: [0, -3, 3, -2, 2, 0], scaleY: [1, 0.97, 1] }
      case 'sad':
        return { scaleY: [1, 0.975, 1], y: [0, 2, 0] }
      case 'stern':
        return { scaleY: [1, 1.012, 1] }
      default:
        return { scaleY: [1, 1.024, 1], scaleX: [1, 0.988, 1] }
    }
  }

  const getBodyTransition = () => {
    if (prefersReducedMotion) return { duration: 0.15 }
    if (isPoked) return { duration: 0.48, ease: EASE_OUT_UI }
    if (['surprised', 'grumpy'].includes(resolvedMood)) return { duration: 0.42, ease: EASE_OUT_UI }
    if (['shout', 'dizzy'].includes(resolvedMood)) return { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
    return { duration: resolvedMood === 'thinking' ? 2.2 : 3.4, repeat: Infinity, ease: 'easeInOut' }
  }

  const activeBubble = pokeBubbleText || speechBubble || null
  const WrapperTag = isClickable ? motion.button : motion.div

  return (
    <div
      ref={containerRef}
      style={{ width: px, height: px }}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
    >
      <AnimatePresence>
        {activeBubble && (
          <motion.div
            key={activeBubble}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.94 }}
            transition={{ duration: 0.2, ease: EASE_OUT_UI }}
            className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#D6E5F2] bg-white px-2.5 py-1 text-xs font-bold text-[#1A2347] shadow-md dark:border-white/20 dark:bg-[#1C254A] dark:text-[#F7FCFF]"
          >
            {activeBubble}
          </motion.div>
        )}
      </AnimatePresence>

      <WrapperTag
        type={isClickable ? 'button' : undefined}
        onClick={isClickable ? triggerPoke : undefined}
        whileHover={isInteractive && !prefersReducedMotion ? { scale: 1.06, transition: SPRING_PLAYFUL } : undefined}
        whileTap={
          isClickable && !prefersReducedMotion
            ? { scaleX: 1.08, scaleY: 0.92, transition: { duration: 0.12, ease: EASE_OUT_UI } }
            : undefined
        }
        role={isClickable ? undefined : 'img'}
        aria-label={accessibleLabel}
        title={accessibleLabel}
        className={`relative inline-flex h-full w-full items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-[#3B5BFF] focus-visible:outline-none dark:focus-visible:ring-[#1CE3C8] ${
          isClickable ? 'cursor-pointer' : ''
        }`}
      >
        <svg viewBox="0 0 120 120" width={px} height={px} fill="none" xmlns="http://www.w3.org/2000/svg" className="overflow-visible">
          <defs>
            <clipPath id={clipId}>
              <circle cx="60" cy="60" r="50" />
            </clipPath>
          </defs>

          <circle cx="60" cy="60" r="56" fill={outerRing} stroke={borderStroke} strokeWidth={selected ? 4 : 2.5} />
          <circle
            cx="60" cy="60" r="50" fill={innerBg}
            style={{ transition: 'fill 220ms cubic-bezier(0.23, 1, 0.32, 1)' }}
          />

          <g clipPath={`url(#${clipId})`}>
            <motion.g
              style={{ x: bodyX, rotate: bodyRotate, transformOrigin: '60px 115px', transformBox: 'view-box' }}
            >
              <motion.g
                style={{ transformOrigin: '60px 115px', transformBox: 'view-box' }}
                animate={getBodyMotion()}
                transition={getBodyTransition()}
              >
                <CharacterBody characterId={member.id} color={member.bodyColor} cheekColor={member.cheekColor} />
                <CharacterFace
                  mood={resolvedMood}
                  member={member}
                  reduceMotion={prefersReducedMotion}
                  pupilX={pupilX}
                  pupilY={pupilY}
                  isPoked={isPoked}
                />
              </motion.g>
            </motion.g>

            <EmotionSparks
              mood={isPoked ? 'happy' : resolvedMood}
              color={member.sparkColor}
              isDark={isDark}
              reduceMotion={prefersReducedMotion}
              pokeCount={pokeCount}
            />
          </g>
        </svg>
      </WrapperTag>
    </div>
  )
}
