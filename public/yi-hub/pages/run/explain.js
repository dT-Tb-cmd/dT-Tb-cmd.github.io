/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub
   File:         yi-hub\pages\run\explain.js
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-07 by Shadow (v4: full board rows + progress rows; v3: RANKS line on the scoreboard)
   Prev edit:    2026-12-06 by Shadow (v2: every line says what it is, how it leads to wins,
                 how to read your number, and what to do)
   What it does: Wuju's plain-language explanation for every box in the hub.
                 tour.js puts a "▶ Wuju" button on each box; click it and Wuju
                 explains just that box (what it is, how to read it, what to do).
                 Since v2 these lines come first on every box (tour.js); a box with
                 no line here falls back to its tour line. Captions until voiced.
   Fields:       t    target: CSS selector, "head:<heading text>" (the box around
                      that heading) or "all:<selector>" (same line on every match)
                 tag  button / spotlight label     say  the line (*word* = gold)
                 doc  'top' (the hub) or 'route' (the page inside the hub frame)
   ============================================================================= */
window.WJ_EXPLAIN = {
  "profile": [
    {"t": "head:Remove Scoundrel#NA1", "tag": "ACCOUNT", "say": "Your account card: rank, LP and season record. Everything else in this hub exists to move *this one number*. LP comes from wins, and wins come from the two rules right below. Check it between sessions, not between games, or you'll start playing scared."},
    {"t": "all:.wc-part", "tag": "WIN RULE", "say": "One of your two win rules. It's here because it's what your wins have in common: do it, and your odds jump. The first record is when you *do* it, the second when you don't. The line underneath is the habit that makes it happen, so that's what you practice."},
    {"t": "#sbBoard .sbRow[data-g=\"Fighting\"]", "tag": "FIGHTING", "say": "Fighting: kills, assists, damage. For junglers *KDA and damage per minute* line up with winning; kill participation barely does. Click any square for what it means."},
    {"t": "#sbBoard .sbRow[data-g=\"Survival\"]", "tag": "SURVIVAL", "say": "Survival: staying alive. *Deaths and time spent dead* are among the strongest win signals for a jungler: every death is a camp cycle and an objective you give away."},
    {"t": "#sbBoard .sbRow[data-g=\"Economy\"]", "tag": "ECONOMY", "say": "Economy: farm and gold. *Gold per minute* and *gold and XP over their jungler at 15* are strong: a jungler ahead at 15 wins most games."},
    {"t": "#sbBoard .sbRow[data-g=\"Vision\"]", "tag": "VISION", "say": "Vision: wards. For a jungler these *barely change who wins* on their own. Useful, but never chase them over farm and objectives."},
    {"t": "#sbBoard .sbRow[data-g=\"Objectives\"]", "tag": "OBJECTIVES", "say": "Objectives: drakes, towers, objective damage. The *strongest row of all*: junglers who hit objectives win games."},
    {"t": "all:#sbProg .sbRow", "tag": "PROGRESS", "say": "This row in your last 10 games against the games before them. *Green ▲ got better*, red ▼ got worse, grey • stayed flat. The line at the bottom shows a rank change, like Platinum → Diamond."},
    {"t": "#grBoard", "tag": "RANKS", "say": "Your scoreboard. Each card's tag says what rank that number plays at, and the card is made of it: *bronze, silver, gold and platinum shine like metal*, *emerald and diamond are cut gems*. When a stat climbs a rank the card changes material, so Emerald to Diamond looks like the upgrade it is. Gold glow is one-trick level, red is below your elo. The star count up top is how many are already at one-trick level: fill the board."},
    {"t": "all:.sg", "tag": "STAT", "say": "A signature stat: one habit, measured. Each of these feeds *gold, tempo or survival*, and those three decide fights. The big number is you; the bar puts you against Plat Two and one-tricks, further right is better. Fix the red tags first, they cost you the most."},
    {"t": "all:.ig", "tag": "GOAL", "say": "A goal you're building. A habit only counts if it shows up game after game, so this tracks it. Baseline is your frozen twenty games, then your last ten, then the target. When the last ten pass the target it goes *green*, and that habit is locked in."},
    {"t": "#dmBox", "tag": "DEATH MAP", "say": "Every early death you've had, on the map. Deaths matter most for you: keep it to three or fewer and you win *eighty-two percent*. A cluster here is a habit, not bad luck. Find your biggest cluster: that's the spot to ward, or to stop walking into."},
    {"t": "#ppBox", "tag": "CHAMP POOL", "say": "Your jungle champs, scored on *your* results. It's for when Yi gets banned or countered, so you still play something you win on. Scores lean toward fifty percent so two lucky games can't fool you. Top score is your backup pick."},
    {"t": "head:Your champions", "tag": "YOUR CHAMPS", "say": "Click a champion to load your numbers on it. Your pool is your safety net in draft. The tag tells its job: *main*, keep, or backup. Keep the backup list short so you actually get good at it."},
    {"t": ".ch-nums", "tag": "YOU VS OTPS", "say": "You next to Challenger one-tricks on this champ, row by row. The gaps are the difference between your rank and theirs. Find the *biggest gap*: that's the habit to copy first, because it's worth the most."},
    {"t": "head:Fix first", "tag": "FIX FIRST", "say": "Your single biggest leak, with your win rate when it happens and when it doesn't, so you see what it *costs* you. Fix this before anything else: one big leak beats ten small ones."},
    {"t": "head:Controls", "tag": "CONTROLS", "say": "Your binds and camera keys, so the advice fits your hands. Your ally camera keys are your *map checks*: a quick tap shows your laners, and that's how you spot ganks and fights before they happen."}
  ],
  "call-sheet": [
    {"doc": "route", "t": ".side", "tag": "HIS SIDE", "say": "Which side their jungler is on. It fills in by itself when your game loads. It matters because his habits are about *his* camps, so flipping sides turns his top-side start into bot side. If you loaded a player by hand, set it here."},
    {"doc": "route", "t": ".map", "tag": "HIS MAP", "say": "Where *this player* was at that minute in his own recent games, one dot per game. Tap the minutes under it. A tight cluster is a habit you can ward and call. Red badges on lanes are how often a lane was his first visit with an enemy near."},
    {"doc": "route", "t": ".calls", "tag": "THE CALLS", "say": "Your call sheet. Each card is a time, what to *say* on voice and what to *ping*. The bar is how many of his games back it up. Say the call before the time comes, not after. That's the early warning your team doesn't have."},
    {"doc": "route", "t": ".you", "tag": "YOUR HABIT", "say": "Your own timing next to the elite Yi target. Calling his clock is half the job. Keeping *your* clock on time is the other half, so your backs line up with the plays you call."}
  ],
  "draft": [
    {"t": "head:Your synergy", "tag": "TEAMS", "say": "Fill both teams like the loading screen. Draft decides what game you're in before minute one: who's strong early, who scales, who can fight you. Your synergy shows what your teammates bring, so you know *who to play around*."},
    {"t": "#out", "tag": "THE CALL", "say": "The call for this enemy team: build, runes and fight rules. It turns the draft into a *plan*, so you're not guessing in game. Read the top line before you load in, and stick to it until the game tells you otherwise."}
  ],
  "build-lab": [
    {"doc": "route", "t": "#runes", "tag": "RUNES", "say": "The rune page for the loaded build. Runes decide how strong your first fights are, and your first fights decide the *first drake*. Hail of Blades is your default; the names show which build swaps it out."},
    {"doc": "route", "t": "#kit", "tag": "KIT", "say": "Yi's four abilities. Click one to see which items *change* it. Knowing what each item does to your kit is how you pick the right one for this game, not the same build every time."},
    {"doc": "route", "t": "#whichb", "tag": "WHICH BUILD", "say": "Match their team, tanks, burst, AP or healing, and *load* that build in one click. The wrong build loses fights you should win. The right one makes your power spike land when the objectives come up."},
    {"doc": "route", "t": "#build", "tag": "BUILD ORDER", "say": "Your six slots in buy order. Order matters: your *first item* decides when you can start taking fights. Save it and the draft check uses it."},
    {"doc": "route", "t": "#jlab", "tag": "CLEAR TRICKS", "say": "Clear tricks you *haven't tested* yet. A faster clear means level three and the first scuttle before their jungler, and that's how you get drake on your terms. Test one at a time in the Practice Tool."},
    {"doc": "route", "t": "#egroups", "tag": "EFFECTS", "say": "Why some effects fire twice with Double Strike and others don't. This is where Yi's damage really comes from, so it tells you which items are worth *more on you* than they look."}
  ],
  "item-impact": [
    {"doc": "route", "t": "head:How to read it", "tag": "READ FIRST", "say": "Read this first. Win rate lies: late items get bought in games that are already won. *WPA* asks a fairer question: how much did your team's win chance move in the three minutes after you finished the item. That's the number to trust."},
    {"doc": "route", "t": "head:Master Yi items", "tag": "YI ITEMS", "say": "Every finished Yi item, best WPA on top. Items are how gold turns into fight power, so this shows which ones actually *swing games*. The plus-minus is how sure we are: if the range crosses zero, it's not proven yet."},
    {"doc": "route", "t": "head:Into the enemy team", "tag": "VS THEIR TEAM", "say": "Same score, split by their team: tanky, AP heavy or mixed. Use it to pick your *second item* once you've seen their builds, because the right answer changes with who you're hitting."},
    {"doc": "route", "t": "head:Patch changes", "tag": "PATCH", "say": "Item changes in recent patches, straight from Riot's data. If your item changed, the numbers above may be *out of date*, so trust newer games more."},
    {"doc": "route", "t": "head:All junglers", "tag": "ALL JUNGLERS", "say": "Every jungler's items with thirty buys or more. It's here to spot items that work for others but *Yi players skip*. That's where hidden edges come from."}
  ],
  "matchup-lab": [
    {"doc": "route", "t": "head:Game plan", "tag": "GAME PLAN", "say": "Your loading-screen cheat sheet for this matchup: when you're stronger, and when to stay away. The whole early game is fighting in *your* windows and farming in his."},
    {"doc": "route", "t": "head:Matchup web", "tag": "WEB", "say": "Who beats who. Pick a champion, change gold or objectives, and watch lines turn *green* or orange. It shows how big a lead you need before a fight turns in your favor."},
    {"doc": "route", "t": "head:Timeline", "tag": "TIMELINE", "say": "Minute by minute, you against the opponent. Look for the *windows where you're stronger*: that's when you invade, contest and fight. Outside them, you farm."},
    {"doc": "route", "t": "head:Levers", "tag": "LEVERS", "say": "The conditions that swing this matchup. Change them and the web and timeline update. These are the things you can *actually control*: items and objectives."},
    {"doc": "route", "t": "head:You", "tag": "YOU", "say": "Your own games on this champion next to Plat Two and top players. It's proof of what works *for you*, not just in theory. Look where you die, then watch those replays."},
    {"doc": "route", "t": "head:Map", "tag": "MAP", "say": "The matchup on the map: where you meet their jungler, ward spots, first clears and deaths. Use it to plan your first clear around *where he'll be*."},
    {"doc": "route", "t": "head:Game review", "tag": "GAMES", "say": "Newest game first. Each cell is one minute of gold against their jungler: *green ahead, red behind*. Find the minute it turned red; that's the moment to review."},
    {"doc": "route", "t": "head:Your trend", "tag": "TREND", "say": "Your games on this champion over time, as a five-game average. It tells you if you're actually *getting better* at it, or just playing it more."}
  ],
  "playbooks": [
    {"doc": "route", "t": "head:Yi vs", "tag": "PLAYBOOK", "say": "A playbook for one enemy jungler. Junglers are *creatures of habit*, and this shows his usual path from his past games. Learn where he starts, and you know where he'll be at three minutes before you ever see him."}
  ],
  "jg-tracking": [
    {"doc": "route", "t": "head:If you see him here", "tag": "TRACKER", "say": "Where he's likely to be, read from his past games. It only makes a call with five or more games and one direction that keeps coming up. Use it to *guess his side* before he shows, so you never walk into him and your laners don't get surprised."},
    {"doc": "route", "t": "head:Right now", "tag": "RIGHT NOW", "say": "His most likely spots this minute, and the gank risk. When risk is *rising*, ping your laners. Every gank you stop is a death they don't give, and deaths are what flip games."},
    {"doc": "route", "t": "head:Where he ganks before 15:00", "tag": "GANKS", "say": "Which lanes he ganks before fifteen and how often it works. The bar is how often he goes there, the color how often it works. Ward that side, or be there to *counter-gank*."},
    {"doc": "route", "t": "all:.tile", "tag": "RULE", "say": "One rule for playing him. First what he wants, then *what you do* about it. Take away what he wants and his game plan falls apart."}
  ],
  "game-review": [
    {"doc": "route", "t": "all:.mo", "tag": "MOMENT", "say": "One of the three biggest swings in your win chance. Micro: your HP and level. Macro: what you were doing. And their view. These three moments are *where the game was decided*, so that's where your review time goes."},
    {"doc": "route", "t": "#cDodge", "tag": "DODGING", "say": "How many skillshots you dodged, against elite Yi. Every dodge is a fight you *stay in*. It fills in after the next Riot data pull."},
    {"doc": "route", "t": "#cScale", "tag": "SCALING", "say": "Your gold, minute by minute, against the *elite Yi path*. Above the dashed line you are ahead of where the best Yis are, below it you are behind. Every marker is a turning point. Tap one and I tell you what the gap did after it. Deaths that drop the line are the ones to fix *first*."},
    {"doc": "route", "t": "#cEcon", "tag": "GOLD CS XP", "say": "Gold, CS and XP at ten and fifteen next to elite Yi, and when you hit six. *Small gaps at ten turn into big ones at twenty*, because gold buys items and items win fights."},
    {"doc": "route", "t": "#cDeaths", "tag": "DEATHS", "say": "Your deaths before fifteen, with times. Your rule is *three or fewer* all game. An early death hands them gold and a free objective: the fastest way to flip the win chance."},
    {"t": "head:Win chance", "tag": "WIN CHANCE", "say": "Your team's win chance, minute by minute. It comes from about twelve hundred games: each minute it compares gold, levels, kills, towers and objectives, and asks how often teams in that spot *won*. When it says eighty-five, those teams won about eighty-four. It's odds, not fate: the dips show where the game slipped."},
    {"t": "head:Habits", "tag": "HABITS", "say": "Your habits, last ten games against the twenty before. *Locked in* means it's sticking, climbing means it's improving, slipping means it's fading. Habits are what win games over a season, not single plays."},
    {"t": "head:Pro stats", "tag": "PRO STATS", "say": "The numbers pros and coaches look at, next to elite Yi: leads at fifteen, kill participation, damage, deaths. They show *how* you won or lost, not just that you did. The biggest gap is the next thing to work on."},
    {"t": "head:Pings", "tag": "PINGS", "say": "Your pings, against your own winning games and elite Yi. Pings are how *four other people* know what you know: where their jungler is, when drake is coming. More info for your team means fewer surprise fights."}
  ],
  "pathing-review": [
    {"doc": "route", "t": "head:You vs Elite Yi", "tag": "YOU VS ELITE", "say": "Your jungle CS, gold and level at three, five, eight and ten, next to elite Yi. Fall behind at three and you're late to the first scuttle and the *first drake*. Your first clear sets the tempo for the whole early game."},
    {"doc": "route", "t": "head:Enemy jungler", "tag": "THEIR JUNGLER", "say": "How on-script their jungler was, minute by minute: how often he was where his past games said. High means *predictable*, and predictable junglers are the ones you can invade and counter-gank."},
    {"doc": "route", "t": "head:Ward timer check", "tag": "WARD TIMER", "say": "Each ward the timer would have told you to place, its odds, and whether it would have *caught him*. A ward at the right minute shows his path, and knowing his path is how you take objectives safely."}
  ],
  "highlights": [
    {"doc": "route", "t": "head:Your Highlights", "tag": "HIGHLIGHTS", "say": "Your best plays, biggest first, with my narration. Rewatch what went *right* too: it shows what your winning games look like, so you can do it on purpose."}
  ],
  "training": [
    {"doc": "route", "t": "head:Custom game vs skillshot bots", "tag": "BOT DODGING", "say": "How to set up bots that throw skillshots, so you dodge real animations and hitboxes. Dodging keeps you *alive* in fights, and alive is your win condition."},
    {"doc": "route", "t": "head:With a friend", "tag": "WITH A FRIEND", "say": "The best dodge practice there is. A friend fakes casts and aims where you're walking. *Humans bait, bots don't*, so this is the closest thing to a real fight."}
  ],
  "mechanics": [
    {"doc": "route", "t": "head:YI HIDDEN MECHANICS LAB", "tag": "LAB", "say": "Your Practice Tool test sheet. Do the inputs, record a clip, send it back, and each test gets *graded*. Every confirmed test is a trick you can trust in a real fight."},
    {"doc": "route", "t": "all:.card", "tag": "TEST", "say": "One mechanic: what's claimed, what to set up, the steps, and what you should see. A *star* means it changes how you play, so test those first."}
  ],
  "invade-protocol": [
    {"doc": "route", "t": "head:Outranks everything below", "tag": "RULE ZERO", "say": "The rule above all the others: never be in their jungle when the first objective is coming. *Take it, then invade.* Your first-drake record is why: drake first is how you win most of your games."},
    {"doc": "route", "t": "head:Go / No-go", "tag": "GO / NO-GO", "say": "Three yes-or-no checks while your last camp dies. *Three yes, go.* Anything else, keep farming. A bad invade is a death, and deaths are your losing condition."},
    {"doc": "route", "t": "head:On the way in", "tag": "WAY IN", "say": "Two things to do *before* you commit, not after. They're how you see their jungler coming before he sees you."},
    {"doc": "route", "t": "head:Inside", "tag": "INSIDE", "say": "Once you're in: back camps, out inside about *sixty seconds*. Every camp you steal is gold he doesn't get, but staying long is how invades turn into deaths."},
    {"doc": "route", "t": ".abort", "tag": "ABORT", "say": "Turn around if any of these are true. Each one shows how often you *survived* it. Low number, don't do it."}
  ],
  "wall": [
    {"doc": "route", "t": "head:the wall", "tag": "THE WALL", "say": "Every tag I've sprayed on your last-game card. *Orange* is the goal you missed worst, green one you hit. It's your history on one wall, so you can watch habits change."}
  ]
};
window.WJ_NOTES = {
  // ---------- Game review ----------
  g07: [['What it measures', "Your team's chance to win at every minute of this game, as a line."],
        ['Where it comes from', 'A model trained on 1,192 ranked games. Each minute it looks at the whole game state (gold, XP, kills, towers, dragons) and turns it into one number. It never saw this game while learning, so it is grading it fresh. It gets about 71% of games right at 10-15 minutes and 75% at 15-20.'],
        ['Why it matters', 'Gold alone lies: 1k gold at 8 minutes is huge, 1k at 35 is nothing. Win chance puts every resource in one unit, so you can see which minute actually moved the game. Think of it like a weather forecast that updates every minute.'],
        ['The trap', "A forecast is not fate. 70% still loses 3 games in 10. Don't read one dip as \"I threw\"; read the biggest drops."],
        ['What to do', 'Start the review at the red dashed line (where the plan broke) and at the three numbered swings. Ignore the flat parts.']],
  g08: [['What it measures', 'The three minutes where your win chance moved the most, each broken down the way coaches do it.'],
        ['Where it comes from', 'The biggest one-minute changes on the win-chance line. For each one: micro (your HP, level), macro (where you were and what you were doing), the enemy view (where their jungler was), and what happened in the next 28 seconds.'],
        ['Why it matters', "Reviewing a whole game takes forever and you learn nothing. Three moments is a review you'll actually do. Swings are where the game was decided, so that's where the lessons are."],
        ['The trap', 'The root cause is a rule-based guess, not a fact. A good outcome can come from a bad decision (they misplayed) and the other way round.'],
        ['What to do', 'Check each one in the replay, tag how it felt (tilted, confused, fine) and make ONE of them your takeaway.']],
  g09: [['What it measures', 'For each item you finished: how much your team\'s win chance moved in the 3 minutes after.'],
        ['Where it comes from', "Win probability added (WPA), the same idea xPetu uses: win chance 3 minutes after the item minus win chance when it finished. The Yi average comes from 441 Yi games and 1,842 finished items."],
        ['Why it matters', "Win rate lies about items. Guardian Angel wins 77% of the games it's bought in, but its WPA is about -0.6: it gets bought when you're already winning. WPA compares like to like: the same game, just before and just after."],
        ['The trap', 'One game is noisy: a teamfight right after you finish an item swings it by itself. Trust the Yi average column more than this game\'s number.'],
        ['What to do', "If an item keeps showing negative across your games while the Yi average is positive, it's how or when you buy it, not the item."]],
  g10: [['What it measures', "Analyst stats for this game next to the median elite Master Yi."],
        ['Where it comes from', 'Elite median from 198 high-rank Yi games: gold lead at 15 over their jungler +542, kill participation 57%, damage share 24%, about 2 isolated deaths and 1 death to their jungler.'],
        ['Why it matters', 'These are the numbers pro analysts read first because they track winning without depending on the final score.'],
        ['The trap', "A median is a typical game, not a target for every game. A low KP game where you farmed into a 2-item spike can be correct."],
        ['What to do', 'Look for the same red stat game after game. That repeat is the habit to fix.']],
  g11: [['What it measures', 'How you communicate with pings, next to your wins and to elite Yi players.'],
        ['Where it comes from', "Riot's ping counts per game. Elite Yi players average about 54 'on my way' and 23 'enemy missing' pings a game."],
        ['Why it matters', "Your team plays better with information. 'On my way' gets laners to hold the wave for your gank; 'enemy missing' saves them from the roam."],
        ['The trap', 'Spam is not information. Ping what changes a decision.'],
        ['What to do', "One habit: every time you see their jungler or he goes missing, one ping. That alone closes most of the gap."]],
  // ---------- Item impact page (by explain tag) ----------
  'READ FIRST': [['The idea', 'Win rate answers "do games with this item win?" WPA answers "did this item make the game better?" Only the second one helps you decide what to buy.'],
                 ['Analogy', 'Umbrellas show up on rainy days. Counting umbrellas tells you about the weather, not about umbrellas. Late items show up in winning games the same way.'],
                 ['Rule', 'Compare like to like: the same game, just before vs just after the item.']],
  'YI ITEMS': [['How to read a row', 'WPA is the average win-chance change. The ± is the 95% range: if it crosses zero, we can\'t tell yet if the item helps.'],
               ['Swing', "How much the item's effect varies game to game. A high swing is an item that wins some games and throws others: a skill item."],
               ['What to do', 'Prefer items with a positive WPA and a narrow range. Ignore rows with few buys.']],
  'VS THEIR TEAM': [['What it adds', "The same score split by enemy team type, because what's best depends on what you're hitting."],
                    ['Example', 'Into tanky teams Collector comes out around +2.9% while Kraken is around -2.3%. Same Yi, different job.'],
                    ['What to do', 'Look at their comp at the first back and pick the second item from this table.']],
  // ---------- Profile ----------
  'WIN RULE': [['What it measures', 'Your record when you do this one thing, and when you don\'t.'],
               ['Where it comes from', 'Your own ranked jungle games. First drake: 38-15 when you take it, 15-25 when they do.'],
               ['The trap', "It's a correlation. Winning teams take drakes more easily, so some of the gap is the game already going well. That's why it's a rule to aim for, not a guarantee."],
               ['What to do', 'Plan your clear around the timing (be bot side by 5:30) and never be the death that gives it away.']],
  'STAT': [['How to read it', 'Your number against Plat II Yi players and the top Yi one-tricks, on the same stat. Further right on the bar is better.'],
           ['Why these two groups', "Plat II is where you are, one-tricks are where you're going. Beating one but not the other tells you exactly what's left."],
           ['What to do', 'Red tags first: those are the stats where even your own rank is ahead of you.']],
  'GOAL': [['How it works', 'Your baseline is frozen from 20 games (Dec 4). Each goal compares your last 10 games to it.'],
           ['The trap', "10 games is a small sample: one game moves a percentage by 10 points. Look for a trend over a few refreshes, not one jump."],
           ['What to do', 'Pick one goal per week. Green means keep doing it; the habit is locked in after it holds.']],
  'DEATH MAP': [['What it measures', 'Every death you have on record, placed where it happened, filterable by champion and by how you died.'],
                ['Why it matters', 'Deaths cluster. A cluster in the same spot at the same minutes is a habit (a path you always take, a ward you never place), and habits can be fixed.'],
                ['What to do', 'Find the densest cluster, then run "run down my deaths" to see the window and the pattern.']],
  'CHAMP POOL': [['How it is scored', 'Your results on each champion, pulled toward 50% based on how many games you have, so 2 lucky games can\'t beat 20 solid ones.'],
                 ['Why the pull', "Small samples lie. A coin that lands heads twice isn't a magic coin."],
                 ['What to do', 'Your backup pick is the top score that is NOT Yi, for when Yi is banned or countered.']]
};

