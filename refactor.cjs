const fs = require('fs');
const content = fs.readFileSync('src/lib/stationOutputsConfig.ts', 'utf-8');

const stationsIndex = content.indexOf('export const STATIONS: StationDefinition[] = [');

if (stationsIndex === -1) {
  console.log('STATIONS not found');
  process.exit(1);
}

let topPart = content.substring(0, stationsIndex);
let bottomPart = content.substring(stationsIndex);

bottomPart = bottomPart.replace(/export const STATIONS/g, 'const STATIONS');
bottomPart = bottomPart.replace(/export const OUTPUTS/g, 'const OUTPUTS');
bottomPart = bottomPart.replace(/export const QUESTIONS_BANK/g, 'const QUESTIONS_BANK');
bottomPart = bottomPart.replace(/export function getOutputsByStation/g, 'function getOutputsByStation');
bottomPart = bottomPart.replace(/export function getToolsByStation/g, 'function getToolsByStation');
bottomPart = bottomPart.replace(/export function getOutputsByTool/g, 'function getOutputsByTool');
bottomPart = bottomPart.replace(/export function getOutputStatus/g, 'function getOutputStatus');
bottomPart = bottomPart.replace(/export function getStationProgress/g, 'function getStationProgress');
bottomPart = bottomPart.replace(/export function getOverallProgress/g, 'function getOverallProgress');

const hookStart = `
import { useGenderedText } from '@/hooks/useGenderedText';

export function useStationOutputsConfig() {
  const { g } = useGenderedText();
`;

const hookEnd = `
  return {
    STATIONS,
    OUTPUTS,
    QUESTIONS_BANK,
    getOutputsByStation,
    getToolsByStation,
    getOutputsByTool,
    getOutputStatus,
    getStationProgress,
    getOverallProgress
  };
}
`;

const newContent = topPart + hookStart + '\n' + bottomPart + '\n' + hookEnd;

fs.writeFileSync('src/hooks/useStationOutputsConfig.ts', newContent);
// Also export types from the hook file so consumers can just import everything from the hook file
console.log('Hook created successfully.');
