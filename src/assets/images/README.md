# Brand assets

The official Vidyarthi Mitra wordmark lives here as `logo.png` (222×56, navy
text + orange figure, transparent background). `BrandLogo` renders it
aspect-ratio-locked; on dark backgrounds it's seated on a white pill for
legibility.

| File | Purpose | Notes |
|------|---------|-------|
| `logo.png` | Master wordmark — splash, header, drawer, about | 222×56, transparent |
| `logo-icon.png` (optional) | Square app-icon / notification mark | 512×512, add if available |

## Native splash & launcher icon
Generate the native splash from the wordmark (already wired via `postinstall`):
```bash
npx react-native-bootsplash generate src/assets/images/logo.png \
  --background=#1F3A5C --logo-width=180
```
For the **launcher icon**, a square mark works best — drop `logo-icon.png` here
when available and we'll generate `mipmap` densities in the deployment module.
