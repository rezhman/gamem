import { ReplicatedStorage } from "@rbxts/services";
import { StateWatcher } from "shared/modules/watcher";

const bridge = ReplicatedStorage.WaitForChild("WatcherBridge") as RemoteEvent;

bridge.OnClientEvent.Connect((command: unknown, arg: unknown) => {
	if (command === "RECORD") {
		StateWatcher.record();
	} else if (command === "FREEZE") {
		StateWatcher.setFrozen(arg as boolean);
	} else if (command === "CLEAR") {
		StateWatcher.clear();
	}
});

StateWatcher.OnViolation.Connect(() => {
	bridge.FireServer("VIOLATION");
});
