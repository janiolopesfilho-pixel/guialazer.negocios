import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/** Impede tela branca em erros inesperados de renderização */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    /* Mantém detalhes técnicos fora da interface do usuário */
  }

  private handleReload = () => {
    window.location.assign("/");
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="bg-sand-50 flex min-h-dvh items-center justify-center px-5 py-16 text-center">
          <div className="max-w-md rounded-[32px] border border-sand-200 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(120,60,30,0.28)]">
            <img
              src="/logo.png"
              alt="Guiar Lazer e Negócios"
              className="mx-auto size-16 rounded-full object-contain"
            />
            <h1 className="mt-5 font-display text-2xl font-semibold text-ink">
              Algo saiu do esperado
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
              Não foi possível exibir esta página agora. Recarregue para tentar novamente.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="bg-terra mt-6 inline-flex cursor-pointer items-center justify-center rounded-full px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(166,74,40,0.7)]"
            >
              Recarregar página
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
