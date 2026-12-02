// state.js — keadaan kebun dan aturan pergantian hari.
// Semua angka permainan tinggal di sini; render hanya membaca, input hanya memanggil.

import { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH, seasonOf, dayInSeason, growthPerDay, cropGrowsIn, isFestivalDay } from './crops.js';

export const COLS = 5;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;

export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Cangkul', hint: 'Cangkul tanah kosong' },
  { id: 'seed', key: '2', name: 'Benih', hint: 'Tanam benih terpilih' },
  { id: 'water', key: '3', name: 'Penyiram', hint: 'Siram petak (air penuh)' },
  { id: 'harvest', key: '4', name: 'Panen', hint: 'Petik tanaman siap panen' },
  { id: 'compost', key: '5', name: 'Kompos', hint: 'Pulihkan kesuburan (+40)' },
];

export const COMPOST_COST = 3;

export function newPlot() {
  return { tilled: false, crop: null, growth: 0, water: 0, fertility: 100, justWatered: false, justPlanted: false };
}

export function newGarden() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(newPlot());
  return {
    day: 1,
    coins: 40,
    plots,
    seeds: { lobak: 5, selada: 3, wortel: 3, stroberi: 0, terong: 0, cabai: 0, labu: 0 },
    harvest: { lobak: 0, selada: 0, wortel: 0, stroberi: 0, terong: 0, cabai: 0, labu: 0 },
    tool: 'hoe',
    selectedSeed: 'lobak',
    message: 'Selamat datang di Lembah Embun! Cangkul petak, tanam benih, lalu siram.',
    log: [],
    rainToday: false,
    festivalBonus: false,
    totalHarvested: 0,
    totalEarned: 0,
  };
}

export function plotStage(plot) {
  if (!plot.crop) return 'empty';
  const crop = CROPS[plot.crop];
  const p = plot.growth / crop.days;
  if (p <= 0) return 'seed';
  if (p < 0.34) return 'sprout';
  if (p < 0.67) return 'young';
  if (p < 1) return 'mature';
  return 'ready';
}

export function isReady(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].days;
}

export function readyCount(state) {
  return state.plots.filter(isReady).length;
}

export function plantedCount(state) {
  return state.plots.filter((p) => p.crop !== null).length;
}

function say(state, text) {
  state.message = text;
  state.log.unshift(`Hari ${state.day}: ${text}`);
  if (state.log.length > 6) state.log.pop();
}

// Satu aksi pada satu petak. Mengembalikan true bila sesuatu berubah.
export function useToolOnPlot(state, index, rng = Math.random) {
  const plot = state.plots[index];
  if (!plot) return false;
  plot.justWatered = false;
  plot.justPlanted = false;
  const season = seasonOf(state.day);
  switch (state.tool) {
    case 'hoe': {
      if (plot.tilled) { say(state, 'Petak ini sudah dicangkul.'); return false; }
      if (plot.crop) { say(state, 'Ada tanaman di sini — panen dulu sebelum mencangkul ulang.'); return false; }
      plot.tilled = true;
      say(state, 'Tanah dicangkul, siap ditanami.');
      return true;
    }
    case 'seed': {
      const id = state.selectedSeed;
      const crop = CROPS[id];
      if (!plot.tilled) { say(state, 'Cangkul dulu petaknya sebelum menanam.'); return false; }
      if (plot.crop) { say(state, 'Petak ini sudah ditanami.'); return false; }
      if ((state.seeds[id] || 0) <= 0) { say(state, `${crop.name} habis — beli di Toko Benih. (klik benih di toko)`); return false; }
      if (!cropGrowsIn(crop, season.id)) { say(state, `${crop.name} tidak tumbuh di ${season.name}. Coba musim lain.`); return false; }
      state.seeds[id]--;
      plot.crop = id;
      plot.growth = 0;
      plot.justPlanted = true;
      say(state, `${crop.name} ditanam. Siram supaya tumbuh! (alat 3)`);
      return true;
    }
    case 'water': {
      if (!plot.tilled) { say(state, 'Tidak ada yang perlu disiram di tanah liar.'); return false; }
      if (plot.water >= 100) { say(state, 'Petak ini sudah basah kuyup.'); return false; }
      plot.water = 100;
      plot.justWatered = true;
      say(state, plot.crop ? `Air segar untuk ${CROPS[plot.crop].name}.` : 'Tanah dibasahi, siap ditanami.');
      return true;
    }
    case 'harvest': {
      if (!plot.crop) { say(state, 'Tidak ada tanaman untuk dipanen di sini.'); return false; }
      if (!isReady(plot)) { say(state, `${CROPS[plot.crop].name} belum siap — tunggu ${CROPS[plot.crop].days - plot.growth} hari lagi.`); return false; }
      const crop = CROPS[plot.crop];
      state.harvest[plot.crop] += crop.yield;
      state.totalHarvested += crop.yield;
      plot.fertility = Math.max(0, plot.fertility - 25);
      plot.crop = null;
      plot.growth = 0;
      plot.water = Math.max(0, plot.water - 20);
      say(state, `Panen ${crop.yield}x ${crop.name}! Jual di keranjang panen. Kesuburan petak turun.`);
      return true;
    }
    case 'compost': {
      if (!plot.tilled) { say(state, 'Kompos hanya berguna di petak yang sudah dicangkul.'); return false; }
      if (plot.fertility >= 100) { say(state, 'Tanah ini sudah subur penuh.'); return false; }
      if (state.coins < COMPOST_COST) { say(state, `Kompos butuh ${COMPOST_COST} koin.`); return false; }
      state.coins -= COMPOST_COST;
      plot.fertility = Math.min(100, plot.fertility + 40);
      say(state, `Kompos ditabur — kesuburan naik ke ${plot.fertility}%.`);
      return true;
    }
    default:
      return false;
  }
}

