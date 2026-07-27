// פענוח תגיות מתשובות המנטור

import type { ParsedTags } from './types';
import { focusNameToId, LEARNING_FOCUSES } from './constants';

export function parseAndExtractTags(text: string): ParsedTags {
  let cleanText = text;
  const priorities: { text: string; date: string | null }[] = [];
  let stress: number | undefined;
  let station: { num: number; name: string } | undefined;

  // Match [STRESS:X]
  const stressMatch = text.match(/\[STRESS:(\d+)\]/);
  if (stressMatch) {
    stress = parseInt(stressMatch[1], 10);
    cleanText = cleanText.replace(stressMatch[0], '');
  }
  
  // Match JSON-style "STRESS": "X" or "STRESS": X
  const stressJsonMatch = text.match(/["']STRESS["']\s*:\s*["']?(\d+)["']?/i);
  if (stressJsonMatch) {
    if (!stress) stress = parseInt(stressJsonMatch[1], 10);
    cleanText = cleanText.replace(stressJsonMatch[0], '');
  }

  // Match [ADD_PRIORITY:text] or [ADD_PRIORITY:text|date]
  const priorityMatches = text.match(/\[ADD_PRIORITY:(.*?)\]/g);
  if (priorityMatches) {
    priorityMatches.forEach((match) => {
      const fullText = match.match(/\[ADD_PRIORITY:(.*?)\]/)?.[1] || '';
      let taskText = fullText;
      let taskDate: string | null = null;

      if (fullText.includes('|')) {
        const parts = fullText.split('|');
        taskText = parts[0].trim();
        taskDate = parts[1].trim();
      }

      if (taskText) {
        priorities.push({ text: taskText, date: taskDate });
      }
      cleanText = cleanText.replace(match, '');
    });
  }

  // Match [STATION:X,name] (תאימות לאחור)
  const stationMatch = text.match(/\[STATION:(\d+),(.*?)\]/);
  if (stationMatch) {
    station = {
      num: parseInt(stationMatch[1], 10),
      name: stationMatch[2].trim(),
    };
    cleanText = cleanText.replace(stationMatch[0], '');
  }

  // Match [FOCUS:name] - מוקד למידה נוכחי
  // תמיכה גם בשם בעברית וגם ב-ID באנגלית
  let focus: string | undefined;
  const focusMatch = text.match(/\[FOCUS:(.*?)\]/);
  if (focusMatch) {
    const rawFocus = focusMatch[1].trim();
    // ניסיון למצוא ID תקין
    const existingFocus = LEARNING_FOCUSES.find(f => f.id === rawFocus);
    if (existingFocus) {
      focus = rawFocus;
    } else {
      // אם הגיע שם בעברית, להמיר ל-ID
      focus = focusNameToId(rawFocus) ?? rawFocus;
    }
    cleanText = cleanText.replace(focusMatch[0], '');
  }
  
  // Match JSON-style "FOCUS": "..." 
  const focusJsonMatch = text.match(/["']FOCUS["']\s*:\s*["']([^"']+)["']/i);
  if (focusJsonMatch) {
    if (!focus) {
      const rawFocus = focusJsonMatch[1].trim();
      const existingFocus = LEARNING_FOCUSES.find(f => f.id === rawFocus);
      if (existingFocus) {
        focus = rawFocus;
      } else {
        focus = focusNameToId(rawFocus) ?? rawFocus;
      }
    }
    cleanText = cleanText.replace(focusJsonMatch[0], '');
  }

  // Match [SUGGEST_FOCUS:name] - הצעת מוקד למידה
  // תמיכה גם בשם בעברית וגם ב-ID באנגלית
  // מטפל בתגית הראשונה בלבד, אבל מוחק את כולן
  let suggestedFocus: string | undefined;
  const suggestMatches = text.match(/\[SUGGEST_FOCUS:(.*?)\]/g);
  if (suggestMatches) {
    // לוקח את הראשון לשימוש במערכת
    const firstMatch = suggestMatches[0].match(/\[SUGGEST_FOCUS:(.*?)\]/);
    if (firstMatch) {
      const rawSuggest = firstMatch[1].trim();
      const existingFocus = LEARNING_FOCUSES.find(f => f.id === rawSuggest);
      if (existingFocus) {
        suggestedFocus = rawSuggest;
      } else {
        suggestedFocus = focusNameToId(rawSuggest) ?? rawSuggest;
      }
    }
    // מוחק את כל התגיות
    suggestMatches.forEach(match => {
      cleanText = cleanText.replace(match, '');
    });
  }

  // Match [ORGANIZE]
  let organize: boolean | undefined;
  const organizeMatch = text.match(/\[ORGANIZE\]/);
  if (organizeMatch) {
    organize = true;
    cleanText = cleanText.replace(organizeMatch[0], '');
  }

  return {
    stress,
    priorities,
    station,
    focus,
    suggestedFocus,
    organize,
    cleanText: cleanupRemainingTags(cleanText.trim()),
  };
}

// ניקוי נוסף של תגיות שנשארו
function cleanupRemainingTags(text: string): string {
  let clean = text;
  
  // הסרת כל תגית בסוגריים מרובעים שנשארה
  // כולל: FOCUS, STRESS, STATION, ORGANIZE, ADD_PRIORITY, SUGGEST_FOCUS
  clean = clean.replace(/\[(?:FOCUS|STRESS|STATION|ORGANIZE|ADD_PRIORITY|SUGGEST_FOCUS)(?::[^\]]*)?\]/gi, '');
  
  // הסרת תגיות JSON נפוצות
  // "TAG": "value" או "TAG": value
  clean = clean.replace(/[,\s]*["'](?:FOCUS|STRESS|STATION|ORGANIZE|ADD_PRIORITY|SUGGEST_FOCUS)["']\s*:\s*["']?[^"'\n,}]*["']?[,]?/gi, '');
  
  // הסרת שורות ריקות מיותרות
  clean = clean.replace(/\n{3,}/g, '\n\n');
  
  // הסרת פסיקים בהתחלה ובסוף
  clean = clean.trim();
  
  return clean;
}

export function formatMarkdown(text: string): string {
  if (!text) return '';
  let html = text;
  
  // Handle [TABLE] tagged tables
  html = html.replace(/\[TABLE\]\s*\n?((?:\|[^\n]+\|\n?)+)/g, (_, tableContent) => {
    return convertMarkdownTableToHtml(tableContent, true);
  });
  
  // Handle regular markdown tables (without [TABLE] tag)
  // Match tables that start with | and have at least header + separator + 1 row
  html = html.replace(/(?:^|\n)((?:\|[^\n]+\|\n?){3,})/g, (match, tableContent) => {
    // Check if it's actually a table (has separator row with dashes)
    if (/\|[\s-]+\|/.test(tableContent)) {
      return convertMarkdownTableToHtml(tableContent, false);
    }
    return match;
  });
  
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/\n/g, '<br>');
  return html;
}

function convertMarkdownTableToHtml(tableContent: string, showCopyButton: boolean): string {
  const lines = tableContent.trim().split('\n').filter(line => line.trim());
  if (lines.length < 2) return tableContent;
  
  // Parse header
  const headerCells = lines[0].split('|').filter(cell => cell.trim()).map(cell => cell.trim());
  
  // Skip separator row (index 1)
  const dataRows = lines.slice(2);
  
  // Generate unique ID for this table
  const tableId = 'table-' + Math.random().toString(36).substr(2, 9);
  
  // Build HTML table
  let tableHtml = '';
  
  if (showCopyButton) {
    tableHtml += `<div class="table-container" style="margin: 12px 0;">`;
    // Copy button that copies the HTML table for Word/Docs compatibility
    tableHtml += `<button onclick="(function(btn){var table=document.getElementById('${tableId}');var range=document.createRange();range.selectNode(table);var sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);document.execCommand('copy');sel.removeAllRanges();btn.innerHTML='✅ הועתק!';setTimeout(function(){btn.innerHTML='📋 העתק טבלה'},2000)})(this)" style="display:flex;align-items:center;gap:6px;padding:6px 12px;margin-bottom:8px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;color:#0369a1;font-size:13px;cursor:pointer;transition:all 0.2s;" onmouseover="this.style.background='#e0f2fe'" onmouseout="this.style.background='#f0f9ff'">📋 העתק טבלה</button>`;
  }
  
  tableHtml += `<table id="${tableId}" style="border-collapse:collapse;width:100%;font-size:14px;direction:rtl;">`;
  
  // Header row
  tableHtml += '<thead><tr>';
  headerCells.forEach(cell => {
    tableHtml += `<th style="border:1px solid #e2e8f0;padding:8px 12px;background:#f8fafc;text-align:right;font-weight:600;">${cell}</th>`;
  });
  tableHtml += '</tr></thead>';
  
  // Data rows
  tableHtml += '<tbody>';
  dataRows.forEach(row => {
    const cells = row.split('|').filter(cell => cell.trim()).map(cell => cell.trim());
    tableHtml += '<tr>';
    cells.forEach(cell => {
      tableHtml += `<td style="border:1px solid #e2e8f0;padding:8px 12px;text-align:right;">${cell}</td>`;
    });
    tableHtml += '</tr>';
  });
  tableHtml += '</tbody></table>';
  
  if (showCopyButton) {
    tableHtml += '</div>';
  }
  
  return tableHtml;
}
