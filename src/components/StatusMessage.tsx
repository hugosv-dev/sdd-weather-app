interface StatusMessageProps {
  kind: 'status' | 'error';
  message: string;
  onRetry?: () => void;
}

export default function StatusMessage({ kind, message, onRetry }: StatusMessageProps) {
  return (
    <div className="glass p-6">
      <p role={kind === 'error' ? 'alert' : 'status'} className="text-slate-100">
        {message}
      </p>
      {onRetry && (
        <button type="button" className="button-secondary mt-4" onClick={onRetry}>
          Tentar novamente
        </button>
      )}
    </div>
  );
}
