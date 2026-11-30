# Changelog

All notable changes to the shared packages will be documented in this file.

## Unreleased

### Added

- Export the first `@mdmdevops/astro-web-kit` component, `Button`, with package-local
  styles and root and subpath package exports.

### Changed

- Compile the Button stylesheet to published CSS so consuming sites do not need Sass.
- Allow `Button` variants to be a string or string array, with each value emitted as
  a `button--*` class. Package styles are limited to `primary`, `secondary`, and
  `ghost`; themes can supply additional variants.
