# juno-motion

`MotionValueHook(initial)` creates a Framer Motion value. `SpringHook(source, options?)` creates a spring-backed value that can follow another motion value. `ScrollHook(options?)` provides absolute scroll positions and normalized scroll progress. All three return `Hook` instances for `InitHooks`.

## Animate MUI cards on scroll

```tsx
import { useRef } from 'react'
import { defineComponent, InitHooks } from 'juno-react'
import { Card, CardContent, Stack, Typography } from 'juno-mui'
import { motion, ScrollHook, SpringHook, useReducedMotion, useTransform } from 'juno-motion'

const ScrollCard = defineComponent(function ScrollCard({ title }: { title: string }) {
  const target = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scroll } = InitHooks({
    scroll: ScrollHook({ target, offset: ['start end', 'center center'] })
  })
  const { progress } = InitHooks({
    progress: SpringHook(scroll.scrollYProgress, { stiffness: 140, damping: 24 })
  })
  const opacity = useTransform(progress, [0, 1], [0.35, 1])
  const y = useTransform(progress, [0, 1], [36, 0])

  return <div ref={target}>
    <motion.div style={reduceMotion ? { opacity: 1, y: 0 } : { opacity, y }}>
      <Card variant="outlined">
        <CardContent><Typography variant="h5">{title}</Typography></CardContent>
      </Card>
    </motion.div>
  </div>
})

export function App() {
  return <Stack spacing={4} sx={{ pt: '70vh', pb: '60vh' }}>
    {['Обзор', 'Данные', 'Итоги'].map(title => <ScrollCard key={title} title={title} />)}
  </Stack>
}
```

Each card fades and moves into place between entering the viewport and reaching its center. The outer element is the scroll target, while Motion transforms its child. The example displays cards without motion when the user prefers reduced motion.
