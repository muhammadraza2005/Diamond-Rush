/**
 * Diamond Rush — Core Game Engine, Physics, Boss AI, Save System & UI Controller
 */
(function () {
  const TILE = 32;
  const COLS = 20;
  const ROWS = 14;
  const SAVE_KEY = 'diamond_rush_browser_save_v1';

  const DEFAULT_SAVE = {
    completedStages: [],
    unlockedSecrets: [],
    artifacts: { fire: false, silver: false, ice: false },
    tools: { hammer: false, hook: false },
    totalPurple: 0,
    totalRed: 0,
    selectedWorld: 'angkor'
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        artifacts: { ...DEFAULT_SAVE.artifacts, ...(parsed.artifacts || {}) },
        tools: { ...DEFAULT_SAVE.tools, ...(parsed.tools || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  function persistSave(save) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors
    }
  }

  class DiamondRushGame {
    constructor() {
      this.save = loadSave();
      this.screen = 'title';
      this.stage = null;
      this.grid = [];
      this.entities = [];
      this.particles = [];
      this.hookBeam = null;

      this.player = null;
      this.checkpoint = null;
      this.lives = 3;
      this.purpleCount = 0;
      this.redCount = 0;
      this.keys = { blue: 0, gold: 0 };
      this.activeTool = 'hands';
      this.switches = new Map();
      this.openedChests = new Set();
      this.boss = null;
      this.artifactClaimed = false;

      this.time = 0;
      this.lastFrame = 0;
      this.physicsTimer = 0;
      this.enemyTimer = 0;
      this.hazardTimer = 0;
      this.spikesActive = false;
      this.fireActive = false;
      this.moveCooldown = 0;
      this.hammerCooldown = 0;
      this.toastTimer = 0;
      this.paused = false;
      this.heldDir = null;
      this.cheatBuffer = '';

      this.cacheDom();
      this.bindEvents();
      this.updateTitleUI();
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    cacheDom() {
      this.el = {
        screenTitle: document.getElementById('screen-title'),
        screenMap: document.getElementById('screen-map'),
        screenGame: document.getElementById('screen-game'),
        canvas: document.getElementById('game-canvas'),
        btnPlay: document.getElementById('btn-play'),
        btnContinue: document.getElementById('btn-continue'),
        btnResetSave: document.getElementById('btn-reset-save'),
        btnMap: document.getElementById('btn-map'),
        btnRestart: document.getElementById('btn-restart'),
        btnSound: document.getElementById('btn-sound'),
        btnHelp: document.getElementById('btn-help'),
        btnBackTitle: document.getElementById('btn-back-title'),
        worldTabs: document.querySelectorAll('.world-tab'),
        stageGrid: document.getElementById('stage-grid'),
        mapWorldTitle: document.getElementById('map-world-title'),
        mapWorldDesc: document.getElementById('map-world-desc'),
        statTotalPurple: document.getElementById('stat-total-purple'),
        statTotalRed: document.getElementById('stat-total-red'),
        statTools: document.getElementById('stat-tools'),
        sealFire: document.getElementById('seal-fire'),
        sealSilver: document.getElementById('seal-silver'),
        sealIce: document.getElementById('seal-ice'),
        mapSealFire: document.getElementById('map-seal-fire'),
        mapSealSilver: document.getElementById('map-seal-silver'),
        mapSealIce: document.getElementById('map-seal-ice'),
        bossBar: document.getElementById('boss-bar'),
        bossName: document.getElementById('boss-name'),
        bossHpFill: document.getElementById('boss-hp-fill'),
        toast: document.getElementById('toast'),
        hudLives: document.getElementById('hud-lives'),
        hudPurple: document.getElementById('hud-purple'),
        hudRed: document.getElementById('hud-red'),
        hudStageName: document.getElementById('hud-stage-name'),
        hudObjective: document.getElementById('hud-objective'),
        hudKeys: document.getElementById('hud-keys'),
        hudToolBtn: document.getElementById('hud-tool-btn'),
        compassNeedle: document.getElementById('compass-needle'),
        modalOverlay: document.getElementById('modal-overlay'),
        modalIcon: document.getElementById('modal-icon'),
        modalTitle: document.getElementById('modal-title'),
        modalBody: document.getElementById('modal-body'),
        modalStats: document.getElementById('modal-stats'),
        modalActions: document.getElementById('modal-actions'),
        helpOverlay: document.getElementById('help-overlay'),
        btnCloseHelp: document.getElementById('btn-close-help'),
        cheatOverlay: document.getElementById('cheat-overlay'),
        cheatUnlockAll: document.getElementById('cheat-unlock-all'),
        cheatAllTools: document.getElementById('cheat-all-tools'),
        cheatAddGems: document.getElementById('cheat-add-gems'),
        cheatClose: document.getElementById('cheat-close')
      };
      this.ctx = this.el.canvas.getContext('2d');
    }

    bindEvents() {
      this.el.btnPlay.addEventListener('click', () => {
        window.DRSound.init();
        this.showScreen('map');
      });
      this.el.btnContinue.addEventListener('click', () => {
        window.DRSound.init();
        this.showScreen('map');
      });
      this.el.btnResetSave.addEventListener('click', () => {
        if (confirm('Reset all Diamond Rush progress?')) {
          this.save = structuredClone(DEFAULT_SAVE);
          persistSave(this.save);
          this.updateTitleUI();
        }
      });
      this.el.btnBackTitle.addEventListener('click', () => this.showScreen('title'));
      this.el.btnMap.addEventListener('click', () => this.showScreen('map'));
      this.el.btnRestart.addEventListener('click', () => {
        if (this.stage) this.startStage(this.stage.id, false);
      });
      this.el.btnSound.addEventListener('click', () => {
        const muted = window.DRSound.toggleMute();
        this.el.btnSound.textContent = muted ? '🔇 Muted' : '🔊 Sound';
      });
      this.el.btnHelp.addEventListener('click', () => {
        this.el.helpOverlay.hidden = false;
        this.paused = true;
      });
      this.el.btnCloseHelp.addEventListener('click', () => {
        this.el.helpOverlay.hidden = true;
        this.paused = false;
      });
      this.el.hudToolBtn.addEventListener('click', () => this.cycleTool());

      // World tabs
      this.el.worldTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const worldId = tab.dataset.world;
          if (!this.isWorldUnlocked(worldId)) {
            this.showToast('Defeat the previous world boss to unlock!');
            return;
          }
          this.save.selectedWorld = worldId;
          persistSave(this.save);
          this.renderMap();
        });
      });

      // Secret Cheat Menu (#4772)
      this.el.cheatUnlockAll.addEventListener('click', () => {
        this.save.artifacts = { fire: true, silver: true, ice: true };
        this.save.unlockedSecrets = ['angkor-s', 'bavaria-s', 'tibet-s'];
        this.save.completedStages = window.DRLevels.STAGES.map((s) => s.id);
        persistSave(this.save);
        this.updateTitleUI();
        this.el.cheatOverlay.hidden = true;
        this.showScreen('map');
      });
      this.el.cheatAllTools.addEventListener('click', () => {
        this.save.tools = { hammer: true, hook: true };
        persistSave(this.save);
        this.el.cheatOverlay.hidden = true;
        alert('Mystic Hammer & Mystic Hook unlocked!');
      });
      this.el.cheatAddGems.addEventListener('click', () => {
        this.save.totalPurple += 50;
        this.save.totalRed += 5;
        persistSave(this.save);
        this.el.cheatOverlay.hidden = true;
      });
      this.el.cheatClose.addEventListener('click', () => {
        this.el.cheatOverlay.hidden = true;
      });

      // Keyboard controls
      window.addEventListener('keydown', (e) => {
        // Secret code #4772 on title screen
        if (this.screen === 'title') {
          if (e.key.length === 1) {
            this.cheatBuffer = (this.cheatBuffer + e.key).slice(-5);
            if (this.cheatBuffer === '#4772') {
              this.cheatBuffer = '';
              this.el.cheatOverlay.hidden = false;
              window.DRSound.redDiamond();
            }
          }
          return;
        }

        if (e.key === 'm' || e.key === 'M') {
          const muted = window.DRSound.toggleMute();
          this.el.btnSound.textContent = muted ? '🔇 Muted' : '🔊 Sound';
          return;
        }

        if (this.screen !== 'game') return;

        if (e.key === 'Escape') {
          if (!this.el.helpOverlay.hidden) {
            this.el.helpOverlay.hidden = true;
            this.paused = false;
          } else {
            this.showScreen('map');
          }
          return;
        }

        if (this.paused || !this.el.modalOverlay.hidden) return;

        const dirMap = {
          ArrowUp: 'up', w: 'up', W: 'up', '2': 'up',
          ArrowDown: 'down', s: 'down', S: 'down', '8': 'down',
          ArrowLeft: 'left', a: 'left', A: 'left', '4': 'left',
          ArrowRight: 'right', d: 'right', D: 'right', '6': 'right'
        };

        if (dirMap[e.key]) {
          e.preventDefault();
          this.heldDir = dirMap[e.key];
          if (this.moveCooldown <= 0 && !this.player.sliding) {
            this.tryMovePlayer(dirMap[e.key]);
          }
        } else if (e.key === ' ' || e.key === 'Enter' || e.key === '5') {
          e.preventDefault();
          this.useActiveTool();
        } else if (e.key === 'q' || e.key === 'Q' || e.key === 'Tab') {
          e.preventDefault();
          this.cycleTool();
        } else if (e.key === 'r' || e.key === 'R' || e.key === '*') {
          e.preventDefault();
          this.startStage(this.stage.id, false);
        }
      });

      window.addEventListener('keyup', (e) => {
        const dirMap = {
          ArrowUp: 'up', w: 'up', W: 'up', '2': 'up',
          ArrowDown: 'down', s: 'down', S: 'down', '8': 'down',
          ArrowLeft: 'left', a: 'left', A: 'left', '4': 'left',
          ArrowRight: 'right', d: 'right', D: 'right', '6': 'right'
        };
        if (dirMap[e.key] && this.heldDir === dirMap[e.key]) {
          this.heldDir = null;
        }
      });

      // Touch controls
      document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
        const dir = btn.dataset.dir;
        const start = (ev) => {
          ev.preventDefault();
          this.heldDir = dir;
          if (this.moveCooldown <= 0 && !this.player?.sliding) {
            this.tryMovePlayer(dir);
          }
        };
        const end = () => {
          if (this.heldDir === dir) this.heldDir = null;
        };
        btn.addEventListener('pointerdown', start);
        btn.addEventListener('pointerup', end);
        btn.addEventListener('pointerleave', end);
      });

      document.getElementById('touch-action')?.addEventListener('click', () => this.useActiveTool());
      document.getElementById('touch-use')?.addEventListener('click', () => this.useActiveTool());
      document.getElementById('touch-switch')?.addEventListener('click', () => this.cycleTool());
      document.getElementById('touch-reset')?.addEventListener('click', () => {
        if (this.stage) this.startStage(this.stage.id, false);
      });
    }

    // -------------------------------------------------------------------------
    // SCREEN & MAP NAVIGATION
    // -------------------------------------------------------------------------
    showScreen(name) {
      this.screen = name;
      this.el.screenTitle.classList.toggle('active', name === 'title');
      this.el.screenMap.classList.toggle('active', name === 'map');
      this.el.screenGame.classList.toggle('active', name === 'game');
      this.el.btnMap.hidden = name !== 'game';
      this.el.btnRestart.hidden = name !== 'game';
      this.el.modalOverlay.hidden = true;
      this.paused = false;

      if (name === 'title') this.updateTitleUI();
      if (name === 'map') this.renderMap();
    }

    updateTitleUI() {
      const hasProgress = this.save.completedStages.length > 0;
      this.el.btnContinue.hidden = !hasProgress;
      this.el.btnResetSave.hidden = !hasProgress;
      this.el.btnPlay.textContent = hasProgress ? '🗺 World Map' : '▶ Start Adventure';

      this.el.sealFire.classList.toggle('unlocked', this.save.artifacts.fire);
      this.el.sealSilver.classList.toggle('unlocked', this.save.artifacts.silver);
      this.el.sealIce.classList.toggle('unlocked', this.save.artifacts.ice);
    }

    isWorldUnlocked(worldId) {
      if (worldId === 'angkor') return true;
      if (worldId === 'bavaria') return this.save.artifacts.fire || this.save.completedStages.includes('angkor-5');
      if (worldId === 'tibet') return this.save.artifacts.silver || this.save.completedStages.includes('bavaria-4');
      return false;
    }

    isStageUnlocked(stage) {
      if (!this.isWorldUnlocked(stage.world)) return false;
      if (stage.isSecret) {
        return this.save.unlockedSecrets.includes(stage.id);
      }
      const worldStages = window.DRLevels.getWorldStages(stage.world).filter((s) => !s.isSecret);
      const idx = worldStages.findIndex((s) => s.id === stage.id);
      if (idx <= 0) return true;
      return this.save.completedStages.includes(worldStages[idx - 1].id);
    }

    renderMap() {
      const worldId = this.save.selectedWorld || 'angkor';
      const world = window.DRLevels.WORLDS[worldId];

      this.el.mapWorldTitle.textContent = `${world.name} — ${world.subtitle}`;
      this.el.mapWorldDesc.textContent = world.description;
      this.el.statTotalPurple.textContent = this.save.totalPurple;
      this.el.statTotalRed.textContent = this.save.totalRed;

      let toolsStr = '🧭';
      if (this.save.tools.hammer) toolsStr += ' 🔨';
      if (this.save.tools.hook) toolsStr += ' 🪝';
      this.el.statTools.textContent = toolsStr;

      this.el.mapSealFire.classList.toggle('earned', this.save.artifacts.fire);
      this.el.mapSealSilver.classList.toggle('earned', this.save.artifacts.silver);
      this.el.mapSealIce.classList.toggle('earned', this.save.artifacts.ice);

      this.el.worldTabs.forEach((tab) => {
        const w = tab.dataset.world;
        tab.classList.toggle('active', w === worldId);
        tab.classList.toggle('locked', !this.isWorldUnlocked(w));
      });

      const stages = window.DRLevels.getWorldStages(worldId);
      this.el.stageGrid.innerHTML = '';

      stages.forEach((stage) => {
        const unlocked = this.isStageUnlocked(stage);
        const completed = this.save.completedStages.includes(stage.id);
        const card = document.createElement('button');
        card.className = 'stage-card';
        if (completed) card.classList.add('completed');
        if (stage.isBoss) card.classList.add('boss');
        if (stage.isSecret) card.classList.add('secret');
        if (!unlocked) card.classList.add('locked');

        const statusLabel = !unlocked
          ? (stage.isSecret ? '🔒 Find Secret Portal' : '🔒 Locked')
          : completed
            ? '✓ Cleared'
            : stage.isBoss
              ? '☠ Boss'
              : '▶ Play';

        card.innerHTML = `
          <div class="stage-card-top">
            <span>${stage.code}</span>
            <span>${statusLabel}</span>
          </div>
          <h3>${stage.name}</h3>
          <p>${stage.subtitle}</p>
          <div class="stage-card-meta">
            <span>${stage.isBoss ? '🏆 ' + world.artifact : '◆ Need ' + stage.requiredDiamonds}</span>
            <span>${stage.isSecret ? 'Secret Vault' : world.name}</span>
          </div>
        `;

        if (unlocked) {
          card.addEventListener('click', () => this.startStage(stage.id, true));
        }
        this.el.stageGrid.appendChild(card);
      });
    }

    // -------------------------------------------------------------------------
    // STAGE INITIALIZATION
    // -------------------------------------------------------------------------
    startStage(stageId, showIntro = false) {
      const stage = window.DRLevels.getStage(stageId);
      if (!stage) return;

      this.stage = stage;
      this.grid = [];
      this.entities = [];
      this.particles = [];
      this.hookBeam = null;
      this.switches = new Map();
      this.openedChests = new Set();
      this.keys = { blue: 0, gold: 0 };
      this.purpleCount = 0;
      this.redCount = 0;
      this.lives = 3;
      this.boss = null;
      this.artifactClaimed = false;
      this.physicsTimer = 0;
      this.enemyTimer = 0;
      this.hazardTimer = 0;
      this.spikesActive = false;
      this.fireActive = false;
      this.heldDir = null;

      // Choose best unlocked tool
      if (this.save.tools.hammer) this.activeTool = 'hammer';
      else if (this.save.tools.hook) this.activeTool = 'hook';
      else this.activeTool = 'hands';

      for (let y = 0; y < ROWS; y++) {
        const row = [];
        for (let x = 0; x < COLS; x++) {
          const ch = stage.map[y][x];
          if (ch === '@') {
            this.player = {
              x, y,
              px: x * TILE, py: y * TILE,
              dir: 'down',
              animPhase: 0,
              sliding: false,
              slideDir: null,
              invuln: 0,
              toolSwing: 0
            };
            this.checkpoint = { x, y };
            row.push('.');
          } else if (ch === 's' || ch === 'p' || ch === 'n' || ch === 'y') {
            const typeMap = { s: 'snake', p: 'spider', n: 'knight', y: 'yeti' };
            this.entities.push({
              kind: 'enemy',
              type: typeMap[ch],
              x, y,
              dir: ch === 'p' ? 'down' : 'right',
              stunned: 0,
              alive: true
            });
            row.push('.');
          } else if (ch === 'A' || ch === 'B' || ch === 'Y') {
            const bType = ch === 'A' ? 'boss_anaconda' : ch === 'B' ? 'boss_knight' : 'boss_yeti';
            this.boss = {
              kind: 'boss',
              type: bType,
              name: stage.bossName,
              x, y,
              hp: stage.bossHp || 3,
              maxHp: stage.bossHp || 3,
              dir: 'left',
              stunned: 0,
              alive: true
            };
            this.entities.push(this.boss);
            row.push('.');
          } else if (ch === 'S') {
            this.switches.set(`${x},${y}`, false);
            row.push('S');
          } else {
            row.push(ch);
          }
        }
        this.grid.push(row);
      }

      this.showScreen('game');
      this.updateHUD();
      this.updateBossBar();

      if (showIntro && stage.intro) {
        this.showModal(
          stage.isBoss ? '☠️' : stage.isSecret ? '✨' : '🧭',
          `${stage.code}: ${stage.name}`,
          stage.intro,
          '',
          [{ label: 'Begin Chamber', primary: true, onClick: () => this.closeModal() }]
        );
      }
    }

    // -------------------------------------------------------------------------
    // GAME LOOP
    // -------------------------------------------------------------------------
    loop(timestamp) {
      const dt = Math.min(50, timestamp - (this.lastFrame || timestamp));
      this.lastFrame = timestamp;
      this.time = timestamp;

      if (this.screen === 'game' && !this.paused && this.el.modalOverlay.hidden) {
        this.update(dt);
      }
      if (this.screen === 'game') {
        this.render();
      }
      requestAnimationFrame(this.loop);
    }

    update(dt) {
      // Timers
      if (this.moveCooldown > 0) this.moveCooldown -= dt;
      if (this.hammerCooldown > 0) this.hammerCooldown -= dt;
      if (this.player.invuln > 0) this.player.invuln -= dt;
      if (this.player.toolSwing > 0) this.player.toolSwing -= dt;

      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) this.el.toast.hidden = true;
      }

      if (this.hookBeam) {
        this.hookBeam.life -= dt;
        if (this.hookBeam.life <= 0) this.hookBeam = null;
      }

      // Smooth player pixel interpolation
      const targetPx = this.player.x * TILE;
      const targetPy = this.player.y * TILE;
      const speed = 0.28 * dt;
      this.player.px += (targetPx - this.player.px) * Math.min(1, speed * 0.09);
      this.player.py += (targetPy - this.player.py) * Math.min(1, speed * 0.09);
      if (Math.abs(targetPx - this.player.px) < 0.8) this.player.px = targetPx;
      if (Math.abs(targetPy - this.player.py) < 0.8) this.player.py = targetPy;

      // Ice sliding
      if (this.player.sliding && this.moveCooldown <= 0) {
        const moved = this.tryMovePlayer(this.player.slideDir, true);
        if (!moved) {
          this.player.sliding = false;
          this.player.slideDir = null;
        }
      } else if (this.heldDir && this.moveCooldown <= 0 && !this.player.sliding) {
        this.tryMovePlayer(this.heldDir, false);
      }

      // Timed Hazards (Spikes & Fire)
      this.hazardTimer += dt;
      if (this.hazardTimer >= 2000) {
        this.hazardTimer = 0;
        this.spikesActive = !this.spikesActive;
        this.fireActive = !this.fireActive;
        this.checkPlayerTileHazard();
      }

      // Boulder & Icicle Gravity Physics
      this.physicsTimer += dt;
      if (this.physicsTimer >= 180) {
        this.physicsTimer = 0;
        this.updateGravity();
      }

      // Enemy & Boss AI
      this.enemyTimer += dt;
      if (this.enemyTimer >= 420) {
        this.enemyTimer = 0;
        this.updateEnemies();
      }

      // Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt * 0.06;
        p.y += p.vy * dt * 0.06;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      this.updateCompass();
    }

    // -------------------------------------------------------------------------
    // PLAYER MOVEMENT & INTERACTION
    // -------------------------------------------------------------------------
    dirDelta(dir) {
      if (dir === 'up') return [0, -1];
      if (dir === 'down') return [0, 1];
      if (dir === 'left') return [-1, 0];
      if (dir === 'right') return [1, 0];
      return [0, 0];
    }

    areGatesOpen() {
      if (this.stage.isBoss) {
        return !this.boss || !this.boss.alive;
      }
      if (this.switches.size === 0) return true;
      for (const v of this.switches.values()) {
        if (!v) return false;
      }
      return true;
    }

    isExitOpen() {
      if (this.stage.isBoss) {
        return (!this.boss || !this.boss.alive) && this.artifactClaimed;
      }
      return this.purpleCount >= this.stage.requiredDiamonds;
    }

    tryMovePlayer(dir, isSlide = false) {
      const [dx, dy] = this.dirDelta(dir);
      this.player.dir = dir;
      const nx = this.player.x + dx;
      const ny = this.player.y + dy;
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return false;

      const tile = this.grid[ny][nx];

      // Solid obstacles
      if (tile === '#' || tile === 'C') return false;
      if (tile === '=' && !this.areGatesOpen()) return false;

      // Locked doors
      if (tile === 'D') {
        if (this.keys.blue > 0) {
          this.keys.blue--;
          this.grid[ny][nx] = '.';
          window.DRSound.doorUnlock();
          this.spawnParticles(nx, ny, '#4fc3f7', 10);
          this.showToast('Unlocked Blue Door!');
          this.updateHUD();
        } else {
          this.showToast('Need a Blue Key!');
          return false;
        }
      } else if (tile === 'G') {
        if (this.keys.gold > 0) {
          this.keys.gold--;
          this.grid[ny][nx] = '.';
          window.DRSound.doorUnlock();
          this.spawnParticles(nx, ny, '#ffd54f', 10);
          this.showToast('Unlocked Gold Door!');
          this.updateHUD();
        } else {
          this.showToast('Need a Gold Key!');
          return false;
        }
      }

      // Pushable Boulder (horizontal only)
      if (tile === 'O') {
        if (dy !== 0) return false;
        const bx = nx + dx;
        const by = ny;
        if (bx < 0 || bx >= COLS) return false;
        const behind = this.grid[by][bx];
        const enemyAtBehind = this.entities.some((e) => e.alive && e.x === bx && e.y === by);
        if ((behind === '.' || behind === 'I' || behind === 'S') && !enemyAtBehind) {
          this.grid[ny][nx] = '.';
          this.grid[by][bx] = 'O';
          if (behind === 'S') {
            this.activateSwitch(bx, by);
          }
          window.DRSound.boulderPush();
        } else {
          return false;
        }
      }

      // Falling Icicle cannot be walked into directly
      if (tile === 'V') return false;

      // Move player
      this.player.x = nx;
      this.player.y = ny;
      this.player.animPhase += 1.4;
      this.moveCooldown = isSlide ? 95 : 135;

      // Handle tile stepped on
      if (tile === 'b') {
        this.grid[ny][nx] = '.';
        window.DRSound.bush();
        this.spawnParticles(nx, ny, '#66bb6a', 6);
      } else if (tile === 'I') {
        this.player.sliding = true;
        this.player.slideDir = dir;
        if (!isSlide) window.DRSound.iceSlide();
      } else {
        this.player.sliding = false;
        this.player.slideDir = null;
        if (!isSlide) window.DRSound.step();
      }

      this.handleTilePickupOrTrigger(nx, ny, tile);
      this.checkPlayerTileHazard();
      this.checkEnemyCollision();
      return true;
    }

    handleTilePickupOrTrigger(x, y, tile) {
      if (tile === 'd') {
        this.grid[y][x] = '.';
        this.purpleCount++;
        window.DRSound.diamond();
        this.spawnParticles(x, y, '#c56cf0', 8);
        if (this.purpleCount === this.stage.requiredDiamonds && !this.stage.isBoss) {
          this.showToast('Exit Door Unlocked!');
          window.DRSound.doorUnlock();
        }
        this.updateHUD();
      } else if (tile === 'R') {
        this.grid[y][x] = '.';
        this.redCount++;
        window.DRSound.redDiamond();
        this.spawnParticles(x, y, '#ff5252', 12);
        this.showToast('Found a rare Red Diamond!');
        this.updateHUD();
      } else if (tile === 'T') {
        const key = `${x},${y}`;
        if (!this.openedChests.has(key)) {
          this.openedChests.add(key);
          this.purpleCount += 3;
          this.redCount += 1;
          window.DRSound.redDiamond();
          this.spawnParticles(x, y, '#ffd54f', 14);
          this.showToast('Treasure Chest! +3 ◆  +1 ♦');
          this.updateHUD();
        }
      } else if (tile === 'K') {
        this.grid[y][x] = '.';
        this.keys.blue++;
        window.DRSound.key();
        this.showToast('Picked up Blue Key!');
        this.updateHUD();
      } else if (tile === 'k') {
        this.grid[y][x] = '.';
        this.keys.gold++;
        window.DRSound.key();
        this.showToast('Picked up Gold Key!');
        this.updateHUD();
      } else if (tile === '+') {
        this.grid[y][x] = '.';
        this.lives = Math.min(5, this.lives + 1);
        window.DRSound.checkpoint();
        this.spawnParticles(x, y, '#ff5252', 10);
        this.showToast('Extra Life Restored!');
        this.updateHUD();
      } else if (tile === 'M') {
        this.grid[y][x] = '.';
        this.save.tools.hammer = true;
        this.activeTool = 'hammer';
        persistSave(this.save);
        window.DRSound.redDiamond();
        this.spawnParticles(x, y, '#ffd54f', 16);
        this.showToast('Acquired Mystic Hammer! Press Space / 5 to smash cracked walls!');
        this.updateHUD();
      } else if (tile === 'U') {
        this.grid[y][x] = '.';
        this.save.tools.hook = true;
        this.activeTool = 'hook';
        persistSave(this.save);
        window.DRSound.redDiamond();
        this.spawnParticles(x, y, '#5ce1e6', 16);
        this.showToast('Acquired Mystic Hook! Press Space / 5 to grab items across pits!');
        this.updateHUD();
      } else if (tile === 'S') {
        this.activateSwitch(x, y);
      } else if (tile === 'H') {
        if (this.checkpoint.x !== x || this.checkpoint.y !== y) {
          this.checkpoint = { x, y };
          window.DRSound.checkpoint();
          this.spawnParticles(x, y, '#ffca28', 10);
          this.showToast('Checkpoint Activated!');
        }
      } else if (tile === '1' || tile === '2' || tile === '3') {
        const names = { '1': 'Fire Diamond', '2': 'Silver Diamond', '3': 'Ice Diamond' };
        this.grid[y][x] = '.';
        this.artifactClaimed = true;
        window.DRSound.bossVictory();
        this.spawnParticles(x, y, '#ffd54f', 24);
        this.showToast(`Claimed the ${names[tile]}! Head to the Exit!`);
        this.updateHUD();
      } else if (tile === 'X') {
        // Secret exit!
        if (this.stage.secretUnlocks && !this.save.unlockedSecrets.includes(this.stage.secretUnlocks)) {
          this.save.unlockedSecrets.push(this.stage.secretUnlocks);
          persistSave(this.save);
        }
        window.DRSound.bossVictory();
        this.completeStage(true);
      } else if (tile === 'E') {
        if (this.isExitOpen()) {
          this.completeStage(false);
        } else if (this.stage.isBoss) {
          this.showToast('Defeat the Boss & claim the Elemental Diamond first!');
        } else {
          const left = this.stage.requiredDiamonds - this.purpleCount;
          this.showToast(`Collect ${left} more purple diamond${left === 1 ? '' : 's'} to open Exit!`);
        }
      }
    }

    activateSwitch(x, y) {
      const key = `${x},${y}`;
      if (!this.switches.get(key)) {
        this.switches.set(key, true);
        window.DRSound.switchClick();
        if (this.areGatesOpen()) {
          this.showToast('All Switches Active — Iron Gates Opened!');
          window.DRSound.doorUnlock();
        } else {
          this.showToast('Switch Activated!');
        }
      }
    }

    checkPlayerTileHazard() {
      const tile = this.grid[this.player.y][this.player.x];
      if (tile === 'P') {
        this.damagePlayer('You fell into a chasm!');
      } else if (tile === '^' && this.spikesActive) {
        this.damagePlayer('Impaled by castle spikes!');
      } else if (tile === 'F' && this.fireActive) {
        this.damagePlayer('Scorched by a fire trap!');
      }
    }

    // -------------------------------------------------------------------------
    // TOOLS: MYSTIC HAMMER & MYSTIC GRAPPLING HOOK
    // -------------------------------------------------------------------------
    cycleTool() {
      const list = ['hands'];
      if (this.save.tools.hammer) list.push('hammer');
      if (this.save.tools.hook) list.push('hook');
      const idx = list.indexOf(this.activeTool);
      this.activeTool = list[(idx + 1) % list.length];
      window.DRSound.switchClick();
      this.updateHUD();
    }

    useActiveTool() {
      if (this.activeTool === 'hands') {
        if (this.save.tools.hammer) this.activeTool = 'hammer';
        else if (this.save.tools.hook) this.activeTool = 'hook';
        else {
          this.showToast('No special tool equipped yet!');
          return;
        }
        this.updateHUD();
      }

      if (this.activeTool === 'hammer') {
        this.useHammer();
      } else if (this.activeTool === 'hook') {
        this.useHook();
      }
    }

    useHammer() {
      if (this.hammerCooldown > 0) return;
      this.hammerCooldown = 360;
      this.player.toolSwing = 180;
      window.DRSound.hammer();

      const [dx, dy] = this.dirDelta(this.player.dir);
      const tx = this.player.x + dx;
      const ty = this.player.y + dy;
      if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return;

      if (this.grid[ty][tx] === 'C') {
        this.grid[ty][tx] = '.';
        this.spawnParticles(tx, ty, '#d7ccc8', 14);
        this.showToast('Smashed cracked wall!');
        return;
      }

      // Stun enemy or hit boss
      const target = this.entities.find((e) => e.alive && e.x === tx && e.y === ty);
      if (target) {
        if (target.kind === 'boss') {
          this.damageBoss(1);
        } else {
          target.stunned = 6;
          this.spawnParticles(tx, ty, '#ffeb3b', 10);
          this.showToast('Enemy stunned!');
        }
      }
    }

    useHook() {
      const [dx, dy] = this.dirDelta(this.player.dir);
      window.DRSound.hook();

      let endX = this.player.x;
      let endY = this.player.y;

      for (let dist = 1; dist <= 5; dist++) {
        const tx = this.player.x + dx * dist;
        const ty = this.player.y + dy * dist;
        if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) break;

        endX = tx;
        endY = ty;
        const tile = this.grid[ty][tx];

        // Hit enemy -> stun
        const enemy = this.entities.find((e) => e.alive && e.x === tx && e.y === ty);
        if (enemy) {
          enemy.stunned = 5;
          this.spawnParticles(tx, ty, '#5ce1e6', 8);
          break;
        }

        // Grabbable pickups!
        if (['d', 'R', 'K', 'k', '+', 'T'].includes(tile)) {
          this.handleTilePickupOrTrigger(tx, ty, tile);
          break;
        }

        // Remote switch flip!
        if (tile === 'S') {
          this.activateSwitch(tx, ty);
          break;
        }

        // Stop on solid walls / boulders / closed doors
        if (['#', 'C', 'O', 'D', 'G'].includes(tile) || (tile === '=' && !this.areGatesOpen())) {
          break;
        }
      }

      this.hookBeam = {
        x1: this.player.x * TILE + TILE / 2,
        y1: this.player.y * TILE + TILE / 2,
        x2: endX * TILE + TILE / 2,
        y2: endY * TILE + TILE / 2,
        life: 180
      };
    }

    // -------------------------------------------------------------------------
    // GRAVITY PHYSICS (BOULDERS & ICICLES)
    // -------------------------------------------------------------------------
    updateGravity() {
      const movedThisTick = new Set();

      // Scan bottom-up so falling objects don't teleport multiple rows in one tick
      for (let y = ROWS - 2; y >= 1; y--) {
        for (let x = 1; x < COLS - 1; x++) {
          const tile = this.grid[y][x];
          if (tile !== 'O' && tile !== 'V') continue;
          if (movedThisTick.has(`${x},${y}`)) continue;

          // Icicles only fall when air below AND player or boss is beneath (or already unsupported)
          if (tile === 'V') {
            let triggered = false;
            for (let scanY = y + 1; scanY < ROWS - 1; scanY++) {
              const st = this.grid[scanY][x];
              if (st === '#' || st === 'C' || st === 'b' || st === 'O') break;
              if (this.player.x === x && this.player.y === scanY) { triggered = true; break; }
              if (this.boss && this.boss.alive && this.boss.x === x && this.boss.y === scanY) { triggered = true; break; }
            }
            // Also fall if it's already off the ceiling (tile above is '.')
            if (!triggered && this.grid[y - 1][x] !== '.') continue;
          }

          const below = this.grid[y + 1][x];
          const playerBelow = this.player.x === x && this.player.y === y + 1;
          const entityBelow = this.entities.find((e) => e.alive && e.x === x && e.y === y + 1);

          if ((below === '.' || below === 'I' || below === 'S') && !playerBelow && !entityBelow) {
            this.grid[y][x] = '.';
            this.grid[y + 1][x] = tile;
            movedThisTick.add(`${x},${y + 1}`);
            if (below === 'S') this.activateSwitch(x, y + 1);

            // Check if it lands on someone next row or hits solid ground
            const afterBelow = this.grid[y + 2]?.[x];
            const hitEntity = this.entities.find((e) => e.alive && e.x === x && e.y === y + 2);
            const hitPlayer = this.player.x === x && this.player.y === y + 2;

            if (hitEntity) {
              if (hitEntity.kind === 'boss') {
                this.grid[y + 1][x] = '.';
                this.damageBoss(1);
                this.spawnParticles(x, y + 2, '#ffab40', 16);
              } else {
                hitEntity.alive = false;
                window.DRSound.enemyCrush();
                this.spawnParticles(x, y + 2, '#ff5252', 14);
                this.showToast('Enemy crushed!');
              }
            } else if (hitPlayer) {
              if (tile === 'V') this.grid[y + 1][x] = '.';
              this.damagePlayer('Crushed by falling rock!');
            } else if (afterBelow && afterBelow !== '.' && afterBelow !== 'I') {
              window.DRSound.boulderThud();
              if (tile === 'V') {
                // Icicle shatters on impact
                this.grid[y + 1][x] = '.';
                this.spawnParticles(x, y + 1, '#aef0ff', 10);
              }
            }
          } else if (tile === 'O' && below === 'O') {
            // Classic Boulder Dash roll-off left or right
            for (const side of [-1, 1]) {
              const sx = x + side;
              if (
                this.grid[y][sx] === '.' &&
                this.grid[y + 1][sx] === '.' &&
                !(this.player.x === sx && (this.player.y === y || this.player.y === y + 1)) &&
                !this.entities.some((e) => e.alive && e.x === sx && (e.y === y || e.y === y + 1))
              ) {
                this.grid[y][x] = '.';
                this.grid[y][sx] = 'O';
                movedThisTick.add(`${sx},${y}`);
                break;
              }
            }
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // ENEMY & BOSS AI
    // -------------------------------------------------------------------------
    updateEnemies() {
      for (const e of this.entities) {
        if (!e.alive) continue;
        if (e.stunned > 0) {
          e.stunned--;
          continue;
        }

        if (e.kind === 'boss') {
          this.moveBoss(e);
        } else {
          this.moveStandardEnemy(e);
        }
      }
      this.checkEnemyCollision();
    }

    canEnemyEnter(x, y) {
      if (x < 1 || x >= COLS - 1 || y < 1 || y >= ROWS - 1) return false;
      const t = this.grid[y][x];
      if (!['.', 'I', 'S', '^', 'F'].includes(t)) return false;
      if (this.entities.some((other) => other.alive && other.x === x && other.y === y)) return false;
      return true;
    }

    moveStandardEnemy(e) {
      const dirs = e.type === 'spider' ? ['down', 'up'] : ['right', 'left'];
      if (!dirs.includes(e.dir)) e.dir = dirs[0];

      const [dx, dy] = this.dirDelta(e.dir);
      if (this.canEnemyEnter(e.x + dx, e.y + dy)) {
        e.x += dx;
        e.y += dy;
      } else {
        e.dir = e.dir === dirs[0] ? dirs[1] : dirs[0];
      }
    }

    moveBoss(b) {
      // Boss pursues player within the arena while staying mobile
      const candidates = [];
      const dx = this.player.x - b.x;
      const dy = this.player.y - b.y;
      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx > 0) candidates.push('right');
        if (dx < 0) candidates.push('left');
        if (dy > 0) candidates.push('down');
        if (dy < 0) candidates.push('up');
      } else {
        if (dy > 0) candidates.push('down');
        if (dy < 0) candidates.push('up');
        if (dx > 0) candidates.push('right');
        if (dx < 0) candidates.push('left');
      }
      candidates.push('left', 'right', 'up', 'down');

      for (const dir of candidates) {
        const [mx, my] = this.dirDelta(dir);
        if (this.canEnemyEnter(b.x + mx, b.y + my)) {
          b.x += mx;
          b.y += my;
          b.dir = dir;
          break;
        }
      }
    }

    checkEnemyCollision() {
      if (this.player.invuln > 0) return;
      const hit = this.entities.find((e) => e.alive && e.stunned <= 0 && e.x === this.player.x && e.y === this.player.y);
      if (hit) {
        this.damagePlayer(`Attacked by ${hit.kind === 'boss' ? hit.name : 'a temple guardian'}!`);
      }
    }

    damageBoss(amount) {
      if (!this.boss || !this.boss.alive) return;
      this.boss.hp = Math.max(0, this.boss.hp - amount);
      this.boss.stunned = 4;
      window.DRSound.bossHit();
      this.spawnParticles(this.boss.x, this.boss.y, '#ff5252', 18);
      this.updateBossBar();

      if (this.boss.hp <= 0) {
        this.boss.alive = false;
        window.DRSound.bossVictory();
        this.spawnParticles(this.boss.x, this.boss.y, '#ffd54f', 32);
        this.showToast(`${this.boss.name} DEFEATED! The vault gates have opened!`);
        this.updateBossBar();
        this.updateHUD();
      } else {
        this.showToast(`${this.boss.name} hit! (${this.boss.hp}/${this.boss.maxHp} HP left)`);
      }
    }

    damagePlayer(reason) {
      if (this.player.invuln > 0) return;
      this.lives--;
      window.DRSound.hurt();
      this.spawnParticles(this.player.x, this.player.y, '#ff5252', 14);
      this.updateHUD();

      if (this.lives <= 0) {
        this.showModal(
          '💀',
          'Expedition Failed',
          `${reason} Don't give up — every temple puzzle has a solution!`,
          '',
          [
            { label: '↺ Retry Chamber', primary: true, onClick: () => { this.closeModal(); this.startStage(this.stage.id, false); } },
            { label: '🗺 World Map', primary: false, onClick: () => this.showScreen('map') }
          ]
        );
      } else {
        this.showToast(`${reason} Respawned at checkpoint!`);
        this.player.x = this.checkpoint.x;
        this.player.y = this.checkpoint.y;
        this.player.px = this.checkpoint.x * TILE;
        this.player.py = this.checkpoint.y * TILE;
        this.player.sliding = false;
        this.player.invuln = 1800;
      }
    }

    // -------------------------------------------------------------------------
    // STAGE COMPLETION
    // -------------------------------------------------------------------------
    completeStage(viaSecret) {
      const stage = this.stage;
      if (!this.save.completedStages.includes(stage.id)) {
        this.save.completedStages.push(stage.id);
      }
      this.save.totalPurple += this.purpleCount;
      this.save.totalRed += this.redCount;

      let artifactMsg = '';
      if (stage.artifactReward) {
        this.save.artifacts[stage.artifactReward] = true;
        const names = { fire: 'Fire Diamond', silver: 'Silver Diamond', ice: 'Ice Diamond' };
        artifactMsg = ` You recovered the legendary ${names[stage.artifactReward]}!`;
      }
      persistSave(this.save);

      if (stage.isBoss) window.DRSound.bossVictory();
      else window.DRSound.stageClear();

      const allThree = this.save.artifacts.fire && this.save.artifacts.silver && this.save.artifacts.ice;
      const worldStages = window.DRLevels.getWorldStages(stage.world).filter((s) => !s.isSecret);
      const curIdx = worldStages.findIndex((s) => s.id === stage.id);
      const nextStage = !viaSecret && curIdx >= 0 && curIdx + 1 < worldStages.length ? worldStages[curIdx + 1] : null;

      let body = viaSecret
        ? `You discovered a hidden Secret Portal! A bonus Secret Vault is now unlocked on the World Map.`
        : `You conquered ${stage.name}!${artifactMsg}`;

      if (stage.id === 'tibet-4' && allThree) {
        body = 'CONGRATULATIONS! With the Fire, Silver, and Ice Diamonds united, the Ancient Seal is restored! You have beaten Diamond Rush!';
      }

      const actions = [];
      if (viaSecret && stage.secretUnlocks) {
        actions.push({
          label: '✨ Enter Secret Vault',
          primary: true,
          onClick: () => { this.closeModal(); this.startStage(stage.secretUnlocks, true); }
        });
      } else if (nextStage) {
        actions.push({
          label: `▶ Next: ${nextStage.code}`,
          primary: true,
          onClick: () => { this.closeModal(); this.startStage(nextStage.id, true); }
        });
      } else if (stage.id === 'angkor-5') {
        actions.push({
          label: '🏰 Travel to Bavaria',
          primary: true,
          onClick: () => { this.save.selectedWorld = 'bavaria'; persistSave(this.save); this.showScreen('map'); }
        });
      } else if (stage.id === 'bavaria-4') {
        actions.push({
          label: '🏔 Travel to Tibet',
          primary: true,
          onClick: () => { this.save.selectedWorld = 'tibet'; persistSave(this.save); this.showScreen('map'); }
        });
      }

      actions.push({
        label: '🗺 World Map',
        primary: actions.length === 0,
        onClick: () => this.showScreen('map')
      });

      this.showModal(
        stage.isBoss ? '🏆' : viaSecret ? '✨' : '◆',
        viaSecret ? 'Secret Portal Discovered!' : stage.isBoss ? 'Boss Defeated!' : 'Chamber Cleared!',
        body,
        `<span style="color:#c56cf0">◆ +${this.purpleCount} Purple</span><span style="color:#ff5252">♦ +${this.redCount} Red</span>`,
        actions
      );
    }

    // -------------------------------------------------------------------------
    // HUD, COMPASS, PARTICLES & MODALS
    // -------------------------------------------------------------------------
    updateHUD() {
      this.el.hudLives.textContent = '♥'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, 3 - this.lives));
      this.el.hudPurple.textContent = this.stage.isBoss
        ? `◆ ${this.purpleCount}`
        : `◆ ${this.purpleCount}/${this.stage.requiredDiamonds}`;
      this.el.hudRed.textContent = `♦ ${this.redCount}`;
      this.el.hudStageName.textContent = `${this.stage.code}: ${this.stage.name}`;

      if (this.stage.isBoss) {
        this.el.hudObjective.textContent = this.boss && this.boss.alive
          ? 'Drop boulders/icicles or strike boss with Hammer!'
          : this.artifactClaimed
            ? 'Reach the Exit!'
            : 'Claim the Elemental Diamond!';
      } else {
        this.el.hudObjective.textContent = this.isExitOpen()
          ? 'Exit Unlocked — Head to the glowing door!'
          : `Gather ${this.stage.requiredDiamonds - this.purpleCount} more ◆ to unlock Exit`;
      }

      const keyParts = [];
      if (this.keys.blue > 0) keyParts.push(`🔵×${this.keys.blue}`);
      if (this.keys.gold > 0) keyParts.push(`🟡×${this.keys.gold}`);
      this.el.hudKeys.textContent = keyParts.length ? keyParts.join(' ') : '—';

      const toolLabels = { hands: '✋ Hands', hammer: '🔨 Hammer', hook: '🪝 Hook' };
      this.el.hudToolBtn.textContent = toolLabels[this.activeTool] || '✋ Hands';
    }

    updateBossBar() {
      if (this.stage && this.stage.isBoss && this.boss) {
        this.el.bossBar.hidden = false;
        this.el.bossName.textContent = this.boss.name;
        const pct = (this.boss.hp / this.boss.maxHp) * 100;
        this.el.bossHpFill.style.width = `${pct}%`;
      } else {
        this.el.bossBar.hidden = true;
      }
    }

    updateCompass() {
      if (!this.stage || !this.player) return;
      let ex = -1, ey = -1;
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (this.grid[y][x] === 'E') { ex = x; ey = y; break; }
        }
      }
      if (ex < 0) return;
      const angle = Math.atan2(ey - this.player.y, ex - this.player.x) * (180 / Math.PI) + 90;
      this.el.compassNeedle.style.transform = `rotate(${angle.toFixed(0)}deg)`;
    }

    showToast(msg) {
      this.el.toast.textContent = msg;
      this.el.toast.hidden = false;
      this.toastTimer = 2600;
    }

    showModal(icon, title, body, statsHtml, actions) {
      this.el.modalIcon.textContent = icon;
      this.el.modalTitle.textContent = title;
      this.el.modalBody.textContent = body;
      this.el.modalStats.innerHTML = statsHtml;
      this.el.modalActions.innerHTML = '';
      actions.forEach((a) => {
        const btn = document.createElement('button');
        btn.className = a.primary ? 'primary-btn' : 'secondary-btn';
        btn.textContent = a.label;
        btn.addEventListener('click', a.onClick);
        this.el.modalActions.appendChild(btn);
      });
      this.el.modalOverlay.hidden = false;
    }

    closeModal() {
      this.el.modalOverlay.hidden = true;
    }

    spawnParticles(gx, gy, color, count = 8) {
      const cx = gx * TILE + TILE / 2;
      const cy = gy * TILE + TILE / 2;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const spd = 1 + Math.random() * 2.5;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          color,
          size: 2 + Math.random() * 2.5,
          life: 320 + Math.random() * 220
        });
      }
    }

    // -------------------------------------------------------------------------
    // RENDERER
    // -------------------------------------------------------------------------
    render() {
      const ctx = this.ctx;
      const S = window.DRSprites;
      const world = this.stage.world;
      const gatesOpen = this.areGatesOpen();
      const exitOpen = this.isExitOpen();

      ctx.clearRect(0, 0, COLS * TILE, ROWS * TILE);

      // 1. Tiles
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const px = x * TILE;
          const py = y * TILE;
          const tile = this.grid[y][x];

          S.drawFloor(ctx, px, py, TILE, world, x, y);

          switch (tile) {
            case '#': S.drawWall(ctx, px, py, TILE, world, false); break;
            case 'C': S.drawWall(ctx, px, py, TILE, world, true); break;
            case 'b': S.drawBush(ctx, px, py, TILE, world); break;
            case 'I': S.drawIce(ctx, px, py, TILE); break;
            case 'P': S.drawPit(ctx, px, py, TILE, world, this.time); break;
            case 'O': S.drawBoulder(ctx, px, py, TILE, world); break;
            case 'V': S.drawIcicle(ctx, px, py, TILE, world); break;
            case 'd': S.drawDiamond(ctx, px, py, TILE, '#c56cf0', '#e040fb', this.time); break;
            case 'R': S.drawDiamond(ctx, px, py, TILE, '#ff5252', '#ff1744', this.time); break;
            case 'T': S.drawChest(ctx, px, py, TILE, this.openedChests.has(`${x},${y}`)); break;
            case 'K': S.drawKey(ctx, px, py, TILE, '#4fc3f7'); break;
            case 'k': S.drawKey(ctx, px, py, TILE, '#ffd54f'); break;
            case 'D': S.drawDoor(ctx, px, py, TILE, '#4fc3f7'); break;
            case 'G': S.drawDoor(ctx, px, py, TILE, '#ffd54f'); break;
            case 'S': S.drawSwitch(ctx, px, py, TILE, !!this.switches.get(`${x},${y}`)); break;
            case '=': S.drawGate(ctx, px, py, TILE, gatesOpen); break;
            case '^': S.drawSpikes(ctx, px, py, TILE, this.spikesActive); break;
            case 'F': S.drawFireTrap(ctx, px, py, TILE, this.fireActive, this.time); break;
            case 'H': S.drawCheckpoint(ctx, px, py, TILE, this.checkpoint.x === x && this.checkpoint.y === y, this.time); break;
            case 'E': S.drawExit(ctx, px, py, TILE, exitOpen, false, this.time); break;
            case 'X': S.drawExit(ctx, px, py, TILE, true, true, this.time); break;
            case 'M': S.drawToolPickup(ctx, px, py, TILE, 'hammer', this.time); break;
            case 'U': S.drawToolPickup(ctx, px, py, TILE, 'hook', this.time); break;
            case '+': S.drawToolPickup(ctx, px, py, TILE, 'heart', this.time); break;
            case '1': S.drawElementalDiamond(ctx, px, py, TILE, 'fire', this.time); break;
            case '2': S.drawElementalDiamond(ctx, px, py, TILE, 'silver', this.time); break;
            case '3': S.drawElementalDiamond(ctx, px, py, TILE, 'ice', this.time); break;
          }
        }
      }

      // 2. Grappling Hook Beam
      if (this.hookBeam) {
        ctx.save();
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(this.hookBeam.x1, this.hookBeam.y1);
        ctx.lineTo(this.hookBeam.x2, this.hookBeam.y2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.hookBeam.x2, this.hookBeam.y2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Enemies & Bosses
      for (const e of this.entities) {
        if (!e.alive) continue;
        S.drawEnemy(ctx, e.x * TILE, e.y * TILE, TILE, e.type, this.time, e.stunned);
      }

      // 4. Explorer (Player)
      if (this.player) {
        S.drawPlayer(
          ctx,
          this.player.px,
          this.player.py,
          TILE,
          this.player.dir,
          this.player.animPhase,
          this.player.toolSwing,
          this.player.invuln > 0
        );
      }

      // 5. Particles
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 400));
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.DRGame = new DiamondRushGame();
  });
})();
