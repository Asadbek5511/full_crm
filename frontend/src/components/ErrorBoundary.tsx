import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

/**
 * Render paytidagi kutilmagan xato butun ilovani oq ekranga aylantirmasligi
 * uchun. Xato konsolga yoziladi va foydalanuvchiga tiklash yo'li ko'rsatiladi.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Bu yerda xato monitoring xizmatiga (Sentry va h.k.) yuboriladi.
    console.error('UI xatosi:', error, info.componentStack)
  }

  private reload = () => {
    this.setState({ error: null })
    window.location.assign('/')
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="app-error" role="alert">
        <h1>Nimadir noto‘g‘ri ketdi</h1>
        <p>Sahifani yuklashda kutilmagan xato yuz berdi. Iltimos, qaytadan urinib ko‘ring.</p>
        <button type="button" onClick={this.reload}>
          Bosh sahifaga qaytish
        </button>
      </div>
    )
  }
}
