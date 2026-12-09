// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

// User-visible text lives in i18n/ (#142). jsx-no-literals catches JSX text
// and string children; its own attribute option can't tell a label from an
// enum, so attributes go through no-restricted-syntax: a lettered string in
// any prop fails unless the prop is on this list of props that are never
// shown or spoken. A new enum prop fails until it is added here — on purpose.
//
// Escapes that remain, by design of a lint rule: call arguments
// (`fn('Hello')`); object-valued props (`accessibilityValue={{ text }}`);
// strings built outside JSX and passed by variable; attributes whose letters
// are all non-ASCII (the regex is [A-Za-z]). Flat config replaces rule
// options, so any future `no-restricted-syntax` entry for these files must
// merge in these selectors, or it silently switches the guard off.
const SILENT_PROPS = [
  'key',
  'testID',
  'nativeID',
  'accessibilityRole',
  'accessibilityLabelledBy',
  'accessibilityLiveRegion',
  'importantForAccessibility',
  'pointerEvents',
  'style',
  'variant',
  'size',
  'contentFit',
  'cachePolicy',
  'keyboardShouldPersistTaps',
  'behavior',
  'autoCapitalize',
  'keyboardType',
  'returnKeyType',
  'submitBehavior',
  'autoComplete',
  'textContentType',
  'importantForAutofill',
  'decelerationRate',
  'animationType',
  'gradient',
  'side',
  'lineTone',
  'gridKey',
];
const shownProp = `JSXAttribute:not([name.name=/^(${SILENT_PROPS.join('|')})$/])`;
const wordy =
  ':matches(Literal[value=/[A-Za-z]/], TemplateLiteral:has(TemplateElement[value.raw=/[A-Za-z]/]))';
const wrap =
  ':matches(ConditionalExpression, LogicalExpression, TSAsExpression, TSSatisfiesExpression)';
const host = `:matches(JSXElement, JSXFragment, ${shownProp}) > JSXExpressionContainer`;
const useCatalog = 'User-visible text comes from the i18n catalog: `const t = useT()`.';
// Guardrail 5 (#247): a spacing step moved by a number, or a numeric hitSlop, is
// a hard-coded spacing value.
const useSpacing =
  'Spacing comes from the tokens (guardrail 5): `spacing.nudge` or `spacing.hair` for an optical offset, or a new token.';
const spacingStep = "MemberExpression[object.name='spacing']";
// React Native keeps Yoga's legacy errata on, and one resolves an absolute view's
// percentage insets against the room its parents offered, not its own box:
// `bottom: '100%'` put the exam's stamp over the top bar on both phones, while the
// web build placed it right (2026-12-09).
const useNumericInset =
  "A percentage inset lands elsewhere on a phone than on the web: hang it from an edge with numbers, as `StampOver` does.";

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ['dist/*', '.expo/*', 'node_modules/*'],
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    // Reduce Motion is read live, through one hook (#227), and an entering fade
    // comes from `lib/entering.ts`, which leaves it out under it (#231).
    files: [
      'app/**/*.{ts,tsx}',
      'components/**/*.{ts,tsx}',
      'hooks/**/*.{ts,tsx}',
      'lib/**/*.{ts,tsx}',
    ],
    ignores: ['hooks/useReduceMotion.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native-reanimated',
              importNames: ['useReducedMotion'],
              message:
                "It reads Reduce Motion once, as the app starts: use `useReduceMotion` from '@/hooks/useReduceMotion'.",
            },
            {
              name: 'react-native-reanimated',
              importNames: ['FadeIn'],
              message:
                "Under Reduce Motion it can leave a view at opacity 0 on Android: use `fadeIn` from '@/lib/entering'.",
            },
          ],
        },
      ],
    },
  },
  {
    // On Android, Hermes builds a new collator for every `localeCompare` call: sorting
    // the exam's 183 nationalities held a tap for seconds (2026-12-08). Tests run on
    // Node, where it is the reference.
    files: [
      'app/**/*.{ts,tsx}',
      'components/**/*.{ts,tsx}',
      'hooks/**/*.{ts,tsx}',
      'i18n/**/*.{ts,tsx}',
      'lib/**/*.{ts,tsx}',
      'stores/**/*.{ts,tsx}',
      'theme/**/*.{ts,tsx}',
    ],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          property: 'localeCompare',
          message:
            "Hermes on Android builds a collator for every call: sort with `compareIn` from '@/lib/collate'.",
        },
      ],
    },
  },
  {
    files: ['app/**/*.tsx', 'components/**/*.tsx'],
    rules: {
      'react/jsx-no-literals': [
        'error',
        { noStrings: true, ignoreProps: true, allowedStrings: ['·', '›', '‹', '/', '—', '?'] },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: `${shownProp} > Literal[value=/[A-Za-z]/]`, message: useCatalog },
        { selector: `${shownProp} > JSXExpressionContainer > ${wordy}`, message: useCatalog },
        { selector: `${host} > ${wrap} > ${wordy}`, message: useCatalog },
        { selector: `${host} > ${wrap} > ${wrap} > ${wordy}`, message: useCatalog },
        { selector: `${host} > BinaryExpression[operator='+'] ${wordy}`, message: useCatalog },
        {
          selector: `${host} > CallExpression[callee.property.name='join'] > MemberExpression.callee > ArrayExpression > ${wordy}`,
          message: useCatalog,
        },
        { selector: `BinaryExpression:has(> ${spacingStep}):has(> Literal)`, message: useSpacing },
        {
          selector: "JSXAttribute[name.name='hitSlop'] > JSXExpressionContainer > Literal",
          message: useSpacing,
        },
        {
          selector:
            "Property[key.name=/^(top|bottom|left|right|start|end|inset)$/] > Literal[value=/%$/]",
          message: useNumericInset,
        },
      ],
    },
  },
]);