/* NOTES, part 2: every other box */
Object.assign(window.WJ_NOTES, {
  g01: [['What it is', 'Your recent ranked jungle games, newest first. Pick one and every card below rebuilds for that game.'],
        ['Why compare to elite', 'Each card puts your number next to elite Master Yi players on the same champion, so the gap is about play, not champion.'],
        ['What to do', 'Review the game you lost most recently first: the lesson is still fresh.']],
  g12: [['What it is', 'A five-minute timer for your review.'],
        ['Why', 'Long reviews feel productive but you remember one thing at best. One lesson per game, then play: that sticks.'],
        ['What to do', 'Start it, find the biggest swing, pick one takeaway, stop when it rings.']],
  g02: [['What it is', 'The biggest gaps between this game and elite Yi players, sorted, plus what went right.'],
        ['Colors', 'Red is a big gap, orange is worth fixing. Green is a strength to keep.'],
        ['The trap', 'One game can be an outlier. A finding that shows up game after game is the real habit.']],
  g03: [['What it is', 'Every level-up in order: which ability you put the point in.'],
        ['Why it matters', 'Missing R when it is ready means fighting at level 6, 11 or 16 without your power spike.'],
        ['What to do', 'Red boxes are skipped R. Make leveling R a reflex the second it lights up.']],
  g04: [['What it is', 'How often you pressed each ability per minute, next to the elite median (gold line).'],
        ['Why it matters', 'Yi lives on Q resets and uptime. An ability you sit on is damage you never dealt.'],
        ['The trap', 'More is not always better: a Q into nothing is a wasted dodge. Compare in fights, not in farming.']],
  g05: [['What it is', 'Your items in buy order with the minute each one finished.'],
        ['Compared to', 'What the draft check would have told you to build into their team.'],
        ['What to do', 'If you built the default into a comp that called for a swap, that is a free fix for next time.']],
  g06: [['What it is', 'Wuju walks you through this whole game himself.'],
        ['When to use it', 'When you want the story of the game instead of reading cards.']],
  'MOMENT': [['How to read one', 'Top: the minute and how much win chance moved. Then micro (HP, level), macro (where you were, what you did), enemy view (where their jungler was), and the next 28 seconds.'],
             ['The trap', 'The root cause is a rule-based guess. Check it in the replay before you believe it.'],
             ['What to do', 'Tag how it felt. Feelings are how coaches pick which moment to review first.']],
  'DODGING': [['What it is', 'How many skillshots you dodged next to elite Yi players.'],
              ['Status', 'It fills in after the next Riot data pull.']],
  'GOLD CS XP': [['What it is', 'Gold, CS and XP at 10 and 15 minutes next to elite Yi, and the minute you hit level 6.'],
                 ['Why it matters', 'Small gaps at 10 compound: a few camps behind at 10 is an item behind at 20.'],
                 ['What to do', 'If CS is the gap, fix your clear path; if XP is the gap, look at deaths and time spent walking.']],
  'DEATHS': [['What it is', 'Every death before 15 minutes with its time.'],
             ['Why it matters', 'Your own games: 82% wins with 0-3 deaths, 39% at 6 or more.'],
             ['What to do', 'Open the death map on Home and check whether these happened in the same place as usual.']],
  h03: [['What it is', 'The two rules that decide most of your games, and the record when you do both.'],
        ['Where it comes from', 'Your 93 ranked jungle games: games with both rules held went 14-0.'],
        ['The trap', '14-0 is a small sample and winning games make both rules easier. Treat it as a plan, not a promise.']],
  h04: [['What it is', 'Eight numbers, each comparing you to Plat II Yi players and top Yi one-tricks.'],
        ['How to read it', 'The big number is you; the bar shows where you sit between the two groups.'],
        ['What to do', 'Red tags first.']],
  h05: [['What it measures', 'Things that happen in a game, ranked by how much they change your win rate.'],
        ['How to read a tile', 'Big number: your win rate when you get it. Small line: your win rate when the enemy gets it instead. The gap is the size of the swing.'],
        ['The trap', 'Winning teams get more of everything, so part of every gap is the game already going well.'],
        ['What to do', 'Play for the top tile first.']],
  h06: [['What it is', 'Goals set from a frozen baseline of 20 games (Dec 4), tracked over your last 10.'],
        ['The trap', '10 games is small: one game moves a rate by 10 points.'],
        ['What to do', 'Watch the trend over several refreshes, not one jump.']],
  'ACCOUNT': [['What it is', 'Rank, LP and season record for the account the hub is reading.'],
              ['What to do', 'Check it between sessions, not between games. Results follow habits.']],
  'YOU VS OTPS': [['What it is', 'You next to Challenger one-tricks on the selected champion, stat by stat.'],
                  ['What to do', 'Find the single biggest gap. That is the habit to copy first.']],
  'FIX FIRST': [['What it is', 'The one situation that costs you the most games, with your win rate when it happens and when it does not.'],
                ['Why first', 'Fixing the biggest leak beats polishing ten small ones.']],
  'CONTROLS': [['What it is', 'Your keybinds and camera keys.'],
               ['Why it is here', 'So advice like "check your laners" matches the keys you actually press.']],
  'YOUR CHAMPS': [['What it is', 'Every champion you have jungled, with its job in your pool.'],
                  ['What to do', 'Click one to load your stats on it.']],
  'RUNES': [['What it is', 'The rune page for the loaded build.'],
            ['Why it changes', 'Each build calls for a keystone; the names show which build uses which.']],
  'KIT': [['What it is', "Yi's abilities; click one to see the items that change it."],
          ['Why it matters', 'Items are only as good as how they interact with Q resets, Double Strike and R.']],
  'WHICH BUILD': [['What it is', 'Enemy team shapes mapped to the build that answers them.'],
                  ['What to do', 'Match their team in loading, load the build, done.']],
  'BUILD ORDER': [['What it is', 'Your six slots in buy order; saved builds feed the draft check.'],
                  ['What to do', 'Keep one default and one swap per enemy type. Fewer choices in game.']],
  'CLEAR TRICKS': [['What it is', 'Clear tricks from xPetu, not yet tested on your account.'],
                   ['What to do', 'Test one in the Practice Tool, mark it, and only then use it in ranked.']],
  'EFFECTS': [['What it is', 'Which effects trigger twice with Double Strike and which only once, grouped by trigger type.'],
              ['Why it matters', 'It decides which items scale with your passive.']],
  'PATCH': [['What it is', "Item changes in recent patches from Riot's item data."],
            ['The trap', 'Numbers above may mix games from before and after a change.']],
  'ALL JUNGLERS': [['What it is', 'Every jungler\'s finished items with 30+ buys, scored the same way.'],
                   ['What to do', 'Look for items that score well for others and that Yi players skip.']],
  'GAME PLAN': [['What it is', 'A loading-screen summary of the matchup: build, rules, power windows, ward spots.'],
                ['What to do', 'Read it once in loading. Do not study it mid-game.']],
  'WEB': [['What it is', 'Who beats who among junglers, and how gold and objectives shift it.'],
          ['What to do', 'Change the conditions to see when your matchup flips.']],
  'TIMELINE': [['What it is', 'Minute by minute strength, you against the opponent.'],
               ['What to do', 'Fight in your windows, farm through theirs.']],
  'LEVERS': [['What it is', 'The conditions that swing the matchup.'],
             ['What to do', 'Change one at a time and watch the web and timeline.']],
  'YOU': [['What it is', 'Your games on this champion next to Plat II and top players.'],
          ['What to do', 'Watch the replay of your worst game here first.']],
  'MAP': [['What it is', 'Where this matchup happens on the map: meetings, wards, clears, deaths.'],
          ['What to do', 'Compare your dots to Plat II: different spots are different habits.']],
  'GAMES': [['What it is', 'Each row a game, each cell a minute of gold against their jungler.'],
            ['What to do', 'Find the minute your rows turn red. That is where the matchup is lost.']],
  'TREND': [['What it is', 'A 5-game rolling average of your games on this champion.'],
            ['The trap', 'With few games a single result moves the line a lot.']],
  'PLAYBOOK': [['What it is', 'A plan against one enemy jungler: his usual paths and your answer to each.'],
               ['What to do', 'Load his playbook in champ select when you see him.']],
  'TRACKER': [['What it is', 'Where this jungler tends to be, from his past games.'],
              ['Why it works', 'Junglers repeat routes. Predicting him is reading habits, not guessing.']],
  'RIGHT NOW': [['What it is', 'His most likely spots at this minute and the gank risk.'],
                ['What to do', 'When risk rises, ping your laners before he shows up.']],
  'GANKS': [['What it is', 'Which lanes he ganks before 15:00 and how often it works.'],
            ['What to do', 'Ward and cover the lane he goes to most.']],
  'RULE': [['What it is', 'One rule against this jungler: what he wants, then what you do about it.']],
  'YOU VS ELITE': [['What it is', 'Your jungle CS, gold and level at 3, 5, 8 and 10 minutes next to elite Yi.'],
                   ['Why it matters', 'Early gaps stack. A slow first clear shows up again at 10.']],
  'THEIR JUNGLER': [['What it is', 'How predictable their jungler was each minute: how often he was in the same spot in his past games.'],
                    ['What to do', 'High means trackable: ward or invade on his timer.']],
  'WARD TIMER': [['What it is', 'Each ward the timer suggested, its odds, and whether it would have caught him.'],
                 ['Track record', 'On your recent games the picks would have seen him 69% of the time, close to the 64% it predicted.']],
  'HIGHLIGHTS': [['What it is', 'Your best plays from the match data, narrated.'],
                 ['Why it is here', 'Knowing what you do well is half of improving.']],
  'BOT DODGING': [['What it is', 'A setup for practising dodges against bots that throw skillshots.']],
  'WITH A FRIEND': [['What it is', 'The best dodge practice: a person fakes casts and aims where you walk.']],
  'LAB': [['What it is', 'Practice Tool tests for hidden Yi mechanics, graded from your clips.'],
          ['Why', 'Knowing exactly how your kit works turns guesses into plays.']],
  'TEST': [['How to read it', 'Claim, setup, exact steps, and what you should see. A star means it matters in your games.']],
  'RULE ZERO': [['What it is', 'Never be in their jungle when the first objective is coming. Take it, then invade.']],
  'GO / NO-GO': [['What it is', 'Three checks run while your last camp dies. Three yes: go.']],
  'WAY IN': [['What it is', 'Two things to do before you commit to an invade.']],
  'INSIDE': [['What it is', 'Back camps first, out within about sixty seconds.']],
  'ABORT': [['What it is', 'Conditions where you turn around, each with how often you survived it.']],
  'THE WALL': [['What it is', 'Every tag Wuju sprayed on your last-game card: orange is the worst miss, green a goal you hit.']]
});
