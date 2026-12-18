class SeededRandom {
  constructor(seed = 'sunrise') {
    this.value = 2166136261;
    for (const char of String(seed)) this.value = Math.imul(this.value ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  next() {
    this.value = (this.value + 0x6D2B79F5) >>> 0;
    let t = this.value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  pick(items) { return items[Math.floor(this.next() * items.length)]; }
  shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
    return result;
  }
}
