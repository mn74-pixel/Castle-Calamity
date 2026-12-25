# Castle Calamity — Osiedle i finał średniowiecza v8.27

## Co było źle

| Objaw | Przyczyna | Poprawka |
|---|---|---|
| Po przegranej „Powtórz” uruchamiał cały rozdział od etapu 1 | wybrany etap był zapominany po pierwszym starcie | etap jest pamiętany do wybrania innej bitwy lub wyjścia |
| Po wygranej można było tylko wrócić do menu | brak przejścia między etapami | przycisk „NASTĘPNY ETAP n/12”, na końcu „LISTA ETAPÓW” |
| Etapy 1–2 trwały ponad 5 minut, etap 12 około minuty | jedna wartość morale i rekrutacja rywala co 7 s na każdym etapie | tabela `STAGE_TUNING` |
| Same butelki wygrywały etapy 4–12 | zbyt duże obrażenia i zapas startowy | słabsze butelki, mniejszy zapas |
| Dwaj Kieszonkowcy stali naprzeciw siebie | odległość postoju była równa zasięgowi | postój zawsze bliżej niż zasięg |
| Ucięte „KREDYTY” i numery na kartach | napis szerszy od karty | dwa krótkie wiersze, stała szerokość |
| Poziomy 11 i 12 średniowiecza ciągnęły się do 10 minut | murarze wroga stale odbudowywali zamek (nawet +600 HP w pół minuty) | brak murarza po stronie wroga i niższe mury |

## Pomiary

Automatyczny gracz, ekran 844×390, limit 10 minut. W/P/N = wygrane, przegrane,
nierozstrzygnięte.

| Poziom | Przed | Po |
|---|---|---|
| 11, ze zdolnościami | 9/0/1, średnio 378 s | 12/0/0, średnio 253 s |
| 12, ze zdolnościami | 6/0/4, średnio 541 s | 12/0/0, średnio 310 s |
| 11, bez zdolności | nie mierzono tą metodą | 7/4/1, średnio 387 s |
| 12, bez zdolności | nie mierzono tą metodą | 3/9/0, średnio 217 s |

Osiedle, 5 bitew na etap: gracz łączący butelki z ekipą wygrywa etapy 1–5
zawsze, a 6–12 zwykle w 3–5 bitwach na 5 (przy losowych zakupach etap 10: 2 na 5). Bitwa trwa około 2–2,5 minuty. Bezczynny
gracz przegrywa każdy etap.

## Znane ograniczenia

- Etapy 7 i 8 nadal da się wygrać samymi butelkami, ale z resztką morale.
- Granie samą ekipą na etapach 10–12 jest najwolniejsze (około 3,5–4,5 minuty).
- Liczby pochodzą od automatu. Odczucie trudności i dotyk na prawdziwym
  telefonie wymagają próby gracza.
