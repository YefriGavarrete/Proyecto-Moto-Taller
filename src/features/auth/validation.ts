import { z } from 'zod'

const emailSchema = z.string().trim().email('Escribe un correo electrónico válido.')
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, 'Escribe tu contraseña.'), rememberMe: z.boolean() })
export const recoverySchema = z.object({ email: emailSchema })
export const newPasswordSchema = z.object({
  password: z.string().min(8, 'Usa al menos 8 caracteres.').max(128, 'Usa un máximo de 128 caracteres.'),
  confirmPassword: z.string().min(1, 'Confirma tu nueva contraseña.'),
}).refine((values) => values.password === values.confirmPassword, { message: 'Las contraseñas no coinciden.', path: ['confirmPassword'] })
export type LoginValues = z.infer<typeof loginSchema>
export type RecoveryValues = z.infer<typeof recoverySchema>
export type NewPasswordValues = z.infer<typeof newPasswordSchema>
