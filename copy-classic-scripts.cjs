const fs = require('fs');
const path = require('path');

const root = __dirname;

function copyFiles(sourceDir, targetDir, files) {
  fs.mkdirSync(targetDir, { recursive: true });
  for (const file of files) {
    const source = path.join(sourceDir, file);
    if (fs.existsSync(source)) {
      fs.copyFileSync(source, path.join(targetDir, file));
    }
  }
}

copyFiles(
  path.join(root, 'src', 'scripts'),
  path.join(root, 'dist', 'src', 'scripts'),
  ['i18n.js', 'auth-session.js', 'progress-sync.js', 'care.js', 'arabic-content.js', 'main.js', 'verb-lab.js', 'focus-mode.js', 'game-focus.js', 'teacher-voice.js', 'read-card.js', 'stages.js', 'ui-polish.js', 'game-icons.js', 'english-stage.js', 'extra-games.js', 'montessori-games.js', 'lesson-journey.js', 'learn-core.js', 'math-materials.js', 'math-track.js', 'quran-data.js', 'quran-track.js', 'islamic-track.js', 'voice-studio.js', 'english-levels.js', 'mission.js', 'world-home.js', 'story-scene.js', 'bilingual-labels.js'],
);

copyFiles(
  path.join(root, 'src', 'styles'),
  path.join(root, 'dist', 'src', 'styles'),
  ['main.css', 'verb-lab.css', 'focus-mode.css', 'read-card.css', 'masterpiece.css', 'game-icons.css', 'english.css', 'world.css', 'montessori.css', 'learn.css', 'quran-studio.css', 'english-levels.css', 'story.css', 'care.css'],
);

console.log('Copied classic browser assets to dist/src');
