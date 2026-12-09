---
paths:
  - "app/**"
  - "components/**"
  - "hooks/**"
  - "package.json"
  - "metro.config.js"
  - "app.json"
  - "plugins/**"
---

# Expo SDK 58

⚠️ **Expo has changed a lot between versions.** Read the exact versioned docs
at https://docs.expo.dev/versions/v58.0.0/ before writing any Expo code — not
the `latest` docs, which may describe APIs from a newer SDK this project
cannot use.

`expo-dev-client` is installed, and EAS Build produces development, simulator, preview and production builds; an SDK upgrade is a release decision (`fingerprint.md`).

`expo-sharing` runs without its config plugin: the plugin only sets up receiving shares,
and sending needs nothing in `app.json`. Any `npx expo install` that installs or
updates `expo-sharing`, `--fix` included, adds `"expo-sharing"` to `plugins` in
`app.json`; remove that entry, since without options the plugin does nothing and only
moves the fingerprint.

## Android and Google Play

`plugins/withAndroidRelease.js` keeps what Play Console asks of the build (#203): R8 on
in release builds, and no `android:screenOrientation` in the manifest, which Android 16
ignores on large screens. `orientation` in `app.json` stays for iOS. Phones are held in
portrait by the root `Stack`'s `orientation` (`lib/screenOrientation.ts`), so a new
navigator sets it too. Its edits are tested in `plugins/__tests__/`.

## Layout on a phone is not the web's

React Native keeps Yoga's legacy errata on, and one of them resolves an absolute view's
percentage insets (`bottom: '100%'`) against the room its parents offered, not its
parent's own box. The web build follows CSS, so the captures look right while both
phones put the view elsewhere: the exam's stamp landed on the top bar (2026-12-09). Hang
a view from an edge with numbers (`components/StampOver.tsx`); `npm run lint` refuses a
percentage inset in `app/` and `components/`.

## Since SDK 58

- RN 0.88's strict TypeScript API types a ref by its instance, not its component:
  `useRef<ViewInstance>(null)`, `Ref<ViewInstance>`, `ScrollViewInstance`, `TextInstance`,
  all type imports from `react-native`. `FlatList` is still a class, so
  `useRef<FlatList<T>>` stands. Deep imports from `react-native/Libraries/*` are type errors.
- `ImageSourcePropType` now admits readonly arrays, which `expo-image` refuses; a
  `require()`d image is `ImageRequireSource` (`scripts/gen-flags.ts`).
- Edge to edge, Android no longer resizes the window for the keyboard: a
  `KeyboardAvoidingView` needs `behavior="padding"` on both platforms, and its padding
  already covers the bottom inset, so a column drops that inset while the keyboard is up
  (`hooks/useKeyboardUp.ts`). `accessibilityState.disabled` on a `TextInput` calls
  `setEnabled(false)` on Android and drops the keyboard: hide the field instead.
- `expo-router` makes `@expo/ui` and `expo-symbols` optional peers, and `web.output`
  defaults to `"server"`: `app.json` keeps `"static"`.
- Metro writes indexed source maps (`sections`), which `sourceMapSources` in
  `scripts/licences.ts` reads.
- Upgrading: when `npx expo install expo@^N --fix` stops on `ERESOLVE` against the old
  lockfile's pins, drop the lock entries of the packages it changed, then `npm install`.

## Since SDK 56

- `expo-router` (SDK 56+) no longer allows importing directly
  from `@react-navigation/*` in app code — import `ThemeProvider`/`DarkTheme`/
  `Theme` from `expo-router` itself instead. `DefaultTheme` is exported alongside
  `DarkTheme` and is the light theme's base.
- RN 0.86 removed `StyleSheet.absoluteFillObject` in favor of `StyleSheet.absoluteFill`.
