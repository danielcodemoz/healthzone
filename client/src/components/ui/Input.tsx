import { useId, type InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, className = '', ...props }: Props) {
  const autoId = useId();
  const id = props.id || autoId;
  const hint = [props['aria-describedby'], error && id + '-error'].filter(Boolean).join(' ') || undefined;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={id} className="block text-sm font-medium text-surface-700 dark:text-surface-300">{label}</label>}
      <input className={`input-field ${error ? 'border-red-400 focus:ring-red-400/50' : ''} ${className}`} {...props} id={id} aria-invalid={error ? true : props['aria-invalid']} aria-describedby={hint} />
      {error && <p role="alert" id={id + '-error'} className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
