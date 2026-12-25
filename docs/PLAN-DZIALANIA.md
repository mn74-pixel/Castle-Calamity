# Castle Calamity — plan działania

## Priorytet nadrzędny

Obowiązuje kolejność:

**FUN > GAME FEEL > GAMEPLAY > CLARITY > PERFORMANCE > ART > FEATURES**

Najpierw kończymy jeden stabilny, skalowalny i użyteczny silnik oraz pełną
kampanię średniowieczną. Następne epoki będą pakietami danych i grafiki, nie
kopiami projektu. Każda wersja przechodzi pięciowarstwowy audyt i bramkę
wydania opisaną w `MASTER-ZASADY-PRODUKCJI.md`. Granice wspólnego silnika
opisuje `ARCHITEKTURA-EPOK.md`.

## Fundament v4.1

Status: **wdrożony do testów**

- opcjonalny czterostopniowy samouczek w prawdziwym poziomie 1,
- przeciwnik nie atakuje podczas objaśnień,
- możliwość pominięcia i ponownego uruchomienia samouczka,
- zapamiętywanie ukończenia samouczka,
- przełącznik PL/EN i zapamiętywanie języka,
- osobne pliki tłumaczeń oraz rejestru epok,
- aktywny wyłącznie pakiet średniowieczny.

## Poprawki v4.2

Status: **wdrożone i sprawdzone automatycznie**

- poziomy 4 i 5 ponownie korzystają z poprawionych łuczników,
- łuk, kusza i oszczep mają celowane tory balistyczne zamiast nurkowania w ziemię,
- przeciwny oszczepnik poprawnie odwraca broń w lewo,
- armata otrzymała wyższą parabolę zależną od dystansu i rozmiaru ekranu,
- zasięg łucznika wzrósł do 170, a dwóch łuczników tworzy formację z aurą,
- każdy poziom ma własny gag przelotowy; w jednej bitwie pojawia się on najwyżej raz,
- poziom 4: rycerz lecący na chmurze, poziom 5: konserwator polerujący księżyc,
- nowe gagi zachowują pełny przebieg od krawędzi do krawędzi bez widocznej pętli.

## Następny etap v4.3

Status: **wdrożony i sprawdzony automatycznie**

- oszczepnik faktycznie wypuszcza broń z dłoni; wydłużony oszczep i krótka smuga pokazują cały lot,
- kartki za latającym biurkiem mają ciągły ruch bez modulo, teleportowania i widocznego końca pętli,
- od poziomu 7 dostępny jest Kamieniarz kupowany za złoto,
- maksymalnie dwóch kamieniarzy jednej strony pracuje równocześnie,
- jednostka automatycznie idzie do jednego z trzech kamieniołomów i wraca z blokiem,
- co trzy dostawy zamek przechodzi jeden z trzech widocznych etapów rozbudowy,
- każdy etap daje 7,5% maksymalnego HP; pełna rozbudowa daje 22,5%,
- po trzecim etapie kolejne dostawy wykonują tylko lekką naprawę murów,
- nie dodano osobnego licznika kamienia ani sklepu budowlanego, więc ekonomia pozostaje prosta,
- przeciwnik poznaje Kamieniarza dopiero od poziomu 8, aby poziom 7 był czytelnym wprowadzeniem mechaniki.

## Audyt i etap v4.4

Status: **wdrożony i sprawdzony automatycznie**

- intro skrócono z 18,6 do 13,35 sekundy i usunięto z obrazu HUD oraz napisy,
- nowa pantomima ma jeden główny żart: policjant wystawia mandat kuli armatniej,
  po czym ucieka przed nią przez cały ekran,
- wprowadzono profile AI: zrównoważony, defensywny, agresywny, oblężniczy i chaotyczny,
- AI uwzględnia skład armii gracza oraz unika bezmyślnego powtarzania tej samej jednostki,
- wprowadzono umiarkowane kontry i zmniejszono dominację ukrytego poziomu `tier`,
- relacje kontr opisano w podpowiedziach kart, bez dodawania kolejnego panelu podczas bitwy,
- pełny raport znajduje się w `AUDYT-V4.4.md`.

## Etap bossów v4.5

Status: **wdrożony i sprawdzony automatycznie**

- poziomy 10 i 12 mają prawdziwych bossów poruszających się i walczących na polu bitwy,
- każdy boss ma trzy fazy zależne od własnego HP oraz osobny pasek stanu,
- Władca Krwawej Łuny wzmacnia pobliskich sojuszników, wydaje rozkaz i wykonuje zapowiadaną szarżę,
- w trzeciej fazie Władca robi jedną krótką przerwę na herbatę, która daje graczowi oddech,
- Król Demonów strzela jedną, dwiema lub trzema kulami zależnie od fazy,
- portale Króla są widoczne przed przywołaniem i utrzymują najwyżej dwóch dodatkowych sług,
- od drugiej fazy Król może zapowiedzieć i wykonać krótki teleport w stronę własnego zamku,
- każdy boss daje jednorazową nagrodę; nie znika po dotarciu do zamku gracza,
- szczegóły i zakres testów znajdują się w `ETAP-BOSSOW-V4.5.md`.

