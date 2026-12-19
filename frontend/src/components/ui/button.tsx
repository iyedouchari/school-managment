import type { ComponentProps } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold text-sm transition disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-teal-800 text-white hover:bg-teal-900',
        outline:
          'bg-white text-teal-900 border border-slate-200 hover:bg-teal-50',
        ghost: 'hover:bg-slate-100 text-slate-600',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)
export function Button({
  asChild,
  variant,
  className,
  ...props
}: ComponentProps<'button'> & {
  asChild?: boolean
  variant?: 'default' | 'ghost' | 'outline'
}) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  )
}
