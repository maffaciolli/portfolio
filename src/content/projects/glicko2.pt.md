---
status: concluído
diagram: glicko2
caption: "Um período de rating, do rating e dos jogos do jogador ao novo rating."
---

## Contexto

O Elo dá a cada jogador um número. O Glicko-2, que Mark Glickman criou para melhorar o Elo, acrescenta mais dois: o quanto o sistema tem certeza do rating (o desvio do rating, ou RD) e o quanto os resultados do jogador oscilam (a volatilidade). Eu quis entender o algoritmo implementando-o a partir do artigo do Glickman, e ver o que é preciso para manter a matemática de ponto flutuante certa nos extremos.

## O que construí

O Glicko2.NET é uma biblioteca .NET 10 que atualiza o rating, o RD e a volatilidade de um jogador depois de um período de rating. Este é o exemplo resolvido do artigo, e os testes conferem os mesmos números:

```csharp
var calculator = new GlickoCalculator();
// Rating, RD and volatility
var player = new GlickoRating(1500, 200, 0.06);

MatchResult[] period =
[
    new(new GlickoRating(1400, 30, 0.06), MatchOutcome.Win),
    new(new GlickoRating(1550, 100, 0.06), MatchOutcome.Loss),
    new(new GlickoRating(1700, 300, 0.06), MatchOutcome.Loss),
];

var updated = calculator.CalculateNewRating(player, period);
// Rating 1464.05, RD 151.52, volatility 0.059996
```

- **O artigo, passo a passo.** Ela converte o rating para a escala do Glicko-2, estima a variância e a melhora a partir dos jogos do período, encontra a nova volatilidade e converte de volta. O passo da volatilidade cerca a raiz com a busca do artigo e a estreita com o algoritmo de Illinois, até uma tolerância de 1e-10.
- **Sem alocações.** Ratings e resultados são `readonly record struct`s e um período é um `ReadOnlySpan<MatchResult>`, então um cálculo não aloca nada no heap e avalia um período de 10 jogos em menos de um microssegundo.
- **Precisão nos extremos.** Num `double`, o placar esperado de um jogador 6.400 pontos acima do adversário arredonda para exatamente 1, então `1 - E` dá 0 e uma derrota sumiria do período. A biblioteca calcula `1 - E` como uma logística própria e limita o expoente numa diferença em que o resultado já parou de mudar há muito, então uma derrota conta com qualquer diferença de rating e nada estoura.
- **Falhas que aparecem.** Uma entrada inválida lança exceção em vez de devolver um rating errado, e o mesmo vale para uma entrada extrema demais para o resultado caber num `double`.

## Estado atual

A biblioteca implementa o algoritmo inteiro, incluindo a atualização de um jogador que ficou fora de um período. Ela tem 49 testes em xUnit, entre eles testes de propriedade com FsCheck e o exemplo do artigo. Ela não está no NuGet.
