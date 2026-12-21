// ページ全体の受け口（error・unhandledrejection）。不具合の受け皿が受け止められない、
// ボタンを押したときの処理や後から動く処理の予期しない不具合を、種類の名前だけ記録に出す。
import { errorNameOf, logProblem } from '../diagnostics/log';

export function installGlobalErrorHandlers(target: Window): () => void {
  const onError = (event: ErrorEvent) => {
    logProblem({ event: 'uncaught', errorName: errorNameOf(event.error) });
  };
  const onRejection = (event: Event) => {
    const reason: unknown = (event as PromiseRejectionEvent).reason;
    logProblem({ event: 'unhandled-rejection', errorName: errorNameOf(reason) });
  };
  target.addEventListener('error', onError);
  target.addEventListener('unhandledrejection', onRejection);
  return () => {
    target.removeEventListener('error', onError);
    target.removeEventListener('unhandledrejection', onRejection);
  };
}
