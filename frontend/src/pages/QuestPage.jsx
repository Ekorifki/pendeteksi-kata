import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  Gamepad2,
  Globe2,
  Home,
  Lightbulb,
  Loader2,
  MessageSquare,
  MessageSquarePlus,
  PenLine,
  RotateCcw,
  Send,
  Smile,
  Target,
  ThumbsDown,
  ThumbsUp,
  Type,
  UserCheck,
} from 'lucide-react'
import AsikLogo from '../components/AsikLogo.tsx'
import GeoSquadAvatar, {
  GEO_SQUAD_MAP,
  GEO_SQUAD_MEMBERS,
  MOOD_LABELS,
  getGeoReactionForCode,
  inferLiveTypingMood,
} from '../components/GeoSquadAvatar.jsx'
import Navbar from '../components/Navbar.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { API_BASE_URL, getCategoryMeta } from '../data/samples.js'
import {
  BATCH_PRESETS,
  RESPONDENT_PROFILE_OPTIONS,
  VARIANT_CONDITIONS,
  appendQuestTelemetryRecords,
  buildControlledQuestRounds,
  buildEducationalFeedback,
  enrichBackendQuestion,
  localHeuristicClassify,
} from '../data/questResearch.js'

const STEPS_META = [
  { num: 1, label: 'Sesi & Arena' },
  { num: 2, label: '5 Ronde' },
  { num: 3, label: 'Ringkasan' },
  { num: 4, label: 'Usulkan Soal' },
]

