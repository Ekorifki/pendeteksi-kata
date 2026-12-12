import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring } from 'framer-motion'

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] bg-amber-500"
    />
  )
}

export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(229, 154, 36, 0.10)',
  lightSpotlightColor = 'rgba(180, 83, 9, 0.06)',
}) {
  const mouseX = useMotionValue(-300)
  const mouseY = useMotionValue(-300)

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    mouseX.set(event.clientX - rect.left)
    mouseY.set(event.clientY - rect.top)
  }

  const handleMouseLeave = () => {
    mouseX.set(-300)
    mouseY.set(-300)
  }

  const darkGlow = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`
  const lightGlow = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${lightSpotlightColor}, transparent 75%)`

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`glass-panel group relative overflow-hidden rounded-2xl transition-colors hover:border-amber-500/40 dark:hover:border-amber-400/35 ${className}`}
    >
      {/* Dark mode spotlight */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px hidden rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:block"
        style={{ background: darkGlow }}
      />
      {/* Light mode spotlight */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px block rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
        style={{ background: lightGlow }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  )
}
