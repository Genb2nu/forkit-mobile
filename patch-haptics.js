const fs = require('fs');
const path = require('path');

// Files that import expo-haptics
const files = [
  'app/(tabs)/create.tsx',
  'app/(tabs)/index.tsx',
  'app/saved.tsx',
  'components/IngredientList.tsx',
  'components/ProfileHeader.tsx',
  'components/RecipeDetail.tsx',
  'components/StepsList.tsx',
  'components/SwipeCard.tsx',
  'hooks/useFollow.ts',
  'hooks/useSave.ts',
  'hooks/useVote.ts',
];

let changed = 0;
for (const file of files) {
  const fullPath = path.resolve(file);
  if (!fs.existsSync(fullPath)) {
    console.log('SKIP (missing):', file);
    continue;
  }
  let content = fs.readFileSync(fullPath, 'utf8');
  const original = content;

  // Replace the import statement
  content = content.replace(
    /import \* as Haptics from ['"]expo-haptics['"];?/g,
    "import * as Haptics from '@/lib/haptics';"
  );

  if (content !== original) {
    fs.writeFileSync(fullPath, content);
    console.log('PATCHED:', file);
    changed++;
  } else {
    console.log('NO CHANGE:', file);
  }
}

console.log(`\nDone! ${changed} files updated.`);
