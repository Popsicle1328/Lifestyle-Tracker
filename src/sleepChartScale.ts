/** The visible range controls the scale. Never let a record outside the current window affect the axis. */
export function paddedDomain(values: Array<number | null | undefined>, padding: number, fallback: [number, number]): [number, number] {
 const finite = values.filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
 if (!finite.length) return fallback;
 return [Math.min(...finite) - padding, Math.max(...finite) + padding];
}

/** The ticks fit INSIDE the padded interval; the actual axis extremes stay exactly one hour beyond the data. */
export function hourTicks(domain: [number, number], hourUnit: number): number[] {
 const spanHours = (domain[1] - domain[0]) / hourUnit;
 const step = spanHours > 14 ? 3 * hourUnit : spanHours > 8 ? 2 * hourUnit : hourUnit;
 const first = Math.ceil(domain[0] / step) * step;
 const out: number[] = [];
 for (let value = first; value <= domain[1] + 1e-6; value += step) out.push(Number(value.toFixed(6)));
 return out;
}

/** Overnight chart coordinates are hours since the assigned sleep date's midnight. */
export function clockCoordinate(hours: number): string {
 const minutes = Math.round(hours * 60);
 const dayOffset = Math.floor(minutes / 1440);
 const withinDay = ((minutes % 1440) + 1440) % 1440;
 const clock = `${String(Math.floor(withinDay / 60)).padStart(2,'0')}:${String(withinDay % 60).padStart(2,'0')}`;
 return dayOffset > 0 ? `${clock} +${dayOffset}d` : dayOffset < 0 ? `${clock} ${dayOffset}d` : clock;
}

/** A line gradient is coloured by the y-value rather than arbitrary date position. */
export function sleepGradientStops(domain: [number, number], thresholds: number[], colorFor: (value: number) => string) {
 const [min, max] = domain;
 const knots = [min, ...thresholds.filter(value => value > min && value < max), max].sort((a,b) => a-b);
 return knots.map(value => ({offset: `${((value - min) / (max - min) * 100).toFixed(3)}%`, color: colorFor(value)}));
}