## Grafika premium v4.6

Status: **wdrożona i sprawdzona automatycznie oraz na renderach referencyjnych**

- mnich, golem i oszczepnik nie korzystają już z ogólnego korpusu z nałożonym dodatkiem,
- mnich ma pracujący habit, kostur i odrębną pozę aktywnego leczenia,
- golem ma asymetryczne bloki, artykułowane ramiona i nogi, przenoszenie ciężaru oraz uderzenie oburącz,
- oszczepnik idzie profilem, pokazuje kierunek celu i przez moment po rzucie ma wyraźnie pustą dłoń,
- ikony kart tych jednostek korzystają z nowych sylwetek,
- chmury, odległe ruiny, góry i wzgórza tworzą kilka wolno poruszających się planów,
- Deszcz Strzał ma trzy przesuwające się fale cienia i kręgi trafień,
- Mróz ma falę przechodzącą po ziemi, lodowe odłamki i czytelniejszą bryłę lodu na jednostkach,
- Zew Bitwy ma rozszerzający się pierścień, znak sztandaru i subtelną aurę na jednostkach,
- zasięgi, obrażenia, czasy działania i skalowanie z v4.5 pozostały bez zmian,
- szczegóły i zakres testów znajdują się w `GRAFIKA-PREMIUM-V4.6.md`.

## Zniszczenia, pociski i ikony v4.7

Status: **wdrożone i sprawdzone automatycznie oraz na renderach referencyjnych**

- cofnięto nieudaną oprawę Deszczu Strzał z v4.6 do czytelniejszej wersji v4.5,
- zamki przechodzą przez trzy widoczne progi uszkodzeń przed końcowym zawaleniem,
- trafienie zamku ma miejscowy błysk, a przekroczenie progu wywołuje krótki wstrząs konstrukcji,
- magia, demoniczny ogień, bełt, oszczep i kula armatnia mają odrębne efekty lotu oraz uderzenia,
- nowa ikona PWA przedstawia zamek, miecz, pióro i dyskretnie absurdalnego koronowanego kaczego herolda,
- wszystkie cztery pliki ikon są generowane z jednego źródła SVG,
- nie zmieniono obrażeń, zasięgów, kosztów, czasu umiejętności ani częstotliwości humoru,
- szczegóły i testy znajdują się w `ZNISZCZENIA-I-POCISKI-V4.7.md`.

## Audio i kampania v4.8

Status: **wdrożone i sprawdzone automatycznie**

- łuk, kusza, oszczep, armata i trzy umiejętności mają odrębne krótkie sygnały,
- powtarzalne odgłosy są ograniczone czasowo, aby duże starcie nie tworzyło hałasu,
- bossowie mają różne motywy wejścia i kolejnych faz,
- ustawienia głośności, motywów oraz wyciszenia są zapisywane,
- techniczny rząd przycisków zastąpiła graficzna mapa 12 bitew,
- mapa rozróżnia poziomy ukończone, bieżące, zablokowane i bossowskie,
- pierwsze zwycięstwo daje trzy pieczęcie; powtórka nie nalicza nagrody ponownie,
- ukończenia, najlepsze czasy, pieczęcie i wybrane ulepszenia są trwałe,
- istniejący postęp gracza jest automatycznie migrowany,
- szczegóły i testy znajdują się w `AUDIO-I-KAMPANIA-V4.8.md`.

## Wydanie PWA i optymalizacja v4.9

Status: **wdrożone i sprawdzone automatycznie; pozostaje próba na fizycznym iPhonie i Androidzie**

- Service Worker rozróżnia nawigację od skryptów i obrazów, dzięki czemu nie zwraca dokumentu HTML w miejscu brakującego pliku,
- komplet dziesięciu zasobów startowych jest zapisywany przy instalacji i uruchamia grę bez internetu,
- powtarzające się sygnały zmiany rozmiaru nie zerują ponownie tego samego bufora Canvas,
- urządzenie o małej pamięci lub liczbie rdzeni startuje w trybie oszczędnym, a inne przełącza się dopiero po trwałym spadku płynności,
- tryb oszczędny ogranicza DPR do 1,25, renderuje w budżecie około 30 kl./s i redukuje wyłącznie dekoracyjne cząstki,
- schowanie karty zatrzymuje pętlę obrazu i audio; po powrocie bitwa nie nadrabia czasu spędzonego w tle,
- odgłosy szumu korzystają ze współdzielonego AudioBuffer zamiast tworzyć nową tablicę próbek przy każdym trafieniu,
- balans, liczba jednostek, audio, kampania i wygląd na mocniejszym sprzęcie pozostają bez zmian,
- szczegóły i zakres testów znajdują się w `WYDANIE-PWA-V4.9.md`.

