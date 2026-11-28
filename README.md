# Default Token Vision

A Foundry VTT module (v12, v13, v14) that sets default **Token Vision** and **Fog Exploration** values for newly created scenes.

Foundry turns Token Vision on for every new scene, so a GM who forgets to switch it off ends up with a scene the players can't see. Set this module's Token Vision default to Off to fix that.

## Settings (world)

- **Default Token Vision**: On (default) or Off.
- **Default Fog Exploration**: None, Individual (default) or Shared. Shared exists only in Foundry v14 and later; in v12 and v13, None turns Fog Exploration off and Individual turns it on.

Only scenes created without an explicit value are affected. Scenes imported from compendiums, duplicated, or created by other modules with their own values keep them. Existing scenes are never changed.

## Installation

Manifest URL:

```
https://github.com/jukkaturunen/default-token-vision/releases/latest/download/module.json
```

## Making a release

Bump `version` in `module.json` and push to `main`. The Release workflow creates the `v<version>` tag and a GitHub release with `module.json` and `module.zip`. Pushing a `v*` tag by hand also works.
