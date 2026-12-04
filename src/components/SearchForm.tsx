import { useId, useState } from 'react';
import { validateQuery } from '../lib/validation';

interface SearchFormProps {
  onSearch: (query: string) => void;
  disabled?: boolean;
}

const validationMessages = {
  empty: 'Digite o nome de uma cidade.',
  'too-short': 'Digite pelo menos 2 caracteres.',
  'too-long': 'Use no máximo 100 caracteres.',
};

export default function SearchForm({ onSearch, disabled = false }: SearchFormProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      role="search"
      aria-label="Buscar cidade"
      noValidate
      className="min-w-0 flex-1 sm:w-96"
      onSubmit={(event) => {
        event.preventDefault();
        if (disabled) return;
        const result = validateQuery(query);
        if (!result.ok) {
          setError(validationMessages[result.reason]);
          return;
        }
        setError(null);
        onSearch(result.query);
      }}
    >
      <label htmlFor={id} className="sr-only">
        Cidade
      </label>
      <div className="flex min-w-0 items-center gap-2 rounded-xl border border-white/20 bg-white/5 p-1.5 backdrop-blur-md focus-within:border-accent-400">
        <span aria-hidden="true" className="pl-2">
          🔍
        </span>
        <input
          id={id}
          name="city"
          type="text"
          autoComplete="off"
          placeholder="Buscar cidade…"
          disabled={disabled}
          value={query}
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-md bg-transparent px-1 text-base text-white placeholder:text-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
          onChange={(event) => {
            setQuery(event.target.value);
            setError(null);
          }}
        />
        <button type="submit" disabled={disabled} className="button-primary">
          Buscar
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-rose-200">
          {error}
        </p>
      )}
    </form>
  );
}
