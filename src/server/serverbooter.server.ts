import { makeHello } from "shared/module";
import { Canvas } from "shared/CanvasDraw";
import { Players, ReplicatedStorage, ServerStorage } from "@rbxts/services"
import AltMake from "@rbxts/altmake";

import { export_list } from "shared/modules/lists/event/list";
import Signal from "@rbxts/signal";
import { InitServer } from "@rbxts/banner-notify";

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
  if (!ServerStorage.FindFirstChild("server_pass")) {
    AltMake.Make('Folder', {
      Parent: ServerStorage.FindFirstChild("server_passes"),
      Name: "server_passes",
    });

    return false;
  } else {
    return true;
  }
}

function circle() {

}

function boot() {
  const server_passes = init_server.init_folder_for_passes();
  if (!check_pass()) {
    const signals = init_server.init_events();
  }
}

task.wait(1)
print("Boot (Init) server");
boot()
