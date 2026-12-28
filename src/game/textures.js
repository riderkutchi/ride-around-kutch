import * as THREE from 'three';

const cache = {};

function makeCanvasTex(key, w, h, drawFn, repeatX = 1, repeatY = 1) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  cache[key] = tex;
  return tex;
}

export function getAsphaltTexture(repX = 1, repY = 22) {
  return makeCanvasTex(`asphalt_${repX}_${repY}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#474952';
    ctx.fillRect(0, 0, w, h);
    // Subtle asphalt grain
    for (let i = 0; i < 2400; i++) {
      const shade = 55 + Math.floor(Math.random() * 45);
      ctx.fillStyle = `rgb(${shade},${shade},${shade + 5})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    // Dusty Indian road edges
    const gradL = ctx.createLinearGradient(0, 0, 28, 0);
    gradL.addColorStop(0, 'rgba(180,152,120,0.45)');
    gradL.addColorStop(1, 'rgba(180,152,120,0)');
    ctx.fillStyle = gradL;
    ctx.fillRect(0, 0, 28, h);

    const gradR = ctx.createLinearGradient(w - 28, 0, w, 0);
    gradR.addColorStop(0, 'rgba(180,152,120,0)');
    gradR.addColorStop(1, 'rgba(180,152,120,0.45)');
    ctx.fillStyle = gradR;
    ctx.fillRect(w - 28, 0, 28, h);

    // Center dashed lane line
    ctx.fillStyle = 'rgba(255, 244, 210, 0.72)';
    ctx.fillRect(w / 2 - 3, 20, 6, 95);
  }, repX, repY);
}

export function getFootpathTexture(repX = 2, repY = 48) {
  // Iconic red-and-white checkered Indian footpath pavers (from screenshot)
  return makeCanvasTex(`footpath_${repX}_${repY}`, 128, 128, (ctx, w, h) => {
    const s = 32;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        const isRed = ((x / s + y / s) % 2) === 0;
        ctx.fillStyle = isRed ? '#c86058' : '#e8dfd5';
        ctx.fillRect(x, y, s, s);
        ctx.strokeStyle = 'rgba(80,60,55,0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
      }
    }
  }, repX, repY);
}

export function getIndianFacadeTexture(variant = 0) {
  const palettes = [
    { wall: '#e4d5c3', trim: '#c9b49c', shutter: '#5c5956', accent: '#2f7a8a' },
    { wall: '#ecd8be', trim: '#d4b48c', shutter: '#4f5a63', accent: '#c95346' },
    { wall: '#dcd4c8', trim: '#b8ae9f', shutter: '#46544d', accent: '#d9912b' },
    { wall: '#f0dfd0', trim: '#d6baa2', shutter: '#5e4b45', accent: '#3e6e58' },
  ];
  const p = palettes[variant % palettes.length];

  return makeCanvasTex(`facade_${variant}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = p.wall;
    ctx.fillRect(0, 0, w, h);

    // Horizontal floor ledges / balconies
    const floors = 4;
    const fh = h / floors;
    for (let f = 0; f < floors; f++) {
      const y = f * fh;
      // Balcony slab
      ctx.fillStyle = p.trim;
      ctx.fillRect(0, y + fh - 8, w, 8);

      // Ground floor shops with rolling shutters & colourful signboards
      if (f === floors - 1) {
        ctx.fillStyle = p.accent;
        ctx.fillRect(6, y + 4, w - 12, 12);
        for (let sx = 12; sx < w - 12; sx += 58) {
          ctx.fillStyle = p.shutter;
          ctx.fillRect(sx, y + 20, 46, fh - 26);
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1.5;
          for (let ly = y + 26; ly < y + fh - 8; ly += 6) {
            ctx.beginPath();
            ctx.moveTo(sx + 2, ly);
            ctx.lineTo(sx + 44, ly);
            ctx.stroke();
          }
        }
      } else {
        // Upper floor Indian windows, grills & drying clothes / balcony railing
        for (let wx = 14; wx < w - 14; wx += 58) {
          ctx.fillStyle = '#383d4a';
          ctx.fillRect(wx, y + 12, 42, 30);
          ctx.fillStyle = 'rgba(255, 224, 150, 0.25)';
          ctx.fillRect(wx + 3, y + 15, 36, 24);
          // Window grill bars
          ctx.strokeStyle = '#22242c';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx + 21, y + 12);
          ctx.lineTo(wx + 21, y + 42);
          ctx.moveTo(wx, y + 27);
          ctx.lineTo(wx + 42, y + 27);
          ctx.stroke();
          // Chhajja sunshade above window
          ctx.fillStyle = p.trim;
          ctx.fillRect(wx - 4, y + 8, 50, 5);
        }
      }
    }
  }, 1, 1);
}

export function getTreeTrunkTexture() {
  // Authentic Indian white-and-red painted street tree trunks!
  return makeCanvasTex('tree_trunk', 64, 128, (ctx, w, h) => {
    ctx.fillStyle = '#6b4a33';
    ctx.fillRect(0, 0, w, h);
    // White lime paint near bottom
    ctx.fillStyle = '#f2ede6';
    ctx.fillRect(0, h * 0.56, w, h * 0.44);
    // Terracotta red band in middle
    ctx.fillStyle = '#c43e2d';
    ctx.fillRect(0, h * 0.72, w, h * 0.14);
  }, 1, 1);
}

export function getSandstoneTexture() {
  return makeCanvasTex('sandstone', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d99357';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120, 62, 24, 0.25)';
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      const offset = (y / 24) % 2 === 0 ? 0 : 24;
      for (let x = offset; x < w; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 24); ctx.stroke();
      }
    }
    // Arched palace windows
    ctx.fillStyle = '#4a2538';
    for (let x = 28; x < w - 20; x += 64) {
      ctx.beginPath();
      ctx.arc(x + 16, 130, 16, Math.PI, 0);
      ctx.lineTo(x + 32, 185);
      ctx.lineTo(x, 185);
      ctx.closePath();
      ctx.fill();
    }
  }, 2, 1);
}

export function getPlateTexture(text = 'GJ 12') {
  return makeCanvasTex(`plate_${text}`, 128, 48, (ctx, w, h) => {
    ctx.fillStyle = '#ffd026';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2);
  }, 1, 1);
}
