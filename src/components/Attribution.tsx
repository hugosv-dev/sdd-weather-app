export default function Attribution() {
  return (
    <footer className="mt-10 border-t border-white/10 py-5 text-sm text-slate-300">
      <a
        href="https://open-meteo.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 min-w-11 items-center rounded-md text-accent-400 underline underline-offset-4 hover:text-white"
      >
        Dados: Open-Meteo
      </a>
      <p>Laboratório educacional · dados locais de exemplo, não são uma previsão em tempo real.</p>
    </footer>
  );
}
