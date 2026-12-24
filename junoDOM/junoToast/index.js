import { defineHook } from 'juno-react'
import { toast } from 'sonner'

export { Toaster } from 'sonner'

export function ToastHook() {
  return defineHook(() => toast)
}