## Grafika i fizyka v5.0

Status: **wdrożone i sprawdzone automatycznie**

- policjant korzysta z tej samej skali bazowej co żołnierze w bitwie i obu wariantach intro,
- zasięg oszczepnika wynosi 175, więc nie jest mniejszy od zasięgu łucznika 170,
- pocisk oszczepnika jest dłuższy, ma czytelniejszy grot, lotki, smugę i cień na ziemi,
- piechota otrzymała lekkie cienie kontaktowe, które nie wymagają kosztownego rozmycia,
- logika walki pracuje stałym krokiem 60 Hz, podczas gdy obraz może nadal działać w trybie 30 lub 60 kl./s,
- szybkie pociski sprawdzają cały odcinek ruchu w danym kroku, a nie tylko pozycję końcową,
- grawitacja uwzględnia pełne przesunięcie w kroku, a czas błysków i wstrząsów nie zależy od tempa renderowania,
- szczegóły i testy znajdują się w `GRAFIKA-I-FIZYKA-V5.0.md`.

## Rotacja jednostek i ewolucja zamków v5.1

Status: **wdrożone i sprawdzone automatycznie oraz na renderach referencyjnych**

- pełny katalog 14 jednostek pozostaje w grze, ale jedna bitwa pokazuje najwyżej 8 kart łącznie z zapleczem,
- talie gracza i AI są dobierane do doktryny, ciężaru armii i kontr danego poziomu oraz nie zawierają duplikatów,
- szczególnie przydatne jednostki są oznaczane małą złotą gwiazdką bez ukrytego bonusu do statystyk,
- poziom 12 otrzymał krótki raport o seriach ognia, portalach i trzech kulach Króla Demonów,
- zamek po poziomie 6 zmienia sylwetkę i detale tylko nieznacznie, a od poziomu 11 przechodzi drugi lekki krok,
- pranie występuje wyłącznie jako gag poziomu 7 po stronie gracza; poziomy 9 i 11 mają inne pojedyncze gagi zamkowe,
- maszerujące jednostki zachowują lekki odstęp, dzięki czemu sylwetki nie tworzą jednego stosu,
- szczegóły i testy znajdują się w `ROTACJA-I-ZAMKI-V5.1.md`.

## Raport bitewny i wywiad jednostek v5.2

Status: **wdrożone i sprawdzone automatycznie**

- każda kupiona jednostka gracza ma osobny licznik kosztu i wystawień,
- obrażenia z walki wręcz, pocisków, wybuchów i trafień zamku są przypisywane właściwej jednostce,
- Mnich raportuje leczenie, Drwal dostarczone złoto, a Kamieniarz dostawy i rzeczywistą naprawę murów,
- ekran końca bitwy pokazuje tylko trzy najbardziej przydatne jednostki, aby nie przeciążać gracza tabelą,
- wyniki są zapisywane osobno dla każdego poziomu,
- po przegranej najlepsza sprawdzona jednostka może wejść do czterech złotych rekomendacji przy ponownej próbie,
- dane nie wzmacniają AI, nie zmieniają obrażeń i nie tworzą ukrytego skalowania trudności,
- kosztów jednostek nie zmieniono jeszcze automatycznie; raport daje wiarygodną podstawę do korekty po testach gracza,
- szczegóły i testy znajdują się w `RAPORT-BITEWNY-V5.2.md`.

## Poprawka blokowania szyku v5.2.1

Status: **wdrożona i sprawdzona automatycznie**

- pociski mogą zabijać Drwali i Kamieniarzy, których wcześniej dało się wybrać, ale nie trafić,
- jednostki bojowe mają pierwszeństwo przed zapleczem,
- ciężka piechota nie ściga Drwali daleko od swojej drogi,
- Czarownik porzuca cel pomocniczy, gdy pojawi się przeciwnik bojowy,
- test czterech kolejnych Drwali potwierdza usunięcie blokady i dalszy marsz całego szyku,
- szczegóły znajdują się w `NAPRAWA-KORKOW-V5.2.1.md`.

## Zamknięcie Epoki I v5.3

Status: **wdrożone i sprawdzone automatycznie oraz na renderach referencyjnych**

