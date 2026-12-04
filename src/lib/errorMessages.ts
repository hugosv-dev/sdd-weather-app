import type { ServiceErrorKind } from '../types/weather';

const messages: Record<ServiceErrorKind, string> = {
  network: 'Sem conexão. Verifique sua internet e tente novamente.',
  timeout: 'A consulta demorou demais. Tente novamente.',
  'rate-limit': 'Muitas consultas em pouco tempo. Aguarde um instante e tente novamente.',
  server: 'Serviço de clima indisponível no momento. Tente novamente.',
};

export function errorMessage(kind: ServiceErrorKind): string {
  return messages[kind];
}
