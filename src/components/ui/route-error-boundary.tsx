import { Component, type ReactNode } from 'react'

export class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="ws-route-loading" role="alert">
          <p>
            No pudimos cargar esta pantalla. Revisa tu conexión y vuelve a intentarlo.
          </p>
          <p>Al recargar, los cambios temporales de la demostración se reinician.</p>
          <button
            className="primary-button"
            type="button"
            onClick={() => window.location.reload()}
          >
            Recargar página
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
