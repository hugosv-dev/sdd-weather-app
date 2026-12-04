import { demoScenarios, type DemoScenario } from '../fixtures/weather';

interface DemoControlsProps {
  scenario: DemoScenario;
  onChange: (scenario: DemoScenario) => void;
}

export default function DemoControls({ scenario, onChange }: DemoControlsProps) {
  return (
    <aside aria-label="Demonstração do módulo 06" className="glass mb-6 p-4 sm:p-6">
      <h2 className="font-semibold text-accent-400">Demonstração · módulo 06</h2>
      <p className="my-2 text-sm text-slate-300">
        Sem API: busque Curitiba, Santa Cruz (5 homônimas) ou Cidade (nome longo). Escolha um
        cenário e faça uma busca. Trocar o cenário reinicia a demonstração.
      </p>
      <label htmlFor="demo-scenario" className="mb-2 block text-sm font-medium">
        Cenário local
      </label>
      <select
        id="demo-scenario"
        className="control w-full"
        value={scenario}
        onChange={(event) => {
          const option = demoScenarios.find((item) => item.value === event.target.value);
          if (option) onChange(option.value);
        }}
      >
        {demoScenarios.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <p className="mt-2 text-sm text-slate-300">
        Loading aguarda o botão de conclusão; erro se recupera com Tentar novamente. As datas são
        fixas para conferir a formatação, sem depender do relógio.
      </p>
    </aside>
  );
}
