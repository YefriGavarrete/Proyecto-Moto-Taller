export function getAuthErrorMessage(error: unknown): string {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined
  switch (code) {
    case 'invalid_credentials': return 'El correo o la contraseña son incorrectos. Revisa tus datos e inténtalo de nuevo.'
    case 'email_not_confirmed': return 'Tu correo aún no está confirmado. Comunícate con el administrador del taller.'
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit': return 'Has realizado varios intentos. Espera unos minutos antes de volver a intentarlo.'
    case 'same_password': return 'Elige una contraseña diferente de la que utilizabas antes.'
    case 'weak_password': return 'Elige una contraseña más segura. Combina letras, números y símbolos.'
    case 'session_not_found':
    case 'refresh_token_not_found':
    case 'otp_expired': return 'Tu enlace o sesión ha vencido. Solicita un nuevo enlace para recuperar el acceso.'
    default: return 'No pudimos conectar con el servicio de acceso. Revisa tu conexión e inténtalo de nuevo.'
  }
}