- sprawdzono statystyki, role, ataki i odwołania kontr wszystkich 14 jednostek,
- każdy z 11 bojowników potrafi zaatakować; Armata strzela, a role Drwala, Kamieniarza i Mnicha pozostają rozdzielone,
- Kamieniarz wykonuje do trzech kursów, a każda dostawa od razu naprawia mur i pokazuje postęp przy zamku,
- jedna postać może ukończyć pełny etap rozbudowy, nadal z limitem dwóch Kamieniarzy naraz i łącznym limitem +22,5% HP,
- Czarownik i Kamieniarz mają nowe pełne sylwetki, animacje oraz odpowiadające im ikony kart,
- dodano lekkie cząstki kroków z limitem trybu oszczędnego,
- samolot i spadochroniarz są rzadkim wariantem poziomów 7–12; cały żart jest niebojowy i nie odbiera HP,
- pranie pozostało wyłącznie na zamku poziomu 7, a poziom 1 otrzymał inny absurd scenograficzny,
- dodano wyłączony fundament Epoki II `early-modern`, bez ujawniania niedokończonej kampanii,
- szczegóły znajdują się w `AUDYT-JEDNOSTEK-I-HUMOR-V5.3.md`.

## Otwarcie Epoki II v6.0

Status: **wdrożone i sprawdzone automatycznie oraz na renderach iPhone**

- widoczny obszar gry korzysta z `visualViewport`, offsetu Safari oraz czterech
  bezpiecznych marginesów; płótno nie wymusza już rozmiaru większego od ekranu,
- poziom 1 ma trzy drzewa, limit trzech odrostów, spokojniejszy mnożnik złota,
  wolniejszą kolejkę AI i zamki o 1400 HP,
- liczba i pasek HP korzystają z jednego, zaokrąglonego odczytu bieżącego stanu,
- Epoka II odblokowuje się po 12 zwycięstwach i zapisuje ukończenia osobno,
- pierwsze cztery bitwy wprowadzają Pikiniera, Muszkietera, Sapera i Moździerz,
  zawsze w talii ograniczonej do najwyżej ośmiu unikalnych kart,
- Muszkieter ma szybki pocisk i długie przeładowanie, a Moździerz wysoki łuk,
  cztery ładunki i osobny efekt trafienia,
- ceglane bastiony zmieniają się lekko z każdym poziomem; tła mają manufaktury,
  kominy i most, a humor Epoki II ma osobną mechaniczną kaczkę,
- Kamieniarz na czwartym poziomie Epoki II otrzymuje trzy kamieniołomy, więc
  każda dostępna karta ma rzeczywisty cel i działanie,
- szczegóły znajdują się w `EPOKA-II-I-IPHONE-V6.0.md`.

## Zasady, których trzymamy się od wersji v4.1

1. Humor jest rzadki, losowy i nie może zasłaniać rozgrywki.
2. Każdy obiekt biegnący lub lecący przechodzi przez cały ekran.
3. Żarty bieżące mają datę ważności — po wydarzeniu są wyłączane albo trafiają do archiwum.
4. Humor polityczny dotyczy publicznych wydarzeń i decyzji, a nie cech prywatnych osób lub grup.
5. Nie kopiujemy dialogów, postaci ani scen Monty Pythona czy Lesliego Nielsena; zachowujemy jedynie absurd, kontrast i kamienną powagę.
6. Reklama nie może utrudniać sterowania ani pojawiać się częściej niż inne gagi.

## Etap 1 — stabilizacja i balans

Status: **wersja v5.3 gotowa do końcowego testu Epoki I**

- zasięg łucznika ustawiony na 170 i sprawdzony automatycznie,
- zasięg oszczepnika ustawiony na 175 i sprawdzony względem łucznika,
- zasięg czarownika ustawiony na 180,
- armata otrzymała kontrolowaną, wysoką parabolę, czytelną kulę, smugę i efekt trafienia,
- sylwetka łucznika została ustawiona profilem do kierunku strzału,
- Deszcz Strzał zachowuje trzy celowane fale, a Mróz trwa 3,8 s,
- skala postaci jest liczona z wysokości ekranu: 46 px przy 1280×720 i 25 px przy 844×390,
- dwanaście ruchomych gagów sprawdzono na pełnym przebiegu od jednej krawędzi do drugiej,
- intro otrzymało nową sekwencję policjanta bez napisów ekranowych i bocznych cieni,
- każdy z 12 poziomów ma własny dyskretny absurd scenograficzny,
- pozostał test odczucia balansu na prawdziwym telefonie i monitorze,
- wdrożono rotację maksymalnie 8 kart na bitwę, dzięki czemu wszystkie 14 jednostek ma wyraźniejszą rolę w różnych poziomach,
- zebranie uwag Marcina po każdej wersji testowej.

Kryterium zakończenia: trzy pełne rozgrywki na telefonie i komputerze bez błędu blokującego.

## Etap 2 — biblioteka humoru i reklama

Status: **biblioteka Epoki I gotowa; kolejne gagi trafią już również do Epoki II**

- działa 12 właściwych gagów poziomów oraz jeden rzadki wariant samolotu; nadal najwyżej jeden podczas bitwy,
- osobna pula żartów z Polski, świata, kultury, muzyki i sportu,
- każdy gag bieżący otrzymuje źródło, datę publikacji i datę wyłączenia,
- przygotować 2–3 formaty reklamowe: proporzec ryby, herb sponsora i dyskretna plansza między poziomami,
- dodać przełącznik całkowitego wyłączenia reklam.

