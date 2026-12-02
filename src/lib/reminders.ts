import { buildCareCalendar, type CareReminder } from "./careReminders";

// Turns the care reminders into a calendar file the visitor adds to their
// own calendar. Nothing is sent anywhere.

type Text = (r: CareReminder) => { title: string; body: string };

export function downloadCareCalendar(text: Text) {
  const ics = buildCareCalendar(text, new Date());
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "wornwith-care-reminders.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// The menu's bell opens the Care screen at the reminders card.
let focusRequested = false;
export const FOCUS_REMINDERS = "wornwith:focus-reminders";
export function requestRemindersFocus() {
  focusRequested = true;
  // If the card is already on screen, it hears this and scrolls itself.
  window.dispatchEvent(new Event(FOCUS_REMINDERS));
}
export function takeRemindersFocus(): boolean {
  const f = focusRequested;
  focusRequested = false;
  return f;
}
