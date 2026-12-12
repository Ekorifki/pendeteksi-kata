import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Gamepad2, LayoutDashboard, Play } from 'lucide-react'
import AsikLogo from '../components/AsikLogo.tsx'
import Navbar from '../components/Navbar.jsx'
import HeroGeometricScene from '../components/HeroGeometricScene.jsx'
import LiveDemoWidget from '../components/LiveDemoWidget.jsx'
import BentoShowcase from '../components/BentoShowcase.jsx'
import TaxonomyExplorer from '../components/TaxonomyExplorer.jsx'
import { TaxonomyMarqueeStrip } from '../components/motion/AmbientMotion.jsx'
import { ScrollProgressBar } from '../components/motion/SaasPrimitives.jsx'

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
}

const fadeUpItem = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function LandingPage() {
  const prefersReduced = useReducedMotion()

  return (
    <div className="bg-micro-grid relative min-h-screen text-[#1A2347] dark:text-[#F7FCFF]">
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="relative z-20 overflow-x-clip">
        {/* HERO SECTION — Left Allo Editorial Copy + Right Bauhaus Geometric Mosaic */}
        <section className="relative overflow-hidden pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              {/* Left Copy */}
              <motion.div
                variants={staggerContainer}
                initial={prefersReduced ? false : 'hidden'}
                animate="show"
                className="lg:col-span-6"
              >
                <motion.h1
                  variants={fadeUpItem}
                  className="type-display text-[#1A2347] dark:text-[#F7FCFF]"
                >
                  Beda Budaya,{' '}
                  <span className="text-[#3B5BFF] dark:text-[#1CE3C8]">Tetap Asik.</span>
                </motion.h1>

                <motion.p
                  variants={fadeUpItem}
                  className="prose-measure mt-5 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]"
                >
                  <span className="font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    ASIK! — Arena Simulasi Interaksi &amp; Komunikasi
                  </span>{' '}
                  oleh Ruang Santun, Ilmu Komunikasi Telkom University. Platform gamifikasi dan
                  detektor kesantunan berbasis{' '}
                  <span className="font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    IndoBERTweet &amp; Paralinguistik
                  </span>{' '}
                  dengan klasifikasi 11 kategori resmi siap uji Chi-Square &amp; SPSS.
                </motion.p>

                {/* Primary CTAs */}
                <motion.div variants={fadeUpItem} className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/quest"
                    className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold"
                  >
                    <Gamepad2 className="h-4 w-4" />
                    Mulai Simulasi Quest
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href="#live-demo"
                    className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-base font-semibold text-[#1A2347] active:scale-[0.98] dark:text-[#F7FCFF]"
                  >
                    <Play className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
                    Uji Kalimat
                  </a>

                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#4B587C] transition hover:text-[#3B5BFF] dark:text-[#B8C5E6] dark:hover:text-[#1CE3C8]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                </motion.div>

                {/* Research Telemetry Strip */}
                <motion.div
                  variants={fadeUpItem}
                  className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-[#D6E5F2] pt-6 dark:border-white/15"
                >
                  <div>
                    <div className="allo-tnum text-2xl font-bold text-[#3B5BFF] dark:text-[#7DD3FC]">
                      11 Kode
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                      Taksonomi Resmi
                    </div>
                  </div>
                  <div>
                    <div className="allo-tnum text-2xl font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
                      84,7%
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                      Akurasi IndoBERTweet
                    </div>
                  </div>
                  <div>
                    <div className="allo-tnum text-2xl font-bold text-[#1A2347] dark:text-[#F3A8F2]">
                      χ² Ready
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                      Chi-Square &amp; SPSS
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Right Bauhaus Geometric Mosaic + Live Card */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <HeroGeometricScene />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Below-Hero Sections */}
        <TaxonomyMarqueeStrip />
        <LiveDemoWidget />
        <BentoShowcase />
        <TaxonomyExplorer />
      </main>

      {/* CLEAN FOOTER */}
      <footer className="relative z-20 border-t border-[#D6E5F2] bg-white py-10 dark:border-white/10 dark:bg-[#1C254A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <AsikLogo
              size="md"
              showText
              showSubtitle
              subtitle="Arena Simulasi Interaksi & Komunikasi"
            />

            <div className="flex items-center gap-6 text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              <Link to="/quest" className="transition hover:text-[#3B5BFF] dark:hover:text-[#1CE3C8]">
                Arena Simulasi Quest
              </Link>
              <Link to="/dashboard" className="transition hover:text-[#3B5BFF] dark:hover:text-[#1CE3C8]">
                Dashboard Peneliti
              </Link>
              <Link to="/login" className="transition hover:text-[#3B5BFF] dark:hover:text-[#1CE3C8]">
                Masuk Admin
              </Link>
            </div>

            <p className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
              A Game by Ruang Santun • Telkom University
            </p>
          </div>

          {/* DEVELOPED BY GITHUB CREDITS */}
          <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-[#D6E5F2] pt-6 sm:flex-row dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-4 w-4 fill-current text-[#1A2347] dark:text-[#F7FCFF]"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              <span>Developed by</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://github.com/Ekorifki"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-1 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
              >
                <span>@Ekorifki</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>

              <span className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">&amp;</span>

              <a
                href="https://github.com/SatriaBaktiWijaya"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-3 py-1 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] dark:border-white/15 dark:bg-[#232E59] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
              >
                <span>@SatriaBaktiWijaya</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