Kryterium zakończenia: każdy poziom ma inny gag, a obiekt zawsze kończy pełną animację.

## Etap 3 — głębsza strategia

- wdrożono lekką rozbudowę zamku przez Kamieniarzy od poziomu 7, bez osobnej waluty,
- wdrożono czytelne, umiarkowane kontry jednostek,
- wdrożono profile AI: defensywny, agresywny, oblężniczy i chaotyczny,
- wdrożono unikalne zachowania bossów poziomów 10 i 12,
- wdrożono talie bitewne dobierane do zagrożenia poziomu oraz oznaczenia polecanych kontr,
- wdrożono krótki raport taktyczny przed Królem Demonów,
- korekta ekonomii złota oraz kosztów na podstawie zebranych wyników z prawdziwych rozgrywek,
- wdrożono mierzenie skuteczności jednostek po każdej bitwie i trzykartowe podsumowanie.

## Etap 4 — grafika i animacja

- ujednolicono proporcje kluczowych postaci i zachowano wspólną skalę telefonu oraz komputera,
- policjant ma teraz wysokość odpowiadającą żołnierzom i tę samą zasadę skali w intrze,
- poprawiono sylwetkę łucznika oraz przebudowano animacje mnicha, golema i oszczepnika,
- rozbudowano tła o wolne warstwy głębi bez zasłaniania pola walki,
- dopracowano progresywne zniszczenia zamków i efekty pocisków specjalnych,
- wdrożono stały krok symulacji, ciągłe kolizje pocisków i lekkie cienie kontaktowe,
- wdrożono lekki odstęp szyku dla maszerujących jednostek,
- wdrożono dwa subtelne progi ewolucji zamku oraz trzy niepowtarzane gagi scenograficzne,
- wdrożono nowe ikony aplikacji zgodne z jakością grafiki w grze.
- Czarownik i Kamieniarz otrzymali osobne sylwetki premium, a ruch postaci lekko wzbudza kurz przy podłożu.

## Etap 5 — audio i kampania

- wdrożono osobne dźwięki łuku, kuszy, oszczepu, armaty, mrozu, Deszczu Strzał i Zewu Bitwy,
- wdrożono krótkie muzyczne sygnały bossów i osobną regulację ich poziomu,
- wdrożono trwały zapis ulepszeń, pieczęci, ukończeń i najlepszych czasów,
- wdrożono ekran mapy i czytelniejszy postęp 12 poziomów.

## Etap 6 — wydanie

- automatyczny test PWA offline i kompletności pamięci został wdrożony,
- automatyczny tryb oszczędny pamięci i renderowania został wdrożony,
- wersja GitHub Pages z plikami w katalogu głównym jest przygotowywana dla każdego wydania,
- pozostał końcowy test dotykowy i miksu audio na fizycznym iPhonie oraz Androidzie,
- później opakowanie do sklepów mobilnych.

## Stabilizacja v6.1 — balans, wydajność i forty

Status: **wdrożona i sprawdzona automatycznie oraz na renderach iPhone**

- pierwotny limit ośmiu aktywnych bojowników został wdrożony w v6.1, ale po teście gracza wycofano go w v6.1.2; osiem oznacza wyłącznie liczbę różnych kart w talii,
- Drwale i Kamieniarze mają osobne limity po dwie postacie na stronę,
- od poziomu 1 obniżono nagrody za drzewa, tempo odrostu i HP zamków, aby bitwy nie rozrastały się w nieskończoność,
- poziom 12 przeszedł wydłużoną symulację ze śledzeniem szczytowej liczby postaci, pocisków i efektów,
- obniżono limity cząstek bez usuwania rodzajów trafień i efektów specjalnych,
- Epoka II korzysta z samodzielnego renderera niskiego fortu ceglanego zamiast nakładki na średniowieczny zamek,
- każda postać ludzka w gagach korzysta ze skali żołnierza,
- dodano dwa warianty absurdu bez zwiększania zasady najwyżej jednego gagu na bitwę,
- szczegóły znajdują się w `BALANS-WYDAJNOSC-I-FORTY-V6.1.md`.

## Poprawka v6.1.1 — stabilny HUD i wędkarz

Status: **wdrożona i sprawdzona automatycznie oraz na renderach iPhone**

- wędkarz poziomu 1 został przeniesiony z dołu planszy na boczny taras zamku,
- postać ma 90% skali żołnierza, więc pozostaje czytelna, ale nie dominuje sceny,
- po 12 sekundach zwija wędkę i but, a około 16. sekundy znika za wieżą,
- ceny i klasy kart wojsk są aktualizowane tylko wtedy, gdy wartość naprawdę się zmienia,
- usunięto ruch i skalowanie całego kafelka podczas dotyku oraz najechania,
- pełna regresja mechaniki i test PWA pozostają wymagane przed każdą publikacją,
- szczegóły znajdują się w `POPRAWKA-HUD-I-WEDKARZ-V6.1.1.md`.

