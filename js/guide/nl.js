// Rules guide, Dutch. The markup is explained in en.js.
export default {
  ui: {
    back: 'Terug naar de tekst', hand: 'Je hand', waits: 'Wacht op', noWin: 'Geen yaku, geen winst',
    ind: 'Dora-indicator', ind2: 'Gaat open na een kan', ura: 'Ura-dora', default: 'Standaard',
    payTotal: 'Totaal', payDealer: 'Dealer wint', payOther: 'Een ander wint', payEach: 'ieder betaalt', payRest: 'anderen betalen', payDeal: 'dealer betaalt', payPlayers: '{n} spelers',
    scroll: 'Scrollen', links: 'Links', section: 'Deel', swap: 'Regelset', follow: 'Openen', return: 'Terug'
  },
  title: {
    goal: 'Doel', tiles: 'Stenen', setup: 'Begin', turn: 'Je beurt', calls: 'Claimen', win: 'Winnende hand', riichi: 'Riichi en furiten', reach: 'Riichi (reach)',
    dora: 'Dora', score: 'Puntentelling', pay: 'Betalen', take: 'Punten zijn stenen', end: 'Einde van het spel', settings: 'Tafelinstellingen', controls: 'Besturing', glossary: 'Woordenlijst'
  },
  both: {
    settings: `De host kiest deze instellingen voor het spel begint. Ze gelden voor het hele spel.
@settings`,
    controls: `## In het spel
@keys
Aanraken: tik op een steen om hem te kiezen en tik er nog eens op om hem weg te gooien. De andere acties zijn knoppen. Sorteer je handmatig, sleep dan een steen om hem te verplaatsen.
## In deze uitleg
- Omhoog en omlaag scrollen. Links en rechts gaan van link naar link.
- p en n, of LB en RB, gaan naar het vorige en volgende deel.
- c, of X, wisselt naar de andere regelset.
- Enter, of A, opent een link. Esc, of B, gaat terug naar de tekst, of sluit de uitleg.
- ? of Select opent en sluit de uitleg.
Het spel gaat door terwijl je leest.`,
    glossary: `@glossary`
  },
  sharecafe: {
    goal: `Maak als eerste een hand van 6 stenen compleet. De andere spelers betalen je in [[chips]]. Wie aan het eind de meeste chips heeft, wint het spel.
- Voor 3 of 4 spelers. Bots kunnen de lege stoelen vullen.
- Iedereen begint met evenveel chips, normaal {startChips}.
- Je hebt maar 5 stenen in je hand, dus een [[round|ronde]] is kort.`,
    tiles: `Er zijn 36 stenen: 3 [[suit|kleuren]] met de nummers 1 tot en met 3, en van elke steen 4 stuks.
@tiles
Er zijn geen winden, draken of bloemen.`,
    setup: `- De eerste [[dealer]] is willekeurig.
- 4 stenen liggen apart als [[deadwall|dode muur]]. Eén daarvan ligt open: de [[indicator|dora-indicator]].
- Elke speler krijgt 5 stenen.
- De rest is de [[wall|muur]]: 12 stenen met 4 spelers, 17 met 3 spelers.
- De dealer trekt de eerste steen.
## De dode muur
@dead
Niemand trekt uit de dode muur. Hij laat alleen zien welke stenen [[dora]] zijn.
Het teken naast elke naam is de [[wind|stoelwind]]. 東 is de dealer.`,
    turn: `Trek een steen. Je hebt er nu 6. Doe dan één van deze dingen:
- Je hand is compleet: win met [[tsumo]].
- Je hebt vier dezelfde stenen: je kunt een [[kan]] maken.
- Anders [[discard|gooi je een steen weg]], zodat je er weer 5 hebt.
Na elke worp is er een korte pauze. Dan kunnen andere spelers de steen [[call|claimen]], of ermee winnen met [[ron]]. Doet niemand dat, dan trekt de volgende speler.
Na een [[pon]] of [[chii]] trek je niet. Je gooit alleen een steen weg.`,
    calls: `Gooit een ander een steen weg die jij nodig hebt? Dan kun je hem [[call|claimen]]. De [[combination|combinatie]] ligt daarna [[open]] op tafel, met de geclaimde steen dwars, en jij bent aan de beurt.
## Pon
@meld:pon
Je hebt twee dezelfde stenen en pakt de derde, van elke speler.
## Chii
@meld:chii
Je pakt de steen die een 1-2-3 van één [[suit|kleur]] compleet maakt. Alleen met 4 spelers, en alleen van de speler vlak voor jou.
## Kan
@meld:kan
Vier dezelfde stenen. Dat kan op drie manieren:
- Je hebt er drie en pakt de vierde, van elke speler.
- Je hebt ze alle vier in je eigen beurt. Deze kan blijft [[closed|gesloten]].
- Je legt de vierde steen bij je eigen open [[pon]], in je beurt.
Na een kan pak je een extra steen van het eind van de muur, en gooi je er één weg. Er gaat een tweede [[indicator|dora-indicator]] open.
**De tweede kan van een ronde stopt de ronde meteen**, van wie hij ook is. Niemand betaalt.
## Goed om te weten
- [[ron|Ron]] gaat voor pon en kan. Pon en kan gaan voor chii.
- Ligt er één combinatie van jou op tafel, dan kun je geen tweede claimen. De laatste maak je af met een steen die je trekt, of met ron.
- De laatste worp van de ronde kan niemand claimen. Je kunt er alleen mee winnen.
- Een claim opent je hand. Je kunt dan geen [[riichi]] meer zeggen, en sommige [[yaku]] tellen niet.`,
    win: `Een complete hand is één van deze:
@shapes
- Twee [[combination|combinaties]]. Elke combinatie is een [[sequence|reeks]] of een [[triplet]].
- Drie verschillende [[pair|paren]], als je niets hebt geclaimd en geen kan hebt gemaakt.
Een [[kan]] telt als triplet, dus een hand met een kan heeft 7 stenen.
## Je hebt een yaku nodig
Een complete hand is niet genoeg. Er moet ook minstens één [[yaku]] in zitten: zie Puntentelling. [[dora|Dora]] zijn extra punten, geen yaku.
@noYaku
Deze hand is compleet, maar open en zonder yaku. Hij kan niet winnen.
## Tsumo en ron
- [[tsumo|Tsumo]]: je trekt de laatste steen zelf.
- [[ron|Ron]]: een andere speler gooit hem weg.
Meer spelers kunnen op dezelfde worp winnen. Past een hand op meer dan één manier, dan neemt het spel de manier met de meeste punten.`,
    riichi: `[[wait|Wacht]] je [[closed|gesloten]] hand op nog één steen? Dan kun je [[riichi]] zeggen als je een steen weggooit. Die steen ligt dwars.
- Riichi is zelf een [[yaku]]. Elke gesloten hand die wacht, kan er dus mee winnen.
- Het kost niets.
- Er moet nog minstens één steen in de [[wall|muur]] zitten.
- Daarna staat je hand vast. Je gooit elke steen die je trekt weg, behalve als je ermee wint. Je kunt niet claimen en geen kan maken.
- Als je wint, tellen ook de [[ura|ura-dora]] mee.
## Furiten
@furiten
Ligt een steen die je hand compleet maakt tussen je eigen worpen? Dan ben je [[furiten]]. Je kunt niet winnen met [[ron]]. Met [[tsumo]] kan het nog wel.
- Een worp telt ook als een ander hem heeft geclaimd.
- Kijk naar je worpen voor je riichi zegt, want daarna kun je niet meer op iets anders wachten.`,
    dora: `[[dora|Dora]] zijn bonusstenen. Elke dora in een winnende hand geeft 1 extra punt.
@dora
De [[indicator]] is niet zelf de dora. De dora is het volgende nummer van dezelfde [[suit|kleur]], en na 3 komt 1.
- Na een [[kan]] gaat een tweede indicator open. Ze tellen allebei. Wijzen ze dezelfde dora aan, dan telt die dubbel.
- Onder elke open indicator ligt een verborgen steen, voor de [[ura|ura-dora]]. Die tellen alleen als je wint na [[riichi]].
- Dora zijn geen [[yaku]]. Je hebt eerst een yaku nodig.`,
    score: `Tel de punten van elke [[yaku]] in je hand op, en dan 1 voor elke [[dora]]. Alles telt bij elkaar op. Alleen vroege riichi komt in plaats van de gewone riichi.
Elk voorbeeld toont alle punten van die hand. De steen met de streep is de winnende steen.
@yaku`,
    pay: `Eén punt is één [[chips|chip]].
- [[ron|Ron]]: wie de steen weggooide, betaalt alles. Zijn er meer winnaars, dan krijgt elke winnaar van die speler het volle bedrag.
- [[tsumo|Tsumo]]: de andere spelers betalen samen.
## Tsumo
- De [[dealer]] wint: iedereen betaalt evenveel, naar boven afgerond.
- Een ander wint: de anderen betalen een gelijk deel, naar beneden afgerond, en de dealer betaalt de rest.
@pay:4
@pay:3`,
    end: `Een [[round|ronde]] stopt als:
- iemand wint;
- de [[wall|muur]] leeg is en niemand wint op de laatste worp;
- de tweede [[kan]] is gemaakt.
In de laatste twee gevallen betaalt niemand.
Een [[dealer]] die wint, blijft dealer. Anders wordt de volgende speler dealer, ook als niemand wint.
Het spel stopt als de deal het gekozen aantal keer [[lap|rond]] is geweest, normaal twee keer. Het stopt meteen als een speler minder dan 0 chips heeft. Met precies 0 speel je door. De meeste chips wint. Spelers met evenveel chips winnen samen.`
  },
  taipa: {
    goal: `Maak een hand van twee [[combination|combinaties]] compleet en scoor punten. Je pakt je punten als stenen, dus het spel wordt elke [[set]] kleiner. Na de laatste set wint het hoogste totaal. Een spel heeft normaal {sets} sets.
- Voor 2 tot 4 spelers. Bots kunnen de lege stoelen vullen.
- Je hebt maar 5 stenen in je hand.
- Met 3 of 4 spelers stopt een set niet bij de eerste winst. De anderen spelen door.`,
    tiles: `Er zijn 36 stenen: 3 [[suit|kleuren]] met de nummers 1 tot en met 3, en van elke steen 4 stuks.
@tiles
Er zijn geen winden, draken of bloemen. Een steen is ook punten waard: zijn nummer.`,
    setup: `- De eerste [[dealer]] is willekeurig. De volgende speler is dealer in de volgende set.
- Eén steen ligt open: de [[dora]]. Die doet deze set niet mee.
- Elke speler krijgt 5 stenen.
- De rest is de [[pile|stapel]]. In de eerste set zijn dat 15 stenen met 4 spelers, 20 met 3 en 25 met 2.
- De dealer trekt de eerste steen.`,
    turn: `Trek een steen. Je hebt er nu 6. Doe dan één van deze dingen:
- Je hand is compleet: win met [[tsumo]].
- Je hebt vier dezelfde stenen: je kunt een [[kan]] maken.
- Anders [[discard|gooi je een steen weg]], zodat je er weer 5 hebt.
Na elke worp is er een korte pauze. Dan kunnen andere spelers de steen [[call|claimen]], of ermee winnen met [[ron]]. Doet niemand dat, dan trekt de volgende speler.
Na een [[pon]] of [[chii]] trek je niet. Je gooit alleen een steen weg. Na een kan doe je geen van beide: de volgende speler trekt.`,
    calls: `Gooit een ander een steen weg die jij nodig hebt? Dan kun je hem [[call|claimen]], van wie hij ook komt. De [[combination|combinatie]] ligt daarna [[open]] op tafel, met de geclaimde steen dwars.
## Pon
@meld:pon
Je hebt twee dezelfde stenen en pakt de derde. Daarna gooi je een steen weg.
## Chii
@meld:chii
Je pakt de steen die een 1-2-3 van één [[suit|kleur]] compleet maakt. Daarna gooi je een steen weg.
## Kan
@meld:kan
Vier dezelfde stenen. Dat kan op drie manieren:
- Je hebt er drie en pakt de vierde.
- Je hebt ze alle vier in je eigen beurt. Deze kan blijft [[closed|gesloten]].
- Je legt de vierde steen bij je eigen open [[pon]], in je beurt.
Na een kan trek je niet en gooi je niets weg.
## Goed om te weten
- [[ron|Ron]] gaat voor pon en kan. Pon en kan gaan voor chii.
- Willen twee spelers dezelfde steen voor dezelfde claim? Dan krijgt de eerste na de weggooier hem.
- Ligt er één combinatie van jou op tafel, dan kun je geen tweede claimen. De laatste maak je af met een steen die je trekt, of met ron.
- De laatste worp van de set kan niemand claimen. Je kunt er alleen mee winnen.`,
    win: `Een complete hand is twee [[combination|combinaties]]. Elke combinatie is een [[sequence|reeks]], een [[triplet]] of een [[kan]].
@shapes
Meer is niet nodig: elke complete hand kan winnen, [[closed|gesloten]] of [[open]]. Drie paren winnen hier niet.
- [[tsumo|Tsumo]]: je trekt de laatste steen zelf.
- [[ron|Ron]]: een andere speler gooit hem weg. Dat kost die speler niets.
Op één worp kan maar één speler winnen: de eerste na de weggooier.
Na je winst ligt je hand open en ben je klaar voor deze set. De volgende speler gaat verder.`,
    reach: `[[wait|Wacht]] je hand op nog één steen? Dan kun je [[riichi]] zeggen als je een steen weggooit. Die steen ligt dwars. Win je, dan krijg je 1 extra punt.
- Je hand mag open zijn.
- Er moet nog minstens één steen in de [[pile|stapel]] zitten.
- Je kunt je hand daarna nog veranderen en stenen claimen, behalve als de tafelinstelling "{t:riichiLocks}" aan staat.
Furiten bestaat niet in deze regels: je kunt winnen op een steen die je eerder zelf hebt weggegooid.`,
    score: `Tel de punten van je twee [[combination|combinaties]] en de bonussen op. Elk voorbeeld toont alle punten van die hand. De steen met de streep is de winnende steen.
@points`,
    take: `Aan het eind van een [[set]] pakken de winnaars hun punten als stenen uit de [[pool|voorraad]]. Wie het eerst won, pakt het eerst. Een steen is zijn nummer waard.
@take
Het spel pakt zo weinig mogelijk stenen die samen precies je punten waard zijn. Valt er te kiezen, dan gaan 萬 voor.
- Deze stenen komen niet terug. De volgende set heeft een kleinere [[pile|stapel]], en meestal minder 萬.
- Zijn er nog maar weinig 萬, dan zijn combinaties van karakters moeilijker te maken.
- Je score is het totaal van je punten in alle sets.`,
    end: `Een [[set]] stopt als:
- nog maar één speler niet heeft gewonnen (zie de tafelinstellingen);
- de [[pile|stapel]] leeg is en niemand wint op de laatste worp.
Wie niet wint, krijgt geen punten en verliest er ook geen.
Het spel stopt na het gekozen aantal sets, normaal {sets}, of eerder als er te weinig stenen zijn om te delen. Het hoogste totaal wint. Spelers met hetzelfde totaal winnen samen.`
  },
  yaku: {
    riichi: 'Je zei riichi met een gesloten hand, en daarna won je.',
    double: 'Riichi met je allereerste worp, voordat iemand iets claimde of een kan maakte. Komt in plaats van de gewone riichi.',
    ippatsu: 'Je wint na riichi, uiterlijk met je volgende trekking. Een claim of kan van wie dan ook maakt een eind aan die kans.',
    tsumo: 'Je trekt de winnende steen zelf, met een gesloten hand.',
    rinshan: 'Je wint met de extra steen die je na een kan pakt.',
    haitei: 'Je wint met de laatste steen van de muur. Ook met een open hand.',
    houtei: 'Je wint op de laatste worp, als de muur leeg is. Ook met een open hand.',
    tenhou: 'Je bent dealer en je eerste 6 stenen zijn een complete hand.',
    chiihou: 'Je bent niet de dealer en wint met je eerste trekking, voordat iemand iets claimde of een kan maakte.',
    pinfu: 'Twee reeksen, alleen met een gesloten hand.',
    santoitsu: 'Drie verschillende paren, alleen met een gesloten hand.',
    tanyao: 'Geen enkele steen heeft nummer 1. Ook met een open hand.',
    iikantsu: 'Er zit een kan in je hand, open of gesloten.',
    toitoi: 'Twee triplets. 2 punten met een gesloten hand, 1 met een open hand. Een kan telt als triplet.',
    ankou: 'Je trok beide triplets zelf, en ook de winnende steen. Een gesloten kan telt ook.',
    doukou: 'Twee triplets van hetzelfde nummer in twee kleuren. Ook met een open hand.',
    chinitsu: 'Alle stenen zijn van één kleur. Ook met een open hand.',
    chinroutou: 'Alle stenen hebben nummer 1. Ook met een open hand.',
    dora: 'Voor elke dora in je hand. Geen yaku.',
    ura: 'Voor elke ura-dora, alleen als je wint na riichi. Geen yaku.'
  },
  points: {
    pon: 'Voor elk triplet, geclaimd of niet.',
    chi: 'Voor elke reeks, geclaimd of niet.',
    kan: 'Voor vier dezelfde stenen, open of gesloten.',
    reach: 'Je zei riichi voordat je won.',
    byun: 'Je wint als eerste in deze set.',
    zen: 'Alle stenen zijn van één kleur.',
    dora: 'Voor elke steen in je hand die gelijk is aan de open dora-steen.',
    kanzen: 'Alle stenen zijn van één kleur en er is een kan. Komt in plaats van de punten voor kan en zen.',
    byun3: 'Je wint voor je eigen eerste worp, en voordat iemand iets claimde of een kan maakte. Komt in plaats van byun.'
  },
  set: {
    players4: '3 of 4. Met 3 spelers is er geen chii. Elke stoel zonder speler krijgt een bot: makkelijk, normaal of sterk.',
    players2: '2 tot 4. Met minder spelers is de stapel groter. Elke stoel zonder speler krijgt een bot: makkelijk, normaal of sterk.',
    startChips: 'Het aantal chips aan het begin. Met minder chips komt iemand sneller onder 0, en dan stopt het spel.',
    laps: 'Hoe vaak de deal de tafel rondgaat voordat het spel stopt.',
    sets: 'Het aantal sets in een spel. In een langer spel gaan er meer stenen uit de voorraad.',
    riichiLocks: 'Aan: na riichi moet je elke steen die je trekt weggooien, behalve als je wint, en je kunt niet claimen en geen kan maken. Uit: je speelt gewoon door.',
    lastStanding: 'Aan: de set stopt zodra nog maar één speler niet heeft gewonnen. Uit: die speler gaat alleen door tot hij wint of de stapel leeg is.',
    claim: 'Hoe lang je hebt om een worp te claimen of ermee te winnen: 3, 4 of 6 seconden. Geen antwoord is een pas. Er is ook een keuze zonder limiet: dan moet elke speler bij elke worp claimen of passen, ook wie niet kan claimen. Zo laat het wachten niet zien wie dat wel kan.',
    speed: 'Hoe snel de bots spelen, en hoe lang de pauze na een worp duurt als niemand kan claimen.'
  },
  terms: {
    suit: ['Kleur', 'Karakters (萬), stippen (筒) of bamboe (索). Elke kleur heeft de nummers 1 tot en met 3.'],
    combination: ['Combinatie', 'Stenen die bij elkaar horen: een [[sequence|reeks]], een [[triplet]] of een [[kan]].'],
    sequence: ['Reeks', '1-2-3 van één [[suit|kleur]]. {m1 m2 m3}'],
    triplet: ['Triplet', 'Drie dezelfde stenen. {p2 p2 p2}'],
    pair: ['Paar', 'Twee dezelfde stenen. {s3 s3}'],
    closed: ['Gesloten', 'Je hebt geen steen van een ander gepakt. Een [[kan]] van vier stenen die je zelf trok, blijft ook gesloten. De steen van een [[ron]] opent je hand niet.'],
    open: ['Open', 'Je hebt een [[combination|combinatie]] gemaakt met een [[call|claim]]. Die ligt open op tafel.'],
    discard: ['Worp', 'Een steen die je open weglegt. Dat heet weggooien.'],
    call: ['Claim', 'Een steen pakken die een ander net weggooide: [[pon]], [[chii]] of [[kan]].'],
    pon: ['Pon', 'Een steen claimen voor een [[triplet]].'],
    chii: ['Chii', 'Een steen claimen voor een [[sequence|reeks]].'],
    'chii.taipa': ['Chii', 'Een steen claimen voor een [[sequence|reeks]]. In de puntentelling heet dit chi.'],
    kan: ['Kan', 'Vier dezelfde stenen. {s1 s1 s1 s1}'],
    wait: ['Wachten', 'Je hand heeft nog maar één steen nodig. Op die steen wacht je. In het Japans heet zo’n hand tenpai.'],
    riichi: ['Riichi', 'Zeggen dat je [[closed|gesloten]] hand op één steen [[wait|wacht]]. Daarna staat je hand vast.'],
    'riichi.taipa': ['Riichi', 'Zeggen dat je hand op één steen [[wait|wacht]]. In de puntentelling heet dit reach.'],
    tsumo: ['Tsumo', 'Winnen met een steen die je zelf trekt.'],
    ron: ['Ron', 'Winnen met de steen die een ander net weggooide.'],
    dora: ['Dora', 'Een bonussteen: 1 extra punt voor elke dora in een winnende hand. De [[indicator]] laat zien welke steen het is.'],
    'dora.taipa': ['Dora', 'De steen die aan het begin open ligt. Elke steen in je hand die gelijk is, geeft 1 extra punt.'],
    dealer: ['Dealer', 'De speler die begint. Bij [[tsumo]] betaalt of krijgt de dealer iets meer.'],
    'dealer.taipa': ['Dealer', 'De speler die de [[set]] begint.'],
    yaku: ['Yaku', 'Een patroon of gebeurtenis die punten geeft. Je hebt er minstens één nodig om te winnen.'],
    furiten: ['Furiten', 'Een van je eigen worpen zou je hand compleet maken. Je kunt dan niet winnen met [[ron]], alleen met [[tsumo]].'],
    ippatsu: ['In één keer (ippatsu)', 'Winst binnen één beurt na [[riichi]], zonder claim of kan ertussen.'],
    indicator: ['Dora-indicator', 'Een open steen van de [[deadwall|dode muur]]. Het volgende nummer van dezelfde [[suit|kleur]] is de [[dora]].'],
    ura: ['Ura-dora', 'Extra [[dora]] van de verborgen stenen onder de open indicators. Ze tellen alleen bij winst na [[riichi]].'],
    wall: ['Muur', 'De dichte stenen waar je uit trekt.'],
    deadwall: ['Dode muur', '4 stenen die apart liggen voor de [[dora]]. Niemand trekt ze.'],
    chips: ['Chips', 'Waar je mee betaalt, en ook je score.'],
    round: ['Ronde', 'Eén keer delen, tot iemand wint, de [[wall|muur]] leeg is of de tweede [[kan]] valt.'],
    lap: ['Keer rond', 'Elke speler is de deal één keer kwijtgeraakt. Twee keer rond heet hanchan in het Japans.'],
    wind: ['Stoelwind', 'De stoelen, op volgorde vanaf de [[dealer]]: 東 oost, 南 zuid, 西 west, 北 noord. Hier geeft de wind geen punten.'],
    set: ['Set', 'Eén keer delen, tot de [[pile|stapel]] leeg is of genoeg spelers hebben gewonnen.'],
    pile: ['Stapel', 'De dichte stenen waar je uit trekt. Er is geen dode muur.'],
    pool: ['Voorraad', 'Alle stenen die nog niemand als punten heeft gepakt. Elke [[set]] wordt uit de voorraad gedeeld.'],
    zen: ['Zen', 'Een bonus voor een hand van één [[suit|kleur]].'],
    byun: ['Byun', 'Een bonus voor de eerste winst van een [[set]]. Byun-Byun-Byun is winst voor je eerste [[discard|worp]], zonder claim of kan ervoor.'],
    kanzen: ['Kanzen', 'Een hand van één [[suit|kleur]] met een [[kan]].']
  }
}
