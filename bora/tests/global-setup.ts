// Fixa o fuso do teste em São Paulo, para os testes de data serem iguais em qualquer máquina.
export default function setup() {
  process.env.TZ = 'America/Sao_Paulo';
}
