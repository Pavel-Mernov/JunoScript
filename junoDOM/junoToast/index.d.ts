import type { Hook } from 'juno-react'
import type { toast } from 'sonner'

export { Toaster } from 'sonner'

export function ToastHook(): Hook<typeof toast>
