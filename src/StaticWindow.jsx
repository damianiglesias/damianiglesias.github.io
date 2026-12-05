import { motion } from 'motion/react'

/* macOS-style window that stays put: decorative traffic lights, no drag, no tilt. */
export default function StaticWindow({ title, className = '', bodyClass = '', children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} className={className}>
      <article className="gborder flex h-full flex-col rounded-[22px]">
        <div className="tbar flex select-none items-center gap-2 px-3.5 pb-2.5 pt-3" aria-hidden="true">
          <span className="flex gap-1.5"><i className="size-2.5 rounded-full bg-[#ff5f57]" /><i className="size-2.5 rounded-full bg-[#febc2e]" /><i className="size-2.5 rounded-full bg-[#28c840]" /></span>
          <span className="flex-1 pr-[46px] text-center text-[length:calc(12px*var(--fs,1))] text-muted">{title}</span>
        </div>
        <div className={bodyClass}>{children}</div>
      </article>
    </motion.div>
  )
}
