import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'outline'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  loading?: boolean
  children: ReactNode
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60'

  const variantStyles: Record<ButtonVariant, string> = {
    primary: 'bg-teal-900 text-white hover:bg-teal-800 focus:ring-teal-900/30',
    secondary: 'bg-stone-200 text-slate-900 hover:bg-stone-300 focus:ring-stone-400/30',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/30',
    outline:
      'border border-stone-300 bg-white text-slate-800 hover:border-stone-400 hover:bg-stone-50 focus:ring-teal-900/20',
  }

  return (
    <button
      disabled={disabled || loading}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Učitavanje...' : children}
    </button>
  )
}