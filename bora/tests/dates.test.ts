import { describe, expect, it } from 'vitest';
import { addDias, dataDoDia, diaKey, diasEntre, inicioDaSemana, msAteViradaDoDia, refeicaoPorHora, rotuloDia } from '../src/domain/dates.ts';

describe('datas e virada do dia (fuso de São Paulo)', () => {
  it('o fuso do teste é São Paulo', () => {
    expect(process.env.TZ).toBe('America/Sao_Paulo');
  });
  it('23:59:59 ainda é o dia, 00:00:00 é o dia seguinte', () => {
    expect(diaKey(new Date(2026, 11, 21, 23, 59, 59))).toBe('2026-12-21');
    expect(diaKey(new Date(2026, 11, 22, 0, 0, 0))).toBe('2026-12-22');
  });
  it('um registro às 00:30 pertence ao novo dia mesmo que o UTC seja outro', () => {
    const d = new Date('2026-12-22T03:30:00Z'); // 00:30 em São Paulo
    expect(diaKey(d)).toBe('2026-12-22');
    const antes = new Date('2026-12-22T02:59:00Z'); // 23:59 do dia 21 em São Paulo
    expect(diaKey(antes)).toBe('2026-12-21');
  });
  it('soma de dias atravessa mês, ano e ano bissexto', () => {
    expect(addDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDias('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDias('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDias('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('diasEntre', () => {
    expect(diasEntre('2026-12-01', '2026-12-21')).toBe(20);
    expect(diasEntre('2026-12-21', '2026-12-01')).toBe(-20);
  });
  it('semana começa na segunda', () => {
    expect(inicioDaSemana('2026-12-21')).toBe('2026-12-21'); // segunda
    expect(inicioDaSemana('2026-12-27')).toBe('2026-12-21'); // domingo
    expect(inicioDaSemana('2026-12-23')).toBe('2026-12-21');
  });
  it('tempo até a virada', () => {
    expect(msAteViradaDoDia(new Date(2026, 11, 21, 23, 59, 30))).toBe(30_000);
    expect(msAteViradaDoDia(new Date(2026, 11, 21, 0, 0, 0))).toBe(86_400_000);
  });
  it('refeição pelo horário', () => {
    const h = (n: number) => refeicaoPorHora(new Date(2026, 11, 21, n, 0));
    expect([h(7), h(12), h(16), h(20), h(23), h(2)]).toEqual(['cafe', 'almoco', 'lanche', 'jantar', 'ceia', 'ceia']);
  });
  it('rótulos', () => {
    expect(rotuloDia('2026-12-21', '2026-12-21')).toBe('Hoje');
    expect(rotuloDia('2026-12-20', '2026-12-21')).toBe('Ontem');
    expect(rotuloDia('2026-12-18', '2026-12-21')).toBe('sexta, 18 de dezembro');
  });
  it('dataDoDia lê o dia local (não UTC)', () => {
    const d = dataDoDia('2026-12-21');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 21]);
  });
});
