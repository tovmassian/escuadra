// A round's active time (#221) as Results, Difficulty and the exam's row show it
// (spec 2026-12-07 §2). Pure; the spoken form is `messages.common.timeSpoken`.

export interface ClockParts {
  hours: number;
  minutes: number;
  seconds: number;
}

export function clockParts(ms: number): ClockParts {
  const total = Math.max(0, Math.round(ms / 1000));
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** "1:42", or "1:02:07" from an hour. Digits only, so never translated. */
export function clockText(ms: number): string {
  const { hours, minutes, seconds } = clockParts(ms);
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${ss}` : `${minutes}:${ss}`;
}
