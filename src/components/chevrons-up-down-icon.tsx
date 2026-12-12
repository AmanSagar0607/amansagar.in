"use client"

import { useImperativeHandle } from "react"
import { motion, useAnimation, useReducedMotion } from "motion/react"
import { ChevronsUpDownIcon as ChevronGlyph } from "@thesvg/ui-react/chevrons-up-down"

export type ChevronsUpDownIconHandle = {
  startAnimation: () => void
  stopAnimation: () => void
}

export type ChevronsUpDownIconProps = React.ComponentPropsWithoutRef<"svg"> & {
  ref?: React.Ref<ChevronsUpDownIconHandle>
  duration?: number
}

export function ChevronsUpDownIcon({
  ref,
  duration = 0.3,
  ...props
}: ChevronsUpDownIconProps) {
  const controls = useAnimation()
  const reducedMotion = useReducedMotion()

  useImperativeHandle(ref, () => {
    return {
      startAnimation: () => controls.start(reducedMotion ? "normal" : "animate"),
      stopAnimation: () => controls.start("normal"),
    }
  })

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <motion.g
        variants={{ normal: { scaleY: 1 }, animate: { scaleY: 0.7 } }}
        initial="normal"
        animate={controls}
        transition={{ duration }}
        style={{ transformOrigin: "12px 12px" }}
      >
        <ChevronGlyph />
      </motion.g>
    </svg>
  )
}
