import data from "shared/modules/lists/event/debug.json";

export namespace local_data {
  export function all_events() {
    const eventsList: string[] = [];

    for (const event of data.events) {
      eventsList.push(tostring(event));
    }

    return eventsList;
  }
}
