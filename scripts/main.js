const MODULE_ID = "default-token-vision";

/**
 * Each managed scene option. `paths` lists candidate field paths on the Scene
 * document; the first one that exists in the running Foundry version's schema
 * is used. This keeps the module working if a field moves between versions.
 */
const OPTIONS = [
  {
    setting: "tokenVision",
    paths: ["tokenVision", "visibility.tokenVision", "environment.tokenVision"],
    defaultChoice: "unchanged"
  },
  {
    setting: "fogExploration",
    paths: ["fog.exploration", "fogExploration", "visibility.fogExploration"],
    defaultChoice: "unchanged"
  }
];

const resolvedPaths = new Map();

function resolvePath(paths) {
  const schema = foundry.documents.BaseScene.schema;
  return paths.find(p => schema.getField(p)) ?? null;
}

Hooks.once("init", () => {
  for (const opt of OPTIONS) {
    game.settings.register(MODULE_ID, opt.setting, {
      name: `DEFAULT_TOKEN_VISION.Settings.${opt.setting}.Name`,
      hint: `DEFAULT_TOKEN_VISION.Settings.${opt.setting}.Hint`,
      scope: "world",
      config: true,
      type: String,
      choices: {
        disabled: "DEFAULT_TOKEN_VISION.Choices.disabled",
        enabled: "DEFAULT_TOKEN_VISION.Choices.enabled",
        unchanged: "DEFAULT_TOKEN_VISION.Choices.unchanged"
      },
      default: opt.defaultChoice
    });
  }
});

Hooks.once("setup", () => {
  for (const opt of OPTIONS) {
    const path = resolvePath(opt.paths);
    if (path) resolvedPaths.set(opt.setting, path);
    else console.warn(`${MODULE_ID} | Could not find a Scene field for "${opt.setting}" in this Foundry version; that option is ignored.`);
  }
});

Hooks.on("preCreateScene", (scene, data, options, userId) => {
  // Only the creating client changes the data, so it is applied once.
  if (userId !== game.user.id) return;

  const changes = {};
  for (const opt of OPTIONS) {
    const path = resolvedPaths.get(opt.setting);
    if (!path) continue;
    const choice = game.settings.get(MODULE_ID, opt.setting);
    if (choice === "unchanged") continue;
    // Leave imported, duplicated or scripted scenes that set the value themselves alone.
    if (foundry.utils.hasProperty(data, path)) continue;
    changes[path] = choice === "enabled";
  }
  if (!foundry.utils.isEmpty(changes)) scene.updateSource(changes);
});
