import Signal from "@rbxts/signal";
import { ReplicatedStorage, RunService } from "@rbxts/services";

import { export_list } from "shared/modules/lists/event/list";

function getBridge(): RemoteEvent {
	let bridge = ReplicatedStorage.FindFirstChild("EventBridge") as RemoteEvent | undefined;
	if (!bridge && RunService.IsServer()) {
		bridge = new Instance("RemoteEvent");
		bridge.Name = "EventBridge";
		bridge.Parent = ReplicatedStorage;
	}
	return bridge ?? (ReplicatedStorage.WaitForChild("EventBridge") as RemoteEvent);
}

export class EventManager {
	private static signals = new Map<string, Signal<(...args: unknown[]) => void>>();
	private static bridge = getBridge();

	public static init_events() {
		for (const event_name of export_list.check_local_server()) {
			this.signals.set(event_name, new Signal());
			print("init", event_name);
		}
		return this.signals;
	}

	public static fireAll(event_name: string, ...args: unknown[]) {
		this.signals.get(event_name)?.Fire(...args);
		if (RunService.IsServer()) {
			this.bridge.FireAllClients(event_name, ...args);
		}
	}

	public static fireClient(player: Player, event_name: string, ...args: unknown[]) {
		if (RunService.IsServer()) {
			this.bridge.FireClient(player, event_name, ...args);
		}
	}
}
