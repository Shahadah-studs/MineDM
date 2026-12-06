export const BANNED_WORDS: string[] = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'pussy',
  'cunt',
  'slut',
  'whore',
  'nigger',
  'nigga',
  'faggot',
  'retard',
  'kys',
  'kill yourself',
];

function normalizeLeet(text: string): string {
  return text
    .toLowerCase()
    .replace(/[@4]/g, 'a')
    .replace(/3/g, 'e')
    .replace(/[1!|]/g, 'i')
    .replace(/0/g, 'o')
    .replace(/[$5]/g, 's')
    .replace(/7/g, 't');
}

export function containsProfanity(text: string): boolean {
  const normalized = normalizeLeet(text);
  return BANNED_WORDS.some((word) => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(text) || regex.test(normalized);
  });
}

export function censorProfanity(text: string): string {
  let cleaned = text;

  for (const word of BANNED_WORDS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    cleaned = cleaned.replace(regex, (match) => '*'.repeat(match.length));
  }

  return cleaned
    .split(/(\s+)/)
    .map((token) => {
      if (/\s+/.test(token)) return token;
      const stripped = token.replace(/[^a-zA-Z0-9@$!*]/g, '');
      if (stripped && containsProfanity(stripped)) {
        return '*'.repeat(token.length);
      }
      return token;
    })
    .join('');
}
