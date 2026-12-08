import { describe, expect, it } from 'vitest';
import { beats, stripEnd } from '@/lib/celebration';

describe('stripEnd', () => {
  it("is today's pass beat for a level's 10", () => {
    expect(stripEnd(10)).toBe(480);
    expect(stripEnd(23)).toBe(1000);
  });
});

describe('beats', () => {
  it("keeps a fail's and a pass's timeline as it was", () => {
    expect(beats('fail', 10)).toEqual({
      strike: null,
      stamp: null,
      title: 300,
      verdict: 340,
      time: 380,
      label: 300,
      list: 300,
      wall: null,
      actions: 520,
      lands: null,
      end: 1200,
    });
    expect(beats('passed', 10)).toEqual({
      strike: 480,
      stamp: null,
      title: 480,
      verdict: 520,
      time: 560,
      label: 480,
      list: 480,
      wall: null,
      actions: 700,
      lands: 960,
      end: 1200,
    });
  });

  it("moves a passed exam's timeline until its strip has filled", () => {
    expect(beats('passed', 23)).toEqual({
      strike: 1000,
      stamp: null,
      title: 1000,
      verdict: 1040,
      time: 1080,
      label: 1000,
      list: 1000,
      wall: null,
      actions: 1220,
      lands: 1480,
      end: 1720,
    });
    expect(beats('passed', 28).strike).toBe(stripEnd(28));
  });

  it("times a level's flawless 10 from its strip: about 2 s", () => {
    expect(beats('excellent', 10)).toEqual({
      strike: 480,
      stamp: null,
      title: 960,
      verdict: 1000,
      wall: 980,
      label: 1040,
      time: 1080,
      list: 1080,
      actions: 1660,
      lands: 1180,
      end: 1960,
    });
  });

  it("times an exam's flawless 23 as the canvas does: actions at 2.7 s", () => {
    expect(beats('excellent', 23)).toEqual({
      strike: 1000,
      stamp: null,
      title: 1480,
      verdict: 1520,
      wall: 1500,
      label: 1560,
      time: 1600,
      list: 1600,
      actions: 2700,
      lands: 1700,
      end: 3000,
    });
  });
});

describe("beats, with the exam's stamp", () => {
  it('has no stamp unless asked, so a level is unchanged', () => {
    expect(beats('fail', 10).stamp).toBeNull();
    expect(beats('passed', 10).stamp).toBeNull();
    expect(beats('excellent', 10).stamp).toBeNull();
  });

  it("lands a pass's stamp on the strike's beat, with the haptic as it lands", () => {
    // An exam's 23: the strike at 1000 as before; the haptic 180 ms on, where the
    // ball would have landed at 1480.
    const stamped = beats('passed', 23, true);
    expect(stamped.stamp).toBe(1000);
    expect(stamped.lands).toBe(1180);
    expect(stamped.end).toBe(1720);
    expect(stamped.end).toBe(beats('passed', 23).end);
  });

  it("lands a flawless exam's stamp on the strike's beat", () => {
    const stamped = beats('excellent', 23, true);
    expect(stamped.stamp).toBe(1000);
    expect(stamped.lands).toBe(1180);
    expect(stamped.end).toBe(3000);
    expect(stamped.end).toBe(beats('excellent', 23).end);
  });

  it("lands a fail's stamp once its strip has filled, silently, and waits for it", () => {
    // A squad's 33: its strip fills at 1400, and the stamp lands by 1580, after
    // the fail's own 1200 end.
    const stamped = beats('fail', 33, true);
    expect(stamped.stamp).toBe(1400);
    expect(stamped.lands).toBeNull();
    expect(stamped.end).toBe(1580);
    expect(stamped.title).toBe(beats('fail', 33).title);
  });

  it("ends a short fail's celebration when it always did, its stamp landed by then", () => {
    // A squad's 11: the stamp starts at 520 and has landed before the fail's end.
    const stamped = beats('fail', 11, true);
    expect(stamped.stamp).toBe(520);
    expect(stamped.end).toBe(1200);
    expect(stamped.end).toBe(beats('fail', 11).end);
  });
});
