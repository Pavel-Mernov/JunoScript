import { defineHook } from 'juno-react'
import { useController, useFieldArray, useForm, useFormContext } from 'react-hook-form'

export { FormProvider } from 'react-hook-form'

export function FormHook(options) {
  return defineHook(() => useForm(options))
}

function useFormControl(control) {
  const form = useFormContext()
  const resolved = control ?? form?.control
  if (!resolved) {
    throw new Error('[juno-form] A field needs a FormProvider or an explicit control.')
  }
  return resolved
}

export function FieldHook(name, options) {
  return defineHook(() => useController({
    ...options, name, control: useFormControl(options?.control)
  }))
}

export function FieldArrayHook(name, options) {
  return defineHook(() => useFieldArray({
    ...options, name, control: useFormControl(options?.control)
  }))
}
