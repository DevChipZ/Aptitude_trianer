export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildUniqueOptions(correctVal, distractors, formatter = (v) => String(v)) {
  const correctStr = formatter(correctVal);
  const set = new Set([correctStr]);
  for (const d of distractors) {
    const s = formatter(d);
    if (s !== correctStr && !s.includes('NaN')) {
      set.add(s);
    }
    if (set.size === 4) break;
  }
  let offset = 1;
  while (set.size < 4) {
    const fallback = typeof correctVal === 'number'
      ? formatter(Number((correctVal + (offset % 2 === 0 ? offset : -offset)).toFixed(2)))
      : `${correctStr} (${offset})`;
    if (fallback !== correctStr) set.add(fallback);
    offset++;
  }
  const options = shuffle([...set]);
  return {
    options,
    correctIndex: options.indexOf(correctStr)
  };
}
