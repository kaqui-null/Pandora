/**
 * Sugestão inteligente por tempo livre (RN09): escolhe a combinação de itens
 * (no máximo um de cada) que mais aproveita o tempo disponível sem ultrapassar.
 * Problema da mochila (subset sum) resolvido por programação dinâmica.
 */
export function melhorCombinacao<T extends { id: string; minutos: number }>(itens: T[], disponivel: number): T[] {
  const cap = Math.max(0, Math.min(Math.floor(disponivel), 1440));
  const elegiveis = itens.filter((i) => i.minutos > 0 && i.minutos <= cap);
  const n = elegiveis.length;
  if (!n) return [];

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(cap + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    const w = Math.round(elegiveis[i - 1].minutos);
    for (let t = 0; t <= cap; t++) {
      dp[i][t] = dp[i - 1][t];
      if (w <= t) dp[i][t] = Math.max(dp[i][t], dp[i - 1][t - w] + w);
    }
  }

  const escolhidos: T[] = [];
  let t = cap;
  for (let i = n; i >= 1; i--) {
    if (dp[i][t] !== dp[i - 1][t]) {
      escolhidos.push(elegiveis[i - 1]);
      t -= Math.round(elegiveis[i - 1].minutos);
    }
  }
  return escolhidos.reverse();
}
