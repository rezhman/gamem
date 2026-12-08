import { makeHello } from "shared/module";
import { Players, ReplicatedStorage, ServerStorage } from "@rbxts/services"
import AltMake from "@rbxts/altmake";
import Signal from "@rbxts/signal";

import { export_list } from "shared/modules/lists/event/list";

class init_server {
  public static init_folder_for_passes() {
    if (!ServerStorage.FindFirstChild("server_passes")) {
      return AltMake.Make('Folder', {
        Parent: ServerStorage,
        Name: "server_passes",
      });
    }
  }

  public static init_events() {
    const signals = new Map<string, Signal<() => void>>();

    for (const event_name of export_list.check_local_server()) {
      signals.set(event_name, new Signal());
      print("init ", event_name)
    }

    return signals;
  }
}

function check_pass() {
  if ( !ServerStorage.FindFirstChild("server_pass")) {
    AltMake.Make('Folder', {
      Parent: ServerStorage.FindFirstChild("server_passes"),
      Name: "server_passes",
    });

    return true;
  } else {
    return false;
  }
}

function boot() {
  const server_passes = init_server.init_folder_for_passes();
  if (check_pass()) {
    print("Boot (init) server");
    const signals = init_server.init_events();
  }
}

function startClientWatch(player: Player) {
	bridge.FireClient(player, "RECORD");
}

const bridge = ReplicatedStorage.WaitForChild("WatcherBridge") as RemoteEvent;

bridge.OnServerEvent.Connect((player, action) => {
	if (action === "VIOLATION") {
    warn("Anticheat, player is cheating: ", (player as Player)?.DisplayName);
		(player as Player).Kick("You're cheating. kick you.")
	}
});

Players.PlayerAdded.Connect(boot);
