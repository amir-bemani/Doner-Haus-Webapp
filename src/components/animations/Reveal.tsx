import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { cn } from '@/lib/utils'

interface RevealProps {
    children: React.ReactNode
    delay?: number
    y?: number
    className?: string
    once?: boolean
}

export function Reveal({ children, delay = 0, y = 60, className, once = true }: RevealProps) {
    const ref = useRef(null)
    const isInView = useInView(ref, { once, margin: "-15%" })

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay }}
            className={cn(className)}
        >
            {children}
        </motion.div>
    )
}
