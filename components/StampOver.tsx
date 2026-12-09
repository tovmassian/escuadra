import type { ReactNode } from 'react';
import { View } from 'react-native';

// Hangs the exam's stamp (`ExamStamp`) over the top edge of the view it sits in,
// out of that view's layout, so nothing around it moves: `lift` above the edge,
// `inset` in from its left or right, in a box `room` wide so the stamp's word
// never wraps. Results and the share picture hang it over the score's "/N";
// Difficulty's Exam mode row over its best.
// Every inset is a number on an anchor of no height at the edge, never a
// percentage: React Native's layout keeps Yoga's legacy errata on, and one of
// them resolves an absolute view's percentage insets against the room its
// parents offered rather than the view's own box. `bottom: '100%'` from the
// "/N" put the stamp over the screen's top bar on both phones, while the web
// build, which follows CSS, put it where it belongs.
export function StampOver({
  side,
  inset,
  lift,
  room,
  children,
}: {
  /** The edge's end the stamp lines up with. */
  side: 'left' | 'right';
  inset: number;
  lift: number;
  room: number;
  children: ReactNode;
}) {
  const left = side === 'left';
  return (
    <View
      style={[
        { position: 'absolute', top: 0, height: 0 },
        left ? { left: inset } : { right: inset },
      ]}
      pointerEvents="none"
    >
      <View
        style={[
          {
            position: 'absolute',
            bottom: lift,
            width: room,
            alignItems: left ? 'flex-start' : 'flex-end',
          },
          left ? { left: 0 } : { right: 0 },
        ]}
      >
        {children}
      </View>
    </View>
  );
}
