import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

type GlassInputProps = ComponentProps<'input'> & { label: string; error?: string; trailing?: ReactNode }

export function GlassInput({ label, error, trailing, className, id, ...props }: GlassInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  return (
    <div className="field-group">
      <label className="field-label" htmlFor={inputId}>{label}</label>
      <div className="input-shell" data-invalid={Boolean(error)}>
        <input {...props} id={inputId} className={cn('field-input', className)}
          aria-invalid={Boolean(error)} aria-describedby={error ? errorId : props['aria-describedby']} />
        {trailing}
      </div>
      {error ? <p id={errorId} className="field-error">{error}</p> : null}
    </div>
  )
}



export function PasswordInput(props: Omit<GlassInputProps, 'type' | 'trailing'>) {
  const [isVisible, setIsVisible] = useState(false)
  return (
    <GlassInput {...props} type={isVisible ? 'text' : 'password'} trailing={
      <button type="button" className="input-action" onClick={() => setIsVisible((current) => !current)} 
      aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={isVisible}>
        {isVisible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
      </button>
    } />
  )
}
