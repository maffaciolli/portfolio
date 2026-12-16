---
status: complete
diagram: glicko2
caption: "One rating period, from the player's rating and games to the new rating."
---

## Context

Elo gives each player one number. Glicko-2, which Mark Glickman designed to improve on it, adds two more: how sure the system is of the rating (the rating deviation, or RD) and how erratic the player's results are (the volatility). I wanted to understand the algorithm by implementing it from Glickman's paper, and to see what it takes to keep floating-point maths right at the edges.

## What I built

Glicko2.NET is a .NET 10 library that updates a player's rating, RD and volatility after a rating period. This is the worked example from the paper, and the test suite checks the same numbers:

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

- **The paper, step by step.** It converts the rating to the Glicko-2 scale, estimates the variance and the improvement from the period's games, finds the new volatility and converts back. The volatility step brackets its root with the paper's search and narrows it with the Illinois algorithm, to a tolerance of 1e-10.
- **No allocations.** Ratings and results are `readonly record struct`s and a period is a `ReadOnlySpan<MatchResult>`, so a calculation allocates nothing on the heap and rates a 10-game period in under a microsecond.
- **Precision at the edges.** In a `double`, the expected score of a player 6,400 points above the opponent rounds to exactly 1, so `1 - E` comes out as 0 and a loss would drop out of the period. The library computes `1 - E` as its own logistic, and clamps the exponent at a gap where the result has long stopped changing, so a loss counts at any rating gap and nothing overflows.
- **Loud failures.** Invalid input throws instead of returning a wrong rating, and so does input too extreme for the result to fit in a `double`.

## Current state

The library implements the whole algorithm, including the update for a player who sat out a period. It has 49 tests in xUnit, among them FsCheck property tests and the paper's example. It is not on NuGet.
