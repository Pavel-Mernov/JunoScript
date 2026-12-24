import type { Hook } from 'juno-react'
import type {
  FieldArrayPath, FieldPath, FieldValues, UseControllerProps, UseControllerReturn,
  UseFieldArrayProps, UseFieldArrayReturn, UseFormProps, UseFormReturn
} from 'react-hook-form'

export { FormProvider } from 'react-hook-form'

export function FormHook<Values extends FieldValues = FieldValues>(
  options?: UseFormProps<Values>
): Hook<UseFormReturn<Values>>

export function FieldHook<
  Values extends FieldValues = FieldValues,
  Name extends FieldPath<Values> = FieldPath<Values>
>(name: Name, options?: Omit<UseControllerProps<Values, Name>, 'name'>):
  Hook<UseControllerReturn<Values, Name>>

export function FieldArrayHook<
  Values extends FieldValues = FieldValues,
  Name extends FieldArrayPath<Values> = FieldArrayPath<Values>
>(name: Name, options?: Omit<UseFieldArrayProps<Values, Name, 'id'>, 'name' | 'keyName'>):
  Hook<UseFieldArrayReturn<Values, Name, 'id'>>
