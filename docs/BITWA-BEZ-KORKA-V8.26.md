# Castle Calamity — bitwa bez korka v8.26

## Przyczyna korka

Wszystkie jednostki szły jednym torem, a każda czekała na kolegę przed sobą.
Wystarczył jeden zatrzymany wojownik pod bramą, żeby stanęła cała kolumna.
Osobny błąd pozwalał Królowi Demonów wejść w mury własnego zamku, gdzie nikt
nie mógł go trafić, a oba wojska stały.

## Poprawki

- **Trzy tory** (`LANE_COUNT`): nowa jednostka wybiera najluźniejszy, zablokowana
  zmienia tor, a po 0,3 s przechodzi obok (`resolveFriendlyFormation`).
- **Granice pola** (`keepOnBattlefield`): nikt nie wchodzi w zamek ani poza ekran.
- **Brama**: wojownik przy murze uderza, zamiast czekać na miejsce. Jeden cios
  i śmierć przy bramie to nadal świadoma zasada z v7.0.
- **Fizyka**: odrzut według masy i siły, upadek z jednym odbiciem.
- **Czytelność ciosu**: zamach 0,125 s (`ATTACK_WINDUP`) bez zmiany tempa ataku.
- **Czas bitwy**: Deszcz Strzał i ekran końca nie używają już zegara przeglądarki.
- **Pauza**: dotknięcie zasłony wznawia grę.
- **Balans**: poziom 10 średniowiecza 3400 → 3000 HP zamku wroga, poziom 11
  3600 → 3200. Nie dodano ukrytych premii.

## Pomiary

Automatyczne bitwy na wszystkich 34 poziomach. Gracza zastępował losowy bot.

| Pomiar | v8.25.4 | v8.26.0 |
|---|---|---|
| Najgorszy udział czasu w kolejce pod zamkiem | 37,2% | 0,3% |
| Najdłuższy postój wojownika | 298 s | 2 s |

Bitwa w przeglądarce (okno 1458×746, komputer): połowa klatek liczy się
w 1,3 ms, 99% do 3,2 ms, bez błędów w konsoli. Pomiar obejmuje kod gry,
bez pracy karty graficznej.

## Test regresji

`tests/game.test.js` sprawdza przejście 24 żołnierzy przez bramę, ruch obu
stron, pozycję bossa, odrzut, upadek, tempo ataku, pauzę i ekran końca. Dawna
kontrola odstępu w szyku obowiązuje teraz w obrębie jednego toru.

## Do sprawdzenia ręcznie

- płynność i czytelność na prawdziwym telefonie,
- trudność poziomów 11 i 12 średniowiecza oraz czwartego poziomu epoki pary
  i żelaza: bot bez zdolności zwykle tam nie wygrywał.