## Korekta v6.1.2 — nieruchomy HUD i armia regulowana zasobami

Status: **wdrożona i sprawdzona automatycznie oraz na renderach iPhone**

- usunięto sztywny limit liczby żywych bojowników po obu stronach,
- limit ośmiu dotyczy wyłącznie różnych kart dostępnych w danej bitwie,
- kolejne jednostki można wystawiać, dopóki gracz lub AI ma wymagane drewno; czas zdobywania drewna jest drugim naturalnym ograniczeniem tempa,
- limity dwóch Drwali i dwóch Kamieniarzy pozostają osobnymi zabezpieczeniami zaplecza przed korkiem,
- kafelki nie zmieniają położenia, skali, jasności ani klasy w reakcji na chwilowy stan zasobów,
- wędkarz jest widoczny od pasa w górę we wnęce centralnej wieży, podciąga but, a potem chowa się pionowo za parapetem,
- szczegóły znajdują się w `POPRAWKA-HUD-WEDKARZ-I-ARMIA-V6.1.2.md`.

## Personalizacja v6.1.3 — prawdziwe twarze na zamkach

Status: **wdrożona i sprawdzona lokalnie oraz w pełnej regresji gry**

- zdjęcie jest przetwarzane wyłącznie na urządzeniu gracza,
- największa twarz jest automatycznie lokalizowana i powiększana,
- przeglądarki bez natywnego wykrywacza korzystają z lokalnej analizy obrazu i bezpiecznego kadru portretowego,
- wynik ma 192×192 px, przezroczyste tło i miękką krawędź wokół głowy,
- nie ma filtra cartoon, redukcji kolorów ani zmiany rysów twarzy,
- proporcje pozostają poprawne na tarczy, bannerze i chorągwi zamku,
- wcześniejsze zapisane JPEG-i pozostają czytelne, lecz trzeba ponownie dodać oryginalne zdjęcie, aby zastosować nowe wyszparowanie,
- szczegóły znajdują się w `TWARZE-NA-ZAMKACH-V6.1.3.md`.

## Następny etap — rozwój Epoki II

- rozbudowa mapy Epoki II poza pierwsze cztery poziomy jako mini-łuki
  `INTRO → DISCOVERY → CHALLENGE → TWIST → RESOLUTION`,
- stopniowe warianty fortów zależne od regionu i poziomu uszkodzeń,
- kolejne zagrożenia wykorzystujące najpierw nowe kombinacje pik, muszkietów,
  saperów i moździerzy zamiast samego zwiększania HP oraz liczby przeciwników,
- maksymalnie osiem kart na bitwę oraz dobór jednostek do zagrożenia poziomu,
- osobna pula rzadkich gagów epoki przy zachowaniu limitu jednego żartu w bitwie,
- stopniowe wydzielanie statycznych danych epok i poziomów z dużego pliku
  `index.html`, bez jednorazowego ryzykownego przepisywania silnika,
- przed publikacją: pełna próba gry, test czterech viewportów iPhone, długa
  symulacja, audyt audio, test PL/EN, zapis kampanii i PWA offline.

## Poprawka v6.1.4 — tryb pełnoekranowy

Status: **wdrożona i sprawdzona automatycznie**

- przycisk pełnego ekranu jest dostępny w menu oraz podczas bitwy,
- zgodne przeglądarki używają natywnego Fullscreen API z możliwością wyjścia,
- po każdej zmianie trybu gra ponownie mierzy viewport, safe area i położenie zamków,
- zainstalowana PWA pozostaje w trybie poziomym i pełnoekranowym zgodnie z manifestem,
- iPhone Safari bez Fullscreen API pokazuje krótką instrukcję dodania gry do ekranu początkowego,
- teksty przycisku i instrukcji mają wersję polską i angielską,
- regresja obejmuje wejście, wyjście, ścieżkę iPhone, cztery viewporty iPhone i pełny test offline.

## Poprawka v6.1.5 — zdolności w pełnym ekranie

Status: **wdrożona i sprawdzona w pełnej regresji**

- Deszcz Strzał, Mróz i Zew Bitwy tworzą na niskim ekranie pełnoekranowym
  bezpieczny dok nad przyciskami oraz dolną strefą systemową,
- zdolności poznane w średniowieczu nie są ponownie blokowane po przejściu do
  Epoki II,
- odblokowanie i samo rzucenie zdolności korzystają z jednego wspólnego warunku,
- kontrolki są semantycznymi przyciskami i zachowują niezmienną geometrię,
- regresja obejmuje progi poziomów 1–5, całą Epokę II, pełny ekran, iPhone i PWA.

## Etap v6.1.7 — czytelne karty wsparcia

