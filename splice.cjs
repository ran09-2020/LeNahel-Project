const fs = require('fs');

const geminiPath = './src/lib/gemini.ts';
let content = fs.readFileSync(geminiPath, 'utf-8');

const newFuncPath = './new_func.ts';
const newFunc = fs.readFileSync(newFuncPath, 'utf-8');

const startIndex = content.indexOf('export async function sendContextualMentorMessage');
const returnStr = 'return { response: hebrewResponse, rawJson };';
const returnIndex = content.indexOf(returnStr, startIndex);

if (startIndex !== -1 && returnIndex !== -1) {
  // Find the closing brace after the return statement
  const endIndex = content.indexOf('}', returnIndex);
  
  if (endIndex !== -1) {
    content = content.substring(0, startIndex) + newFunc + content.substring(endIndex + 1);
    fs.writeFileSync(geminiPath, content, 'utf-8');
    console.log('Successfully spliced new function into gemini.ts');
  } else {
    console.error('Could not find closing brace in gemini.ts');
  }
} else {
  console.error('Could not find function bounds in gemini.ts');
}
