/**
 * Diamond Rush — Crisp Procedural Tile, Character & Boss Renderer
 * Renders sharp 32x32 pixel-crisp graphics tailored to Angkor Wat, Bavaria, and Tibet.
 */
(function () {
  const PALETTES = {
    angkor: {
      floor: '#2b251c',
      floorAlt: '#322b20',
      wallBase: '#5d4d38',
      wallLight: '#7c684d',
      wallDark: '#3c3123',
      wallAccent: '#388e3c', // jungle moss
      bushOuter: '#1f6f35',
      bushInner: '#39b555',
      bushHi: '#7be382',
      hazardBg: '#3a1208',
      hazardGlow: '#ff5722',
      boulderMain: '#7d7468',
      boulderHi: '#a99f91',
      boulderDark: '#4a433b'
    },
    bavaria: {
      floor: '#1f222d',
      floorAlt: '#262a38',
      wallBase: '#454b5e',
      wallLight: '#636c87',
      wallDark: '#292d3a',
      wallAccent: '#7884a3',
      bushOuter: '#6e768d', // cobweb / rubble
      bushInner: '#a7b0c7',
      bushHi: '#dfe6f5',
      hazardBg: '#0c101b',
      hazardGlow: '#3949ab',
      boulderMain: '#697080',
      boulderHi: '#939cb0',
      boulderDark: '#3a3f4a'
    },
    tibet: {
      floor: '#1d2d3b',
      floorAlt: '#233647',
      wallBase: '#4c6b85',
      wallLight: '#7ea4c4',
      wallDark: '#2c4254',
      wallAccent: '#b8e8ff', // frost cap
      bushOuter: '#8db9d4', // snowdrift
      bushInner: '#c8e9fa',
      bushHi: '#ffffff',
      hazardBg: '#0a2033',
      hazardGlow: '#00bcd4',
      boulderMain: '#6e8ba3',
      boulderHi: '#a4c4de',
      boulderDark: '#3b5163'
    }
  };

  function getPalette(world) {
    return PALETTES[world] || PALETTES.angkor;
  }

  function drawFloor(ctx, x, y, s, world, gx, gy) {
    const p = getPalette(world);
    ctx.fillStyle = (gx + gy) % 2 === 0 ? p.floor : p.floorAlt;
    ctx.fillRect(x, y, s, s);
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(x + 2, y + 2, s - 4, 2);
  }

  function drawWall(ctx, x, y, s, world, cracked = false) {
    const p = getPalette(world);
    ctx.fillStyle = p.wallDark;
    ctx.fillRect(x, y, s, s);

    // Brick pattern
    ctx.fillStyle = p.wallBase;
    ctx.fillRect(x + 1, y + 1, s - 2, s / 2 - 2);
    ctx.fillRect(x + 1, y + s / 2 + 1, s / 2 - 2, s / 2 - 2);
    ctx.fillRect(x + s / 2 + 1, y + s / 2 + 1, s / 2 - 2, s / 2 - 2);

    // Top highlight bevel
    ctx.fillStyle = p.wallLight;
    ctx.fillRect(x + 1, y + 1, s - 2, 2);
    ctx.fillRect(x + 1, y + s / 2 + 1, s / 2 - 2, 2);
    ctx.fillRect(x + s / 2 + 1, y + s / 2 + 1, s / 2 - 2, 2);

    // World accent (moss / frost)
    if (!cracked) {
      ctx.fillStyle = p.wallAccent;
      if (world === 'angkor') {
        ctx.fillRect(x + 3, y + 2, 6, 3);
        ctx.fillRect(x + 19, y + 1, 7, 4);
      } else if (world === 'tibet') {
        ctx.fillRect(x + 1, y + 1, s - 2, 4);
      }
    } else {
      // Cracked wall markings (hammer target!)
      ctx.strokeStyle = '#181410';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 5);
      ctx.lineTo(x + 14, y + 15);
      ctx.lineTo(x + 10, y + 25);
      ctx.moveTo(x + 14, y + 15);
      ctx.lineTo(x + 25, y + 21);
      ctx.moveTo(x + 22, y + 6);
      ctx.lineTo(x + 15, y + 13);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245,197,66,0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2.5, y + 2.5, s - 5, s - 5);
    }
  }

  function drawBush(ctx, x, y, s, world) {
    const p = getPalette(world);
    if (world === 'bavaria') {
      // Cobweb / wooden crate foliage
      ctx.strokeStyle = p.bushInner;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 4); ctx.lineTo(x + s - 4, y + s - 4);
      ctx.moveTo(x + s - 4, y + 4); ctx.lineTo(x + 4, y + s - 4);
      ctx.moveTo(x + s / 2, y + 2); ctx.lineTo(x + s / 2, y + s - 2);
      ctx.moveTo(x + 2, y + s / 2); ctx.lineTo(x + s - 2, y + s / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s / 2, y + s / 2, s * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    // Lush bush (Angkor) or snowdrift (Tibet)
    const cx = x + s / 2;
    const cy = y + s / 2;
    ctx.fillStyle = p.bushOuter;
    ctx.beginPath();
    ctx.arc(cx - 6, cy + 3, 9, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy + 3, 9, 0, Math.PI * 2);
    ctx.arc(cx, cy - 4, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.bushInner;
    ctx.beginPath();
    ctx.arc(cx - 5, cy + 1, 6, 0, Math.PI * 2);
    ctx.arc(cx + 5, cy + 1, 6, 0, Math.PI * 2);
    ctx.arc(cx, cy - 5, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.bushHi;
    ctx.fillRect(cx - 4, cy - 8, 4, 3);
    ctx.fillRect(cx + 3, cy - 2, 3, 2);
  }

  function drawIce(ctx, x, y, s) {
    ctx.fillStyle = '#53b8d9';
    ctx.fillRect(x, y, s, s);
    ctx.fillStyle = '#8be4ff';
    ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 12); ctx.lineTo(x + 14, y + 5);
    ctx.moveTo(x + 14, y + 25); ctx.lineTo(x + 25, y + 14);
    ctx.stroke();
  }

  function drawPit(ctx, x, y, s, world, time) {
    const p = getPalette(world);
    ctx.fillStyle = p.hazardBg;
    ctx.fillRect(x, y, s, s);

    const pulse = 0.45 + 0.35 * Math.sin(time * 0.004 + (x + y) * 0.05);
    ctx.fillStyle = p.hazardGlow;
    ctx.globalAlpha = pulse;
    ctx.fillRect(x + 3, y + 4, s - 6, s - 8);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    const waveY = y + s / 2 + Math.sin(time * 0.005 + x * 0.1) * 3;
    ctx.beginPath();
    ctx.moveTo(x + 5, waveY);
    ctx.quadraticCurveTo(x + s / 2, waveY - 4, x + s - 5, waveY);
    ctx.stroke();
  }

  function drawBoulder(ctx, x, y, s, world) {
    const p = getPalette(world);
    const cx = x + s / 2;
    const cy = y + s / 2;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, y + s - 4, s * 0.38, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main rock
    ctx.fillStyle = p.boulderDark;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.boulderMain;
    ctx.beginPath();
    ctx.arc(cx - 1, cy - 1, s * 0.37, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.boulderHi;
    ctx.beginPath();
    ctx.arc(cx - 5, cy - 5, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawIcicle(ctx, x, y, s, world) {
    const cx = x + s / 2;
    ctx.fillStyle = world === 'tibet' ? '#aef0ff' : '#a89f91';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 3);
    ctx.lineTo(x + s - 6, y + 3);
    ctx.lineTo(cx, y + s - 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 4);
    ctx.lineTo(cx, y + 4);
    ctx.lineTo(cx - 2, y + s - 10);
    ctx.closePath();
    ctx.fill();
  }

  function drawDiamond(ctx, x, y, s, color, glow, time) {
    const cx = x + s / 2;
    const cy = y + s / 2 + Math.sin(time * 0.006 + x * 0.08) * 1.8;

    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx, cy + 10);
    ctx.lineTo(cx - 9, cy);
    ctx.closePath();
    ctx.fill();

    // Inner facet
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.lineTo(cx - 4, cy - 1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawElementalDiamond(ctx, x, y, s, kind, time) {
    const colors = {
      fire: ['#ff9800', '#ff3d00'],
      silver: ['#eceff1', '#90a4ae'],
      ice: ['#80deea', '#00e5ff']
    };
    const [main, glow] = colors[kind] || colors.fire;
    const cx = x + s / 2;
    const cy = y + s / 2 + Math.sin(time * 0.005) * 2.5;

    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 16;
    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 13);
    ctx.lineTo(cx + 11, cy - 2);
    ctx.lineTo(cx + 7, cy + 11);
    ctx.lineTo(cx - 7, cy + 11);
    ctx.lineTo(cx - 11, cy - 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawChest(ctx, x, y, s, opened) {
    ctx.fillStyle = opened ? '#4e342e' : '#795548';
    ctx.fillRect(x + 4, y + 8, s - 8, s - 12);
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 4, y + 8, s - 8, s - 12);
    if (!opened) {
      ctx.fillStyle = '#f5c542';
      ctx.fillRect(x + 4, y + 14, s - 8, 3);
      ctx.fillRect(x + s / 2 - 2, y + 13, 4, 6);
    } else {
      ctx.fillStyle = '#1b120e';
      ctx.fillRect(x + 6, y + 10, s - 12, 6);
    }
  }

  function drawKey(ctx, x, y, s, color) {
    const cx = x + s / 2;
    const cy = y + s / 2;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx - 5, cy, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 1, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx + 10, cy + 4);
    ctx.moveTo(cx + 6, cy);
    ctx.lineTo(cx + 6, cy + 4);
    ctx.stroke();
  }

  function drawDoor(ctx, x, y, s, color) {
    ctx.fillStyle = '#2b241d';
    ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 3.5, y + 3.5, s - 7, s - 7);
    // Keyhole
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + s / 2, y + s / 2 - 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + s / 2 - 1.5, y + s / 2, 3, 6);
  }

  function drawSwitch(ctx, x, y, s, pressed) {
    ctx.fillStyle = '#37474f';
    ctx.fillRect(x + 5, y + 5, s - 10, s - 10);
    ctx.fillStyle = pressed ? '#4caf50' : '#ff9800';
    ctx.fillRect(x + 9, y + 9, s - 18, s - 18);
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 5.5, y + 5.5, s - 11, s - 11);
  }

  function drawGate(ctx, x, y, s, open) {
    if (open) {
      ctx.strokeStyle = 'rgba(144,164,174,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 3, y + 3, s - 6, s - 6);
      return;
    }
    ctx.fillStyle = '#263238';
    ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
    ctx.fillStyle = '#90a4ae';
    for (let i = 6; i < s - 4; i += 6) {
      ctx.fillRect(x + i, y + 3, 2.5, s - 6);
    }
    ctx.fillRect(x + 3, y + s / 2 - 2, s - 6, 4);
  }

  function drawSpikes(ctx, x, y, s, active) {
    ctx.fillStyle = '#262b33';
    ctx.fillRect(x + 4, y + 4, s - 8, s - 8);
    if (active) {
      ctx.fillStyle = '#e0e7ef';
      const pts = [
        [x + 8, y + 12], [x + 16, y + 12], [x + 24, y + 12],
        [x + 8, y + 24], [x + 16, y + 24], [x + 24, y + 24]
      ];
      pts.forEach(([px, py]) => {
        ctx.beginPath();
        ctx.moveTo(px - 3, py + 3);
        ctx.lineTo(px + 3, py + 3);
        ctx.lineTo(px, py - 5);
        ctx.closePath();
        ctx.fill();
      });
    } else {
      ctx.fillStyle = '#546170';
      ctx.fillRect(x + 8, y + 10, 3, 3);
      ctx.fillRect(x + 20, y + 10, 3, 3);
      ctx.fillRect(x + 8, y + 20, 3, 3);
      ctx.fillRect(x + 20, y + 20, 3, 3);
    }
  }

  function drawFireTrap(ctx, x, y, s, active, time) {
    ctx.fillStyle = '#3e2723';
    ctx.beginPath();
    ctx.arc(x + s / 2, y + s / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b100e';
    ctx.beginPath();
    ctx.arc(x + s / 2, y + s / 2, 4, 0, Math.PI * 2);
    ctx.fill();

    if (active) {
      const flicker = Math.sin(time * 0.03) * 2;
      ctx.save();
      ctx.shadowColor = '#ff5722';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ff5722';
      ctx.beginPath();
      ctx.arc(x + s / 2, y + s / 2, 11 + flicker * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffeb3b';
      ctx.beginPath();
      ctx.arc(x + s / 2, y + s / 2, 6 + flicker * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCheckpoint(ctx, x, y, s, active, time) {
    const cx = x + s / 2;
    ctx.fillStyle = '#5d6678';
    ctx.fillRect(cx - 7, y + s - 9, 14, 6);
    ctx.fillRect(cx - 4, y + 12, 8, 12);

    if (active) {
      const f = Math.sin(time * 0.02) * 2;
      ctx.save();
      ctx.shadowColor = '#ffca28';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ff9800';
      ctx.beginPath();
      ctx.arc(cx, y + 10, 6 + f * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff59d';
      ctx.beginPath();
      ctx.arc(cx, y + 10, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#2d3340';
      ctx.beginPath();
      ctx.arc(cx, y + 11, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawExit(ctx, x, y, s, open, secret, time) {
    const cx = x + s / 2;
    ctx.fillStyle = secret ? '#4a148c' : '#4e3f2d';
    ctx.beginPath();
    ctx.arc(cx, y + 14, 12, Math.PI, 0);
    ctx.lineTo(cx + 12, y + s - 2);
    ctx.lineTo(cx - 12, y + s - 2);
    ctx.closePath();
    ctx.fill();

    if (open || secret) {
      const pulse = 0.65 + 0.35 * Math.sin(time * 0.008);
      ctx.save();
      ctx.shadowColor = secret ? '#e040fb' : '#ffd54f';
      ctx.shadowBlur = 14;
      ctx.fillStyle = secret ? `rgba(224,64,251,${pulse})` : `rgba(255,213,79,${pulse})`;
      ctx.beginPath();
      ctx.arc(cx, y + 15, 8, Math.PI, 0);
      ctx.lineTo(cx + 8, y + s - 3);
      ctx.lineTo(cx - 8, y + s - 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#1d1814';
      ctx.beginPath();
      ctx.arc(cx, y + 15, 8, Math.PI, 0);
      ctx.lineTo(cx + 8, y + s - 3);
      ctx.lineTo(cx - 8, y + s - 3);
      ctx.closePath();
      ctx.fill();
      // Lock bar
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 6, y + 16); ctx.lineTo(cx + 6, y + 24);
      ctx.moveTo(cx + 6, y + 16); ctx.lineTo(cx - 6, y + 24);
      ctx.stroke();
    }
  }

  function drawToolPickup(ctx, x, y, s, type, time) {
    const cy = y + s / 2 + Math.sin(time * 0.006) * 2;
    const cx = x + s / 2;
    ctx.save();
    ctx.shadowColor = '#f5c542';
    ctx.shadowBlur = 10;
    if (type === 'hammer') {
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(cx - 2, cy - 2, 4, 12);
      ctx.fillStyle = '#cfd8dc';
      ctx.fillRect(cx - 9, cy - 9, 18, 8);
      ctx.fillStyle = '#f5c542';
      ctx.fillRect(cx - 9, cy - 9, 18, 2);
    } else if (type === 'hook') {
      ctx.strokeStyle = '#cfd8dc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 8);
      ctx.lineTo(cx + 4, cy - 4);
      ctx.stroke();
      ctx.strokeStyle = '#f5c542';
      ctx.beginPath();
      ctx.arc(cx + 5, cy - 5, 5, -Math.PI * 0.2, Math.PI * 1.1);
      ctx.stroke();
    } else if (type === 'heart') {
      ctx.fillStyle = '#ff5252';
      ctx.beginPath();
      ctx.arc(cx - 4, cy - 2, 5, 0, Math.PI * 2);
      ctx.arc(cx + 4, cy - 2, 5, 0, Math.PI * 2);
      ctx.moveTo(cx - 9, cy);
      ctx.lineTo(cx, cy + 10);
      ctx.lineTo(cx + 9, cy);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlayer(ctx, x, y, s, dir, animPhase, toolSwing, invuln) {
    if (invuln && Math.floor(performance.now() / 80) % 2 === 0) {
      return; // Blink when invulnerable
    }
    const cx = x + s / 2;
    const cy = y + s / 2;
    const bob = Math.sin(animPhase) * 1.5;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, y + s - 3, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(cx - 6, y + s - 8, 4, 5);
    ctx.fillRect(cx + 2, y + s - 8, 4, 5);

    // Explorer Jacket
    ctx.fillStyle = '#c49a6c';
    ctx.fillRect(cx - 7, cy - 2 + bob, 14, 11);
    // Scarf / belt
    ctx.fillStyle = '#d84315';
    ctx.fillRect(cx - 7, cy - 2 + bob, 14, 3);

    // Face
    ctx.fillStyle = '#ffcc99';
    ctx.fillRect(cx - 6, cy - 10 + bob, 12, 9);

    // Eyes based on facing direction
    ctx.fillStyle = '#1a1a1a';
    if (dir === 'left') {
      ctx.fillRect(cx - 5, cy - 7 + bob, 2, 2);
      ctx.fillRect(cx - 1, cy - 7 + bob, 2, 2);
    } else if (dir === 'right') {
      ctx.fillRect(cx - 1, cy - 7 + bob, 2, 2);
      ctx.fillRect(cx + 3, cy - 7 + bob, 2, 2);
    } else if (dir === 'down') {
      ctx.fillRect(cx - 4, cy - 6 + bob, 2, 2);
      ctx.fillRect(cx + 2, cy - 6 + bob, 2, 2);
    }

    // Iconic Adventurer Hat
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(cx - 10, cy - 12 + bob, 20, 3);
    ctx.fillRect(cx - 7, cy - 16 + bob, 14, 5);
    ctx.fillStyle = '#f5c542';
    ctx.fillRect(cx - 7, cy - 13 + bob, 14, 1.5);

    // Hammer swing flash
    if (toolSwing > 0) {
      ctx.save();
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 3;
      const dx = dir === 'left' ? -14 : dir === 'right' ? 14 : 0;
      const dy = dir === 'up' ? -14 : dir === 'down' ? 14 : 0;
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEnemy(ctx, x, y, s, type, time, stunned) {
    const cx = x + s / 2;
    const cy = y + s / 2;
    const wiggle = Math.sin(time * 0.012 + x) * 2;

    ctx.save();
    if (stunned > 0) {
      ctx.globalAlpha = 0.65;
    }

    if (type === 'snake') {
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.arc(cx, cy + 4, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#66bb6a';
      ctx.beginPath();
      ctx.arc(cx + wiggle, cy - 4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffeb3b';
      ctx.fillRect(cx - 3 + wiggle, cy - 6, 2, 2);
      ctx.fillRect(cx + 1 + wiggle, cy - 6, 2, 2);
      // Red tongue
      ctx.fillStyle = '#ff5252';
      ctx.fillRect(cx - 1 + wiggle, cy - 1, 2, 4);
    } else if (type === 'spider') {
      ctx.strokeStyle = '#263238';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath();
        ctx.moveTo(cx, cy); ctx.lineTo(cx + i * 12, cy - 6 + wiggle);
        ctx.moveTo(cx, cy); ctx.lineTo(cx + i * 12, cy + 6 - wiggle);
        ctx.stroke();
      }
      ctx.fillStyle = '#37474f';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(cx - 3, cy - 2, 2, 2);
      ctx.fillRect(cx + 1, cy - 2, 2, 2);
    } else if (type === 'knight') {
      ctx.fillStyle = '#546e7a';
      ctx.fillRect(cx - 8, cy - 4, 16, 14);
      ctx.fillStyle = '#90a4ae';
      ctx.fillRect(cx - 7, cy - 12, 14, 10);
      // Visor
      ctx.fillStyle = '#111';
      ctx.fillRect(cx - 5, cy - 8, 10, 3);
      ctx.fillStyle = '#ff5252';
      ctx.fillRect(cx - 3, cy - 8, 2, 2);
      ctx.fillRect(cx + 1, cy - 8, 2, 2);
    } else if (type === 'yeti') {
      ctx.fillStyle = '#cfd8dc';
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eceff1';
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(cx - 4, cy - 7, 2.5, 2.5);
      ctx.fillRect(cx + 1.5, cy - 7, 2.5, 2.5);
    } else if (type.startsWith('boss_')) {
      // Boss rendering with dramatic aura
      const aura = type === 'boss_anaconda' ? '#ff5722' : type === 'boss_knight' ? '#b388ff' : '#00e5ff';
      ctx.shadowColor = aura;
      ctx.shadowBlur = 14;
      if (type === 'boss_anaconda') {
        ctx.fillStyle = '#b71c1c';
        ctx.beginPath();
        ctx.arc(cx, cy + 2, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8a65';
        ctx.beginPath();
        ctx.arc(cx + wiggle, cy - 4, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffeb3b';
        ctx.fillRect(cx - 4 + wiggle, cy - 7, 3, 3);
        ctx.fillRect(cx + 2 + wiggle, cy - 7, 3, 3);
      } else if (type === 'boss_knight') {
        ctx.fillStyle = '#263238';
        ctx.fillRect(cx - 11, cy - 5, 22, 17);
        ctx.fillStyle = '#ffd54f';
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 11, cy - 5, 22, 17);
        ctx.fillStyle = '#37474f';
        ctx.fillRect(cx - 9, cy - 14, 18, 11);
        ctx.fillStyle = '#ff1744';
        ctx.fillRect(cx - 5, cy - 10, 10, 3);
      } else {
        // boss_yeti
        ctx.fillStyle = '#b3e5fc';
        ctx.beginPath();
        ctx.arc(cx, cy + 2, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#00b0ff';
        ctx.fillRect(cx - 5, cy - 8, 3, 3);
        ctx.fillRect(cx + 2, cy - 8, 3, 3);
      }
    }

    if (stunned > 0) {
      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('★', cx - 5, y + 6);
    }

    ctx.restore();
  }

  window.DRSprites = {
    drawFloor,
    drawWall,
    drawBush,
    drawIce,
    drawPit,
    drawBoulder,
    drawIcicle,
    drawDiamond,
    drawElementalDiamond,
    drawChest,
    drawKey,
    drawDoor,
    drawSwitch,
    drawGate,
    drawSpikes,
    drawFireTrap,
    drawCheckpoint,
    drawExit,
    drawToolPickup,
    drawPlayer,
    drawEnemy
  };
})();
