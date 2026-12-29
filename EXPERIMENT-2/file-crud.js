const {
  appendFile,
  readFile,
  unlink,
  writeFile,
  access,
} = require('node:fs/promises');

const fileName = 'notes.txt';

async function main() {
  try {
    await writeFile(fileName, 'FSD Workshop-I\n', 'utf8');
    console.log('File created.');

    const originalContent = await readFile(fileName, 'utf8');
    console.log(`Original content:\n${originalContent.trimEnd()}\n`);

    await appendFile(fileName, 'Learning Node.js file system module.\n', 'utf8');
    const updatedContent = await readFile(fileName, 'utf8');
    console.log(`Updated content:\n${updatedContent.trimEnd()}\n`);

    await unlink(fileName);
    console.log('File deleted.');

    try {
      await access(fileName);
      throw new Error('Verification failed: notes.txt still exists.');
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }

      console.log('Verification: notes.txt is no longer present after the program completes.');
    }
  } catch (error) {
    console.error('File operation failed:', error);
    process.exitCode = 1;
  }
}

main();
