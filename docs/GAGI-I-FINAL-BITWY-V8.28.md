# Castle Calamity — gagi i finał bitwy v8.28

## Co było nie tak

| Objaw | Przyczyna | Poprawka |
|---|---|---|
| Epoki III–VI prawie bez humoru | lista gagów kończyła się na epoce II | osiem scenek, po dwie na epokę |
| Ten sam żart przy każdej powtórce | losowanie nie pamiętało poprzedniej próby | gra pamięta ostatni gag danej bitwy |
| Gag przechodził i nic z niego nie wynikało | sam ruch bez puenty | krótka druga część żartu w starszych gagach |
| Plansza wyniku zasłaniała upadek zamku | plansza po 2 s, zawalenie trwało dłużej | plansza po 3,6 s (z epilogiem 5,9 s), dotknięcie skraca od 1 s |
| Zamki późnych epok blakły jak szkło | przezroczystość zamiast ruchu | mury zapadają się za linię ziemi, zostaje gruz |
| Po zamku średniowiecznym w powietrzu wisiały pęknięcia i ogień | detale rysowane mimo braku murów | detale znikają razem z murami |
| Przycisk zawsze zapraszał do Epoki II | stały napis | numer następnej epoki |
| Na telefonie trzeba było przewijać, żeby grać dalej | przyciski na końcu długiej planszy | przyciski przypięte u dołu planszy |
| Pauza psuła czas bitwy i rekord | zegar ścienny | czas symulacji |

## Zasady

- Jeden główny gag na bitwę. Wchodzi, ma puentę, schodzi.
- Gag, pokaz po bitwie i radca nie zmieniają HP, złota, obrażeń ani wyniku.
- Epilog na gruzach (drzwi, flaga, wanna) pojawia się w około 45% bitew i nie powtarza się dwa razy z rzędu.
- Osiedle ma własne zakończenie: bloki się nie zawalają, a radca mówi tam jako administracja.
- Radca najpierw wybiera radę pasującą do bitwy. Ogólny żart pada dopiero wtedy, gdy nic nie pasuje.

## Jak dopisać żart

1. Rada lub tekst wyniku: `content/doradca-v828.js`, zawsze para PL i EN, do 175 znaków.
2. Nowa scenka: `SKITS` w `content/gagi-v828.js` i wpis w `content/gags.js`.
3. Uruchom `node tests/gagi-v828.test.js`.