Status: **wdrożony i sprawdzony w pełnej regresji**

- dok trzech zdolności w pełnym ekranie został obniżony o 18 px, zachowując
  odstęp od dolnych kontrolek oraz bezpiecznej strefy iPhone’a,
- po uruchomieniu dwóch Drwali ich karta pokazuje spokojną blokadę `2/2`,
- po śmierci jednego Drwala karta natychmiast wraca do stanu dostępnego,
- ten sam system obsługuje limit dwóch Kamieniarzy i brak kamieniołomu,
- nakładka nie zmienia geometrii karty, nie skaluje jej i nie używa filtrów,
  dzięki czemu nie przywraca migania znanego z Safari.

## Etap v6.2 — trwałe oblężenie i rozwój Epoki II

- Naprawiono wspólne usuwanie bojowników po dotarciu do zamku.
- Dodano bitwy 5–6 Epoki II z odmiennymi składami, paletami i ekonomią.
- Regresja 18 bitew, jednostek i PWA przechodzi; ręczna ocena telefonu pozostaje otwarta.
- Następny krok: ocena tempa trwałego oblężenia, potem projekt rozdziału przemysłowego.
- Szczegóły: `OBLEZENIE-I-KAMPANIA-V6.2.md`.

## Etap v7.0 — cztery epoki i szybki szturm

- Zastąpiono trwałe oblężenie pojedynczym ciosem przy bramie zgodnie z korektą Marcina.
- Dodano epoki Para i Żelazo oraz Wiek Iskry: po cztery bitwy i cztery własne jednostki.
- Poprawiono kontrolę miksu i rozróżnienie broni w audio.
- Dalszy priorytet: ludzka ocena tempa, miksu i telefonu; balans przed kolejnym rozszerzeniem.
- Szczegóły: `CZTERY-EPOKI-V7.0.md`.

## Najbliższa sesja z Marcinem

Potrzebne są trzy decyzje:

1. Czy proporcje głośności łuku, armaty, magii i bossów są dobre na głośniku telefonu?
2. Czy mapa kampanii jest czytelna bez instrukcji i nie wymaga przewijania na używanym telefonie?
3. Czy trwałe ulepszenia nie ułatwiają zbyt mocno późniejszych poziomów?
4. Czy po przejściu poziomu 12 przejście do Epoki II powinno nastąpić automatycznie, czy przez osobny przycisk na mapie?

## v7.2 — oprawa armii i epok
Nowe 15 sylwetek piechoty, artyleria III–IV, dopasowane ikony oraz materiałowe detale fortów i warstwowe tła. Kolejna ocena: wygląd w rzeczywistej bitwie na telefonie, szczególnie przy dużej liczbie wojsk.

## v7.4 — dwie kolejne epoki
Silniki i Radio oraz Wyprawa Orbitalna: osiem bitew, osiem jednostek, rodzime składy armii i stroje pomocników. Testy obejmują przejścia IV→V→VI, medyków, amunicję i zachowanie zapisów. Następny priorytet: ocena tempa nowych bitew przez gracza, zanim zwiększymy skalę kampanii.


## v7.5 — specjalna bitwa osiedlowa

Wdrożono przerywnik V.4 przed kosmosem: dwie fotograficzne twarze w blokach,
butelki jako pociski, dostawcy zaopatrzenia i krótkie animacje picia.
Zachowano 34 bitwy i zgodność zapisów. Szczegóły: `OSIEDLE-V7.5.md`.
Kolejna ocena gracza: tempo dostaw i czytelność animacji na fizycznym iPhonie.


## v7.6 — osiem segmentów blokowiska

Status: **wdrożone do testu gry**

- V.4 zachowuje jeden węzeł kampanii, ale wewnątrz przechodzi kolejno przez osiem scen osiedla,
- kolejne sceny zmieniają rekwizyty, tempo dostaw, cooldown i presję AI zamiast tylko podnosić liczby,
- od trzeciego segmentu w tle działają różne pary osiedlowych awanturników; bójki są niebojowe względem właściwej mechaniki,
- ostatni segment ma najwyższe tempo i drobny zwrot ekonomiczny za celne rzuty,
- HP bloków podniesiono symetrycznie, żeby gracz miał szansę zobaczyć finał przy normalnym tempie,
- zapis kampanii, przejście V→VI i liczba 34 bitew pozostają bez zmian,
- szczegóły: `OSIEDLE-V7.6.md`.


## v7.8 — pełny polish 12 segmentów Osiedla

Status: **wdrożone do testu gracza**

