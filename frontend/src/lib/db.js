import { get, set } from "idb-keyval";
import { dateKey } from "./date";

const ENTRIES_KEY = "calorie-counter:entries";

async function readAll() {
  const entries = await get(ENTRIES_KEY);
  return entries ?? [];
}

async function writeAll(entries) {
  await set(ENTRIES_KEY, entries);
}

export async function getAllEntries() {
  const entries = await readAll();
  return entries.slice().sort((a, b) => b.timestamp - a.timestamp);
}

export async function getEntriesForDate(day) {
  const entries = await readAll();
  return entries
    .filter((e) => e.date === day)
    .sort((a, b) => b.timestamp - a.timestamp);
}

export async function addEntry(entry) {
  const entries = await readAll();
  const newEntry = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    date: dateKey(),
    ...entry,
  };
  entries.push(newEntry);
  await writeAll(entries);
  return newEntry;
}

export async function updateEntry(id, changes) {
  const entries = await readAll();
  const index = entries.findIndex((e) => e.id === id);
  if (index === -1) return null;
  entries[index] = { ...entries[index], ...changes };
  await writeAll(entries);
  return entries[index];
}

export async function deleteEntry(id) {
  const entries = await readAll();
  await writeAll(entries.filter((e) => e.id !== id));
}

export async function clearAllEntries() {
  await writeAll([]);
}
