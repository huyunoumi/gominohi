// 不具合の受け皿（security-design.md 3、NFR7.2）。描く途中の予期しない不具合でも白い画面にしない。
// 記録には不具合の種類の名前だけを出し、例外の文は出さない。
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { errorNameOf, logProblem } from '../diagnostics/log';
import { messageText } from '../i18n/messages';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: unknown, _info: ErrorInfo): void {
    logProblem({ event: 'render', errorName: errorNameOf(error) });
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      // U1 の表示は日本語だけ。
      return (
        <main className="app">
          <p className="card boundary-message" role="alert">
            {messageText('ja', 'boundary.message')}
          </p>
        </main>
      );
    }
    return this.props.children;
  }
}
