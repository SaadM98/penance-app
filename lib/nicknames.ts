// Prefilled courtroom nicknames so joining is one tap. Importers: components/court/ProfileFields.tsx.
const TITLES = ["Sir", "Lady", "Captain", "Professor", "Count", "Madame", "Chief", "Duke"];
const NAMES = [
  "Owes-a-Lot",
  "Dodges-Dishes",
  "Waffle-Thief",
  "Forgets-Rent",
  "Snack-Bandit",
  "Never-Pays",
  "Late-Again",
  "Couch-Potato",
];

export function randomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** A random, silly, <= 20 char nickname like "Sir Owes-a-Lot". */
export function randomNickname(): string {
  const full = `${randomItem(TITLES)} ${randomItem(NAMES)}`;
  return full.length <= 20 ? full : randomItem(NAMES);
}
