---
title: 'Vibe coding baseball, part 2: Hydra leads the way in 2026'
description: In April, my couch-built model challenged the pros. Then the 2026 season graded it.
date: 2026-11-28 12:00:00
draft: false
slug: /blog/vibe-coding-baseball-part-2
cover: './ohtani-coors-field.jpg'
coverAlt: Shohei Ohtani at the plate against the Rockies at Coors Field
coverCredit:
  caption: Coors Field, April 17, 2026.
  photographer: Sterling Dee
  source: https://commons.wikimedia.org/wiki/File:Colorado_Rockies_vs_Los_Angeles_Dodgers_%28April_17%2C_2026%29_06.jpg
  changes: cropped and resized
  license: CC BY 4.0
  licenseUrl: https://creativecommons.org/licenses/by/4.0/
tags:
  - MLB
  - Technology
  - Data Science
---

Back in April, I wrote about [Hydra](https://lambertchu.com/blog/vibe-coding-baseball), the baseball projection model using the multi-task learning (MTL) neural network architecture that I vibe coded from my couch. In a backtest of the 2022-2025 seasons, that version beat both ZiPS and Steamer.

But a backtest is more like a practice exam; the real test was running it for the brand new 2026 season, which nobody had the answer key for (not even Claude).

The season ended back in October, so we are finally able to submit a grade for Hydra. In this post, I will cover how Hydra stacked up against the top publicly-available projections models. At the end, there is an interactive table for you to browse the full results.

## The results

When building Hydra back in March, I saved the 2026 pre-season projections from eight reputable models: Steamer, ZiPS, THE BAT, THE BAT X, ATC, Depth Charts, ZiPS DC, and OOPSY.

Using lambstack (my custom Claude Code plugin that sets up an AI agent workflow), I built the grading pipeline to compare all models, including my own, Hydra, against the actual 2026 results.

Every system is scored on the same 198 hitters. All nine systems projected them, and each one got at least 200 plate appearances in 2026. These are RMSE numbers, so a lower number is better:

| System       |        OBP |        SLG |       HR |         R |       RBI |       SB | Mean RMSE |
| :----------- | ---------: | ---------: | -------: | --------: | --------: | -------: | --------: |
| **Hydra**    |     0.0293 |     0.0557 | **7.54** | **21.16** | **21.45** |     6.27 | **9.418** |
| Steamer      |     0.0289 |     0.0569 |     7.91 |     21.26 |     21.65 | **5.97** |     9.478 |
| ATC          |     0.0285 | **0.0555** |     8.04 |     21.20 |     22.38 |     6.21 |     9.653 |
| THE BAT X    | **0.0283** |     0.0576 |     8.31 |     21.18 |     22.71 |     6.08 |     9.729 |
| THE BAT      |     0.0286 |     0.0574 |     8.27 |     21.33 |     22.90 |     6.16 |     9.791 |
| ZiPS         |     0.0294 |     0.0569 |     7.98 |     21.89 |     24.43 |     6.36 |    10.123 |
| Depth Charts |     0.0289 |     0.0562 |     8.64 |     23.21 |     25.46 |     6.29 |    10.614 |
| OOPSY        |     0.0287 |     0.0564 |     8.67 |     22.81 |     25.65 |     6.72 |    10.656 |
| ZiPS DC      |     0.0294 |     0.0569 |     8.70 |     23.70 |     27.04 |     6.39 |    10.987 |
| Last season¹ |     0.0357 |     0.0664 |     9.43 |     24.35 |     25.02 |     7.69 |    11.099 |

¹ “Last season” uses each hitter’s actual 2025 stats as their 2026 projection.

**Hydra finished first out of the nine projection systems**! It had the lowest mean RMSE and led the pack in home runs, runs, and RBIs.

Last time, I mentioned that Hydra was still behind ZiPS in OBP and SLG. This year, it edged out ZiPS on both. I was optimistic that Hydra would be competitive, but I was surprised to see it lead the pack after only one season of work.

Before we use Hydra to wager our life savings on prediction markets, there are a couple of caveats to keep in mind:

**Hydra’s margin of victory is razor thin.** Hydra beat Steamer by just 0.6% on mean RMSE. When I resampled the 198 hitters 2,000 times, both systems took turns finishing ahead of the other.

**Playing time is Hydra's Achilles heel.** Hydra uses a simple formula ([Marcel](https://www.baseball-reference.com/about/marcels.shtml)) to guess how many plate appearances each hitter will get. Hydra projected 243 hitters with at least 300 PA in 2025. All nine systems projected 240 of them, and only 198 of those reached 200 PA in 2026. Across the full 240, Hydra overestimated playing time by 77 PA per hitter on average. When I score home runs, runs, RBIs, and steals for all 240, Hydra drops to fifth and Steamer takes first.

This is not bad news though - we have a very clear area of improvement for the next iteration of Hydra.

## Players that Hydra nailed

As a follow-up, I wanted to better understand the trends of how Hydra performed. Which players did Hydra project especially well compared to the other eight systems? Which ones did it fare worse? To grade individual players, I compared every system's full-season projections to what each hitter actually did, across all six stats. There are no adjustments for playing time, so if a hitter got hurt or benched, it counts as a miss for every system. After all, injuries are part of the game and a reality that fantasy league managers have to deal with.

By that measure, Hydra was the closest of the nine systems for 48 of the 198 hitters. That's more than any other system (Steamer was next with 36).

**Shohei Ohtani.** In part 1, I complained that Hydra only projected about 40 homers for Aaron Judge and Shohei Ohtani, my two favorite players. Turns out Hydra was the _lowest_ of all nine systems on both, and it still wasn't low enough! Ohtani hit 30 home runs (Hydra said 39, the other eight said 44 to 52), and Hydra was the closest system to Ohtani's overall stat line. Judge hit 18 in just 285 plate appearances after he had a major injury.

**Cal Raleigh.** After a 60-homer season in 2025, everyone expected Raleigh to come back down to Earth. Hydra was the most pessimistic of the bunch at 35 homers. In reality, Raleigh hit 23.

**Jordan Walker.** Hydra had the best read on Walker's bat of any system. It projected a .444 SLG when the consensus (the average of the eight public systems) said .386. In reality, Walker slugged .466. The catch? Hydra also projected the fewest plate appearances of any system: 398, while Walker had 667. As a result, Hydra's full-season totals of 51 runs and 51 RBIs looked silly next to the actual 97 and 102, and OOPSY edged out Hydra for the top spot on Walker.

**The decliners.** Hydra's best work came on hitters that took a step back. For the 71 hitters whose OPS dropped by .060 or more from 2025, Hydra beat the consensus for 48 of them. Ronald Acuña Jr. is a good example: the other eight systems projected 100 to 124 runs for Acuña. Hydra said 64. In reality, Acuña scored 61.

## Players that Hydra whiffed on

On the flip side, Hydra was also the farthest of the nine systems for 33 hitters.

**Royce Lewis.** Hydra was the worst of the nine systems on Lewis overall, and dead last on OBP, SLG, and steals. It bet on a bounce back to a .317 OBP and .464 SLG after a rough 2025 (.283 and .388). Instead, Lewis basically repeated 2025 with a .287 OBP and .380 SLG.

That was part of a bigger pattern. When a hitter's OPS stayed within .060 of 2025, Hydra beat the consensus for only 33 of the 93. If nothing changes, the boring middle-of-the-road guess usually wins.

**Austin Wells and Jasson Dominguez.** Hydra was the most bullish system on the power of both young Yankees, and both landed near the very bottom of its rankings. Hydra projected a .442 SLG for Wells, who slugged only .332. Maybe my pro-Yankees bias rubbed off on Hydra somehow.

**The outliers that nobody saw coming.** Some misses were universal. Vladimir Guerrero Jr. inexplicably hit only 9 home runs in 609 plate appearances, while every system projected 27 to 34. Pete Crow-Armstrong had a historic campaign and hit 45 homers, while every system projected somewhere in the 20s.

## What I learned

Interestingly, Hydra stood out from the other models because it was the toughest on last year's best hitters. Take Ronald Acuña Jr. He put up a .935 OPS in 2025, and even though the public consensus expected him to cool off to .897, Hydra had him all the way down at .834. Before the season, I probably would have taken the over on this. But Acuña finished the season at .796.

Was Acuña a lucky guess? I went back to see how often Hydra made that kind of call. Of the 198 hitters I graded, Hydra projected 35 players to lose at least 60 points of OPS from 2025. The consensus projected that kind of drop for 21 players. Hydra got 24 of its calls right (69%), and the consensus got 15 (71%). Hydra wasn't more accurate per call. It just took more swings, so it caught more of the big drops.

People often dismiss projections that have star players having lackluster numbers. However, baseball is a very difficult sport to be consistently good at. For the 50 graded hitters with the best OPS in 2025, Hydra projected an average drop of 62 points, the biggest of any system. The actual drop was 83. And 2026 was certainly a good year to be a pessimist; all nine systems overestimated both slugging and home runs on average for these 198 hitters.

## What's next

The first item on Hydra's to-do list is already done. After the season ended, I replaced the Marcel formula with a playing time model that learns from every hitter's history since 2016. Marcel gives every hitter at least 200 plate appearances, so it can't see an injury or a demotion coming. The new model can do a better job of this, because its training data includes all the hitters that barely played (or never played at all) the next year.

To see what that would have changed, I re-scored Hydra's 2026 projections. The per-PA rates stay exactly the same; only the playing time changes. Lower is better:

| Hitters scored                             |   Old Hydra |       New Hydra | Steamer |
| :----------------------------------------- | ----------: | --------------: | ------: |
| 198 with 200+ PA _(mean RMSE)_             | 9.418 (1st) | **9.231 (1st)** |   9.478 |
| All 240 _(mean RMSE of HR, R, RBI and SB)_ | 16.49 (5th) | **14.40 (1st)** |   14.55 |
| All 240 _(playing time RMSE)_              |         192 |         **154** |     151 |

So on all 240 hitters, Hydra would have jumped from 5th to 1st. Its playing time guesses went from the worst of the nine systems to the second best, just behind Steamer's.

There is a tradeoff, though. On the 2022-2025 backtest from part 1, the new Hydra falls behind ZiPS (9.331 vs. 9.151) but still beats Steamer (9.512). That backtest only counts hitters that reached 200 PA, so it goes easy on a model that projects too much playing time.

Note that this was a backtest on 2026 data. Like for last season, the real test will be the upcoming 2027 season.

Hydra still has at least two clear areas for improvement:

1. **Young hitters.** For the 47 hitters that were 26 or younger, Hydra finished last of the nine systems in both OBP and SLG. Adding minor league data (already on my to-do list) would give Hydra more to go on for hitters like Wells and Dominguez.

2. **Getting on base.** OBP was Hydra's weakest stat. It finished 7th of the nine systems there, and it also trailed both ZiPS and Steamer in the 2022-2025 backtest.

Not bad for a side project that started on the couch. Hydra still has homework to do, but it passed the real exam, not just the practice one.

Below, you can look up any of the 198 hitters and compare what Hydra projected, what the other eight systems projected, and what actually happened. If you find something interesting (or want to roast Hydra's Royce Lewis projection), hit me up!
