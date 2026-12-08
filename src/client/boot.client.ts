import { Players } from "@rbxts/services";
import Signal from "@rbxts/signal";

import { EventManager } from "shared/modules/event/manager";

const localPlayer = Players.LocalPlayer;

function onCharacterSpawned(character: Model) {
  print("Spawned ", character.Name);

  EventManager.init_events();

	const humanoid = character.WaitForChild("Humanoid") as Humanoid;
}

if (localPlayer.Character) {
	onCharacterSpawned(localPlayer.Character);
}

localPlayer.CharacterAdded.Connect(onCharacterSpawned);
