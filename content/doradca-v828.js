/* Castle Calamity v8.28 — radca Gafa: jedno zdanie na planszy wyniku.
   Żart jest opakowaniem, a rada zawsze wynika z prawdziwych liczb bitwy.
   Moduł niczego nie zmienia w rozgrywce: dostaje dane i zwraca tekst. */
(function(root){
  'use strict';
  var lastRule=null,lastLine={};
  var PORTRAIT='<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><g stroke="#1d2430" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+
    '<path d="M6 48c1-10 8-14 18-14s17 4 18 14z" fill="#4d3b78"/><path d="M17 35l7 6 7-6-2 9H19z" fill="#f1ead8"/>'+
    '<ellipse cx="24" cy="24" rx="10" ry="11.5" fill="#e6b98c"/><path d="M9 15c4-9 25-11 30 0-9-3-21-3-30 0z" fill="#8c2f3f"/><path d="M34 10c5-7 9-7 11-6-1 4-4 8-10 8z" fill="#f3d36b"/>'+
    '<circle cx="28.5" cy="22" r="4.4" fill="#dff1f4"/><path d="M32.6 24l2.4 10" fill="none" stroke="#d6ae48" stroke-width="1.1"/><circle cx="29" cy="22.4" r="1.2" fill="#1d2430"/><circle cx="19.5" cy="22" r="1.4" fill="#1d2430"/>'+
    '<path d="M16 17.4l5 1M26 16.6l6-1.6" fill="none"/><path d="M24 27c-3-1-8 0-10 3 4 1 7 1 10-1 3 2 6 2 10 1-2-3-7-4-10-3z" fill="#7a5130"/></g></svg>';

  // Reguła: [id, waga, warunek, wersje PL, wersje EN]. Większa waga = trafniejsza rada.
  var LOST=[
    ['counter',5,function(c){return c.foe&&c.counter;},
      ['Wróg najchętniej wysyłał kartę „{foe}”. Karta „{counter}” bije ją o {bonus}% mocniej. Wiedziałem od początku, tylko nikt nie pytał.',
       'Zbadałem sprawę: karta „{foe}” boi się karty „{counter}”, bo obrywa o {bonus}% mocniej. Notatkę miałem w kapeluszu.'],
      ['The enemy’s favourite card was “{foe}”. Your “{counter}” hits it {bonus}% harder. I knew all along. Nobody asked.',
       'I investigated: “{foe}” fears your “{counter}”, which hits it {bonus}% harder. The note was in my hat.']],
    ['workers',6,function(c){return c.workers===0&&c.workerName&&c.time>25;},
      ['Ani jednej karty „{worker}”! Zacznij od dwóch. Skarbiec sam się nie napełni, próbowałem na niego krzyczeć.',
       'Bez karty „{worker}” nie ma złota, a bez złota nie ma mojej pensji. Dwie na start, bardzo proszę.'],
      ['Not a single “{worker}” card! Start with two. Shouting at the treasury does not fill it. I tried.',
       'No “{worker}”, no gold. No gold, no salary for me. Two at the start, if you please.']],
    ['gold',4,function(c){return c.gold>=90;},
      ['W skarbcu zostało {gold} złota. Wrogowi bardzo się podobało. Następnym razem zamień je na wojsko, zanim zrobi się gorąco.',
       'Przegraliśmy, ale oszczędnie: {gold} złota leżało nietknięte. Złoto nie broni bramy, sprawdzałem monetą.'],
      ['We left {gold} gold in the vault. The enemy loved it. Next time, turn it into troops before things heat up.',
       'We lost, but thriftily: {gold} gold untouched. Gold cannot hold a gate. I tested with one coin.']],
    ['ability',4,function(c){return c.abilitiesReady>0&&c.abilitiesUsed===0;},
      ['Przyciski zdolności na dole nie są ozdobą. Ani razu ich nie użyto, a ja je tak ładnie wypolerowałem.',
       'Zdolności użyto zero razy. Najlepiej działają, gdy wróg stoi w tłumie. Tłum był. Przycisku zabrakło.'],
      ['The ability buttons down there are not decoration. Nobody pressed one, and I had polished them all.',
       'Abilities used: zero. They work best on a crowd. We had the crowd. We lacked the press.']],
    ['mono',4,function(c){return c.kinds===1&&c.fighters>=5&&c.deck>2;},
      ['Cała armia z jednej karty! Wygląda pięknie na paradzie. W bitwie lepiej ustawić kogoś twardego z przodu, a strzelców za nim.'],
      ['An army made of one card! Lovely for a parade. In battle, put someone sturdy in front and shooters behind.']],
    ['close',5,function(c){return c.enemyHp<=.2;},
      ['Ich zamek trzymał się na {enemy}% i na modlitwie. Jeden szturm więcej i to oni czytaliby moje porady.',
       'Zabrakło {enemy}% muru. Zbieraj oddział przed szturmem, zamiast wysyłać go na raty. Raty są dla mebli.'],
      ['Their castle stood on {enemy}% and a prayer. One more push and they would be reading my advice.',
       'Only {enemy}% of wall to go. Gather a squad before the assault. Instalments are for furniture.']],
    ['early',4,function(c){return c.time<60;},
      ['Upadliśmy w {time} s. Zupa nawet nie wystygła. Na start wystaw tanią kartę do obrony, a dopiero potem marz o wielkich.',
       '{time} sekund! Dłużej szukam okularów. Pierwszy żołnierz w polu jest ważniejszy niż trzeci w planach.'],
      ['We fell in {time}s. The soup is still hot. Open with a cheap defender, then dream big.',
       '{time} seconds! I take longer to find my glasses. One soldier on the field beats three in the plans.']],
    ['boss',4,function(c){return c.boss;},
      ['Z władcą nie wygrywa się pojedynczo. Zbierz grupę i trzymaj zdolność na jego wejście. Ja będę dopingował ze spiżarni.'],
      ['Rulers are not beaten one soldier at a time. Gather a group and save an ability for the entrance. I shall cheer from the pantry.']],
    ['any',1,function(){return true;},
      ['Mój plan był doskonały. Zawiódł go tylko przeciwnik. Spróbuj ulepszeń między bitwami, one nie dyskutują.',
       'Bliżej własnej wieży posiłki dochodzą szybciej. Ja dochodzę głównie do wniosków.',
       'Strategicznie rzecz biorąc, oddaliśmy zamek, żeby go zmęczyć. Teraz proponuję wygrać.'],
      ['My plan was perfect. Only the enemy let it down. Try upgrades between battles; they never argue.',
       'Fight closer to your own tower and reinforcements arrive sooner. I mostly arrive at conclusions.',
       'Strategically speaking, we gave up the castle to tire it out. I now suggest winning.']]
  ];
  var WON=[
    ['clean',6,function(c){return c.losses===0&&c.fighters>0;},
      ['Zero strat! Grabarz złożył skargę na brak zajęć. Podpisałem ją z dumą.',
       'Wszyscy wrócili cali. Nawet ten, który poszedł w drugą stronę.'],
      ['Zero losses! The gravedigger has filed a complaint about boredom. I signed it proudly.',
       'Everyone came home in one piece. Even the one who marched the wrong way.']],
    ['record',6,function(c){return c.record;},
      ['Nowy rekord: {time} s! Zegar poprosił o urlop, a ja o podwyżkę.',
       'Rekord pobity w {time} s. Poprzedni leży obok zamku i też już nie wstanie.'],
      ['New record: {time}s! The clock asked for leave, and I asked for a raise.',
       'Record broken in {time}s. The old one is lying next to the castle.']],
    ['close',5,function(c){return c.hp<=.25;},
      ['Zostało nam {hp}% zamku. Ja to nazywam przewiewem. Następnym razem zostaw kogoś przy bramie.',
       'Wygrana z {hp}% murów! Resztę planuję sprzedać jako ruiny z widokiem.'],
      ['We have {hp}% of a castle left. I call it ventilation. Next time, leave someone at the gate.',
       'Victory with {hp}% of the walls! I plan to sell the rest as ruins with a view.']],
    ['fast',4,function(c){return c.time<80;},
      ['{time} s i po wszystkim. Nie zdążyłem nawet źle doradzić.',
       'Tak szybko, że trębacz gra dopiero sygnał do ataku. Nie mówmy mu.'],
      ['{time}s and done. I had no time to give bad advice.',
       'So fast that the trumpeter is only now playing the charge. Do not tell him.']],
    ['gold',3,function(c){return c.gold>=150;},
      ['Wygrana i {gold} złota w skarbcu! Można było wydać na wojsko i skończyć wcześniej, ale kto by liczył. Ja liczyłem.'],
      ['Victory and {gold} gold in the vault! You could have spent it and finished sooner, but who is counting. I am.']],
    ['ability',3,function(c){return c.abilitiesReady>0&&c.abilitiesUsed===0;},
      ['Wygrana bez ani jednej zdolności! Przyciski czują się pominięte. Na trudniejsze bitwy proszę je przeprosić.'],
      ['Won without a single ability! The buttons feel left out. Do apologise to them before the harder battles.']],
    ['heavy',4,function(c){return c.losses>=20;},
      ['Straty: {losses}. Lista obecności zmieściła się na mojej chusteczce. Ktoś twardy z przodu bardzo by pomógł.'],
      ['Losses: {losses}. The roll call now fits on my handkerchief. Someone sturdy in front would help a lot.']],
    ['best',3,function(c){return !!c.best;},
      ['Bohater dnia: „{best}”. Proponowałem pomnik. Budżet pozwala na sam cokół, więc niech stanie na nim osobiście.',
       'Karta „{best}” zrobiła całą robotę, ja zrobiłem notatki. Dzielimy się chwałą po połowie.'],
      ['Hero of the day: “{best}”. I proposed a statue. The budget covers a plinth, so please stand on it in person.',
       '“{best}” did all the work, I took the notes. We shall split the glory evenly.']],
    ['boss',5,function(c){return c.boss;},
      ['Władca pokonany! Oddał koronę, berło i trzy książki z naszej biblioteki. Termin minął w zeszłym stuleciu.'],
      ['The ruler is beaten! We recovered the crown, the sceptre and three library books. Overdue since last century.']],
    ['any',1,function(){return true;},
      ['Wszystko poszło zgodnie z planem. Planu szukam od rana, ale na pewno był taki.',
       'Doradzałem odwrót, więc gratuluję nieposłuszeństwa.'],
      ['Everything went according to plan. I have been looking for the plan all morning, but I am sure this was it.',
       'I advised a retreat, so congratulations on ignoring me.']]
  ];
  var ESTATE=[
    ['any',1,function(){return true;},
      ['Mandat za hałas wystawiono obu stronom. Drugi egzemplarz wrócił z dopiskiem „przepraszamy”.',
       'Administracja przypomina: trzepak nie jest obiektem strategicznym. Był przez dwa lata.',
       'Winda nadal nie działa, ale to nie wina bitwy. Ona tak od wiosny.'],
      ['Both sides were fined for noise. One copy came back marked “sorry”.',
       'Management reminds residents: the carpet rack is not a strategic asset. It was, for two years.',
       'The lift is still broken, but do not blame the battle. It has been like that since spring.']]
  ];
  // Pierwsze zdanie planszy: dotąd zawsze to samo, teraz się zmienia.
  var DEFEAT={
    pl:['Twój zamek upadł. Podobno stał zbyt nisko.','Twój zamek zajął pozycję leżącą.','Zamek zamienił się w bardzo szeroki parter.','Mury poszły na przerwę i nie podały godziny powrotu.','Architekt twierdzi, że to był wariant otwarty.'],
    en:['Your castle fell. Apparently it was built too low.','Your castle is now lying down.','The castle has become a very wide ground floor.','The walls went on a break and left no return time.','The architect insists this was the open-plan option.']
  };
  var VICTORY={
    pl:['Kronikarz i pióro przeżyli.','Kronikarz zapisał to dwa razy, dla pewności.','Wrogi zamek przeszedł na emeryturę.','Trębacz trafił w prawie wszystkie nuty.','Kucharz już kroi tort, topór pożyczył.'],
    en:['Both chronicler and quill survived.','The chronicler wrote it down twice, to be sure.','The enemy castle has retired.','The trumpeter hit almost every note.','The cook is slicing the cake with a borrowed axe.']
  };
  function pick(list,key,random){
    var i=Math.min(list.length-1,Math.floor(random()*list.length));
    if(list.length>1&&lastLine[key]===i)i=(i+1)%list.length;
    lastLine[key]=i;return list[i];
  }
  function advise(c,random){
    random=random||Math.random;
    var rules=(c.estate?ESTATE:c.won?WON:LOST).filter(function(r){return r[2](c);});
    // Ta sama rada nie wraca dwa razy z rzędu, jeśli jest inna trafna (poza ogólnikiem).
    var fresh=rules.filter(function(r){return r[0]!==lastRule&&r[1]>1;});if(fresh.length)rules=fresh;
    var total=rules.reduce(function(s,r){return s+r[1];},0),roll=random()*total,rule=rules[rules.length-1];
    for(var i=0;i<rules.length;i++){roll-=rules[i][1];if(roll<0){rule=rules[i];break;}}
    lastRule=rule[0];
    var v={foe:c.foe,counter:c.counter,bonus:c.bonus,worker:c.workerName,gold:c.gold,time:c.time,losses:c.losses,best:c.best,
      hp:Math.max(1,Math.round((c.hp||0)*100)),enemy:Math.max(1,Math.round((c.enemyHp||0)*100))};
    var text=pick(rule[c.en?4:3],(c.won?'w':'l')+rule[0],random).replace(/\{(\w+)\}/g,function(_,k){return v[k]===undefined||v[k]===null?'':String(v[k]);});
    return {rule:rule[0],text:text,name:c.en?'Counsellor Oops':'Radca Gafa'};
  }
  root.CASTLE_ADVISER={advise:advise,PORTRAIT:PORTRAIT,RULES:{lost:LOST,won:WON,estate:ESTATE},DEFEAT:DEFEAT,VICTORY:VICTORY,
    quip:function(won,en,random){return pick((won?VICTORY:DEFEAT)[en?'en':'pl'],won?'vic':'def',random||Math.random);}};
})(window);
