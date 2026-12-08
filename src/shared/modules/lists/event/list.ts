import Signal from "@rbxts/signal";
import { local_data } from "shared/modules/lists/event/checker/local";
// import server from "shared/modules/lists/event/checker/server";

export namespace export_list {
  export function check_server() {

  }

  export function check_local_server() {
    return local_data.all_events();
  }

  export const data = check_server();
}
