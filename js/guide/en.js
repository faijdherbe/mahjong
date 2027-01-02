// Rules guide, English. Markup: [[term]] or [[term|label]] links to the
// glossary, **bold**, {m1 m2} tiles, {name} a value, "- " a list item,
// "## " a heading, "@name" a figure. All languages use the same figures.
export default {
  ui: {
    back: 'Back to the text', hand: 'Your hand', waits: 'Waits for', noWin: 'No yaku, no win',
    ind: 'Dora indicator', ind2: 'Opens after a kan', ura: 'Ura dora', default: 'Default',
    payTotal: 'Total', payDealer: 'Dealer wins', payOther: 'Another player wins', payEach: 'each pays', payRest: 'others pay', payDeal: 'dealer pays', payPlayers: '{n} players',
    scroll: 'Scroll', links: 'Links', section: 'Section', swap: 'Rule set', follow: 'Open', return: 'Back'
  },
  title: {
    goal: 'Goal', tiles: 'Tiles', setup: 'Setup', turn: 'Your turn', calls: 'Calls', win: 'Winning hand', riichi: 'Riichi and furiten', reach: 'Riichi (reach)',
    dora: 'Dora', score: 'Scoring', pay: 'Paying', take: 'Points are tiles', end: 'End of the game', settings: 'Table settings', controls: 'Controls', glossary: 'Glossary'
  },
  both: {
    settings: `The host chooses these before the game starts. They stay the same for the whole game.
@settings`,
    controls: `## In the game
@keys
Touch: tap a tile to choose it and tap it again to discard it. The other actions are buttons. With manual sorting, drag a tile to move it.
## In this guide
- Up and down scroll. Left and right go from link to link.
- p and n, or LB and RB, go to the previous and next section.
- c, or X, changes to the other rule set.
- Enter, or A, opens a link. Esc, or B, goes back to the text, or closes the guide.
- ? or Select opens and closes the guide.
The game does not stop while you read.`,
    glossary: `@glossary`
  },
  sharecafe: {
    goal: `Be the first to complete a hand of 6 tiles. The other players pay you in [[chips]]. The player with the most chips at the end wins the game.
- For 3 or 4 players. Bots can take the empty seats.
- Everyone starts with the same number of chips, normally {startChips}.
- You hold only 5 tiles, so a [[round]] is short.`,
    tiles: `There are 36 tiles: 3 [[suit|suits]] with the numbers 1 to 3, and 4 copies of each tile.
@tiles
There are no wind, dragon or flower tiles.`,
    setup: `- The first [[dealer]] is random.
- 4 tiles are set aside as the [[deadwall|dead wall]]. One of them lies face up: the [[indicator|dora indicator]].
- Each player gets 5 tiles.
- The rest is the [[wall]]: 12 tiles with 4 players, 17 with 3 players.
- The dealer draws the first tile.
## The dead wall
@dead
Nobody draws from the dead wall. It only shows which tiles are [[dora]].
The sign next to each name is the [[wind|seat wind]]. 東 is the dealer.`,
    turn: `Draw a tile. You now hold 6. Then do one of these:
- Your hand is complete: win with [[tsumo]].
- You have four of the same tile: you can make a [[kan]].
- Otherwise [[discard]] one tile, so that you hold 5 again.
After each discard there is a short wait. In that time other players can [[call]] the tile, or win on it with [[ron]]. If nobody does, the next player draws.
After a [[pon]] or [[chii]] you do not draw. You only discard.`,
    calls: `Another player discards a tile you need? You can [[call]] it. The [[combination]] then lies [[open]] on the table, with the called tile sideways, and it is your turn.
## Pon
@meld:pon
You hold two of the same tile and take the third, from any player.
## Chii
@meld:chii
You take the tile that completes a 1-2-3 of one [[suit]]. Only with 4 players, and only from the player just before you.
## Kan
@meld:kan
Four of the same tile. You can make one in three ways:
- You hold three and take the fourth, from any player.
- You hold all four on your own turn. This kan stays [[closed]].
- You add the fourth tile to your own open [[pon]], on your turn.
After a kan you take an extra tile from the end of the wall, and then discard. A second [[indicator|dora indicator]] opens.
**The second kan of a round ends the round at once**, no matter who makes it. Nobody pays.
## Good to know
- [[ron|Ron]] goes before pon and kan. Pon and kan go before chii.
- With one combination on the table you cannot call another one. You complete the last one with a tile you draw, or with ron.
- Nobody can call the last discard of the round. You can only win on it.
- A call opens your hand. You can then no longer say [[riichi]], and some [[yaku]] do not count.`,
    win: `A complete hand is one of these:
@shapes
- Two [[combination|combinations]]. Each one is a [[sequence]] or a [[triplet]].
- Three different [[pair|pairs]], when you called nothing and made no kan.
A [[kan]] counts as a triplet, so a hand with a kan has 7 tiles.
## You need a yaku
A complete hand is not enough. It also needs at least one [[yaku]]: see Scoring. [[dora|Dora]] are extra points, not a yaku.
@noYaku
This hand is complete, but it is open and has no yaku. It cannot win.
## Tsumo and ron
- [[tsumo|Tsumo]]: you draw the last tile yourself.
- [[ron|Ron]]: another player discards it.
Several players can win on the same discard. When a hand fits in more than one way, the game uses the way with the most points.`,
    riichi: `Does your [[closed]] hand [[wait]] for one tile? Then you can say [[riichi]] when you discard. That tile lies sideways.
- Riichi is a [[yaku]] of its own. With it, every closed waiting hand can win.
- It costs nothing.
- There must be at least one tile left in the [[wall]].
- After it your hand is fixed. You discard every tile you draw, unless you win with it. You cannot call or make a kan.
- When you win, the [[ura|ura dora]] count too.
## Furiten
@furiten
Is a tile that completes your hand among your own discards? Then you are [[furiten]]. You cannot win with [[ron]]. You can still win with [[tsumo]].
- A discard also counts when another player called it.
- Check your discards before you say riichi, because after it you cannot change your wait.`,
    dora: `[[dora|Dora]] are bonus tiles. Each one in a winning hand gives 1 extra point.
@dora
The [[indicator]] is not the dora itself. The dora is the next number in the same [[suit]], and after 3 comes 1.
- After a [[kan]] a second indicator opens. Both count. When they show the same dora, it counts double.
- Under each open indicator lies a hidden one, for the [[ura|ura dora]]. These count only when you win after [[riichi]].
- Dora are not a [[yaku]]. You need a yaku first.`,
    score: `Add the points of every [[yaku]] in your hand, and then 1 for each [[dora]]. Everything adds up. Only early riichi replaces the normal riichi.
Each example shows all points of that hand. The marked tile is the winning tile.
@yaku`,
    pay: `One point is one [[chips|chip]].
- [[ron|Ron]]: the player who discarded the tile pays everything. With several winners, that player pays each of them in full.
- [[tsumo|Tsumo]]: the other players pay together.
## Tsumo
- The [[dealer]] wins: everyone pays the same share, rounded up.
- Another player wins: the others pay an equal share, rounded down, and the dealer pays the rest.
@pay:4
@pay:3`,
    end: `A [[round]] ends when:
- somebody wins;
- the [[wall]] is empty and nobody wins on the last discard;
- the second [[kan]] is made.
In the last two cases nobody pays.
A [[dealer]] who wins stays dealer. In all other cases the next player becomes dealer, also when nobody wins.
The game ends when the deal has gone around the table for the chosen number of [[lap|laps]], normally two. It ends at once when a player has fewer than 0 chips. With exactly 0 you play on. The most chips win. Players with the same number share the win.`
  },
  taipa: {
    goal: `Complete a hand of two [[combination|combinations]] and score points. You take your points as tiles, so the game gets smaller each [[set]]. The highest total after the last set wins. A game normally has {sets} sets.
- For 2 to 4 players. Bots can take the empty seats.
- You hold only 5 tiles.
- With 3 or 4 players a set does not stop at the first win. The others play on.`,
    tiles: `There are 36 tiles: 3 [[suit|suits]] with the numbers 1 to 3, and 4 copies of each tile.
@tiles
There are no wind, dragon or flower tiles. A tile is also worth points: its number.`,
    setup: `- The first [[dealer]] is random. The next player is dealer in the next set.
- One tile lies face up: the [[dora]]. It stays out of play in this set.
- Each player gets 5 tiles.
- The rest is the [[pile]]. In the first set that is 15 tiles with 4 players, 20 with 3 and 25 with 2.
- The dealer draws the first tile.`,
    turn: `Draw a tile. You now hold 6. Then do one of these:
- Your hand is complete: win with [[tsumo]].
- You have four of the same tile: you can make a [[kan]].
- Otherwise [[discard]] one tile, so that you hold 5 again.
After each discard there is a short wait. In that time other players can [[call]] the tile, or win on it with [[ron]]. If nobody does, the next player draws.
After a [[pon]] or [[chii]] you do not draw. You only discard. After a kan you do neither: the next player draws.`,
    calls: `Another player discards a tile you need? You can [[call]] it, no matter who it is. The [[combination]] then lies [[open]] on the table, with the called tile sideways.
## Pon
@meld:pon
You hold two of the same tile and take the third. Then you discard.
## Chii
@meld:chii
You take the tile that completes a 1-2-3 of one [[suit]]. Then you discard.
## Kan
@meld:kan
Four of the same tile. You can make one in three ways:
- You hold three and take the fourth.
- You hold all four on your own turn. This kan stays [[closed]].
- You add the fourth tile to your own open [[pon]], on your turn.
After a kan you do not draw and do not discard.
## Good to know
- [[ron|Ron]] goes before pon and kan. Pon and kan go before chii.
- Do two players want the same tile for the same call? Then the first one after the discarder gets it.
- With one combination on the table you cannot call another one. You complete the last one with a tile you draw, or with ron.
- Nobody can call the last discard of the set. You can only win on it.`,
    win: `A complete hand is two [[combination|combinations]]. Each one is a [[sequence]], a [[triplet]] or a [[kan]].
@shapes
That is all you need: every complete hand can win, [[closed]] or [[open]]. Three pairs do not win here.
- [[tsumo|Tsumo]]: you draw the last tile yourself.
- [[ron|Ron]]: another player discards it. The discarder loses nothing.
Only one player can win on a discard: the first one after the discarder.
After your win your hand lies open and you are done for this set. The next player goes on.`,
    reach: `Does your hand [[wait]] for one tile? Then you can say [[riichi]] when you discard. That tile lies sideways. If you win, you get 1 extra point.
- Your hand can be open.
- There must be at least one tile left in the [[pile]].
- You can still change your hand and call tiles after it, unless the table setting "{t:riichiLocks}" is on.
There is no furiten in these rules: you can win on a tile you discarded yourself before.`,
    score: `Add the points of your two [[combination|combinations]] and the bonuses. Each example shows all points of that hand. The marked tile is the winning tile.
@points`,
    take: `At the end of a [[set]] the winners take their points as tiles from the [[pool]]. The first winner takes first. A tile is worth its number.
@take
The game takes as few tiles as possible that are worth exactly your points. When there is a choice, it takes 萬 first.
- These tiles do not come back. The next set has a smaller [[pile]], and most of the time fewer 萬.
- With few 萬 left, combinations of characters are harder to make.
- Your score is the total of your points in all sets.`,
    end: `A [[set]] ends when:
- only one player has not won yet (see the table settings);
- the [[pile]] is empty and nobody wins on the last discard.
A player without a win gets no points, and loses none.
The game ends after the chosen number of sets, normally {sets}. It ends earlier when there are too few tiles left to deal. The highest total wins. Players with the same total share the win.`
  },
  yaku: {
    riichi: 'You said riichi with a closed hand, and then won.',
    double: 'Riichi with your very first discard, before anyone made a call or a kan. Replaces the normal riichi.',
    ippatsu: 'You win after riichi, before or on your next draw. A call or kan by anyone ends the chance.',
    tsumo: 'You draw the winning tile yourself with a closed hand.',
    rinshan: 'You win with the extra tile that you take after a kan.',
    haitei: 'You win with the last tile of the wall. Also with an open hand.',
    houtei: 'You win on the last discard, when the wall is empty. Also with an open hand.',
    tenhou: 'You are the dealer and your first 6 tiles are a complete hand.',
    chiihou: 'You are not the dealer and win with your first draw, before anyone made a call or a kan.',
    pinfu: 'Two sequences, closed hand only.',
    santoitsu: 'Three different pairs, closed hand only.',
    tanyao: 'No tile has the number 1. Also with an open hand.',
    iikantsu: 'There is a kan in your hand, open or closed.',
    toitoi: 'Two triplets. 2 points with a closed hand, 1 with an open hand. A kan counts as a triplet.',
    ankou: 'You drew both triplets yourself, and the winning tile too. A closed kan also counts.',
    doukou: 'Two triplets of the same number in two suits. Also with an open hand.',
    chinitsu: 'All tiles are of one suit. Also with an open hand.',
    chinroutou: 'All tiles have the number 1. Also with an open hand.',
    dora: 'For each dora in your hand. Not a yaku.',
    ura: 'For each ura dora, only when you win after riichi. Not a yaku.'
  },
  points: {
    pon: 'For each triplet, called or not.',
    chi: 'For each sequence, called or not.',
    kan: 'For four of the same tile, open or closed.',
    reach: 'You said riichi before you won.',
    byun: 'You are the first to win in this set.',
    zen: 'All tiles are of one suit.',
    dora: 'For each tile in your hand that is the same as the open dora tile.',
    kanzen: 'All tiles are of one suit and there is a kan. Replaces the points for kan and zen.',
    byun3: 'You win before your own first discard, and before anyone made a call or a kan. Replaces byun.'
  },
  set: {
    players4: '3 or 4. With 3 players there is no chii. Each seat without a player gets a bot: easy, normal or strong.',
    players2: '2 to 4. With fewer players the pile is larger. Each seat without a player gets a bot: easy, normal or strong.',
    startChips: 'The number of chips at the start. With fewer chips someone drops below 0 sooner, and that ends the game.',
    laps: 'How often the deal goes around the table before the game ends.',
    sets: 'The number of sets in a game. In a longer game more tiles leave the pool.',
    riichiLocks: 'On: after riichi you must discard each tile you draw, unless you win, and you cannot call or make a kan. Off: you play on as normal.',
    lastStanding: 'On: the set stops as soon as only one player has not won. Off: that player goes on alone until a win or an empty pile.',
    claim: 'How long you have to call or win on a discard: 3, 4 or 6 seconds. No answer is a pass. There is also a choice without a limit: every player must then call or pass on each discard, also when they cannot call. That way the wait does not show who can.',
    speed: 'How fast the bots play, and how long the wait after a discard is when nobody can call.'
  },
  terms: {
    suit: ['Suit', 'Characters (萬), dots (筒) or bamboo (索). Each suit has the numbers 1 to 3.'],
    combination: ['Combination', 'A group of tiles that belong together: a [[sequence]], a [[triplet]] or a [[kan]].'],
    sequence: ['Sequence', '1-2-3 of one [[suit]]. {m1 m2 m3}'],
    triplet: ['Triplet', 'Three of the same tile. {p2 p2 p2}'],
    pair: ['Pair', 'Two of the same tile. {s3 s3}'],
    closed: ['Closed', 'You took no tile from another player. A [[kan]] of four tiles you drew yourself also stays closed. The tile of a [[ron]] does not open your hand.'],
    open: ['Open', 'You made a [[combination]] with a [[call]]. It lies face up on the table.'],
    discard: ['Discard', 'To put a tile away, face up. Also the tile itself.'],
    call: ['Call', 'To take a tile that another player just discarded: [[pon]], [[chii]] or [[kan]].'],
    pon: ['Pon', 'To call a tile for a [[triplet]].'],
    chii: ['Chii', 'To call a tile for a [[sequence]].'],
    'chii.taipa': ['Chii', 'To call a tile for a [[sequence]]. In the scoring it is named chi.'],
    kan: ['Kan', 'Four of the same tile. {s1 s1 s1 s1}'],
    wait: ['Wait', 'Your hand needs only one more tile. The tile you need is your wait. In Japanese a waiting hand is called tenpai.'],
    riichi: ['Riichi', 'To say that your [[closed]] hand [[wait|waits]] for one tile. After it your hand is fixed.'],
    'riichi.taipa': ['Riichi', 'To say that your hand [[wait|waits]] for one tile. In the scoring it is named reach.'],
    tsumo: ['Tsumo', 'To win with a tile you draw yourself.'],
    ron: ['Ron', 'To win with the tile that another player just discarded.'],
    dora: ['Dora', 'A bonus tile: 1 extra point for each one in a winning hand. The [[indicator]] shows which tile it is.'],
    'dora.taipa': ['Dora', 'The tile that lies face up at the start. Each tile in your hand that is the same gives 1 extra point.'],
    dealer: ['Dealer', 'The player who starts. With a [[tsumo]] the dealer pays or gets a little more.'],
    'dealer.taipa': ['Dealer', 'The player who starts the [[set]].'],
    yaku: ['Yaku', 'A pattern or event that gives points. You need at least one to win.'],
    furiten: ['Furiten', 'One of your own discards would complete your hand. You cannot win with [[ron]] then, only with [[tsumo]].'],
    ippatsu: ['One shot (ippatsu)', 'A win within one turn after [[riichi]], without a call or kan in between.'],
    indicator: ['Dora indicator', 'An open tile of the [[deadwall|dead wall]]. The next number in the same [[suit]] is the [[dora]].'],
    ura: ['Ura dora', 'Extra [[dora]] from the hidden tiles under the open indicators. They count only for a win after [[riichi]].'],
    wall: ['Wall', 'The face-down tiles you draw from.'],
    deadwall: ['Dead wall', '4 tiles set aside for the [[dora]]. Nobody draws them.'],
    chips: ['Chips', 'What you pay with, and also your score.'],
    round: ['Round', 'One deal, up to a win, an empty [[wall]] or the second [[kan]].'],
    lap: ['Lap', 'Every player has lost the deal once. Two laps are called hanchan in Japanese.'],
    wind: ['Seat wind', 'The seats, in turn order from the [[dealer]]: 東 east, 南 south, 西 west, 北 north. It gives no points here.'],
    set: ['Set', 'One deal, up to an empty [[pile]] or until enough players have won.'],
    pile: ['Pile', 'The face-down tiles you draw from. There is no dead wall.'],
    pool: ['Pool', 'All tiles that nobody has taken as points yet. Each [[set]] is dealt from the pool.'],
    zen: ['Zen', 'A bonus for a hand of one [[suit]].'],
    byun: ['Byun', 'A bonus for the first win of a [[set]]. Byun-Byun-Byun is a win before your first [[discard]], without a call or kan before it.'],
    kanzen: ['Kanzen', 'A hand of one [[suit]] with a [[kan]].']
  }
}
