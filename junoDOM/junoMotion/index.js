import { useMotionValue, useScroll, useSpring } from 'framer-motion'
import { defineHook } from 'juno-react'

export { motion, useReducedMotion, useTransform } from 'framer-motion'

export function MotionValueHook(initial) {
  return defineHook(() => useMotionValue(initial))
}

export function SpringHook(source, options) {
  return defineHook(() => useSpring(source, options))
}

export function ScrollHook(options) {
  return defineHook(() => useScroll(options))
}
