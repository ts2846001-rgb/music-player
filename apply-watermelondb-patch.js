const fs = require('fs');
const path = require('path');

const files = [
  'node_modules/@nozbe/watermelondb/native/android/src/main/java/com/nozbe/watermelondb/WMDatabaseDriver.java',
  'node_modules/@nozbe/watermelondb/native/android/src/main/java/com/nozbe/watermelondb/WMDatabaseBridge.java',
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/if \(BuildConfig\.DEBUG\) \{/g, 'if (false) { // BuildConfig.DEBUG not available in new arch');
    fs.writeSync(fs.openSync(file, 'w'), content);
    console.log(`Patched: ${file}`);
  } else {
    console.log(`Not found: ${file}`);
  }
});
console.log('WatermelonDB patch applied');
