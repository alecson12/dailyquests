/* Road to Singapore: plan data. Mirrors DailyQuests/PLAN.md. */
const PLAN = (() => {
  const RUN_NOTE = 'Talking pace: slow down or walk if you cannot speak in full sentences. Ankle raises and pogo hops first. Flat ground.';
  const run = (m, t) => ({ k: 'run', title: t || `Easy run ${m} min`, min: m, xp: 30, note: RUN_NOTE });
  const lab = (o, t) => ({ k: 'lab', title: t || 'Krump lab', xp: 30, optional: !!o });
  const cond = (s, o = {}) => ({ k: 'cond', title: `Conditioning: ${s}` + (o.tag ? ` (${o.tag})` : ''), s, xp: 50, ...o });
  const rest = t => ({ k: 'rest', title: t || 'Rest day', xp: 10 });
  const sim = n => ({ k: 'sim', n, title: `Tournament simulation ${n}`, xp: 80, note: 'Film it. Afterwards, note the round where your breathing started to go.' });

  const days = {
    // Week 1: Restart
    '2026-12-03': [run(25), lab(true, 'Krump lab (optional)')],
    '2026-12-04': [cond('S7')],
    '2026-12-05': [lab()],
    '2026-12-06': [rest()],
    // Week 2: Level up, then battle
    '2026-12-07': [cond('S1')],
    '2026-12-08': [run(25), lab()],
    '2026-12-09': [cond('S2')],
    '2026-12-10': [run(20), lab(false, 'Light krump lab')],
    '2026-12-11': [{ k: 'primer', title: 'Primer: warm-up, mobility, easy krump', xp: 20, timer: [3, 40, 60], note: 'Warm-up and mobility from any session, then 3 x 40 s of easy krump. Eat at maintenance today.' }],
    '2026-12-12': [{ k: 'battle', title: 'Battle event (or krump lab if you skip it)', xp: 100, note: 'Afterwards, write down which round your breathing started to fade.' }],
    '2026-12-13': [rest('Battle day 2, or rest')],
    // Week 3: Recovery
    '2026-12-14': [rest('Rest, or a 30-min walk')],
    '2026-12-15': [cond('S3', { tag: 'moderate', note: 'Moderate effort tonight. Leave some in the tank.' })],
    '2026-12-16': [rest('Rest day (Doomsday)')],
    '2026-12-17': [{ k: 'travel', title: 'Boracay: travel and walk', xp: 10 }],
    '2026-12-18': [run(25, 'Easy beach run 20-30 min')],
    '2026-12-19': [{ k: 'circuit', title: 'Bodyweight circuit', xp: 30, note: '3 rounds: 10 squats, 10 slow push-ups, 10 lunges per leg, 30 s plank. Freestyle after if you feel like it.' }],
    '2026-12-20': [{ ...run(20, 'Easy beach run 20 min (optional)'), optional: true }],
    // Week 4: Build
    '2026-12-21': [cond('S4')],
    '2026-12-22': [run(30), lab()],
    '2026-12-23': [cond('S5')],
    '2026-12-24': [run(25), lab(true, 'Krump lab (optional)')],
    '2026-12-25': [rest('Rest day (Christmas)')],
    '2026-12-26': [cond('S6')],
    '2026-12-27': [rest()],
    // Week 5: Build
    '2026-12-28': [cond('S7')],
    '2026-12-29': [run(30), lab()],
    '2026-12-30': [cond('S1')],
    '2026-12-31': [run(25), lab(false, 'Light krump lab')],
    '2027-01-01': [rest('Rest day (New Year)')],
    '2027-01-02': [cond('S2')],
    '2027-01-03': [rest()],
    // Week 6: Build peak
    '2027-01-04': [cond('S3')],
    '2027-01-05': [run(35), lab()],
    '2027-01-06': [cond('S4')],
    '2027-01-07': [run(30), lab()],
    '2027-01-08': [cond('S5', { rounds: 2 })],
    '2027-01-09': [sim(1)],
    '2027-01-10': [rest()],
    // Week 7: Battle-specific
    '2027-01-11': [cond('S6')],
    '2027-01-12': [run(35), lab()],
    '2027-01-13': [cond('S7')],
    '2027-01-14': [run(25), lab()],
    '2027-01-15': [cond('S1', { tag: 'short', mode: 'short', xp: 30 })],
    '2027-01-16': [sim(2)],
    '2027-01-17': [rest()],
    // Week 8: Sharpen
    '2027-01-18': [cond('S1', { rounds: 2 })],
    '2027-01-19': [run(25), lab()],
    '2027-01-20': [cond('S3', { rounds: 2 })],
    '2027-01-21': [run(20), lab()],
    '2027-01-22': [cond('S2', { tag: 'light', mode: 'light', xp: 30 })],
    '2027-01-23': [sim(3)],
    '2027-01-24': [rest()],
    // Taper and battle week
    '2027-01-25': [cond('S1', { tag: 'taper', mode: 'short', xp: 30, timer: [5, 45, 120], note: 'After the single strength round: 5 x 45 s at battle intensity with 2 min rest.' })],
    '2027-01-26': [run(15), lab(false, 'Light krump lab (flow, no going all out)')],
    '2027-01-27': [{ k: 'mob', title: 'Mobility only. Pack. Sleep early.', xp: 15 }],
    '2027-01-28': [{ k: 'travel', title: 'Fly to Singapore. Walk, then 10 min mobility.', xp: 15 }],
    '2027-01-29': [{ k: 'primer', title: 'Shake-out: warm-up, 3 x 30 s krump at 70%', xp: 20, timer: [3, 30, 90], note: '15-minute warm-up, then 3 x 30 s at about 70%. Feet up after.' }],
    '2027-01-30': [{ k: 'battle', title: 'TOURNAMENT: Singapore', xp: 300, note: 'Carb-heavy meal 3-4 hours before call time. Sip water between rounds. Long exhales. This is what the quests were for.' }],
    '2027-01-31': [{ k: 'battle', title: 'Setup battle', xp: 150 }],
    '2027-02-01': [rest('Rest. Enjoy Singapore.')],
    '2027-02-02': [{ k: 'travel', title: 'Fly home', xp: 10 }],
  };

  const weeks = [
    { n: 1, from: '2026-12-03', to: '2026-12-06', name: 'Restart', boss: 'The Couch', icon: '🛋️' },
    { n: 2, from: '2026-12-07', to: '2026-12-13', name: 'Level up, then battle', boss: 'Birthday Brawler', icon: '🎂' },
    { n: 3, from: '2026-12-14', to: '2026-12-20', name: 'Recovery', boss: 'Beach Sloth', icon: '🏝️' },
    { n: 4, from: '2026-12-21', to: '2026-12-27', name: 'Build', boss: 'Noche Buena Beast', icon: '🍖' },
    { n: 5, from: '2026-12-28', to: '2027-01-03', name: 'Build', boss: 'Fireworks Golem', icon: '🎆' },
    { n: 6, from: '2027-01-04', to: '2027-01-10', name: 'Build peak', boss: 'Iron Lungs', icon: '🫁' },
    { n: 7, from: '2027-01-11', to: '2027-01-17', name: 'Battle-specific', boss: 'Bracket Hydra', icon: '🐉' },
    { n: 8, from: '2027-01-18', to: '2027-01-24', name: 'Sharpen', boss: 'The Doubt', icon: '👁️' },
    { n: 9, from: '2027-01-25', to: '2027-02-02', name: 'Taper and battle', boss: 'SINGAPORE', icon: '👑', final: true },
  ];

  // rounds, work seconds, rest seconds for the krump stamina block
  const staminaByWeek = { 1: [8, 40, 40], 2: [8, 40, 40], 3: [8, 40, 40], 4: [8, 45, 45], 5: [10, 45, 40], 6: [10, 45, 30], 7: [10, 60, 30], 8: [6, 45, 45], 9: [5, 45, 120] };
  const amrapSetsByWeek = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 3, 7: 3, 8: 1, 9: 1 };

  const LEVEL_UP = [
    'Before the heavier dumbbells arrive: lower for 3 s, pause 1 s at the bottom, then come up. Use single-leg versions where they exist.',
    'With adjustable dumbbells: pick a weight where the last 2 reps are hard but clean. All 3 rounds clean? Add weight next time.',
    'Add 12-15 band rows to every strength round.',
    'Elbow: wrist preps and 10 slow wall or knee push-ups before any push-up. Keep push-ups slow.',
  ];

  // Starting loads per hand. The rule matters more than the numbers.
  const WEIGHTS = [
    'The rule: finish every set feeling you could do 2-3 more clean reps. 4 or more left? Go heavier next round. Form breaking? Go lighter.',
    'Squats, front squats, deadlifts, rows: start at 8-10 kg per hand.',
    'Thrusters, push press, cleans, devil press: start at 6-8 kg per hand.',
    'Curl to press, Arnold press, overhead lunges, windmill: start at 5-6 kg per hand.',
    'Side raises and single-leg balance work: your 10-lb pair (4.5 kg) or lighter.',
    'Jumps and the tempo "eights" (squat drop, jump lunge, push-up tempo): bodyweight, or the 10-lb pair at most. Speed and control matter more than load here.',
    'Rest 30-60 s between exercises and about 2 min between rounds.',
    'Light weeks and the taper: same weights, fewer rounds. Never test a new heavier weight in the last 10 days before a battle.',
  ];
  const RUN_OUTSIDE = [
    'Do the ankle raises and pogo hops first. Wear running shoes.',
    'Pick a flat, even route, ideally a short loop near home. At night, stay on a lit route.',
    'Walk briskly for 3 minutes, then jog.',
    'Ignore speed. The right pace is one where you can speak a full sentence without gasping.',
    'Cannot finish a sentence? Walk for 1 minute, then jog again. That still counts.',
    'Finish with a 2-minute walk.',
  ];
  const RUN_TREADMILL = [
    'Set the incline to 1%. That makes it feel like running outside.',
    'Clip on the safety key. Keep water and a fan close.',
    'Warm-up: walk 3 minutes at 5 km/h.',
    'Run: start at 7 km/h. After 5 minutes, try saying a full sentence out loud.',
    'Easy to talk? Go up by 0.5 km/h. Gasping? Go down by 0.5 km/h. Most people at your stage settle between 6.5 and 8.5 km/h.',
    'Do not hold the rails. Stand tall and take short, quick steps.',
    'Cool-down: walk 2 minutes at 4.5-5 km/h.',
  ];

  const sessions = {
    S1: { name: 'Levels', main: 'Jump Squats', focus: 'Krump Old Skul: gallop, buck hop, kicks, stances. Intensity 7-9.', blocks: [
      ['Warm-up', '2 rounds', ['10 Easy Jumping Jacks to Split Jacks', '10 Squats', '10 Shoulder Taps']],
      ['Activation', '2 rounds', ['20 Toe Scrunches', '10/10 Ankle Raises', '20/20 Pogo Hops']],
      ['Mobility', '', ['Wrist Preps', 'Pike to Cobra', 'Deep Lunge Circles', "World's Greatest Stretch"]],
      ['Stability', '3 rounds', ['10/10 Single Leg Balance with DB, same arm and leg', '10/10 Single Leg Strict Press', '20 Bear to Crab Transitions']],
      ['Strength', '3 rounds', ['8 eights of Squat Drop Tempo (Squat-2-3-4, Zip Up-6-7-8)', '8 eights of Push Up Tempo', '8 eights of Jump Lunge (Lunge-2, Lunge-2, Jump-Jump-Slow Lunge). Change directions if you can.']],
    ] },
    S2: { name: 'Stable Core via Holds', focus: 'Krump Old Skul: chest bangs, arm placements, bang outs, swings from the core to arm placement holds. Intensity 6-8.', blocks: [
      ['Warm-up', '2 rounds', ['10 Easy Jumping Jacks', '10/10 Single Leg Side-Side Pogos', '10 Squat Jumps', '10 Shoulder Taps']],
      ['Activation', '2 rounds', ['10 EZ Gorilla Sides', '10 Beast to Lunge', '10 Bear to Crab Transitions, slow tempo']],
      ['Mobility', '', ['Cat-Cow Circles', 'Thread the Needle', 'Pike to Cobra', "Side-Side Child's Pose to Cobra"]],
      ['Stability', '3 rounds', ['10 Plank Commandos', '10/10 Side Plank with 20 s hold', '10 Crab Kicks']],
      ['Strength', '3 rounds', ['10/10 Kneeling Bicep Curl to Shoulder Press', '10 Alternating Beast Front Kick with Row', '10 Walking Alternating DB Curl and Press']],
    ] },
    S3: { name: 'Single Leg and Power', focus: 'Core krump work. Get outside of the dead zone with texture.', blocks: [
      ['Warm-up', '2 rounds', ['10 Easy Jumping Jacks to Split Jacks', '10 Squats', '10 Samson Stretch']],
      ['Activation', '2 rounds', ['20/20 Tennis Ball Single Leg Catch', '10/10 Drop Single Leg Low Catch', '10/10 Side Hip Raises', '2 sets of Clock Lunge']],
      ['Mobility', '', ["Pike Toe Tap to Lunge to World's Greatest Stretch", 'Windmill']],
      ['Stability', '3 rounds', ['10/10 Single Leg Deadlift with DB Switch', '5/5 DB Windmill', '10/10 Staggered Stance DB Side Raises, slow tempo', '10 KingKong Side to Side Kick']],
      ['Strength', '3 rounds', ['10/10 Assisted Hip Airplane Row', '10 DB Burpee to Clean', '10 DB Front Squat', '10 DB Push Press']],
    ] },
    S4: { name: 'Core and Tempo', focus: 'Different tempos of krump. Change the tempo every eight.', blocks: [
      ['Warm-up', '2 rounds', ['10 Easy Jumping Jacks to Split Jacks', '10 Squat Jumps', '10 Shoulder Taps with hold']],
      ['Activation', '', ['10/10 Toss Tap Catch', '10 Plank Toss Catch', '10 Crab Toss Catch', '10/10 Assisted Hip Airplane']],
      ['Mobility', '', ['Deep Squat Mobility']],
      ['Stability', '3 rounds', ['20 Russian Twist with Tennis Ball', '10/10 Alternating Overhead Lunge', '20 Alternating V-Up with dynamic tempo']],
      ['Strength', '3 rounds', ['6 Push Up to Side Plank, slow', '8 DB Thrusters, slow to fast', '10 Burpees over the DBs, fast', '30 s Plank', '30 s Crab Position']],
    ] },
    S5: { name: 'Levels', main: 'Lunges, Squats, Catches', focus: 'Krump Mid Skul, focus on legs. Intensity 7-9.', blocks: [
      ['Warm-up', '2 rounds', ['10 Easy Jumping Jacks to Split Jacks', '10 Squats', '10 Bear to Crab']],
      ['Activation', '2 rounds', ['20 Toe Scrunches', '10/10 Ankle Raises', '20/20 Pogo Hops']],
      ['Mobility', '', ['Wrist Preps', 'Pike to Cobra', 'Deep Lunge Circles', "World's Greatest Stretch"]],
      ['Stability', '3 rounds', ['20 Ankle Raises with DBs', '8 eights of Playstation footworks', '8 Slow DB Squats to Explode']],
      ['Strength', '3 rounds', ['8 eights of Squat Drop Tempo with DB (Squat-2-3-4, Zip Up-6-7-8)', '8 eights of Push Up to Side Plank at tempo', '8 eights of Jump Lunge (Lunge-2, Lunge-2, Jump-Jump-Slow Lunge). Change directions if you can.']],
    ] },
    S6: { name: 'Stable Core via Different Positions', focus: 'Free krump. (Your coach left this session without a stamina block; the plan adds one.)', blocks: [
      ['Warm-up', '2 rounds', ['10 Easy Jumping Jacks', '10/10 Single Leg Side-Side Pogos', '10 Squat Jumps', '10 Shoulder Taps']],
      ['Activation', '2 rounds', ['10 EZ Gorilla Sides', '10 Beast to Lunge', '10 Bear to Crab Transitions, slow tempo']],
      ['Mobility', '', ['Cat-Cow Circles', 'Thread the Needle', 'Pike to Cobra', "Side-Side Child's Pose to Cobra"]],
      ['Stability', '3 rounds', ['10 Crab to Bear Transitions', '10/10 Kneeling Bicep Curl to Arnold Press', '10 DB Overhead Lunges']],
      ['Strength', '3 rounds', ['10 Beast to Front Kick', '10 DB Pass Under to Row', '10 Push Up to Side Plank plus hip raise']],
    ] },
    S7: { name: 'Agility', amrap: true, focus: '2-minute AMRAP: 5 DB Devil Press Cleans, then 5 DB Push Presses. As many rounds as possible.', blocks: [
      ['End in mind', '', ['Train in different planes of movement, to dance in different planes.', 'Jump and land in those positions safely, moving with tempo.', 'An agile body comes from an agile mind.']],
      ['Warm-up', 'Tennis ball catches', ['Keep it in one place', 'Change levels: go down to a squat with two balls, then come up', 'Single leg balance while catching the ball']],
      ['Warm-up lab', 'Prompts', ['Levels of the body: sitting, kneeling, squatting, standing, jumping', 'Dimensions of the energy: buck, krump, liveness', 'Single leg balances']],
      ['Stability', '3 rounds', ['8 eights of Slow-Slow-Quick-Quick-Balance Jumping Lunges to Single Leg Balance', '12 DB Around the World and Curtsey Lunge', '16 Beast to Front Kick to Technical Get Up and Jump, slow to fast tempo']],
    ] },
  };

  const weekOf = d => weeks.find(w => d >= w.from && d <= w.to) || null;
  const stamina = d => { const w = weekOf(d); return staminaByWeek[w ? w.n : 8]; };
  const amrapSets = d => { const w = weekOf(d); return amrapSetsByWeek[w ? w.n : 1]; };

  // 'free' = no calorie quest, 'maint' = eat at maintenance, 'deficit' = normal target
  const kcalMode = d => {
    if (d === '2026-12-25' || d === '2027-01-01') return 'free';
    if ((d >= '2026-12-11' && d <= '2026-12-20') || (d >= '2027-01-22' && d <= '2027-02-02')) return 'maint';
    return 'deficit';
  };

  // Timer sequence for a tournament simulation
  const simSeq = n => {
    const work = n === 1 ? 45 : 60, cut = n === 3 ? 60 : 0;
    const stages = n === 1
      ? [['Prelims', 1, 300], ['Top 16', 2, 300], ['Top 8', 2, 240], ['Semifinal', 2, 0]]
      : [['Prelims', 1, 300], ['Top 16', 2, 300], ['Top 8', 3, 240], ['Semifinal', 3, 180], ['Final', 3, 0]];
    const seq = [];
    stages.forEach(([name, rounds, gap], si) => {
      for (let r = 1; r <= rounds; r++) {
        const tb = rounds === 3 && r === 3;
        seq.push({ l: `${name}: ${tb ? 'TIEBREAKER' : 'round ' + r}`, s: work, k: 'work' });
        if (r < rounds) seq.push({ l: `${name}: opponent's turn`, s: work, k: 'rest' });
      }
      if (si < stages.length - 1) seq.push({ l: `Break before ${stages[si + 1][0]}`, s: gap - cut, k: 'rest' });
    });
    return seq;
  };

  return { days, weeks, sessions, weekOf, stamina, amrapSets, kcalMode, simSeq, LEVEL_UP, WEIGHTS, RUN_OUTSIDE, RUN_TREADMILL, battleDate: '2027-01-30' };
})();
