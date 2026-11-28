const MODULE_ID = "default-token-vision";

const FOG_MODES = { none: "DISABLED", individual: "INDIVIDUAL", shared: "SHARED" };

/** Field paths resolved for the running Foundry version in the "setup" hook. */
const fields = { tokenVision: null, fogMode: null, fogExploration: null };

function hasField(path) {
  return !!foundry.documents.BaseScene.schema.getField(path);
}

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "tokenVision", {
    name: "DEFAULT_TOKEN_VISION.Settings.tokenVision.Name",
    hint: "DEFAULT_TOKEN_VISION.Settings.tokenVision.Hint",
    scope: "world",
    config: true,
    type: String,
    choices: {
      on: "DEFAULT_TOKEN_VISION.Choices.on",
      off: "DEFAULT_TOKEN_VISION.Choices.off"
    },
    default: "on"
  });

  // "Shared" fog exploration only exists from v14 onwards.
  const fogChoices = {
    none: "DEFAULT_TOKEN_VISION.Choices.none",
    individual: "DEFAULT_TOKEN_VISION.Choices.individual"
  };
  if (CONST.FOG_EXPLORATION_MODES?.SHARED !== undefined) fogChoices.shared = "DEFAULT_TOKEN_VISION.Choices.shared";

  game.settings.register(MODULE_ID, "fogExploration", {
    name: "DEFAULT_TOKEN_VISION.Settings.fogExploration.Name",
    hint: "DEFAULT_TOKEN_VISION.Settings.fogExploration.Hint",
    scope: "world",
    config: true,
    type: String,
    choices: fogChoices,
    default: "individual"
  });
});

Hooks.once("setup", () => {
  if (hasField("tokenVision")) fields.tokenVision = "tokenVision";
  if (hasField("fog.mode") && CONST.FOG_EXPLORATION_MODES) fields.fogMode = "fog.mode"; // v14+
  else if (hasField("fog.exploration")) fields.fogExploration = "fog.exploration"; // v12, v13

  if (!fields.tokenVision) console.warn(`${MODULE_ID} | Scene has no tokenVision field in this Foundry version; Token Vision default is ignored.`);
  if (!fields.fogMode && !fields.fogExploration) console.warn(`${MODULE_ID} | Scene has no fog exploration field in this Foundry version; Fog Exploration default is ignored.`);
});

Hooks.on("preCreateScene", (scene, data, options, userId) => {
  // Only the creating client changes the data, so it is applied once.
  if (userId !== game.user.id) return;

  // Values the creation data sets itself (imports, duplicates, other modules) are left alone.
  const changes = {};

  if (fields.tokenVision && !foundry.utils.hasProperty(data, fields.tokenVision)) {
    changes[fields.tokenVision] = game.settings.get(MODULE_ID, "tokenVision") !== "off";
  }

  const fog = game.settings.get(MODULE_ID, "fogExploration");
  if (fields.fogMode && !foundry.utils.hasProperty(data, fields.fogMode)) {
    const mode = CONST.FOG_EXPLORATION_MODES[FOG_MODES[fog]];
    if (mode !== undefined) changes[fields.fogMode] = mode;
  } else if (fields.fogExploration && !foundry.utils.hasProperty(data, fields.fogExploration)) {
    changes[fields.fogExploration] = fog !== "none";
  }

  if (!foundry.utils.isEmpty(changes)) scene.updateSource(changes);
});
