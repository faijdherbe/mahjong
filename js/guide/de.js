// Rules guide, German. The markup is explained in en.js.
export default {
  ui: {
    back: 'Zurück zum Text', hand: 'Deine Hand', waits: 'Wartet auf', noWin: 'Kein Yaku, kein Sieg',
    ind: 'Dora-Anzeiger', ind2: 'Wird nach einem Kan aufgedeckt', ura: 'Ura-Dora', default: 'Standard',
    payTotal: 'Summe', payDealer: 'Geber gewinnt', payOther: 'Ein anderer gewinnt', payEach: 'jeder zahlt', payRest: 'andere zahlen', payDeal: 'Geber zahlt', payPlayers: '{n} Spieler',
    scroll: 'Scrollen', links: 'Links', section: 'Abschnitt', swap: 'Regelwerk', follow: 'Öffnen', return: 'Zurück'
  },
  title: {
    goal: 'Ziel', tiles: 'Steine', setup: 'Aufbau', turn: 'Dein Zug', calls: 'Rufen', win: 'Gewinnhand', riichi: 'Riichi und Furiten', reach: 'Riichi (Reach)',
    dora: 'Dora', score: 'Wertung', pay: 'Bezahlen', take: 'Punkte sind Steine', end: 'Ende des Spiels', settings: 'Tischeinstellungen', controls: 'Steuerung', glossary: 'Glossar'
  },
  both: {
    settings: `Der Host wählt diese Einstellungen vor dem Spiel. Sie gelten für das ganze Spiel.
@settings`,
    controls: `## Im Spiel
@keys
Touch: Tippe auf einen Stein, um ihn zu wählen, und noch einmal, um ihn abzuwerfen. Die anderen Aktionen sind Knöpfe. Bei manueller Sortierung ziehst du einen Stein, um ihn zu verschieben.
## In dieser Anleitung
- Hoch und runter scrollen. Links und rechts springen von Link zu Link.
- p und n, oder LB und RB, gehen zum vorigen und nächsten Abschnitt.
- c, oder X, wechselt zum anderen Regelwerk.
- Enter, oder A, öffnet einen Link. Esc, oder B, geht zurück zum Text oder schließt die Anleitung.
- ? oder Select öffnet und schließt die Anleitung.
Das Spiel läuft weiter, während du liest.`,
    glossary: `@glossary`
  },
  sharecafe: {
    goal: `Mach als Erster eine Hand aus 6 Steinen fertig. Die anderen Spieler bezahlen dich mit [[chips|Chips]]. Wer am Ende die meisten Chips hat, gewinnt das Spiel.
- Für 3 oder 4 Spieler. Bots können die freien Plätze füllen.
- Alle beginnen mit gleich vielen Chips, normal sind {startChips}.
- Du hältst nur 5 Steine, darum ist eine [[round|Runde]] kurz.`,
    tiles: `Es gibt 36 Steine: 3 [[suit|Farben]] mit den Zahlen 1 bis 3, und jeden Stein 4-mal.
@tiles
Es gibt keine Winde, Drachen oder Blumen.`,
    setup: `- Der erste [[dealer|Geber]] ist zufällig.
- 4 Steine liegen als [[deadwall|tote Mauer]] beiseite. Einer davon liegt offen: der [[indicator|Dora-Anzeiger]].
- Jeder Spieler bekommt 5 Steine.
- Der Rest ist die [[wall|Mauer]]: 12 Steine bei 4 Spielern, 17 bei 3 Spielern.
- Der Geber zieht den ersten Stein.
## Die tote Mauer
@dead
Niemand zieht aus der toten Mauer. Sie zeigt nur, welche Steine [[dora|Dora]] sind.
Das Zeichen neben jedem Namen ist der [[wind|Platzwind]]. 東 ist der Geber.`,
    turn: `Zieh einen Stein. Du hast jetzt 6. Dann machst du eines davon:
- Deine Hand ist fertig: Gewinne mit [[tsumo|Tsumo]].
- Du hast vier gleiche Steine: Du kannst ein [[kan|Kan]] machen.
- Sonst [[discard|wirfst du einen Stein ab]], damit du wieder 5 hast.
Nach jedem Abwurf gibt es eine kurze Pause. Dann können andere Spieler den Stein [[call|rufen]] oder mit [[ron|Ron]] darauf gewinnen. Macht das niemand, zieht der nächste Spieler.
Nach einem [[pon|Pon]] oder [[chii|Chii]] ziehst du nicht. Du wirfst nur ab.`,
    calls: `Ein anderer Spieler wirft einen Stein ab, den du brauchst? Dann kannst du ihn [[call|rufen]]. Die [[combination|Kombination]] liegt danach [[open|offen]] auf dem Tisch, der gerufene Stein liegt quer, und du bist dran.
## Pon
@meld:pon
Du hast zwei gleiche Steine und nimmst den dritten, von jedem Spieler.
## Chii
@meld:chii
Du nimmst den Stein, der eine 1-2-3 einer [[suit|Farbe]] fertig macht. Nur mit 4 Spielern und nur vom Spieler direkt vor dir.
## Kan
@meld:kan
Vier gleiche Steine. Das geht auf drei Arten:
- Du hast drei und nimmst den vierten, von jedem Spieler.
- Du hast alle vier in deinem eigenen Zug. Dieses Kan bleibt [[closed|geschlossen]].
- Du legst den vierten Stein in deinem Zug an dein eigenes offenes [[pon|Pon]] an.
Nach einem Kan nimmst du einen zusätzlichen Stein vom Ende der Mauer und wirfst dann ab. Ein zweiter [[indicator|Dora-Anzeiger]] wird aufgedeckt.
**Das zweite Kan einer Runde beendet die Runde sofort**, egal von wem es kommt. Niemand zahlt.
## Gut zu wissen
- [[ron|Ron]] geht vor Pon und Kan. Pon und Kan gehen vor Chii.
- Liegt schon eine Kombination von dir auf dem Tisch, kannst du keine zweite rufen. Die letzte machst du mit einem gezogenen Stein oder mit Ron fertig.
- Den letzten Abwurf der Runde kann niemand rufen. Du kannst nur darauf gewinnen.
- Ein Ruf öffnet deine Hand. Dann kannst du kein [[riichi|Riichi]] mehr ansagen, und manche [[yaku|Yaku]] zählen nicht.`,
    win: `Eine fertige Hand ist eine von diesen:
@shapes
- Zwei [[combination|Kombinationen]]. Jede ist eine [[sequence|Folge]] oder ein [[triplet|Drilling]].
- Drei verschiedene [[pair|Paare]], wenn du nichts gerufen und kein Kan gemacht hast.
Ein [[kan|Kan]] zählt als Drilling. Eine Hand mit einem Kan hat also 7 Steine.
## Du brauchst ein Yaku
Eine fertige Hand reicht nicht. Sie braucht auch mindestens ein [[yaku|Yaku]]: siehe Wertung. [[dora|Dora]] sind Extrapunkte, kein Yaku.
@noYaku
Diese Hand ist fertig, aber offen und ohne Yaku. Sie kann nicht gewinnen.
## Tsumo und Ron
- [[tsumo|Tsumo]]: Du ziehst den letzten Stein selbst.
- [[ron|Ron]]: Ein anderer Spieler wirft ihn ab.
Mehrere Spieler können auf denselben Abwurf gewinnen. Passt eine Hand auf mehrere Arten, nimmt das Spiel die Art mit den meisten Punkten.`,
    riichi: `[[wait|Wartet]] deine [[closed|geschlossene]] Hand auf einen einzigen Stein? Dann kannst du beim Abwerfen [[riichi|Riichi]] ansagen. Dieser Stein liegt quer.
- Riichi ist selbst ein [[yaku|Yaku]]. Damit kann jede geschlossene Hand gewinnen, die wartet.
- Es kostet nichts.
- In der [[wall|Mauer]] muss noch mindestens ein Stein sein.
- Danach steht deine Hand fest. Du wirfst jeden gezogenen Stein ab, außer du gewinnst damit. Du kannst nicht rufen und kein Kan machen.
- Wenn du gewinnst, zählen auch die [[ura|Ura-Dora]].
## Furiten
@furiten
Liegt ein Stein, der deine Hand fertig macht, unter deinen eigenen Abwürfen? Dann bist du [[furiten|Furiten]]. Du kannst nicht mit [[ron|Ron]] gewinnen. Mit [[tsumo|Tsumo]] geht es weiterhin.
- Ein Abwurf zählt auch, wenn ihn ein anderer gerufen hat.
- Schau dir deine Abwürfe an, bevor du Riichi ansagst. Danach kannst du nicht mehr auf etwas anderes warten.`,
    dora: `[[dora|Dora]] sind Bonussteine. Jedes Dora in einer Gewinnhand gibt 1 Punkt extra.
@dora
Der [[indicator|Anzeiger]] ist nicht selbst das Dora. Das Dora ist die nächste Zahl derselben [[suit|Farbe]], und nach 3 kommt 1.
- Nach einem [[kan|Kan]] wird ein zweiter Anzeiger aufgedeckt. Beide zählen. Zeigen sie dasselbe Dora, zählt es doppelt.
- Unter jedem offenen Anzeiger liegt ein verdeckter Stein für die [[ura|Ura-Dora]]. Sie zählen nur, wenn du nach [[riichi|Riichi]] gewinnst.
- Dora sind kein [[yaku|Yaku]]. Du brauchst zuerst ein Yaku.`,
    score: `Zähle die Punkte aller [[yaku|Yaku]] in deiner Hand zusammen, und dann 1 für jedes [[dora|Dora]]. Alles wird addiert. Nur das frühe Riichi ersetzt das normale Riichi.
Jedes Beispiel zeigt alle Punkte der Hand. Der Stein mit dem Strich ist der Gewinnstein.
@yaku`,
    pay: `Ein Punkt ist ein [[chips|Chip]].
- [[ron|Ron]]: Wer den Stein abgeworfen hat, zahlt alles. Bei mehreren Siegern zahlt dieser Spieler jedem den vollen Betrag.
- [[tsumo|Tsumo]]: Die anderen Spieler zahlen gemeinsam.
## Tsumo
- Der [[dealer|Geber]] gewinnt: Alle zahlen den gleichen Anteil, aufgerundet.
- Ein anderer gewinnt: Die übrigen zahlen den gleichen Anteil, abgerundet, und der Geber zahlt den Rest.
@pay:4
@pay:3`,
    end: `Eine [[round|Runde]] endet, wenn:
- jemand gewinnt;
- die [[wall|Mauer]] leer ist und niemand auf den letzten Abwurf gewinnt;
- das zweite [[kan|Kan]] gemacht wird.
In den letzten beiden Fällen zahlt niemand.
Ein [[dealer|Geber]], der gewinnt, bleibt Geber. Sonst wird der nächste Spieler Geber, auch wenn niemand gewinnt.
Das Spiel endet nach der gewählten Zahl von [[lap|Umläufen]], normal sind zwei. Es endet sofort, wenn ein Spieler weniger als 0 Chips hat. Mit genau 0 geht es weiter. Die meisten Chips gewinnen. Spieler mit gleich vielen Chips gewinnen gemeinsam.`
  },
  taipa: {
    goal: `Mach eine Hand aus zwei [[combination|Kombinationen]] fertig und sammle Punkte. Du nimmst deine Punkte als Steine, darum wird das Spiel mit jedem [[set|Satz]] kleiner. Nach dem letzten Satz gewinnt die höchste Summe. Ein Spiel hat normal {sets} Sätze.
- Für 2 bis 4 Spieler. Bots können die freien Plätze füllen.
- Du hältst nur 5 Steine.
- Mit 3 oder 4 Spielern endet ein Satz nicht mit dem ersten Sieg. Die anderen spielen weiter.`,
    tiles: `Es gibt 36 Steine: 3 [[suit|Farben]] mit den Zahlen 1 bis 3, und jeden Stein 4-mal.
@tiles
Es gibt keine Winde, Drachen oder Blumen. Ein Stein ist auch Punkte wert: seine Zahl.`,
    setup: `- Der erste [[dealer|Geber]] ist zufällig. Im nächsten Satz ist der nächste Spieler Geber.
- Ein Stein liegt offen: das [[dora|Dora]]. Er ist in diesem Satz nicht im Spiel.
- Jeder Spieler bekommt 5 Steine.
- Der Rest ist der [[pile|Stapel]]. Im ersten Satz sind das 15 Steine bei 4 Spielern, 20 bei 3 und 25 bei 2.
- Der Geber zieht den ersten Stein.`,
    turn: `Zieh einen Stein. Du hast jetzt 6. Dann machst du eines davon:
- Deine Hand ist fertig: Gewinne mit [[tsumo|Tsumo]].
- Du hast vier gleiche Steine: Du kannst ein [[kan|Kan]] machen.
- Sonst [[discard|wirfst du einen Stein ab]], damit du wieder 5 hast.
Nach jedem Abwurf gibt es eine kurze Pause. Dann können andere Spieler den Stein [[call|rufen]] oder mit [[ron|Ron]] darauf gewinnen. Macht das niemand, zieht der nächste Spieler.
Nach einem [[pon|Pon]] oder [[chii|Chii]] ziehst du nicht. Du wirfst nur ab. Nach einem Kan machst du beides nicht: Der nächste Spieler zieht.`,
    calls: `Ein anderer Spieler wirft einen Stein ab, den du brauchst? Dann kannst du ihn [[call|rufen]], egal von wem er kommt. Die [[combination|Kombination]] liegt danach [[open|offen]] auf dem Tisch, der gerufene Stein liegt quer.
## Pon
@meld:pon
Du hast zwei gleiche Steine und nimmst den dritten. Dann wirfst du ab.
## Chii
@meld:chii
Du nimmst den Stein, der eine 1-2-3 einer [[suit|Farbe]] fertig macht. Dann wirfst du ab.
## Kan
@meld:kan
Vier gleiche Steine. Das geht auf drei Arten:
- Du hast drei und nimmst den vierten.
- Du hast alle vier in deinem eigenen Zug. Dieses Kan bleibt [[closed|geschlossen]].
- Du legst den vierten Stein in deinem Zug an dein eigenes offenes [[pon|Pon]] an.
Nach einem Kan ziehst du nicht und wirfst nicht ab.
## Gut zu wissen
- [[ron|Ron]] geht vor Pon und Kan. Pon und Kan gehen vor Chii.
- Zwei Spieler wollen denselben Stein für denselben Ruf? Dann bekommt ihn der erste nach dem Abwerfer.
- Liegt schon eine Kombination von dir auf dem Tisch, kannst du keine zweite rufen. Die letzte machst du mit einem gezogenen Stein oder mit Ron fertig.
- Den letzten Abwurf des Satzes kann niemand rufen. Du kannst nur darauf gewinnen.`,
    win: `Eine fertige Hand besteht aus zwei [[combination|Kombinationen]]. Jede ist eine [[sequence|Folge]], ein [[triplet|Drilling]] oder ein [[kan|Kan]].
@shapes
Mehr brauchst du nicht: Jede fertige Hand kann gewinnen, [[closed|geschlossen]] oder [[open|offen]]. Drei Paare gewinnen hier nicht.
- [[tsumo|Tsumo]]: Du ziehst den letzten Stein selbst.
- [[ron|Ron]]: Ein anderer Spieler wirft ihn ab. Das kostet ihn nichts.
Auf einen Abwurf kann nur ein Spieler gewinnen: der erste nach dem Abwerfer.
Nach deinem Sieg liegt deine Hand offen, und du bist für diesen Satz fertig. Der nächste Spieler macht weiter.`,
    reach: `[[wait|Wartet]] deine Hand auf einen einzigen Stein? Dann kannst du beim Abwerfen [[riichi|Riichi]] ansagen. Dieser Stein liegt quer. Wenn du gewinnst, bekommst du 1 Punkt extra.
- Deine Hand darf offen sein.
- Im [[pile|Stapel]] muss noch mindestens ein Stein sein.
- Du kannst deine Hand danach noch ändern und Steine rufen, außer wenn die Tischeinstellung „{t:riichiLocks}“ an ist.
Furiten gibt es in diesen Regeln nicht: Du kannst auf einen Stein gewinnen, den du früher selbst abgeworfen hast.`,
    score: `Zähle die Punkte deiner zwei [[combination|Kombinationen]] und die Boni zusammen. Jedes Beispiel zeigt alle Punkte der Hand. Der Stein mit dem Strich ist der Gewinnstein.
@points`,
    take: `Am Ende eines [[set|Satzes]] nehmen die Sieger ihre Punkte als Steine aus dem [[pool|Vorrat]]. Wer zuerst gewonnen hat, nimmt zuerst. Ein Stein ist seine Zahl wert.
@take
Das Spiel nimmt so wenige Steine wie möglich, die zusammen genau deine Punkte wert sind. Gibt es eine Wahl, nimmt es zuerst 萬.
- Diese Steine kommen nicht zurück. Der nächste Satz hat einen kleineren [[pile|Stapel]] und meistens weniger 萬.
- Sind nur noch wenige 萬 da, sind Kombinationen aus Zeichen schwerer zu machen.
- Dein Stand ist die Summe deiner Punkte aus allen Sätzen.`,
    end: `Ein [[set|Satz]] endet, wenn:
- nur noch ein Spieler nicht gewonnen hat (siehe Tischeinstellungen);
- der [[pile|Stapel]] leer ist und niemand auf den letzten Abwurf gewinnt.
Wer nicht gewinnt, bekommt keine Punkte und verliert auch keine.
Das Spiel endet nach der gewählten Zahl von Sätzen, normal sind {sets}, oder früher, wenn zu wenige Steine zum Austeilen da sind. Die höchste Summe gewinnt. Spieler mit gleicher Summe gewinnen gemeinsam.`
  },
  yaku: {
    riichi: 'Du hast mit geschlossener Hand Riichi angesagt und dann gewonnen.',
    double: 'Riichi mit deinem allerersten Abwurf, bevor jemand gerufen oder ein Kan gemacht hat. Ersetzt das normale Riichi.',
    ippatsu: 'Du gewinnst nach Riichi, spätestens mit deinem nächsten Zug. Ein Ruf oder Kan von irgendwem beendet die Chance.',
    tsumo: 'Du ziehst den Gewinnstein selbst, mit geschlossener Hand.',
    rinshan: 'Du gewinnst mit dem zusätzlichen Stein, den du nach einem Kan nimmst.',
    haitei: 'Du gewinnst mit dem letzten Stein der Mauer. Auch mit offener Hand.',
    houtei: 'Du gewinnst auf den letzten Abwurf, wenn die Mauer leer ist. Auch mit offener Hand.',
    tenhou: 'Du bist Geber, und deine ersten 6 Steine sind eine fertige Hand.',
    chiihou: 'Du bist nicht Geber und gewinnst mit deinem ersten Zug, bevor jemand gerufen oder ein Kan gemacht hat.',
    pinfu: 'Zwei Folgen, nur mit geschlossener Hand.',
    santoitsu: 'Drei verschiedene Paare, nur mit geschlossener Hand.',
    tanyao: 'Kein Stein hat die Zahl 1. Auch mit offener Hand.',
    iikantsu: 'In deiner Hand ist ein Kan, offen oder geschlossen.',
    toitoi: 'Zwei Drillinge. 2 Punkte mit geschlossener Hand, 1 mit offener Hand. Ein Kan zählt als Drilling.',
    ankou: 'Du hast beide Drillinge selbst gezogen, auch den Gewinnstein. Ein geschlossenes Kan zählt auch.',
    doukou: 'Zwei Drillinge mit derselben Zahl in zwei Farben. Auch mit offener Hand.',
    chinitsu: 'Alle Steine sind von einer Farbe. Auch mit offener Hand.',
    chinroutou: 'Alle Steine haben die Zahl 1. Auch mit offener Hand.',
    dora: 'Für jedes Dora in deiner Hand. Kein Yaku.',
    ura: 'Für jedes Ura-Dora, nur wenn du nach Riichi gewinnst. Kein Yaku.'
  },
  points: {
    pon: 'Für jeden Drilling, gerufen oder nicht.',
    chi: 'Für jede Folge, gerufen oder nicht.',
    kan: 'Für vier gleiche Steine, offen oder geschlossen.',
    reach: 'Du hast Riichi angesagt, bevor du gewonnen hast.',
    byun: 'Du gewinnst als Erster in diesem Satz.',
    zen: 'Alle Steine sind von einer Farbe.',
    dora: 'Für jeden Stein in deiner Hand, der gleich dem offenen Dora-Stein ist.',
    kanzen: 'Alle Steine sind von einer Farbe, und ein Kan ist dabei. Ersetzt die Punkte für Kan und Zen.',
    byun3: 'Du gewinnst vor deinem eigenen ersten Abwurf, und bevor jemand gerufen oder ein Kan gemacht hat. Ersetzt Byun.'
  },
  set: {
    players4: '3 oder 4. Mit 3 Spielern gibt es kein Chii. Jeder Platz ohne Spieler bekommt einen Bot: leicht, normal oder stark.',
    players2: '2 bis 4. Mit weniger Spielern ist der Stapel größer. Jeder Platz ohne Spieler bekommt einen Bot: leicht, normal oder stark.',
    startChips: 'Die Zahl der Chips am Anfang. Mit weniger Chips fällt jemand schneller unter 0, und dann endet das Spiel.',
    laps: 'Wie oft das Geben um den Tisch geht, bevor das Spiel endet.',
    sets: 'Die Zahl der Sätze in einem Spiel. In einem längeren Spiel verlassen mehr Steine den Vorrat.',
    riichiLocks: 'An: Nach Riichi musst du jeden gezogenen Stein abwerfen, außer du gewinnst, und du kannst nicht rufen und kein Kan machen. Aus: Du spielst normal weiter.',
    lastStanding: 'An: Der Satz endet, sobald nur noch ein Spieler nicht gewonnen hat. Aus: Dieser Spieler macht allein weiter, bis er gewinnt oder der Stapel leer ist.',
    claim: 'Wie lange du Zeit hast, einen Abwurf zu rufen oder darauf zu gewinnen: 3, 4 oder 6 Sekunden. Keine Antwort heißt Passen. Es gibt auch eine Wahl ohne Limit: Dann muss jeder Spieler bei jedem Abwurf rufen oder passen, auch wer nicht rufen kann. So verrät das Warten nicht, wer es kann.',
    speed: 'Wie schnell die Bots spielen und wie lange die Pause nach einem Abwurf ist, wenn niemand rufen kann.'
  },
  terms: {
    suit: ['Farbe', 'Zeichen (萬), Kreise (筒) oder Bambus (索). Jede Farbe hat die Zahlen 1 bis 3.'],
    combination: ['Kombination', 'Steine, die zusammengehören: eine [[sequence|Folge]], ein [[triplet|Drilling]] oder ein [[kan|Kan]].'],
    sequence: ['Folge', '1-2-3 einer [[suit|Farbe]]. {m1 m2 m3}'],
    triplet: ['Drilling', 'Drei gleiche Steine. {p2 p2 p2}'],
    pair: ['Paar', 'Zwei gleiche Steine. {s3 s3}'],
    closed: ['Geschlossen', 'Du hast keinen Stein von einem anderen Spieler genommen. Ein [[kan|Kan]] aus vier selbst gezogenen Steinen bleibt auch geschlossen. Der Stein eines [[ron|Ron]] öffnet deine Hand nicht.'],
    open: ['Offen', 'Du hast eine [[combination|Kombination]] mit einem [[call|Ruf]] gemacht. Sie liegt offen auf dem Tisch.'],
    discard: ['Abwurf', 'Ein Stein, den du offen ablegst. Das heißt abwerfen.'],
    call: ['Ruf', 'Einen Stein nehmen, den ein anderer gerade abgeworfen hat: [[pon|Pon]], [[chii|Chii]] oder [[kan|Kan]].'],
    pon: ['Pon', 'Einen Stein für einen [[triplet|Drilling]] rufen.'],
    chii: ['Chii', 'Einen Stein für eine [[sequence|Folge]] rufen.'],
    'chii.taipa': ['Chii', 'Einen Stein für eine [[sequence|Folge]] rufen. In der Wertung heißt es Chi.'],
    kan: ['Kan', 'Vier gleiche Steine. {s1 s1 s1 s1}'],
    wait: ['Warten', 'Deiner Hand fehlt nur noch ein Stein. Auf diesen Stein wartest du. Auf Japanisch heißt so eine Hand Tenpai.'],
    riichi: ['Riichi', 'Ansagen, dass deine [[closed|geschlossene]] Hand auf einen Stein [[wait|wartet]]. Danach steht deine Hand fest.'],
    'riichi.taipa': ['Riichi', 'Ansagen, dass deine Hand auf einen Stein [[wait|wartet]]. In der Wertung heißt es Reach.'],
    tsumo: ['Tsumo', 'Mit einem selbst gezogenen Stein gewinnen.'],
    ron: ['Ron', 'Mit dem Stein gewinnen, den ein anderer gerade abgeworfen hat.'],
    dora: ['Dora', 'Ein Bonusstein: 1 Punkt extra für jedes Dora in einer Gewinnhand. Der [[indicator|Anzeiger]] zeigt, welcher Stein es ist.'],
    'dora.taipa': ['Dora', 'Der Stein, der am Anfang offen liegt. Jeder gleiche Stein in deiner Hand gibt 1 Punkt extra.'],
    dealer: ['Geber', 'Der Spieler, der beginnt. Bei [[tsumo|Tsumo]] zahlt oder bekommt der Geber etwas mehr.'],
    'dealer.taipa': ['Geber', 'Der Spieler, der den [[set|Satz]] beginnt.'],
    yaku: ['Yaku', 'Ein Muster oder Ereignis, das Punkte gibt. Zum Gewinnen brauchst du mindestens eins.'],
    furiten: ['Furiten', 'Einer deiner eigenen Abwürfe würde deine Hand fertig machen. Dann kannst du nicht mit [[ron|Ron]] gewinnen, nur mit [[tsumo|Tsumo]].'],
    ippatsu: ['Auf einen Schlag (Ippatsu)', 'Ein Sieg innerhalb eines Zuges nach [[riichi|Riichi]], ohne Ruf oder Kan dazwischen.'],
    indicator: ['Dora-Anzeiger', 'Ein offener Stein der [[deadwall|toten Mauer]]. Die nächste Zahl derselben [[suit|Farbe]] ist das [[dora|Dora]].'],
    ura: ['Ura-Dora', 'Zusätzliche [[dora|Dora]] durch die verdeckten Steine unter den offenen Anzeigern. Sie zählen nur bei einem Sieg nach [[riichi|Riichi]].'],
    wall: ['Mauer', 'Die verdeckten Steine, aus denen du ziehst.'],
    deadwall: ['Tote Mauer', '4 Steine, die für die [[dora|Dora]] beiseite liegen. Niemand zieht sie.'],
    chips: ['Chips', 'Damit bezahlst du, und sie sind auch dein Stand.'],
    round: ['Runde', 'Einmal austeilen, bis jemand gewinnt, die [[wall|Mauer]] leer ist oder das zweite [[kan|Kan]] kommt.'],
    lap: ['Umlauf', 'Jeder Spieler hat das Geben einmal abgegeben. In den Tischeinstellungen heißt das „Runde“. Zwei Umläufe heißen auf Japanisch Hanchan.'],
    wind: ['Platzwind', 'Die Plätze, der Reihe nach ab dem [[dealer|Geber]]: 東 Ost, 南 Süd, 西 West, 北 Nord. Hier gibt der Wind keine Punkte.'],
    set: ['Satz', 'Einmal austeilen, bis der [[pile|Stapel]] leer ist oder genug Spieler gewonnen haben.'],
    pile: ['Stapel', 'Die verdeckten Steine, aus denen du ziehst. Es gibt keine tote Mauer.'],
    pool: ['Vorrat', 'Alle Steine, die noch niemand als Punkte genommen hat. Jeder [[set|Satz]] wird aus dem Vorrat ausgeteilt.'],
    zen: ['Zen', 'Ein Bonus für eine Hand aus einer [[suit|Farbe]].'],
    byun: ['Byun', 'Ein Bonus für den ersten Sieg eines [[set|Satzes]]. Byun-Byun-Byun ist ein Sieg vor deinem ersten [[discard|Abwurf]], ohne Ruf oder Kan davor.'],
    kanzen: ['Kanzen', 'Eine Hand aus einer [[suit|Farbe]] mit einem [[kan|Kan]].']
  }
}
