/* =============================================================================
   Project:      digital me > Shadow LoL coach app > Yi Hub
   File:         yi-hub\pages\run\tour_steps.js
   Made by:      Shadow (Claude), for TJ
   Last edited:  2026-12-06 by Shadow (+ 'how-to-win': how the whole hub works together)
   What it does: The script for Wuju's presenter tours (run by tour.js).
                 One chapter per hub page; each step = what to frame, what he
                 says, what he does. Voice: pages/run/tour/<id>.mp3.
   Step fields:  id      voice file name           say    the line (*word* = gold)
                 t       target: CSS selector or "text:<words>" (+"|upN" = parent)
                 doc     'top' (the hub) or 'route' (the page inside the hub frame)
                 tag     label on the spotlight    loop   move while talking (point)
                 move    one-shot move instead     pre/after  move before/after the line
                 demo    pointer actions [{hover}|{click}|{set:[sel,v]}|{wait}]
                 demoAt  seconds into the line     undo   actions that put the page back
                 spray   word sprayed in a circle  arrow  1 = sprayed arrow to the target
                 at      timed beats [{t, knock, move, spray, arrow, demo}]
   ============================================================================= */
window.WJ_TOURS = {
  'how-to-win': { title: 'How it all wins', route: 'profile', steps: [
    {"id": "hw01", "say": "Here's how all of this fits together. One goal: more games where you take *first drake* and die *three times or less*. Everything in this hub feeds those two rules.", "move": "wave"},
    {"id": "hw02", "say": "Start here. These two rules come from your own games. With both, you're *fourteen and zero*. So the whole plan is simple: make these two things happen more often.", "t": ".wc", "tag": "WIN CONDITION", "block": "start"},
    {"id": "hw03", "say": "Before the game: Draft check gives you the build and fight rules for their team. Then JG tracking and the playbook tell you where their jungler will *probably* be at three minutes."},
    {"id": "hw04", "say": "How can we guess that? Junglers are creatures of habit. We map where that champion usually is at that minute, from every game of his in your data. It's not mind reading, it's *odds*, and odds are enough to pick the safe side."},
    {"id": "hw05", "say": "In the game: clear fast and track him. If he's on the far side, take scuttle and set up drake. If he's close, farm and ping. That's how you get rule one."},
    {"id": "hw06", "say": "Rule two is staying alive. The death map shows where you die, the invade protocol says when *not* to go in, and the ward timer says where to look. Fewer deaths means fewer free objectives for them.", "t": "#dmBox", "tag": "DEATH MAP", "block": "start"},
    {"id": "hw07", "say": "After the game: Game review finds the three moments where your win chance swung most. That's your homework, not the whole game."},
    {"id": "hw08", "say": "How do we know who's winning? The win-chance model learned from about twelve hundred games. Each minute it compares gold, levels, kills, towers and objectives, and asks: when games looked like this, how often did this team win? When it says *eighty-five*, those teams really won about eighty-four."},
    {"id": "hw09", "say": "Early leads snowball. Gold buys items, items win fights, fights win objectives, objectives give more gold. That's why the early game is so predictable. But it's odds, not fate: about *three calls in ten* still flip."},
    {"id": "hw10", "say": "Your goals track whether the habits stick. Last ten games past the target, it goes *green*. That's the loop: plan, play, review, practice, repeat.", "t": "#impBox", "tag": "GOALS", "block": "start"},
    {"id": "hw11", "say": "Run that loop and the rank card at the top moves. That's the whole hub. Now go get your *first drake*.", "move": "thumbs"}
  ] },
  _order: ['how-to-win', 'profile', 'draft', 'call-sheet', 'build-lab', 'item-impact', 'matchup-lab', 'playbooks', 'jg-tracking', 'game-review', 'pathing-review', 'highlights', 'training', 'mechanics', 'invade-protocol', 'wall'],

  profile: { title: 'Home', steps: [
    { id: 'h01', move: 'wave', say: "Yo. I'm Wuju. Forget the boring tour. I'm gonna show you how to actually *use* this thing." },
    { id: 'h02', move: 'knock', at: [{ t: 1.75, knock: 3, gap: 480 }], say: "And this glass between us? Doesn't stop me. Everything I point at, you can click. Arrows at the bottom if you wanna skip ahead." },
    { id: 'h03', t: '.wc', tag: 'WIN CONDITION', spray: 'READ IT', sprayAt: 2600,
      say: "Your win condition. Two rules: take *first drake*, keep it to *three deaths or less*. Do both and you basically don't lose. Glance at it before every game." },
    { id: 'h04', t: '#sgGrid', tag: 'SIGNATURE STATS', block: 'start',
      say: "Signature stats. Each card is one number. The big one is you. The tag says where you stand: *one-trick level*, above Plat Two, or below. Hunt the red tags first." },
    { id: 'h05', t: '#wwTiles', tag: 'WHAT WINS',
      say: "What wins your games. Each tile is one thing that happens in a game. The big number is your win rate when *you* get it. The small line under it is your win rate when the enemy gets it instead. The bigger the gap between those two, the more that one thing *decides your game*. So the top tile is the one you play for first." },
    { id: 'h06', t: '#impBox', tag: 'IMPROVEMENT TRACKER', block: 'start',
      say: "The improvement tracker. Goals frozen from your last twenty games. *Green* means on target. Below that: your last game, goal by goal." },
    { id: 'h07', t: '.wj-pill', tag: 'LAST GAME CHECK', arrow: 1, loop: 'pointup', demo: [{ hover: '.wj-pill', hold: 1200 }],
      say: "And this button? That's me. Click it after a game and I'll sit on the card and grade you. With *spray paint*." },
    { id: 'h08', t: '#dmBox .dm-h', tag: 'DEATH MAP', block: 'start',
      say: "The death map. Every death before fifteen minutes. It opens on your *first clear*, zero to four, because that's where your games start going sideways." },
    { id: 'h09', t: '.dm-sl', tag: 'TIME WINDOW', demo: [{ click: '.dm-pre button[data-a="4"]', hold: 1600 }, { click: '.dm-pre button[data-a="0"][data-b="4"]' }], demoAt: 2.2,
      say: "These pick the time window. Watch: first ganks... and back to first clear. Or drag the slider for any range you want." },
    { id: 'h10', t: '.dm-kk', tag: 'LAYERS',
      say: "These are your layers. *Caught*, *ran into them*, *lost a fight*. The eye is where you probably got spotted. Fog shows what they could see." },
    { id: 'h11', t: '.dm-leg', tag: 'THE KEY', loop: 'pointup',
      say: "Forget what a color means? The key's right here. No guessing." },
    { id: 'h12', t: '.dm-m', tag: 'HOVER + PIN', max: 1.1, demo: [{ hover: '.dm-d', hold: 2200 }], demoAt: 1.4,
      say: "Now the fun part. *Hover* any dot and it replays that fight. *Click* it to pin it, so you can read the whole breakdown." },
    { id: 'h12b', t: '#dmBox .wj-dr', tag: 'DEATH RUNDOWN', arrow: 1,
      say: "Too many dots? Hit *run down my deaths* and I'll go through all of it, window by window, with the replays." },
    { id: 'h13', t: '#ppBox', tag: 'POOL PICK',
      say: "Champion pool pick. Two champs for your next twenty games. Fewer champs, faster habits. That's it." },
    { id: 'h14', t: '.ch-rad', tag: 'YOUR CHAMPIONS', demo: [{ click: 'section.ch .cb:nth-child(2)', hold: 900 }], demoAt: 1.8,
      say: "Your champions. Click one. The purple shape is *you*. The dashed ring is *Challenger* on that champ. Further out is better. Red dots? That's where you're behind." },
    { id: 'h15', t: '.otk', tag: 'ONE-TRICKS', demo: [{ click: '.otb', hold: 2200 }, { click: '.otb' }], demoAt: 2.4,
      say: "Wanna stack yourself against a top one-trick? Tick a name. Their shape shows up. Tick it again, gone. One at a time, or it turns into spaghetti." },
    { id: 'h16', t: 'text:Fix first|up1', tag: 'FIX FIRST', spray: 'EVERY GAME', sprayAt: 1800,
      say: "Fix first. The one thing to fix right now. Ten seconds. Before every single queue." },
    { id: 'h17', t: 'text:Rules & timings|up2', tag: 'RULES & TIMINGS',
      say: "Rules and timings. Your cheat sheet for the stuff you forget mid-game." },
    { id: 'h18', move: 'remote', say: "That's home. Every page has a tour button, and I show up. Or hit *full hub tour* and I'll drag you through all of it." } ] },

  draft: { title: 'Draft check', steps: [
    { id: 'd01', t: '#liveBtn', tag: 'LOAD LIVE GAME', arrow: 1, demo: [{ hover: '#liveBtn', hold: 1000 }],
      say: "Draft check. In champ select, hit *load live game*. It grabs both teams by itself." },
    { id: 'd02', t: '#slots', tag: 'THEIR TEAM',
      say: "No live game yet? Type their picks in here as they lock. Your team goes on the left." },
    { id: 'd03', t: '#out', tag: 'YOUR GAME PLAN', block: 'start', demo: [{ click: '#ex', hold: 1500 }], demoAt: 1, undo: [{ click: '#clr' }],
      say: "Watch, I'll load an example. Down here you get the *build*, the *runes*, and the *calls* for that exact comp. Read the calls in loading screen." },
    { id: 'd04', t: '#syn', tag: 'SYNERGY',
      say: "The synergy tabs on the sides score both teams. Click one to see why." } ] },

  'item-impact': { title: 'Item impact', frame: true, steps: [
    { id: 'ii01', doc: 'route', t: '#big', tag: 'ITEM IMPACT', block: 'start',
      say: "Item impact. Not win rate. How much your team's win chance moves in the three minutes after an item finishes. Same idea xPetu uses." },
    { id: 'ii02', doc: 'route', t: '#how', tag: 'WHY NOT WIN RATE',
      say: "Win rate lies. Guardian Angel wins a ton because you finish it in games you already won. Its real impact is about zero." },
    { id: 'ii03', doc: 'route', t: '#tbl', tag: 'YI ITEMS', block: 'start',
      say: "Every Yi item. Bar is the range. If it crosses the middle, the data can't call it yet. Use the tabs for first, second, third item and boots." },
    { id: 'ii04', doc: 'route', t: '#ctbl', tag: 'INTO THEIR TEAM',
      say: "Split by their team. Into tanks, Collector and Rageblade score better than Kraken first, so far. Check their team before you buy." },
    { id: 'ii05', doc: 'route', t: '#pw', tag: 'PATCH CHANGES',
      say: "And what changed in the last few patches. Pros lose games by missing a nerf. You won't." } ] },
  'build-lab': { title: 'Build Lab', frame: true, steps: [
    { id: 'b01', doc: 'route', t: '#runes', tag: 'RUNES',
      say: "Build Lab. Up top, your rune pages. *Hail of Blades* is your default. Hit edit to change one." },
    { id: 'b02', doc: 'route', t: '#kit', tag: 'ITEMS × YI', block: 'start',
      say: "How items work with Yi's kit. See the *video* buttons? That's proof it works. Not vibes." },
    { id: 'b03', doc: 'route', t: '#whichb', tag: 'WHICH BUILD', spray: 'FAST WAY', sprayAt: 1500,
      say: "The fast way: *which build*. Find their team type, hit *load build*. Items and runes, done." },
    { id: 'b04', doc: 'route', t: 'text:Build order · 1 → 6|up1', tag: 'BUILD ORDER', block: 'start',
      say: "Then the build order, one to six, and when to swap." } ] },

  'matchup-lab': { title: 'Matchup Lab', frame: true, steps: [
    { id: 'm01', doc: 'route', t: '#pick', tag: 'PICK THE MATCHUP', arrow: 1,
      say: "Matchup Lab. Pick their jungler right here." },
    { id: 'm02', doc: 'route', t: '#topbar', tag: 'FOUR VIEWS',
      say: "Plan, web, timeline, levers. *Plan* is the one you read in loading screen." },
    { id: 'm03', doc: 'route', t: '#web', tag: 'MATCHUP WEB', max: 1,
      say: "The web shows who beats who. Click a champ on the left and it lights up their matchups." } ] },

  playbooks: { title: 'Playbooks', frame: true, steps: [
    { id: 'p01', doc: 'route', t: '#oppSel', tag: 'ENEMY JUNGLER', arrow: 1,
      say: "Playbooks. One for every enemy jungler. Pick him here." },
    { id: 'p02', doc: 'route', t: '#qcWrap', tag: 'QUICK READ',
      say: "The *quick read*. Ten seconds in loading screen. Who's stronger early and where he starts." },
    { id: 'p03', doc: 'route', t: '#tabs', tag: 'PHASES', demo: [{ doc: 'route' }, { click: '#tabs button:nth-child(2)', hold: 1800 }, { click: '#tabs button:nth-child(1)' }], demoAt: 2,
      say: "Then the phases. Opening, scuttle, ganks. Click one, and the map shows his plan and yours." },
    { id: 'p04', doc: 'route', t: 'text:Deep wards (you)', tag: 'DEEP WARDS',
      say: "And *deep wards* shows where you ward to catch him walking in." } ] },

  'jg-tracking': { title: 'JG tracking', frame: true, steps: [
    { id: 'j01', doc: 'route', t: '#sel', tag: 'THEIR JUNGLER',
      say: "JG tracking. Pick their jungler up here." },
    { id: 'j02', doc: 'route', t: '#mapc', tag: 'WHERE HE WALKS', max: 1, demo: [{ doc: 'route' }, { click: '#play', hold: 3000 }, { click: '#play' }], demoAt: 1.2,
      say: "Hit *play*, and watch where he actually walks. Game after game. Click the map to zoom in." },
    { id: 'j03', doc: 'route', t: 'text:Ward timer|up1', tag: 'THREE VIEWS',
      say: "*Pathing* is his routes. *Spots* is where he stands. *Ward timer* tells you when your ward catches him." },
    { id: 'j04', doc: 'route', t: '#lanes', tag: 'HIS GANKS',
      say: "Where he ganks before fifteen. If he lives bot, you ward bot. Simple." } ] },

  'game-review': { title: 'Game review', frame: true, steps: [
    { id: 'g01', doc: 'route', t: '#games', tag: 'PICK A GAME',
      say: "Game review. Every recent ranked game, next to elite players on the same champ. Pick one up here." },
    { id: 'g07', doc: 'route', t: '#cWin', tag: 'WIN CHANCE', spray: 'START HERE', sprayAt: 1800,
      say: "Your team's win chance, minute by minute. The red dashed line is where your plan broke. That's where the review starts. Numbers on the line are the three biggest swings." },
    { id: 'g08', doc: 'route', t: '#cMom', tag: '3 MOMENTS', block: 'start',
      say: "Each swing, broken down like the coaches do it. Micro first, then why you were there, then what the enemy saw. Bottom box: the surface mistake and the likely root. Tag how it felt, and make one of them your takeaway." },
    { id: 'g09', doc: 'route', t: '#cItems', tag: 'ITEM IMPACT', block: 'start',
      say: "Every item you finished, and how much your win chance moved in the three minutes after. One game is noisy, so check the Yi average next to it." },
    { id: 'g10', doc: 'route', t: '#cStats', tag: 'PRO STATS',
      say: "The stats analysts use. Gold, CS and XP lead at fifteen, kill participation, deaths to their jungler. Green beats the elite Yi median, red doesn't." },
    { id: 'g11', doc: 'route', t: '#cPings', tag: 'PINGS',
      say: "Your pings next to elite Yi players. They call on my way and enemy missing way more than you. Talk to your team." },
    { id: 'g12', doc: 'route', t: '#tmr', tag: '5 MINUTES', arrow: 1,
      say: "And this timer. Five minutes, one lesson, then go play. Don't over-review." },
    { id: 'g02', doc: 'route', t: '#gFind', tag: 'FINDINGS',
      say: "My findings, biggest gap on top. Red is a big one, orange is worth fixing." },
    { id: 'g03', doc: 'route', t: '#cSkills', tag: 'SKILL ORDER',
      say: "Every level you took, in order. A red box means you skipped R when it was ready." },
    { id: 'g04', doc: 'route', t: '#cCasts', tag: 'ABILITY USE',
      say: "How often you used each ability, per minute. The gold line is elite. Red bar? You're sitting on that button." },
    { id: 'g05', doc: 'route', t: '#cBuild', tag: 'BUILD',
      say: "Your items and when you finished them, next to what the draft check says for their comp." },
    { id: 'g06', doc: 'route', t: '.wj', tag: 'RUN IT DOWN', arrow: 1,
      say: "Or hit this, and I'll walk you through the game myself." } ] },
  'pathing-review': { title: 'Pathing review', frame: true, steps: [
    { id: 'r01', doc: 'route', t: '#kpis', tag: 'THE SCORE',
      say: "Pathing review. Up top: how often the ward timer would've caught their jungler, and your first clear speed." },
    { id: 'r02', doc: 'route', t: '#games', tag: 'PICK A GAME',
      say: "Pick a game from this list." },
    { id: 'r03', doc: 'route', t: '.mapbox', tag: 'DRAG THE CLOCK', max: 1, demo: [{ doc: 'route' }, { set: ['#min', '4'], hold: 1400 }, { set: ['#min', '10'] }], demoAt: 1.5,
      say: "Drag the slider. *Blue* is you, *red* is him. Green diamonds would've caught him. Grey ones missed." },
    { id: 'r04', doc: 'route', t: '#vs', tag: 'YOU VS ELITE YI', spray: 'FIX', sprayAt: 2400,
      say: "You versus elite Yi at three, five, eight and ten. Red numbers are where you're behind. Fix the first clear first." } ] },

  highlights: { title: 'Highlights', frame: true, steps: [
    { id: 'l01', doc: 'route', t: '#list > :first-child', tag: 'YOUR BEST PLAYS',
      say: "Highlights. Your best plays, best first. Hit play and I'll be in the corner losing my mind on every kill." },
    { id: 'l02', doc: 'route', t: '#cc', tag: 'CAPTIONS', arrow: 1,
      say: "CC turns my lines on." } ] },

  training: { title: 'Training suite', frame: true, steps: [
    { id: 't01', doc: 'route', t: '.grid', tag: 'DRILLS',
      say: "Training suite. Drills for your hands. Pick one, beat your best." },
    { id: 't02', doc: 'route', t: '.plan', tag: '20 MINUTES',
      say: "The twenty-minute session. Do it *before* ranked. Not after you tilt." },
    { id: 't03', doc: 'route', t: '.ext', tag: 'REAL GAME',
      say: "Then take it into a custom game against bots, or with a friend." } ] },

  mechanics: { title: 'Mechanics lab', frame: true, steps: [
    { id: 'k01', doc: 'route', t: '#filters', tag: 'FILTER',
      say: "Hidden mechanics lab. Filter by ability, or show just what's left to test." },
    { id: 'k02', doc: 'route', t: 'text:Double Strike feeds itself|up1', tag: 'ONE TEST',
      say: "Every card is one test. Do the inputs in Practice Tool, record it, send me the clip." },
    { id: 'k03', doc: 'route', t: '.ok', tag: 'GRADE IT', arrow: 1,
      say: "Then I grade it. *Confirmed*, *changed*, or *broken*." },
    { id: 'k04', doc: 'route', t: '#prog', tag: 'PROGRESS',
      say: "The bar up top tracks how many you've proven." } ] },

  'invade-protocol': { title: 'Invade protocol', frame: true, steps: [
    { id: 'i01', doc: 'route', t: 'text:Go / No-go|up1', tag: 'GO / NO-GO',
      say: "Invade protocol. Go down this list *before* you walk in." },
    { id: 'i02', doc: 'route', t: 'text:Abort|up1', tag: 'ABORT', spray: 'NO HEROES', sprayAt: 1400,
      say: "Anything on here happens? You abort. No hero plays." } ] },

  'call-sheet': { title: 'Call sheet', frame: true, steps: [
    { id: 'cs01', doc: 'route', t: '.calls', tag: 'CALL SHEET', move: 'leanin',
      say: "The call sheet. When your game loads, I read *their jungler's* last twenty games and write his clock down for you. Say each call a little before its time, ping it for the people without voice. Then after the game we check how many landed." } ] },
  wall: { title: 'Graffiti wall', frame: true, steps: [
    { id: 'w01', doc: 'route', t: '#tags', tag: 'THE WALL', after: 'thumbs',
      say: "And the wall. Every tag I spray on your last game ends up here. Orange is what you missed, green is what you nailed. Make it greener." } ] }
};
