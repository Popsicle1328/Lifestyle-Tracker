/** Daymark skincare: completion-only, local-calendar date utilities. */
export function dateKey(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) throw new Error('Invalid date');
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export function parseNight(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new Error('Invalid calendar date');
  const [year, month, day] = key.split('-').map(Number);
  const result = new Date(year, month - 1, day, 12, 0, 0);
  if (dateKey(result) !== key) throw new Error('Invalid calendar date');
  return result;
}

export function shiftNight(key, delta) {
  const d = parseNight(key);
  d.setDate(d.getDate() + delta);
  return dateKey(d);
}

/** Late-night entry up to 03:59 belongs to the preceding evening. */
export function activeNightKey(now = new Date()) {
  const d = new Date(now);
  if (Number.isNaN(d.getTime())) throw new Error('Invalid current date');
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  return dateKey(d);
}

/** Gray by default; only an explicitly saved completion is highlighted. */
export function isCompleted(night, records) {
  return records?.[night]?.status === 'done';
}

/** Monday-first month grid, padded with adjacent-month gray cells. */
export function calendarMonth(year, monthIndex) {
  const first = new Date(year, monthIndex, 1, 12);
  if (Number.isNaN(first.getTime())) throw new Error('Invalid month');
  const leading = (first.getDay() + 6) % 7;
  const lastDay = new Date(year, monthIndex + 1, 0, 12).getDate();
  const total = Math.ceil((leading + lastDay) / 7) * 7;
  const start = new Date(year, monthIndex, 1 - leading, 12);
  return Array.from({length: total}, (_, index) => {
    const d = new Date(start);
    d.setDate(start.getDate() + index);
    return {night: dateKey(d), day: d.getDate(), inMonth: d.getMonth() === first.getMonth() && d.getFullYear() === first.getFullYear()};
  });
}

export function countCompletedForMonth(year, monthIndex, records) {
  const days = new Date(year, monthIndex + 1, 0, 12).getDate();
  let completed = 0;
  for (let day = 1; day <= days; day += 1) {
    if (isCompleted(dateKey(new Date(year, monthIndex, day, 12)), records)) completed += 1;
  }
  return completed;
}

export function lastSevenCount(records, currentNight) {
  let completed = 0;
  for (let i = 0; i < 7; i += 1) {
    if (isCompleted(shiftNight(currentNight, -i), records)) completed += 1;
  }
  return completed;
}

/** Current streak is allowed to run through yesterday until tonight is logged. */
export function completedStreak(records, currentNight) {
  let night = isCompleted(currentNight, records) ? currentNight : shiftNight(currentNight, -1);
  let length = 0;
  while (isCompleted(night, records) && length < 50000) {
    length += 1;
    night = shiftNight(night, -1);
  }
  return length;
}

export function validRecord(row) {
  if (!row || typeof row !== 'object' || row.status !== 'done') return false;
  try { parseNight(row.night); return true; } catch { return false; }
}