export default function QuestPage() {
  const prefersReducedMotion = useReducedMotion()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [selectedAvatarId, setSelectedAvatarId] = useState(() => {
    try {
      const saved = window.localStorage.getItem('asik-quest-avatar')
      return saved && GEO_SQUAD_MAP[saved] ? saved : 'sapa'
    } catch {
      return 'sapa'
    }
  })

  const handleSelectAvatar = (id) => {
    setSelectedAvatarId(id)
    try {
      window.localStorage.setItem('asik-quest-avatar', id)
    } catch {
      // ignore storage errors
    }
  }

  const activeAvatar = GEO_SQUAD_MAP[selectedAvatarId] || GEO_SQUAD_MAP.sapa

  const [step, setStep] = useState(1) // 1 | 2 | 3 | 4 | 5
  const [selectedArena, setSelectedArena] = useState(null) // 'controlled' | 'emoji' | 'capslock'
  const [sessionMode, setSessionMode] = useState('riset') // 'riset' | 'bebas'
  const [batchCode, setBatchCode] = useState('IKOM-2026-A')
  const [respondentProfile, setRespondentProfile] = useState({
    age_group: '20–24 tahun',
    cultural_background: 'Jawa',
    role: 'Mahasiswa',
  })

  const [sessionId, setSessionId] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentRound, setCurrentRound] = useState(0)
  const [answers, setAnswers] = useState([]) // for backend /api/quest/submit
  const [sessionTelemetry, setSessionTelemetry] = useState([])
  const [submitResult, setSubmitResult] = useState(null)

  // Per-round interaction state
  const [inputMode, setInputMode] = useState('choice') // 'choice' | 'free_text'
  const [selectedPerception, setSelectedPerception] = useState(null) // 'Sopan' | 'Tidak Sopan'
  const [selectedReplyOption, setSelectedReplyOption] = useState(null)
  const [freeTextReply, setFreeTextReply] = useState('')
  const [rationaleNote, setRationaleNote] = useState('')
  const [answerChanges, setAnswerChanges] = useState(0)
  const [roundFeedback, setRoundFeedback] = useState(null)
  const [evaluatingRound, setEvaluatingRound] = useState(false)
  const [hoveredAvatarId, setHoveredAvatarId] = useState(null)
  const [hoveredChoice, setHoveredChoice] = useState(null)

  const roundStartRef = useRef(0)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Step 4 Proposal Form State
  const [proposeCategory, setProposeCategory] = useState('emoji')
  const [proposeText, setProposeText] = useState('')
  const [proposeAuthor, setProposeAuthor] = useState('')
  const [proposing, setProposing] = useState(false)

  const activeQuestion = questions[currentRound]
  const totalRounds = questions.length || 5
  const progressPercent = Math.round(((currentRound + 1) / totalRounds) * 100)
  const effectiveBatchCode =
    sessionMode === 'riset' ? batchCode.trim().toUpperCase() || 'RISET-UMUM' : 'BEBAS'

  // Reset per-round state & start response timer whenever round changes
  useEffect(() => {
    if (step === 2 && activeQuestion) {
      roundStartRef.current = performance.now()
      setInputMode('choice')
      setSelectedPerception(null)
      setSelectedReplyOption(null)
      setFreeTextReply('')
      setRationaleNote('')
      setAnswerChanges(0)
      setRoundFeedback(null)
    }
  }, [step, currentRound, activeQuestion])

  const handleStartArena = async (arena) => {
    setLoading(true)
    setError(null)
    setSelectedArena(arena)
    if (arena === 'emoji' || arena === 'capslock') {
      setProposeCategory(arena)
    }

    if (arena === 'controlled') {
      const rounds = buildControlledQuestRounds()
      setSessionId(`asik-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`)
      setQuestions(rounds)
      setCurrentRound(0)
      setAnswers([])
      setSessionTelemetry([])
      setSubmitResult(null)
      setStep(2)
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/quest/start?category=${arena}`)
      if (!response.ok) {
        let message = `Gagal memuat soal (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      const enriched = (data.questions || []).map((q, idx) => enrichBackendQuestion(q, idx))
      setSessionId(data.session_id)
      setQuestions(enriched)
      setCurrentRound(0)
      setAnswers([])
      setSessionTelemetry([])
      setSubmitResult(null)
      setStep(2)
    } catch (err) {
      if (err instanceof TypeError) {
        setError(
          'Tidak dapat terhubung ke server backend. Anda tetap bisa memainkan arena "Simulasi Lintas Budaya" secara langsung.',
        )
      } else {
        setError(err.message || 'Gagal memulai sesi Paralinguistic Quest.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSelectPerception = (choice) => {
    if (roundFeedback || evaluatingRound) return
    if (selectedPerception && selectedPerception !== choice) {
      setAnswerChanges((prev) => prev + 1)
    }
    setSelectedPerception(choice)
  }

  const handleSelectReplyOption = (option) => {
    if (roundFeedback || evaluatingRound) return
    if (selectedReplyOption && selectedReplyOption.id !== option.id) {
      setAnswerChanges((prev) => prev + 1)
    }
    setSelectedReplyOption(option)
    setSelectedPerception(option.perception)
  }

  const handleSubmitRound = async () => {
    if (!activeQuestion || evaluatingRound || roundFeedback) return

    const trimmedFree = freeTextReply.trim()
    if (inputMode === 'free_text' && trimmedFree.length < 3) {
      setError('Tulis balasan minimal 3 karakter sebelum mengirim, atau pilih opsi respons.')
      return
    }
    if (inputMode === 'choice' && !selectedPerception) {
      setError('Pilih penilaian atau opsi respons terlebih dahulu.')
      return
    }

    setError(null)
    setEvaluatingRound(true)
    const responseTimeMs = Math.max(150, Math.round(performance.now() - roundStartRef.current))

    let detectedCode =
      selectedReplyOption?.category_code ||
      activeQuestion.baseline_category_code ||
      (selectedPerception === 'Sopan' ? 1 : 3)
    let detectedName = getCategoryMeta(detectedCode).category_name
    let confidenceScore = 88
    let perceptionLabel = selectedPerception || 'Sopan'

    const selectedTextOrChoice =
      inputMode === 'free_text'
        ? trimmedFree
        : selectedReplyOption
          ? `[${selectedReplyOption.label}] ${selectedReplyOption.text}`
          : perceptionLabel

    // If free_text, classify live via backend /api/demo/analyze (IndoBERTweet / Hybrid)
    if (inputMode === 'free_text') {
      try {
        const res = await fetch(`${API_BASE_URL}/api/demo/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmedFree }),
        })
        if (res.ok) {
          const aiData = await res.json()
          detectedCode = Number(aiData.category_code) || detectedCode
          detectedName = aiData.category_name || getCategoryMeta(detectedCode).category_name
          confidenceScore = Number(aiData.confidence_score) || 85
          perceptionLabel = detectedCode === 1 || detectedCode === 2 ? 'Sopan' : 'Tidak Sopan'
        } else {
          const heuristic = localHeuristicClassify(trimmedFree, activeQuestion.baseline_category_code)
          detectedCode = heuristic.category_code
          detectedName = heuristic.category_name
          confidenceScore = heuristic.confidence_score
          perceptionLabel = detectedCode === 1 || detectedCode === 2 ? 'Sopan' : 'Tidak Sopan'
        }
      } catch {
        const heuristic = localHeuristicClassify(trimmedFree, activeQuestion.baseline_category_code)
        detectedCode = heuristic.category_code
        detectedName = heuristic.category_name
        confidenceScore = heuristic.confidence_score
        perceptionLabel = detectedCode === 1 || detectedCode === 2 ? 'Sopan' : 'Tidak Sopan'
      }
    }

    const telemetryRecord = {
      id: `tel-${Date.now()}-${currentRound}`,
      timestamp: new Date().toISOString(),
      session_id: sessionId,
      mode: sessionMode,
      batch_code: effectiveBatchCode,
      arena: selectedArena,
      respondent_profile: { ...respondentProfile },
      scenario_id: activeQuestion.scenario_id,
      interlocutor: activeQuestion.interlocutor,
      channel: activeQuestion.channel,
      goal: activeQuestion.goal,
      cultural_nuance: activeQuestion.cultural_nuance,
      variant_condition: activeQuestion.variant_condition,
      input_mode: inputMode,
      selected_choice_or_input: selectedTextOrChoice,
      rationale_note: rationaleNote.trim(),
      perception_label: perceptionLabel,
      detected_category_code: detectedCode,
      detected_category_name: detectedName,
      confidence_score: confidenceScore,
      response_time_ms: responseTimeMs,
      answer_changes: answerChanges,
    }

    // Silent background persistence without blocking UI
    appendQuestTelemetryRecords([telemetryRecord])
    setSessionTelemetry((prev) => [...prev, telemetryRecord])
    setAnswers((prev) => [
      ...prev,
      { question_id: activeQuestion.id, user_choice: perceptionLabel },
    ])

    const insightText = buildEducationalFeedback({
      variantCondition: activeQuestion.variant_condition,
      interlocutor: activeQuestion.interlocutor,
      channel: activeQuestion.channel,
      userChoice: perceptionLabel,
      detectedCode,
      customInsight: activeQuestion.educational_insight,
    })

    setRoundFeedback({
      record: telemetryRecord,
      insight: insightText,
      categoryMeta: getCategoryMeta(detectedCode),
    })
    setEvaluatingRound(false)
  }

  const handleNextRound = async () => {
    if (currentRound + 1 < questions.length) {
      setCurrentRound((prev) => prev + 1)
      return
    }

    // Final round finished
    if (selectedArena === 'controlled') {
      const total = sessionTelemetry.length || 1
      const sopanCount = sessionTelemetry.filter((t) => t.perception_label === 'Sopan').length
      const avgRt = Math.round(
        sessionTelemetry.reduce((s, t) => s + (t.response_time_ms || 0), 0) / total,
      )
      setSubmitResult({
        isControlledSummary: true,
        alignment_rate_percent: Math.round((sopanCount / total) * 100),
        avg_response_time_ms: avgRt,
        summary_text: `Sesi simulasi terkontrol (${effectiveBatchCode}) selesai! ${sopanCount} dari ${total} respons Anda terpetakan sebagai santun/konstruktif dengan rata-rata waktu respons ${(avgRt / 1000).toFixed(1)} detik. Seluruh telemetri paralinguistik telah tercatat otomatis untuk analisis di Dashboard.`,
        comparisons: sessionTelemetry.map((t, idx) => ({
          question_id: t.id,
          question_text: questions[idx]?.question_text || t.scenario_id,
          user_choice: t.perception_label,
          majority_choice: t.detected_category_name,
          sopan_percent: t.perception_label === 'Sopan' ? t.confidence_score : 100 - t.confidence_score,
          tidak_sopan_percent:
            t.perception_label === 'Tidak Sopan' ? t.confidence_score : 100 - t.confidence_score,
          total_responses: 1,
          telemetry: t,
        })),
      })
      setStep(3)
      return
    }

    // Backend Emoji / Capslock arena -> submit to /api/quest/submit
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/api/quest/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          answers,
        }),
      })

      if (!response.ok) {
        let message = `Gagal menyimpan jawaban (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setSubmitResult({
        ...data,
        comparisons: (data.comparisons || []).map((c, idx) => ({
          ...c,
          telemetry: sessionTelemetry[idx] || null,
        })),
      })
      setStep(3)
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat mengirim jawaban.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitProposal = async (event) => {
    event.preventDefault()
    const trimmed = proposeText.trim()
    if (trimmed.length < 5) {
      setError('Teks usulan soal minimal 5 karakter.')
      return
    }

    setProposing(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/quest/propose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: proposeCategory,
          question_text: trimmed,
          submitted_by: proposeAuthor.trim() || null,
        }),
      })

      if (!response.ok) {
        let message = `Gagal mengirim usulan soal (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      setProposeText('')
      setProposeAuthor('')
      setStep(5)
    } catch (err) {
      setError(err.message || 'Gagal mengirim usulan soal.')
    } finally {
      setProposing(false)
    }
  }

  const handlePlayAgain = () => {
    setStep(1)
    setSelectedArena(null)
    setQuestions([])
    setAnswers([])
    setSessionTelemetry([])
    setCurrentRound(0)
    setSubmitResult(null)
    setRoundFeedback(null)
    setError(null)
  }

  const avgSessionRtMs = sessionTelemetry.length
    ? Math.round(
        sessionTelemetry.reduce((s, t) => s + (t.response_time_ms || 0), 0) / sessionTelemetry.length,
      )
    : 0
  const totalAnswerChanges = sessionTelemetry.reduce((s, t) => s + (t.answer_changes || 0), 0)

  // Dynamic live mood for the player's chosen Geo-Squad companion during Step 2
  const previewChoice = hoveredChoice || selectedPerception
  const currentRoundMood = evaluatingRound
    ? 'thinking'
    : roundFeedback
      ? getGeoReactionForCode(roundFeedback.categoryMeta.code).mood
      : inputMode === 'free_text' && freeTextReply.trim().length > 0
        ? inferLiveTypingMood(freeTextReply)
        : previewChoice === 'Sopan'
          ? 'happy'
          : previewChoice === 'Tidak Sopan'
            ? 'surprised'
            : 'calm'

  const previewAvatar = GEO_SQUAD_MAP[hoveredAvatarId] || activeAvatar

  return (
    <div className="bg-micro-grid flex min-h-screen flex-col text-[#1A2347] dark:text-[#F7FCFF]">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        {/* Top Quest Header */}
        <div className="text-center">
          <h1 className="type-heading text-[#1A2347] dark:text-[#F7FCFF]">
            Simulasi Pragmatik <span className="text-[#3B5BFF] dark:text-[#1CE3C8]">Lintas Budaya</span>
          </h1>
          <p className="prose-measure mx-auto mt-2.5 text-base text-[#4B587C] dark:text-[#B8C5E6]">
            Beda Budaya, Tetap Asik — uji kepekaan kesantunan berbahasa lintas relasi, tanda
            paralinguistik (emoji, tanda seru, CAPSLOCK), dan norma budaya dengan telemetri riset.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="mx-auto mt-7 max-w-2xl">
          <div className="grid grid-cols-4 gap-2">
            {STEPS_META.map((item) => {
              const currentEffectiveStep = step === 5 ? 4 : step
              const isCompleted = currentEffectiveStep > item.num || step === 5
              const isActive = currentEffectiveStep === item.num && step !== 5
              return (
                <div
                  key={item.num}
                  className={`rounded-xl border px-3 py-2 text-center transition ${
                    isActive
                      ? 'border-[#3B5BFF] bg-[#3B5BFF]/10 text-[#3B5BFF] dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                      : isCompleted
                        ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/10 dark:text-[#1CE3C8]'
                        : 'border-[#D6E5F2] bg-white text-[#4B587C] dark:border-white/10 dark:bg-[#1C254A] dark:text-[#B8C5E6]'
                  }`}
                >
                  <div className="allo-tnum text-xs font-bold">STEP 0{item.num}</div>
                  <div className="mt-0.5 truncate text-xs font-semibold">{item.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mx-auto mt-5 flex max-w-3xl items-start gap-2.5 rounded-xl border border-[#E11D48]/35 bg-[#E11D48]/10 px-4 py-3 text-xs font-medium text-[#BE123C] dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48] dark:text-[#FB7185]" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: SETUP SESI RISET & PILIH ARENA */}
        {step === 1 && (
          <section className="mt-8 space-y-7">
            {/* Geo-Squad Avatar Selector (Playful Companion Picker) */}
            <div className="glass-panel rounded-2xl p-6 text-center sm:p-7">
              <h2 className="text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Pilih Karakter Pendampingmu
              </h2>
              <p className="mt-1 text-xs font-medium text-[#4B587C] sm:text-base dark:text-[#B8C5E6]">
                11 maskot untuk 11 kategori kesantunan. Karakter pilihanmu ikut bereaksi di tiap ronde.
              </p>

              <div
                role="radiogroup"
                aria-label="Pilih karakter Geo-Squad"
                className="mx-auto mt-6 grid max-w-3xl grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6"
              >
                {GEO_SQUAD_MEMBERS.map((member) => {
                  const isSelected = selectedAvatarId === member.id
                  return (
                    <motion.button
                      key={member.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                      onMouseEnter={() => setHoveredAvatarId(member.id)}
                      onMouseLeave={() => setHoveredAvatarId(null)}
                      onFocus={() => setHoveredAvatarId(member.id)}
                      onBlur={() => setHoveredAvatarId(null)}
                      onClick={() => handleSelectAvatar(member.id)}
                      className={`flex flex-col items-center rounded-2xl border px-2 py-3 transition ${
                        isSelected
                          ? 'border-[#3B5BFF] bg-[#3B5BFF]/8 shadow-sm dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/12'
                          : 'border-transparent bg-transparent hover:border-[#D6E5F2] hover:bg-[#EEF6FB]/70 dark:hover:border-white/15 dark:hover:bg-[#141B38]/60'
                      }`}
                    >
                      <GeoSquadAvatar
                        character={member.id}
                        mood={member.defaultMood}
                        size="md"
                        isDark={isDark}
                        selected={isSelected}
                        interactive
                        clickable={false}
                      />
                      <span
                        className={`mt-2 text-base font-bold ${
                          isSelected
                            ? 'text-[#3B5BFF] dark:text-[#1CE3C8]'
                            : 'text-[#1A2347] dark:text-[#F7FCFF]'
                        }`}
                      >
                        {member.name}
                      </span>
                      <span className="mt-0.5 text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                        {member.tagline}
                      </span>
                    </motion.button>
                  )
                })}
              </div>

              {/* Live Personality Greeting Line */}
              <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-4 py-1.5 text-xs font-semibold text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                <span className="font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                  {previewAvatar.name}:
                </span>
                <span>&ldquo;{previewAvatar.greetings[0]}&rdquo;</span>
              </div>
            </div>

            {/* Session Mode & Respondent Profile Panel */}
            <div className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6E5F2] pb-4 dark:border-white/10">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                    <FlaskConical className="h-3.5 w-3.5" />
                    Pengaturan Sesi &amp; Kelompok Uji
                  </div>
                  <p className="mt-0.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                    Pisahkan data eksperimen kelas/dosen dari latihan bebas menggunakan Kode Room /
                    Batch.
                  </p>
                </div>

                {/* Mode Switcher */}
                <div className="inline-flex rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-1 dark:border-white/10 dark:bg-[#141B38]">
                  <button
                    type="button"
                    onClick={() => setSessionMode('riset')}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                      sessionMode === 'riset'
                        ? 'bg-[#3B5BFF] text-white dark:bg-[#1CE3C8] dark:text-[#141B38]'
                        : 'text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
                    }`}
                  >
                    Mode Riset (Batch)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSessionMode('bebas')}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                      sessionMode === 'bebas'
                        ? 'bg-[#6F6EFF] text-white dark:bg-[#F3A8F2] dark:text-[#141B38]'
                        : 'text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
                    }`}
                  >
                    Mode Bebas
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
                {/* Batch / Room Code */}
                <div className="md:col-span-5">
                  <label
                    htmlFor="batch-code"
                    className="block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                  >
                    {sessionMode === 'riset' ? 'Kode Room / Batch Riset' : 'Tag Sesi (Otomatis)'}
                  </label>
                  <input
                    id="batch-code"
                    type="text"
                    disabled={sessionMode === 'bebas'}
                    value={sessionMode === 'riset' ? batchCode : 'BEBAS'}
                    onChange={(e) => setBatchCode(e.target.value.toUpperCase())}
                    placeholder="Contoh: IKOM-2026-A"
                    className="allo-tnum mt-1.5 w-full rounded-xl border border-[#D6E5F2] bg-white px-3.5 py-2 text-xs font-semibold text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none disabled:opacity-60 dark:border-white/15 dark:bg-[#141B38] dark:text-[#1CE3C8] dark:focus:border-[#1CE3C8]"
                  />
                  {sessionMode === 'riset' && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {BATCH_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setBatchCode(preset)}
                          className={`allo-tnum rounded-md border px-2 py-0.5 text-xs font-semibold transition ${
                            batchCode === preset
                              ? 'border-[#3B5BFF] bg-[#3B5BFF]/10 text-[#3B5BFF] dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]'
                              : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] hover:border-[#3B5BFF]/40 dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Anonymous Respondent Profile */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:col-span-7">
                  <div>
                    <label
                      htmlFor="resp-age"
                      className="block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                    >
                      Usia (Anonim)
                    </label>
                    <select
                      id="resp-age"
                      value={respondentProfile.age_group}
                      onChange={(e) =>
                        setRespondentProfile((p) => ({ ...p, age_group: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#D6E5F2] bg-white px-2.5 py-2 text-xs font-medium text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                    >
                      {RESPONDENT_PROFILE_OPTIONS.ageGroups.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="resp-culture"
                      className="block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                    >
                      Latar Budaya
                    </label>
                    <select
                      id="resp-culture"
                      value={respondentProfile.cultural_background}
                      onChange={(e) =>
                        setRespondentProfile((p) => ({ ...p, cultural_background: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#D6E5F2] bg-white px-2.5 py-2 text-xs font-medium text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                    >
                      {RESPONDENT_PROFILE_OPTIONS.culturalBackgrounds.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="resp-role"
                      className="block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                    >
                      Peran
                    </label>
                    <select
                      id="resp-role"
                      value={respondentProfile.role}
                      onChange={(e) =>
                        setRespondentProfile((p) => ({ ...p, role: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#D6E5F2] bg-white px-2.5 py-2 text-xs font-medium text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                    >
                      {RESPONDENT_PROFILE_OPTIONS.roles.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Arena Cards */}
            <div className="grid gap-5 lg:grid-cols-3">
              {/* Arena 1 (Featured): Simulasi Lintas Budaya & Paralinguistik Terkontrol */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStartArena('controlled')}
                className="glass-panel glass-panel-hover group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-left disabled:opacity-60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3B5BFF] text-white">
                      <Globe2 className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-[#3B5BFF]/30 bg-[#3B5BFF]/10 px-2.5 py-1 text-xs font-semibold text-[#3B5BFF] dark:border-[#7DD3FC]/35 dark:bg-[#7DD3FC]/12 dark:text-[#7DD3FC]">
                      Eksperimen Terkontrol
                    </span>
                  </div>

                  <h2 className="mt-5 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    Simulasi Lintas Budaya
                  </h2>
                  <p className="mt-2 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                    5 skenario nyata bersama Dosen, Teman, Atasan, &amp; Kenalan Lintas Budaya
                    dengan variasi terkontrol (🙏, 😅, 🙂, tanpa emoji, !!!, CAPSLOCK) + opsi
                    balasan bebas.
                  </p>

                  <div className="mt-4 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 px-3.5 py-2.5 text-xs italic text-[#1A2347] dark:border-white/10 dark:bg-[#141B38] dark:text-[#B8C5E6]">
                    &ldquo;Baik, nanti saya kabari lagi ya jadwalnya 🙂&rdquo; — Dosen Pembimbing
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                  Mulai Simulasi Terkontrol
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>

              {/* Arena 2: Emoji (Backend Bank Soal) */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStartArena('emoji')}
                className="glass-panel glass-panel-hover group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-left disabled:opacity-60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1CE3C8] text-[#141B38]">
                      <Smile className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-[#1CE3C8]/45 bg-[#1CE3C8]/14 px-2.5 py-1 text-xs font-semibold text-[#0B7A6C] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]">
                      5 Ronde • Emoji
                    </span>
                  </div>

                  <h2 className="mt-5 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    Quest Paralinguistik: Emoji
                  </h2>
                  <p className="mt-2 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                    Apakah emoji 🙃, 👍, 🙏, atau 😅 melembutkan kalimat atau justru memicu tafsir
                    sarkastik? Terhubung ke Quick Count live.
                  </p>

                  <div className="mt-4 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 px-3.5 py-2.5 text-xs italic text-[#1A2347] dark:border-white/10 dark:bg-[#141B38] dark:text-[#B8C5E6]">
                    &ldquo;Oh gitu ya, bagus deh kalau menurut kamu udah maksimal 🙃&rdquo;
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
                  {loading && selectedArena === 'emoji' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyiapkan 5 Soal...
                    </>
                  ) : (
                    <>
                      Mulai Quest Emoji
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </div>
              </button>

              {/* Arena 3: Capslock (Backend Bank Soal) */}
              <button
                type="button"
                disabled={loading}
                onClick={() => handleStartArena('capslock')}
                className="glass-panel glass-panel-hover group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-left disabled:opacity-60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3A8F2] text-[#141B38]">
                      <Type className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-[#F3A8F2]/60 bg-[#F3A8F2]/20 px-2.5 py-1 text-xs font-semibold text-[#A21CAF] dark:border-[#F3A8F2]/35 dark:bg-[#F3A8F2]/14 dark:text-[#F3A8F2]">
                      5 Ronde • Capslock
                    </span>
                  </div>

                  <h2 className="mt-5 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    Quest Paralinguistik: Capslock
                  </h2>
                  <p className="mt-2 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                    Uji apakah teks kapital penuh &amp; tanda seru berulang (!!!) selalu terasa
                    membentak atau bisa bermakna antusiasme.
                  </p>

                  <div className="mt-4 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 px-3.5 py-2.5 text-xs italic text-[#1A2347] dark:border-white/10 dark:bg-[#141B38] dark:text-[#B8C5E6]">
                    &ldquo;TOLONG DONG DIBACA LAGI PENGUMUMANNYA SEBELUM NANYA!!!&rdquo;
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#A21CAF] dark:text-[#F3A8F2]">
                  {loading && selectedArena === 'capslock' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyiapkan 5 Soal...
                    </>
                  ) : (
                    <>
                      Mulai Quest Capslock
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </div>
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: PERMAINAN 5 RONDE DENGAN KONTEKS, VARIAN, & FEEDBACK EDUKATIF */}
        {step === 2 && activeQuestion && (
          <section className="mx-auto mt-8 max-w-3xl">
            <div className="glass-panel rounded-2xl p-5 sm:p-8">
              {/* Top Progress & Batch Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#3B5BFF]/30 bg-[#3B5BFF]/10 px-3 py-1 text-xs font-bold text-[#3B5BFF] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]">
                    {selectedArena === 'controlled' ? 'Simulasi Terkontrol' : `Quest ${selectedArena}`}
                  </span>
                  <span className="allo-tnum rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-2.5 py-1 text-xs font-semibold text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6]">
                    {sessionMode === 'riset' ? `Batch: ${effectiveBatchCode}` : 'Mode Bebas'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePlayAgain}
                    className="rounded-lg border border-[#D6E5F2] bg-white px-2.5 py-1 text-xs font-semibold text-[#4B587C] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
                  >
                    Ganti Arena
                  </button>
                  <span className="allo-tnum text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    Ronde {currentRound + 1}/{totalRounds}
                  </span>
                </div>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EEF6FB] dark:bg-[#141B38]">
                <motion.div
                  className="h-full w-full origin-left rounded-full bg-[#3B5BFF] dark:bg-[#1CE3C8]"
                  initial={false}
                  animate={{ scaleX: progressPercent / 100 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>

              {/* Scenario Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeQuestion.scenario_id}-${currentRound}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, x: -20 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-6 rounded-2xl border border-[#D6E5F2] bg-[#EEF6FB]/75 p-5 sm:p-6 dark:border-white/12 dark:bg-[#141B38]"
                >
                  {/* Context Metadata Badges */}
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#7DD3FC]/55 bg-[#7DD3FC]/18 px-2.5 py-1 text-xs font-semibold text-[#0369A1] dark:border-[#7DD3FC]/30 dark:bg-[#7DD3FC]/12 dark:text-[#7DD3FC]">
                      <UserCheck className="h-3.5 w-3.5" />
                      Lawan Bicara: {activeQuestion.interlocutor}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#6F6EFF]/35 bg-[#6F6EFF]/12 px-2.5 py-1 text-xs font-semibold text-[#3B5BFF] dark:border-[#6F6EFF]/35 dark:bg-[#6F6EFF]/15 dark:text-[#C7D2FE]">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {activeQuestion.channel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F3A8F2]/55 bg-[#F3A8F2]/20 px-2.5 py-1 text-xs font-semibold text-[#A21CAF] dark:border-[#F3A8F2]/30 dark:bg-[#F3A8F2]/12 dark:text-[#F3A8F2]">
                      <Target className="h-3.5 w-3.5" />
                      {activeQuestion.goal}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#1CE3C8]/45 bg-[#1CE3C8]/14 px-2.5 py-1 text-xs font-semibold text-[#0B7A6C] dark:border-[#1CE3C8]/30 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]">
                      <Compass className="h-3.5 w-3.5" />
                      {activeQuestion.cultural_nuance}
                    </span>
                  </div>

                  {activeQuestion.context_story && (
                    <p className="mt-3 text-xs leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                      {activeQuestion.context_story}
                    </p>
                  )}

                  {/* Stimulus Bubble with Reactive Geo-Squad Companion */}
                  <div className="mt-4 rounded-2xl border border-[#D6E5F2] bg-white p-5 dark:border-white/12 dark:bg-[#1C254A]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#4B587C] dark:text-[#B8C5E6]">
                        Pesan yang Diterima
                      </span>
                      <span className="rounded-md border border-[#D6E5F2] bg-[#EEF6FB] px-2 py-0.5 text-xs font-semibold text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6]">
                        Kondisi:{' '}
                        {VARIANT_CONDITIONS[activeQuestion.variant_condition]?.short ||
                          activeQuestion.variant_condition}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2.5 sm:flex-col sm:gap-1 sm:text-center">
                        <GeoSquadAvatar
                          character={activeAvatar.id}
                          mood={currentRoundMood}
                          size="md"
                          isDark={isDark}
                        />
                        <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                          {activeAvatar.name} • {MOOD_LABELS[currentRoundMood]?.short}
                        </span>
                      </div>
                      <p className="flex-1 text-base leading-relaxed font-semibold text-[#1A2347] sm:text-2xl dark:text-[#F7FCFF]">
                        &ldquo;{activeQuestion.question_text}&rdquo;
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Response Interaction Area (before feedback) */}
              {!roundFeedback ? (
                <div className="mt-6 space-y-5">
                  {/* Response Mode Tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                      Cara Merespons
                    </span>
                    <div className="inline-flex rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] p-1 dark:border-white/12 dark:bg-[#141B38]">
                      <button
                        type="button"
                        onClick={() => setInputMode('choice')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                          inputMode === 'choice'
                            ? 'bg-white text-[#3B5BFF] shadow-sm dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]'
                            : 'text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
                        }`}
                      >
                        <Gamepad2 className="h-3.5 w-3.5" />
                        Pilih Opsi
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputMode('free_text')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                          inputMode === 'free_text'
                            ? 'bg-white text-[#6F6EFF] shadow-sm dark:bg-[#F3A8F2]/18 dark:text-[#F3A8F2]'
                            : 'text-[#4B587C] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
                        }`}
                      >
                        <PenLine className="h-3.5 w-3.5" />
                        Tulis Balasan Bebas
                      </button>
                    </div>
                  </div>

                  {inputMode === 'choice' ? (
                    <div className="space-y-4">
                      {/* Perception Buttons (Sopan vs Tidak Sopan) */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <motion.button
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                          onMouseEnter={() => setHoveredChoice('Sopan')}
                          onMouseLeave={() => setHoveredChoice(null)}
                          onFocus={() => setHoveredChoice('Sopan')}
                          onBlur={() => setHoveredChoice(null)}
                          onClick={() => handleSelectPerception('Sopan')}
                          className={`flex items-center justify-center gap-2.5 rounded-2xl border px-5 py-4 text-base font-bold transition ${
                            selectedPerception === 'Sopan'
                              ? 'border-[#0B7A6C] bg-[#1CE3C8]/22 text-[#0B7A6C] ring-2 ring-[#1CE3C8]/40 dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/20 dark:text-[#1CE3C8]'
                              : 'border-[#1CE3C8]/45 bg-[#1CE3C8]/10 text-[#0B7A6C] hover:bg-[#1CE3C8]/18 dark:border-[#1CE3C8]/30 dark:bg-[#1CE3C8]/8 dark:text-[#1CE3C8] dark:hover:bg-[#1CE3C8]/14'
                          }`}
                        >
                          <ThumbsUp className="h-5 w-5" />
                          Terasa Sopan / Wajar
                        </motion.button>

                        <motion.button
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                          onMouseEnter={() => setHoveredChoice('Tidak Sopan')}
                          onMouseLeave={() => setHoveredChoice(null)}
                          onFocus={() => setHoveredChoice('Tidak Sopan')}
                          onBlur={() => setHoveredChoice(null)}
                          onClick={() => handleSelectPerception('Tidak Sopan')}
                          className={`flex items-center justify-center gap-2.5 rounded-2xl border px-5 py-4 text-base font-bold transition ${
                            selectedPerception === 'Tidak Sopan'
                              ? 'border-[#E11D48] bg-[#E11D48]/14 text-[#BE123C] ring-2 ring-[#E11D48]/30 dark:border-[#FB7185] dark:bg-[#FB7185]/20 dark:text-[#FDA4AF]'
                              : 'border-[#E11D48]/30 bg-[#E11D48]/6 text-[#BE123C] hover:bg-[#E11D48]/12 dark:border-[#FB7185]/30 dark:bg-[#FB7185]/8 dark:text-[#FDA4AF] dark:hover:bg-[#FB7185]/14'
                          }`}
                        >
                          <ThumbsDown className="h-5 w-5" />
                          Kurang Sopan / Berisiko
                        </motion.button>
                      </div>

                      {/* Optional Situational Reply Options (for Controlled Scenarios) */}
                      {activeQuestion.reply_options && (
                        <div className="space-y-2">
                          <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                            Atau Pilih Contoh Balasan Kamu (Opsional)
                          </div>
                          <div className="grid gap-2">
                            {activeQuestion.reply_options.map((opt) => {
                              const active = selectedReplyOption?.id === opt.id
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => handleSelectReplyOption(opt)}
                                  className={`rounded-xl border p-3 text-left transition ${
                                    active
                                      ? 'border-[#3B5BFF] bg-[#3B5BFF]/8 text-[#1A2347] dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/12 dark:text-[#F7FCFF]'
                                      : 'border-[#D6E5F2] bg-white text-[#4B587C] hover:border-[#3B5BFF]/40 dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:border-white/25'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                                      {opt.label}
                                    </span>
                                    <span className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                                      {opt.perception}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs leading-relaxed text-[#1A2347] dark:text-[#F7FCFF]">
                                    &ldquo;{opt.text}&rdquo;
                                  </p>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="free-text-reply"
                        className="block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                      >
                        Tulis Balasan Kamu Sendiri (Akan Dianalisis Otomatis)
                      </label>
                      <textarea
                        id="free-text-reply"
                        rows={3}
                        maxLength={280}
                        value={freeTextReply}
                        onChange={(e) => setFreeTextReply(e.target.value)}
                        placeholder={`Tulis cara kamu membalas ${activeQuestion.interlocutor} di ${activeQuestion.channel}...`}
                        className="mt-1.5 w-full rounded-xl border border-[#D6E5F2] bg-white p-3.5 text-base text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:placeholder:text-[#B8C5E6]/60 dark:focus:border-[#1CE3C8]"
                      />
                    </div>
                  )}

                  {/* Optional Short Rationale Note */}
                  <div>
                    <label
                      htmlFor="rationale-note"
                      className="block text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]"
                    >
                      Alasan / Interpretasi Singkat (Opsional untuk Riset)
                    </label>
                    <input
                      id="rationale-note"
                      type="text"
                      maxLength={180}
                      value={rationaleNote}
                      onChange={(e) => setRationaleNote(e.target.value)}
                      placeholder="Contoh: Emoji 🙂 terasa agak dingin untuk konteks dosen..."
                      className="mt-1.5 w-full rounded-xl border border-[#D6E5F2] bg-white px-3.5 py-2.5 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:placeholder:text-[#B8C5E6]/60 dark:focus:border-[#1CE3C8]"
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      disabled={
                        evaluatingRound ||
                        (inputMode === 'free_text'
                          ? freeTextReply.trim().length < 3
                          : !selectedPerception)
                      }
                      onClick={handleSubmitRound}
                      className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base font-bold disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {evaluatingRound ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Menganalisis Respons...
                        </>
                      ) : (
                        <>
                          Kirim &amp; Lihat Insight
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                /* NON-JUDGMENTAL EDUCATIONAL FEEDBACK PANEL */
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 rounded-2xl border border-[#3B5BFF]/30 bg-[#EEF6FB] p-5 dark:border-[#1CE3C8]/35 dark:bg-[#141B38]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                      <Lightbulb className="h-4 w-4 text-[#6F6EFF] dark:text-[#F3A8F2]" />
                      Insight Pragmatik (Non-Judgmental)
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="allo-tnum rounded-full border border-[#D6E5F2] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                        [{roundFeedback.categoryMeta.code}] {roundFeedback.categoryMeta.category_name}
                      </span>
                      <span className="allo-tnum inline-flex items-center gap-1 rounded-full border border-[#D6E5F2] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#4B587C] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#B8C5E6]">
                        <Clock className="h-3 w-3" />
                        {(roundFeedback.record.response_time_ms / 1000).toFixed(1)} dtk
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-start gap-3.5">
                    <GeoSquadAvatar
                      character={activeAvatar.id}
                      mood={getGeoReactionForCode(roundFeedback.categoryMeta.code).mood}
                      size="md"
                      isDark={isDark}
                    />
                    <p className="flex-1 text-base leading-relaxed text-[#1A2347] dark:text-[#F7FCFF]">
                      {roundFeedback.insight}
                    </p>
                  </div>

                  {roundFeedback.record.rationale_note && (
                    <div className="mt-3 rounded-xl border border-[#D6E5F2] bg-white px-3.5 py-2 text-xs text-[#4B587C] dark:border-white/10 dark:bg-[#1C254A] dark:text-[#B8C5E6]">
                      <strong className="font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                        Catatanmu:
                      </strong>{' '}
                      &ldquo;{roundFeedback.record.rationale_note}&rdquo;
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="allo-tnum text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                      Confidence: {roundFeedback.record.confidence_score}% • Tercatat ke telemetri
                    </span>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleNextRound}
                      className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-base font-bold disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Menyusun Ringkasan...
                        </>
                      ) : currentRound + 1 < totalRounds ? (
                        <>
                          Lanjut Ronde {currentRound + 2}
                          <ArrowRight className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          Lihat Ringkasan Sesi
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </section>
        )}

        {/* STEP 3: HASIL & RINGKASAN RISET */}
        {step === 3 && submitResult && (
          <section className="mt-8 space-y-6">
            <div className="glass-panel rounded-2xl p-6 text-center sm:p-8">
              <div className="mb-3 flex justify-center">
                <GeoSquadAvatar
                  character={activeAvatar.id}
                  mood={submitResult.alignment_rate_percent >= 60 ? 'happy' : 'calm'}
                  size="xl"
                  isDark={isDark}
                />
              </div>
              <div className="text-xs font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
                {submitResult.isControlledSummary
                  ? 'Skor Kesantunan Sesi'
                  : 'Keselarasan Persepsi Publik'}{' '}
                • {effectiveBatchCode}
              </div>

              <div className="type-display allo-tnum mt-3 text-[#3B5BFF] dark:text-[#1CE3C8]">
                {submitResult.alignment_rate_percent}%
              </div>
              <p className="prose-measure mx-auto mt-3 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                {submitResult.summary_text}
              </p>

              {/* Session Telemetry Mini KPIs */}
              <div className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 p-3 dark:border-white/10 dark:bg-[#141B38]">
                  <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    Waktu Respons
                  </div>
                  <div className="allo-tnum mt-1 text-base font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                    {(avgSessionRtMs / 1000).toFixed(1)}s
                  </div>
                </div>
                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 p-3 dark:border-white/10 dark:bg-[#141B38]">
                  <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    Ganti Pilihan
                  </div>
                  <div className="allo-tnum mt-1 text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    {totalAnswerChanges}×
                  </div>
                </div>
                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 p-3 dark:border-white/10 dark:bg-[#141B38]">
                  <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    Kode Batch
                  </div>
                  <div className="allo-tnum mt-1 truncate text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    {effectiveBatchCode}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/dashboard"
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-3 text-base font-bold"
                >
                  <BarChart3 className="h-4 w-4" />
                  Rekap &amp; Ekspor SPSS di Dashboard
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setStep(4)
                  }}
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3 text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                >
                  <MessageSquarePlus className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
                  Usulkan Soal Baru
                </button>

                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3 text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                >
                  <RotateCcw className="h-4 w-4 text-[#6F6EFF] dark:text-[#F3A8F2]" />
                  Main Arena Lain
                </button>
              </div>
            </div>

            {/* Per-Round Telemetry & Comparison Review */}
            <div className="space-y-4">
              {submitResult.comparisons.map((comp, idx) => {
                const tel = comp.telemetry
                return (
                  <div key={comp.question_id} className="glass-panel rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="allo-tnum text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                        Ronde {idx + 1}
                        {tel?.variant_condition
                          ? ` • ${VARIANT_CONDITIONS[tel.variant_condition]?.short || tel.variant_condition}`
                          : ''}
                        {tel?.response_time_ms
                          ? ` • ${(tel.response_time_ms / 1000).toFixed(1)} dtk`
                          : ''}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            comp.user_choice === 'Sopan'
                              ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:border-[#1CE3C8]/40 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                              : 'border-[#E11D48]/35 bg-[#E11D48]/10 text-[#BE123C] dark:border-[#FB7185]/40 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]'
                          }`}
                        >
                          Persepsi: {comp.user_choice}
                        </span>

                        {tel && (
                          <span className="allo-tnum rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-1 text-xs font-semibold text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                            [{tel.detected_category_code}] {tel.detected_category_name}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <GeoSquadAvatar
                        categoryCode={tel?.detected_category_code ?? (comp.user_choice === 'Sopan' ? 1 : 3)}
                        size="sm"
                        isDark={isDark}
                      />
                      <p className="flex-1 text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                        &ldquo;{comp.question_text}&rdquo;
                      </p>
                    </div>

                    {tel?.rationale_note && (
                      <p className="mt-2 text-xs italic text-[#4B587C] dark:text-[#B8C5E6]">
                        Catatan alasan: &ldquo;{tel.rationale_note}&rdquo;
                      </p>
                    )}

                    {!submitResult.isControlledSummary && (
                      <div className="mt-4">
                        <div className="allo-tnum mb-1.5 flex items-center justify-between text-xs font-semibold">
                          <span className="text-[#0B7A6C] dark:text-[#1CE3C8]">
                            Sopan {comp.sopan_percent}%
                          </span>
                          <span className="text-[#BE123C] dark:text-[#FB7185]">
                            Tidak Sopan {comp.tidak_sopan_percent}%
                          </span>
                        </div>
                        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#EEF6FB] dark:bg-[#141B38]">
                          <div
                            className="h-full bg-[#1CE3C8] transition-all duration-500"
                            style={{ width: `${comp.sopan_percent}%` }}
                          />
                          <div
                            className="h-full bg-[#E11D48] transition-all duration-500 dark:bg-[#FB7185]"
                            style={{ width: `${comp.tidak_sopan_percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* STEP 4: PARTISIPASI SOAL BARU */}
        {step === 4 && (
          <section className="mx-auto mt-8 max-w-2xl">
            <form onSubmit={handleSubmitProposal} className="glass-panel rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                <AsikLogo size="xs" showText={false} />
                Kontribusi Korpus ASIK!
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Ajukan Contoh Pesan Riset
              </h2>
              <p className="mt-2 text-base text-[#4B587C] dark:text-[#B8C5E6]">
                Punya contoh pesan chat dengan emoji, tanda seru, atau CAPSLOCK yang sering memicu
                salah paham? Usulan Anda akan ditinjau oleh peneliti sebelum masuk bank soal.
              </p>

              <div className="mt-6">
                <label className="mb-2 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                  Kategori Paralinguistik
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProposeCategory('emoji')}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-base font-semibold transition ${
                      proposeCategory === 'emoji'
                        ? 'border-[#3B5BFF] bg-[#3B5BFF]/10 text-[#3B5BFF] dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/14 dark:text-[#1CE3C8]'
                        : 'border-[#D6E5F2] bg-white text-[#4B587C] hover:text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
                    }`}
                  >
                    <Smile className="h-4 w-4" />
                    Emoji
                  </button>
                  <button
                    type="button"
                    onClick={() => setProposeCategory('capslock')}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-base font-semibold transition ${
                      proposeCategory === 'capslock'
                        ? 'border-[#6F6EFF] bg-[#6F6EFF]/12 text-[#3B5BFF] dark:border-[#F3A8F2] dark:bg-[#F3A8F2]/14 dark:text-[#F3A8F2]'
                        : 'border-[#D6E5F2] bg-white text-[#4B587C] hover:text-[#1A2347] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
                    }`}
                  >
                    <Type className="h-4 w-4" />
                    Capslock
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="propose-text"
                  className="mb-2 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                >
                  Teks Soal / Contoh Pesan
                </label>
                <textarea
                  id="propose-text"
                  rows={3}
                  required
                  value={proposeText}
                  onChange={(e) => setProposeText(e.target.value)}
                  placeholder={
                    proposeCategory === 'emoji'
                      ? 'Contoh: Oke deh terserah kamu aja 🙃🙂'
                      : 'Contoh: KENAPA BARU NGABARIN SEKARANG SIH?!'
                  }
                  className="w-full rounded-xl border border-[#D6E5F2] bg-white p-3.5 text-base text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:placeholder:text-[#B8C5E6]/60 dark:focus:border-[#1CE3C8]"
                />
              </div>

              <div className="mt-4">
                <label
                  htmlFor="propose-author"
                  className="mb-2 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                >
                  Nama / Inisial / Prodi (Opsional)
                </label>
                <input
                  id="propose-author"
                  type="text"
                  value={proposeAuthor}
                  onChange={(e) => setProposeAuthor(e.target.value)}
                  placeholder="Contoh: Mahasiswa Ilkom Telkom 2024"
                  className="w-full rounded-xl border border-[#D6E5F2] bg-white px-3.5 py-2.5 text-base text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:placeholder:text-[#B8C5E6]/60 dark:focus:border-[#1CE3C8]"
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#D6E5F2] pt-5 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="rounded-xl border border-[#D6E5F2] bg-white px-4 py-2.5 text-xs font-semibold text-[#4B587C] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
                >
                  Kembali ke Ringkasan
                </button>

                <button
                  type="submit"
                  disabled={proposing}
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-base font-bold disabled:opacity-50"
                >
                  {proposing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Kirim Usulan Soal
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* STEP 5: TERIMA KASIH */}
        {step === 5 && (
          <section className="mx-auto mt-10 max-w-xl">
            <div className="glass-panel rounded-2xl p-8 text-center sm:p-10">
              <div className="mx-auto flex justify-center">
                <GeoSquadAvatar
                  character={activeAvatar.id}
                  mood="happy"
                  size="xl"
                  isDark={isDark}
                />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-[#1A2347] sm:text-4xl dark:text-[#F7FCFF]">
                Terima Kasih atas Partisipasi
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
                Jawaban, telemetri, dan usulan soal Anda telah tercatat untuk mendukung riset
                kesantunan bahasa digital ASIK! — Ruang Santun • Telkom University.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/"
                  className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base font-bold"
                >
                  <Home className="h-4 w-4" />
                  Kembali ke Halaman Awal
                </Link>

                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3 text-base font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
                >
                  <RotateCcw className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
                  Main Lagi
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
