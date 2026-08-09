// Extract animation and sound asset IDs from a Luau/Roblox script text.
// Usage: const ids = extractLuauAssetIds(fileContents);
export function extractLuauAssetIds(text: string) {
  // Find the animations/sounds table bodies (non-greedy).
  const tableRegex = /(animations|sounds)\s*=\s*{([\s\S]*?)}\s*[,;]?/g;

  const animations: number[] = [];
  const sounds: number[] = [];
  const all: number[] = [];

  let tableMatch: RegExpExecArray | null;
  while ((tableMatch = tableRegex.exec(text)) !== null) {
    const tableName = tableMatch[1]; // "animations" or "sounds"
    const tableBody = tableMatch[2];

    // id = 123456789 or id: 123456789 (allow semicolons and commas elsewhere)
    const idRegex = /id\s*[:=]\s*([0-9]{3,})/g;
    let idMatch: RegExpExecArray | null;
    while ((idMatch = idRegex.exec(tableBody)) !== null) {
      const n = Number(idMatch[1]);
      if (!Number.isNaN(n)) {
        all.push(n);
        if (tableName === 'animations') animations.push(n);
        else if (tableName === 'sounds') sounds.push(n);
      }
    }

    // Also match rbxassetid://<number> inside the table body
    const urlRegex = /rbxassetid:\/\/([0-9]{3,})/g;
    while ((idMatch = urlRegex.exec(tableBody)) !== null) {
      const n = Number(idMatch[1]);
      if (!Number.isNaN(n)) {
        all.push(n);
        if (tableName === 'animations') animations.push(n);
        else if (tableName === 'sounds') sounds.push(n);
      }
    }
  }

  // Deduplicate while preserving order
  function dedup(arr: number[]) {
    const seen = new Set<number>();
    return arr.filter(n => {
      if (seen.has(n)) return false;
      seen.add(n);
      return true;
    });
  }

  return {
    animations: dedup(animations),
    sounds: dedup(sounds),
    all: dedup(all),
  };
}
