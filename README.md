# React Native Sticky Parallax Header

A fork of [Netguru's Sticky Parallax Header](https://github.com/netguru/sticky-parallax-header),
a React Native library for custom sticky and parallax headers.

Original Netguru previews:

| Tabbed Header | Avatar Header | Details Header |
| :---: | :---: | :---: |
| ![Tabbed header animation](assets/readme_TabbedHeader.gif) | ![Avatar header animation](assets/readme_AvatarHeader.gif) | ![Details header animation](assets/readme_DetailsHeader.gif) |

Read the [fork's v2 documentation](https://melek-hedhili.github.io/sticky-parallax-header/)
for current installation and API guidance. The [original Netguru documentation](https://netguru.github.io/sticky-parallax-header/)
describes the historical API.

## This fork

- New Architecture headers using React 19 and Reanimated 4 with Worklets.
- FlashList v2 integrations at `@mhedhili/react-native-sticky-parallax-header/flash-list`.
- One Expo SDK 57 / Expo Router demo, running in Expo Go without prebuild.
- Elastic header pull on Android and iOS, with an `enableHeaderBounce` opt-out.
- System Reduce Motion handling and built-in screen reader summaries, tab states,
  and inactive pager-page isolation. See the [accessibility guide](docs/docs/guides/accessibility.md).

## Install

```sh
npm install @mhedhili/react-native-sticky-parallax-header
# Or, with Yarn:
yarn add @mhedhili/react-native-sticky-parallax-header
```

Version `2.0.0` is a breaking change from Netguru's `1.1.1` release.
See the [fork's setup guide](docs/docs/introduction/installation.md) and
[migration notes](docs/docs/introduction/modernization-guide.md) for required
peer dependencies and API differences.

Version `2.0.0` accepts React `^19.0.0` and targets
React Native 0.83, 0.86, 0.87 and 0.88 with matched native dependencies. Keep the
React version required by your application; Expo is not a library requirement.
The [dependency matrix and verification limits](docs/docs/introduction/installation.md#dependency-compatibility-targets)
distinguish installation, consumer API and package declaration checks from native
runtime evidence. CI does not audit upstream declaration internals; apps using
`skipLibCheck: false` can still encounter known dependency type errors.

## AI agent skill

The repository includes a portable
[Agent Skill](https://github.com/melek-hedhili/sticky-parallax-header/blob/master/skills/react-native-sticky-parallax-header/SKILL.md) that helps coding
agents choose, implement, customize and migrate the package's public header APIs.
Install the skill directly from this repository:

```sh
npx skills add melek-hedhili/sticky-parallax-header \
  --skill react-native-sticky-parallax-header
```

## Try the demo

Use Node **24.21.0** and Yarn Classic **1.22.22**:

```sh
yarn install --frozen-lockfile
yarn --cwd demo install --frozen-lockfile
yarn demo start
```

Scan the QR code with Expo Go. See the [demo guide](demo/README.md) for platform
commands and [contributor guide](CONTRIBUTING.md) for development and checks.

[MIT License](LICENSE) · Original library by [Netguru](https://github.com/netguru/sticky-parallax-header).