export function buySeed(state, id) {
  const crop = CROPS[id];
  if (!crop) return false;
  if (state.coins < crop.seedCost) { say(state, `Koin kurang untuk ${crop.name} (${crop.seedCost} koin). Jual panen dulu.`); return false; }
  state.coins -= crop.seedCost;
  state.seeds[id] = (state.seeds[id] || 0) + 1;
  state.selectedSeed = id;
  say(state, `Beli 1 benih ${crop.name} (${crop.seedCost} koin). Benih terpilih: ${crop.name}.`);
  return true;
}

export function sellHarvest(state) {
  // Bonus festival dihitung dari hari yang SEDANG berjalan saat tombol
  // ditekan, bukan dari penanda festivalBonus (penanda itu di-set saat
  // akhiri hari dari hari yang baru berakhir, jadi tertinggal satu hari).
  const festival = isFestivalDay(state.day);
  state.festivalBonus = festival;
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    if (n > 0) {
      let price = CROPS[id].sell;
      if (festival) price *= 2;
      total += n * price;
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) { say(state, 'Keranjang panen kosong — panen dulu, baru jual.'); return false; }
  state.coins += total;
  state.totalEarned += total;
  say(state, `Terjual ${count} hasil panen seharga ${total} koin${festival ? ' (BONUS FESTIVAL x2!)' : ''}.`);
  return true;
}

// Akhiri hari: hujan, tumbuh, air berkurang, tanah kosong pulih, musim berjalan.
export function endDay(state, rng = Math.random) {
  const season = seasonOf(state.day);
  const festival = isFestivalDay(state.day);
  state.festivalBonus = festival;
  const rain = rng() < 0.25;
  state.rainToday = rain;
  let grew = 0;
  let thirsty = 0;
  for (const plot of state.plots) {
    plot.justWatered = false;
    plot.justPlanted = false;
    if (rain && plot.tilled) plot.water = 100;
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      if (plot.water > 0 && plot.fertility > 0) {
        const g = growthPerDay(crop, season);
        if (g > 0) {
          plot.growth = Math.min(crop.days, plot.growth + g);
          grew++;
        }
      } else if (plot.crop) {
        thirsty++;
      }
      plot.water = Math.max(0, plot.water - 35);
    } else if (plot.tilled) {
      plot.fertility = Math.min(100, plot.fertility + 10);
      plot.water = Math.max(0, plot.water - 35);
    }
  }
  state.day++;
  const next = seasonOf(state.day);
  let text = rain ? `Hujan turun semalaman — semua petak tersiram gratis! ${grew} tanaman tumbuh.` : `${grew} tanaman tumbuh semalaman.`;
  if (thirsty > 0) text += ` ${thirsty} tanaman kehausan (tidak disiram).`;
  if (next.id !== season.id) text += ` Musim berganti: ${next.name}! ${next.note}`;
  if (festival) text += ' FESTIVAL PANEN hari ini — harga jual x2!';
  say(state, text);
  return { rain, grew, thirsty, seasonChanged: next.id !== season.id };
}

export { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH, seasonOf, dayInSeason };
