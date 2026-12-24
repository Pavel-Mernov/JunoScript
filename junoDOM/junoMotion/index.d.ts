import type { MotionValue, useScroll, useSpring } from 'framer-motion'
import type { Hook } from 'juno-react'

export { motion, useReducedMotion, useTransform } from 'framer-motion'
export type { MotionValue } from 'framer-motion'

export function MotionValueHook<Value>(initial: Value): Hook<MotionValue<Value>>

export function SpringHook(
  source: number | MotionValue<number>,
  options?: Parameters<typeof useSpring>[1]
): Hook<MotionValue<number>>
export function SpringHook(
  source: string | MotionValue<string>,
  options?: Parameters<typeof useSpring>[1]
): Hook<MotionValue<string>>

export function ScrollHook(options?: Parameters<typeof useScroll>[0]):
  Hook<ReturnType<typeof useScroll>>
