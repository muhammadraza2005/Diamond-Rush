/**
 * Diamond Rush — Complete Campaign Levels
 * 3 Worlds (Angkor Wat, Bavaria, Tibet) + 3 Boss Fights + 3 Secret Stages = 16 Chambers.
 * Every map is 20 columns x 14 rows for crisp 640x448 presentation.
 */
(function () {
  const WORLDS = {
    angkor: {
      id: 'angkor',
      name: 'Angkor Wat',
      subtitle: 'The Jungle Temple',
      artifact: 'Fire Diamond',
      artifactKey: 'fire',
      description: 'Overgrown Cambodian ruins filled with falling boulders, cobras, and ancient mechanisms.'
    },
    bavaria: {
      id: 'bavaria',
      name: 'Bavaria',
      subtitle: 'The Haunted Castle',
      artifact: 'Silver Diamond',
      artifactKey: 'silver',
      description: 'Dark medieval fortress guarded by Teutonic Knights, iron gates, and deep chasms.'
    },
    tibet: {
      id: 'tibet',
      name: 'Tibet',
      subtitle: 'The Frozen Peaks',
      artifact: 'Ice Diamond',
      artifactKey: 'ice',
      description: 'Treacherous glacial caverns with slippery ice floors, hanging icicles, and Yetis.'
    }
  };

  const STAGES = [
    // =========================================================================
    // WORLD 1: ANGKOR WAT
    // =========================================================================
    {
      id: 'angkor-1',
      world: 'angkor',
      code: '1-1',
      name: 'Temple Entrance',
      subtitle: 'Learn movement, bushes, boulders & checkpoints',
      requiredDiamonds: 5,
      intro: 'Welcome to Angkor Wat! Clear jungle bushes, push boulders carefully, light checkpoints, and gather 5 purple diamonds to open the exit.',
      map: [
        '####################',
        '#@.bb.d..#..O..d..##',
        '##.bb....#..b..b..##',
        '##.#####.#..b..#..##',
        '##.d..O..#..H..#..##',
        '####..b..####..#..##',
        '##....b.....#..#..##',
        '##.bbbb.##..#..d..##',
        '##.d....##..####..##',
        '##.#######.....#..##',
        '##.....T...O...#.E##',
        '######.###.b.###..##',
        '##...d.....b......##',
        '####################'
      ]
    },
    {
      id: 'angkor-2',
      world: 'angkor',
      code: '1-2',
      name: 'Chamber of Cobras',
      subtitle: 'Outsmart cobras with falling boulders & unlock doors',
      requiredDiamonds: 6,
      intro: 'Venomous cobras patrol these halls! Push boulders over ledges to crush them, grab the Blue Key, and claim the temple treasure.',
      map: [
        '####################',
        '#@..b..O...#...K..##',
        '###.b..b...#..###.##',
        '##..d..b...#..d...##',
        '##.####..s.#..###.##',
        '##....#....#......##',
        '##.H..####D#####..##',
        '##.b.....#...O....##',
        '##.b..d..#...b.d..##',
        '##.####..#...b....##',
        '##.T..#..#..s..#..##',
        '##.d..#..####..#.E##',
        '##....d........#..##',
        '####################'
      ]
    },
    {
      id: 'angkor-3',
      world: 'angkor',
      code: '1-3',
      name: 'The Mystic Hammer',
      subtitle: 'Find the Hammer to smash cracked walls & dodge fire',
      requiredDiamonds: 6,
      intro: 'Legend speaks of the Mystic Hammer hidden in this chamber. Use it (Space / 5) to shatter cracked temple walls and watch the fire traps!',
      map: [
        '####################',
        '#@..b..d..#...M...##',
        '###.####..#..###..##',
        '##..F.....#..b.d..##',
        '##..####..C..b....##',
        '##..d..#..####C#####',
        '##.H...#..d....#..##',
        '####C###..###..#..##',
        '##..T..#...F...#..##',
        '##..R..#..###..#..##',
        '##.###.#...s...#..##',
        '##..d..#..###..#.E##',
        '##.....C...d...C..##',
        '####################'
      ]
    },
    {
      id: 'angkor-4',
      world: 'angkor',
      code: '1-4',
      name: 'Shifting Stones',
      subtitle: 'Switches, gates, spiders & a hidden Secret Exit',
      requiredDiamonds: 7,
      secretUnlocks: 'angkor-s',
      intro: 'Activate all floor switches to raise the iron gates. Rumor has it a cracked wall hides a purple Secret Portal to the Jungle Vault...',
      map: [
        '####################',
        '#@..b..d..#..S..#X##',
        '###.####..#..#..#C##',
        '##...O....#..d..#.##',
        '##...b.p..####..#.##',
        '##.H.b....=..d..#.##',
        '####.###..####..#.##',
        '##.d...#..#..O..#.##',
        '##.F...#..#..b..#.##',
        '##.###.#..#..b.s#.##',
        '##.S...#..#..d..=.##',
        '##.#####..#####.#E##',
        '##...d..T...d...#.##',
        '####################'
      ]
    },
    {
      id: 'angkor-5',
      world: 'angkor',
      code: '1-5',
      name: 'Lair of the Great Anaconda',
      subtitle: 'BOSS: Defeat the guardian to claim the Fire Diamond',
      isBoss: true,
      bossName: 'THE GREAT ANACONDA',
      bossType: 'boss_anaconda',
      bossHp: 3,
      artifactReward: 'fire',
      requiredDiamonds: 0,
      intro: 'The Great Anaconda guards the Fire Diamond! Push boulders off the upper ledges onto the serpent — or strike it with your Mystic Hammer — to defeat it!',
      map: [
        '####################',
        '#@..H...O....O...+##',
        '####..#.#..#.#..####',
        '##....b.b..b.b....##',
        '##.O..b......b..O.##',
        '##.b............b.##',
        '##......A.........##',
        '##................##',
        '##..####....####..##',
        '##..d..#....#..d..##',
        '##.....#..1.#.....##',
        '##.F...#====#...F.##',
        '##..d.....E....d..##',
        '####################'
      ]
    },
    {
      id: 'angkor-s',
      world: 'angkor',
      code: 'S-1',
      name: 'Hidden Jungle Vault',
      subtitle: 'Secret Stage — Rich with Red & Purple Diamonds',
      isSecret: true,
      requiredDiamonds: 8,
      intro: 'You discovered the Hidden Jungle Vault! Smash walls, time the traps, and haul away a fortune in Red Diamonds.',
      map: [
        '####################',
        '#@..d..C..R..C..d.##',
        '###.####.####.###.##',
        '##..O..b..T..b..O.##',
        '##..b..b.###.b..b.##',
        '##..d..s..H..s..d.##',
        '#####..#######..####',
        '##..R..C..d..C..R.##',
        '##.###.####.##.###.#',
        '##..d...F....F..d.##',
        '##.###.#######.###.#',
        '##..d.....+.....d.##',
        '######....E....#####',
        '####################'
      ]
    },

    // =========================================================================
    // WORLD 2: BAVARIA
    // =========================================================================
    {
      id: 'bavaria-1',
      world: 'bavaria',
      code: '2-1',
      name: 'Castle Courtyard',
      subtitle: 'Teutonic Knights, timed spikes & castle keys',
      requiredDiamonds: 6,
      intro: 'Welcome to Castle Bavaria! Teutonic Knights patrol the dark flagstones and floor spikes rise on a timer. Stay sharp!',
      map: [
        '####################',
        '#@..b..d..#..K..d.##',
        '###.####..#..###..##',
        '##..^.....#..^....##',
        '##..###...#..###..##',
        '##.H..#..n#....#..##',
        '####..####D###.#..##',
        '##.O..b......#.#..##',
        '##.b..b..d...#.#..##',
        '##.####.###..#.#..##',
        '##.T..#..n.....=..##',
        '##.d..#..S...#...E##',
        '##....#..d...#.#..##',
        '####################'
      ]
    },
    {
      id: 'bavaria-2',
      world: 'bavaria',
      code: '2-2',
      name: 'The Mystic Hook',
      subtitle: 'Acquire the Grappling Hook to grab across chasms',
      requiredDiamonds: 6,
      intro: 'Deep castle chasms block your way. Claim the Mystic Hook! Press Q/Tab to switch tools and Space/5 to pull diamonds, keys, or flip switches across pits.',
      map: [
        '####################',
        '#@..b..U..#...d...##',
        '###.####..#..PPP..##',
        '##.....#..#..P.P..##',
        '##.PPP.#..#..PPP..##',
        '##.PdP.#..H.......##',
        '##.PPP.#####.PPP..##',
        '##.....#..S..PKP..##',
        '##.d...#..#..PPP..##',
        '##.###.#..#.......##',
        '##.T.P.#..####D#####',
        '##.d.P.#.....=..d.##',
        '##.....#..d..#..E.##',
        '####################'
      ]
    },
    {
      id: 'bavaria-3',
      world: 'bavaria',
      code: '2-3',
      name: "Knight's Labyrinth",
      subtitle: 'Combine Hammer, Hook, Keys & find the Secret Portal',
      requiredDiamonds: 7,
      secretUnlocks: 'bavaria-s',
      intro: 'Master both Hammer and Hook to navigate the labyrinth. Look closely for a hidden cracked wall leading to Bavaria’s Secret Armory!',
      map: [
        '####################',
        '#@..d..#..K..#..X.##',
        '###.##.#.PPP.#..C.##',
        '##..^..#..d..#..#.##',
        '##..#..####D##..#.##',
        '##.H#..n.....#..d.##',
        '##.##..####..####.##',
        '##.O...#..k..#..S.##',
        '##.b.F.#.PPP.#..#.##',
        '##.b...#..d..#..#.##',
        '##.###.####G##..=.##',
        '##.T.C...d...n..#E##',
        '##.d.#.......#..#.##',
        '####################'
      ]
    },
    {
      id: 'bavaria-4',
      world: 'bavaria',
      code: '2-4',
      name: 'Throne of the Evil Knight',
      subtitle: 'BOSS: Defeat the Dread Knight for the Silver Diamond',
      isBoss: true,
      bossName: 'EVIL TEUTONIC KNIGHT',
      bossType: 'boss_knight',
      bossHp: 4,
      artifactReward: 'silver',
      requiredDiamonds: 0,
      intro: 'The Evil Teutonic Knight awaits! Use falling boulders and timed hammer strikes to shatter his armor and seize the Silver Diamond!',
      map: [
        '####################',
        '#@..H..O....O....+##',
        '###...#.#..#.#...###',
        '##..O.b.b..b.b.O..##',
        '##..b..........b..##',
        '##.....^....^.....##',
        '##.......B........##',
        '##................##',
        '##..####....####..##',
        '##..d..#....#..d..##',
        '##..^..#..2.#..^..##',
        '##.....#====#.....##',
        '##..d.....E....d..##',
        '####################'
      ]
    },
    {
      id: 'bavaria-s',
      world: 'bavaria',
      code: 'S-2',
      name: 'Forgotten Armory',
      subtitle: 'Secret Stage — Chasms, Hook Grabs & Castle Gold',
      isSecret: true,
      requiredDiamonds: 8,
      intro: 'Welcome to the Forgotten Armory! Use your Grappling Hook across the abyss to gather Red Diamonds and unlock the vault.',
      map: [
        '####################',
        '#@..d..PPP..R..PPP##',
        '###.##.PPP.###.PPP##',
        '##..d..#....H....d##',
        '##.PPP.#.#######..##',
        '##.PRP.#..n...n...##',
        '##.PPP.####C####..##',
        '##..d.....T.....d.##',
        '##.###.PPP.PPP.###.#',
        '##..^..PdP.PdP..^.##',
        '##.###.PPP.PPP.###.#',
        '##..d.....+.....d.##',
        '######....E....#####',
        '####################'
      ]
    },

    // =========================================================================
    // WORLD 3: TIBET
    // =========================================================================
    {
      id: 'tibet-1',
      world: 'tibet',
      code: '3-1',
      name: 'Frozen Pass',
      subtitle: 'Master slippery ice floors & falling icicles',
      requiredDiamonds: 6,
      intro: 'Welcome to the frozen peaks of Tibet! Once you step onto gleaming Ice, you slide until hitting a wall or boulder. Beware hanging icicles!',
      map: [
        '####################',
        '#@..b..d..#..V..d.##',
        '###.####..#..b..#.##',
        '##..IIIIII#..b..#.##',
        '##..I....I#..H..#.##',
        '##..I.##.I####..#.##',
        '##..I.d..I......#.##',
        '##..IIIIII.###..#.##',
        '##....b....#V...#.##',
        '##.O..b.d..#..d.#.##',
        '##.b.#####.#.##.#.##',
        '##.T.#...I.I.I..#.E#',
        '##.d.#...d...#..#.##',
        '####################'
      ]
    },
    {
      id: 'tibet-2',
      world: 'tibet',
      code: '3-2',
      name: 'Glacial Cavern',
      subtitle: 'Ice sliding, Yetis & Grappling Hook across ice pits',
      requiredDiamonds: 7,
      intro: 'Patrolling Yetis roam the glacier. Use your Grappling Hook to snatch keys over icy crevasses and unlock the cavern gates!',
      map: [
        '####################',
        '#@..d..#..PPP..K..##',
        '###.##.#..PPP..#..##',
        '##..II.I...d...#..##',
        '##..I..####D####..##',
        '##..I..#...y...#..##',
        '##.H#..#.IIIII.#..##',
        '##.##..#.I.d.I.#..##',
        '##.V...#.I.S.I.#..##',
        '##.b.d.#.IIIII.#..##',
        '##.b...#...y...=..##',
        '##.###.#######.#.E##',
        '##..d..T....d..#..##',
        '####################'
      ]
    },
    {
      id: 'tibet-3',
      world: 'tibet',
      code: '3-3',
      name: 'Summit Sanctum',
      subtitle: 'Master puzzle of Ice, Hammer, Hook & Secret Portal',
      requiredDiamonds: 8,
      secretUnlocks: 'tibet-s',
      intro: 'The final sanctum before the Yeti’s peak! Combine every skill you have learned — and keep an eye out for the hidden Crystal Ice Vault.',
      map: [
        '####################',
        '#@..d..#..S..#..X.##',
        '###.##.#..#..#..C.##',
        '##..II.I..d..#..#.##',
        '##..I..#####.#..#.##',
        '##.H#..V...#.#..d.##',
        '##.##..b.y.#.####.##',
        '##.O...b...#..K...##',
        '##.b.C.#####.PPP..##',
        '##.d.#...d...PdP..##',
        '##.###.####D#PPP..##',
        '##.T.#...d..=....E##',
        '##.d.#..II..#..d..##',
        '####################'
      ]
    },
    {
      id: 'tibet-4',
      world: 'tibet',
      code: '3-4',
      name: 'Peak of the Ancient Yeti',
      subtitle: 'FINAL BOSS: Claim the Ice Diamond & Complete the Seal!',
      isBoss: true,
      bossName: 'THE ANCIENT YETI',
      bossType: 'boss_yeti',
      bossHp: 4,
      artifactReward: 'ice',
      requiredDiamonds: 0,
      intro: 'The Ancient Yeti guards the Ice Diamond! Drop icicles and boulders onto the beast across the frozen arena — or strike with your Hammer — to complete the Ancient Seal!',
      map: [
        '####################',
        '#@..H..V....V....+##',
        '###...#.#..#.#...###',
        '##..O.b.b..b.b.O..##',
        '##..b..IIIIII..b..##',
        '##.....I....I.....##',
        '##.......Y........##',
        '##.....I....I.....##',
        '##..####....####..##',
        '##..d..#....#..d..##',
        '##..F..#..3.#..F..##',
        '##.....#====#.....##',
        '##..d.....E....d..##',
        '####################'
      ]
    },
    {
      id: 'tibet-s',
      world: 'tibet',
      code: 'S-3',
      name: 'Crystal Ice Vault',
      subtitle: 'Ultimate Secret Stage — Frozen Treasure Chamber',
      isSecret: true,
      requiredDiamonds: 8,
      intro: 'You reached the legendary Crystal Ice Vault! Slide across the glacier, crush Yetis with icicles, and collect the rarest Red Diamonds in Tibet.',
      map: [
        '####################',
        '#@..d..C..R..C..d.##',
        '###.####.####.###.##',
        '##..V..b..T..b..V.##',
        '##..b..IIIIII...b.##',
        '##..d..y..H..y..d.##',
        '#####..#######..####',
        '##..R..C..d..C..R.##',
        '##.###.PPP.PPP.###.#',
        '##..d..PdP.PdP..d.##',
        '##.###.PPP.PPP.###.#',
        '##..d.....+.....d.##',
        '######....E....#####',
        '####################'
      ]
    }
  ];

  window.DRLevels = {
    WORLDS,
    STAGES,
    getStage(id) {
      return STAGES.find((s) => s.id === id);
    },
    getWorldStages(worldId) {
      return STAGES.filter((s) => s.world === worldId);
    }
  };
})();
