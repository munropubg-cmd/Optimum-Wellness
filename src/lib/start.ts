/** Opens the full-screen "start treatment" chooser from anywhere on the page. */
export type StartView = { kind: "goals" } | { kind: "category"; index: number };

export const START_EVENT = "brand:start";

export function openStart(view: StartView = { kind: "goals" }) {
  window.dispatchEvent(new CustomEvent<StartView>(START_EVENT, { detail: view }));
}
