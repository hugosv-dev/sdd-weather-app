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
      className="min-w-0 flex-1"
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
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-200">
        Cidade
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          name="city"
          type="text"
          autoComplete="off"
          placeholder="Ex.: Curitiba"
          disabled={disabled}
          value={query}
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
          className="control min-w-0 flex-1"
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