- każdy segment otrzymał osobny hook wizualny i krótką podpowiedź zamiast samego wzrostu trudności,
- zapiekanka podnosi kondycję i lekko wspiera regenerację, ogórek resetuje przestój, pizza daje regenerację w czasie, a kebab zmniejsza koszt kolejnych trunków,
- AI zarządza trzema zasobami tymi samymi regułami co gracz i wybiera trunek sytuacyjnie,
- HUD pozostaje ograniczony do kondycji, butelek i jedzenia; komunikaty oraz combo są tylko feedbackiem, nie nową ekonomią,
- późne segmenty otrzymały własne światło, ruch i logistykę: patrol, roletę, Nocny Express i finałowe efekty,
- regresja obejmuje 12 renderów referencyjnych Osiedla, bezpośrednie wejścia testowe i PWA offline.


## v7.9 — 12 osobnych aren i Menele Studio

Status: **wdrożone do testu gracza**

- wspólny blok został zastąpiony architekturą `arena` z 12 unikalnymi rendererami,
- każda arena ma odrębne tło, centralny landmark i struktury reprezentujące HP obu stron,
- tylko sceny, które tego potrzebują, korzystają z wysokich bloków; pozostałe są otwartymi placami, pawilonami, garażami, wiatami i parkingami,
- trajektorie rzutu oraz pozycja bohaterów dostosowują się do balkonu albo ulicy,
- Menele Studio pozwala stworzyć dwóch powracających bohaterów tła z własnym imieniem, twarzą i archetypem,
- zachowano kompatybilność kampanii: Osiedle nadal jest pojedynczą bitwą V.4 i nie zmienia 34-węzłowej progresji.


## v7.9.1 — poprawa postaci i interakcji z jedzeniem

Status: **wdrożone do testu gracza**

- skala dostawców i meneli jest wiązana z `getUnitDrawSize()`, tak jak jednostki poprzednich epok,
- główny bohater jest celowo większy od tła, aby zachować czytelność wgranej twarzy,
- dostawcy obracają się na powrocie i mają pełniejszy cykl chodu,
- karta jedzenia zamawia produkt tylko przy pustym magazynku; po dostawie staje się akcją ZJEDZ,
- usunięto dolny tekst instruktażowy, aby nie zasłaniał scen,
- podłoża i obiekty aren otrzymały dodatkową głębię, perspektywę i cienie.


## v7.9.2 — skala postaci i czytelny stan przegranej

Status: **wdrożone do testu gracza**

- chodzące postacie dorosłych zostały powiększone i pozostają wizualnie spójne z wcześniejszymi epokami,
- główny bohater pozostaje największą postacią sceny, aby wgrana twarz była czytelna,
- dym, pył i żar nie reprezentują już przegrywania w Osiedlu,
- wraz ze spadkiem HP bohater coraz mocniej się kiwa, pochyla i ugina nogi,
- trafienia zachowują szkło oraz lokalny feedback,
- areny dostały dodatkową warstwę detalu nawierzchni, neonów i małej architektury.


## v8.0 — ART RESET Osiedla

Status: **wdrożone do testu gracza**

- jako wzorzec jakości przyjęto istniejące renderery wcześniejszych epok,
- statyczne warstwy 12 aren są cache’owane jako sprite’y, co pozwala podnieść detal bez pogorszenia FPS,
- wprowadzono wspólny system materiałów dla paneli, szkła, metalu, markiz i powierzchni lakierowanych,
- sylwetki dorosłych zostały przebudowane z linii na bryły o czytelnych proporcjach,
- główny bohater zachowuje większą skalę oraz czytelną twarz, ale korzysta z tego samego języka materiałów i oświetlenia,
- wszystkie wcześniejsze mechaniki Osiedla pozostają zachowane.


## v8.26 — bitwa bez korka

Status: **wdrożone i sprawdzone automatycznie**, telefon do testu gracza

- trzy tory marszu usuwają kolejkę pod zamkiem na wszystkich 34 poziomach,
- odrzut, upadek i zamach poprawiają czucie ciosu bez zmiany tempa walki,
- pauza na telefonie wraca do gry po dotknięciu ekranu,
- następny krok: test na prawdziwym telefonie i ocena trudności poziomów 11 i 12.

## v8.27 — uczciwe Osiedle i krótszy finał średniowiecza

Status: **wdrożone i sprawdzone automatycznie**, telefon do testu gracza

- powtórka i przejście do następnego etapu działają na liście 12 etapów Osiedla,
- jawna tabela trudności etapów, słabsze butelki, czytelne karty,
- poziomy 11 i 12 średniowiecza rozstrzygają się na polu, bez odbudowy murów wroga,
- następny krok: ocena trudności przez gracza na prawdziwym telefonie.

## v8.28 — gagi w każdej epoce i bitwa z puentą

Status: **wdrożone i sprawdzone automatycznie**

- osiem scenek w epokach III–VI, puenty starszych gagów, inny gag przy powtórce,
- pełny finał bitwy przed planszą wyniku i trzy rzadkie epilogi na gruzach,
- radca Gafa: rada wynika z danych bitwy, nigdy nie zmienia rozgrywki,
- szczegóły: `GAGI-I-FINAL-BITWY-V8.28.md`.
