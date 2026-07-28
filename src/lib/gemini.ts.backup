// קריאות ל-Gemini API

import { SYSTEM_PROMPT, SIMULATOR_ADDON, getGenderPrefix, type GenderOption } from './constants';
import { supabase } from '@/integrations/supabase/client';
import type { GeminiMessage, GeminiResponse, Hat } from './types';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

// Helper to call Gemini via Edge Function (uses central API key)
async function callGeminiEdgeFunction(
  history: GeminiMessage[],
  message: string,
  model: string,
  systemInstruction: string,
  jsonMode: boolean = true
): Promise<string> {
  if (!supabase) {
    throw new Error('Database not available');
  }

  // Add timeout to prevent hanging forever
  const timeoutMs = 60000; // 60 seconds
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('שגיאת זמן - השרת לא הגיב תוך 60 שניות. נסה שוב.')), timeoutMs);
  });
  
  const invokePromise = supabase.functions.invoke('gemini-chat', {
    body: {
      history: history.map(m => ({
        role: m.role,
        parts: m.parts
      })),
      message,
      model,
      systemInstruction,
      jsonMode
    }
  });
  
  const { data, error } = await Promise.race([invokePromise, timeoutPromise]);

  if (error) {
    throw new Error(error.message || 'Edge function error');
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data.text;
}

// Helper for plain text responses (no JSON mode)
async function callGeminiEdgeFunctionText(
  history: GeminiMessage[],
  message: string,
  model: string,
  systemInstruction: string
): Promise<string> {
  return callGeminiEdgeFunction(history, message, model, systemInstruction, false);
}

export async function sendToGemini(
  _apiKey: string, // No longer used - kept for compatibility
  model: string,
  history: GeminiMessage[],
  isSimulator: boolean = false,
  userGender: GenderOption = 'male',
  mentorGender: GenderOption = 'male'
): Promise<{ response: string; hat: Hat; rawJson: string }> {
  const genderPrefix = getGenderPrefix(userGender, mentorGender);
  const basePrompt = genderPrefix + SYSTEM_PROMPT;
  const systemPrompt = isSimulator ? basePrompt + SIMULATOR_ADDON : basePrompt;
  
  // Get the last user message
  const lastMessage = history[history.length - 1];
  const messageText = lastMessage?.parts[0]?.text || '';
  const previousHistory = history.slice(0, -1);

  const rawJson = await callGeminiEdgeFunction(
    previousHistory,
    messageText,
    model,
    systemPrompt
  );

  const { response: hebrewResponse, hat } = parseGeminiResponse(rawJson);

  return { response: hebrewResponse, hat, rawJson };
}

export async function summarizeConversation(
  _apiKey: string,
  model: string,
  history: GeminiMessage[],
  existingEventTypes: string[],
  existingSolutionTypes: string[]
): Promise<{ summary: string; eventType: string; solutionType: string }> {
  const summaryPrompt = `- **שקיפות המערכת:** לעולם אל תזכיר את השם "זיו גלעד", אל תגיד "לפי הערכה" ואל תחשוף שאתה מבוסס על מסמך.
- **פורמט חובה (JSON בלבד):** חובה עליך לענות תמיד אך ורק במבנה JSON חוקי!

הנחיות טכניות למבנה ה-response (חשוב מאוד!!!):
1. סכם את האירוע המרכזי שבו דנו ב-2 עד 3 משפטים. **חובה לכתוב את הסיכום בגוף ראשון ("אני")** מנקודת המבט של המנהל (למשל: 'התמודדתי עם...', 'החלטתי ש...', ולא 'המנהל התמודד').
2. בחר 1 או 2 תגיות 'סוג אירוע' מתוך הרשימה הבאה: [${existingEventTypes.join(', ')}]. אם אף אחת לא מתאימה, המצא מילה חדשה. (הפרד בין התגיות בפסיק, למשל: "משמעת, הורים").
3. בחר 1 או 2 תגיות 'סוג פתרון' מתוך הרשימה: [${existingSolutionTypes.join(', ')}].
החזר אך ורק אובייקט JSON תקני במבנה הבא: {"summary":"...", "eventType":"...", "solutionType":"..."}`;

  const jsonText = await callGeminiEdgeFunction(
    history,
    summaryPrompt,
    model,
    'אתה עוזר טכני שתפקידו לחלץ JSON מתוך שיחה.'
  );

  const result = JSON.parse(cleanJsonResponse(jsonText));

  return {
    summary: result.summary || '',
    eventType: result.eventType || 'כללי',
    solutionType: result.solutionType || 'כללי',
  };
}

export async function summarizeSimulation(
  _apiKey: string,
  model: string,
  history: GeminiMessage[]
): Promise<{ summary: string; fullPlan: string; eventType: string; solutionType: string }> {
  const summaryPrompt = `אתה עוזר טכני שמחלץ JSON. נתח את שיחת הסימולציה התיאורטית האחרונה.
1. בשדה 'summary': סכם את כל התרגיל בשניים-שלושה משפטים מנקודת המבט שלי כמנהל (גוף ראשון: "בסימולציה תרגלתי... החלטתי ש...").
2. בשדה 'full_plan': כתוב את כל השלבים שעברנו עליהם (למשל שלבי ה-RADAR, שלבי זיו גלעד) מוצגים בצורה מפורטת עם טבלת Markdown יפה וברורה, שמרכזת את כל התוכנית וההחלטות שבנינו בתרגיל.
3. בשדה 'eventType': "סימולציה".
4. בשדה 'solutionType': שם המודל שתורגל (למשל: "RADAR", "חקר סיבת שורש", "זיו גלעד").
החזר אך ורק אובייקט JSON תקני במבנה הבא: {"summary":"...", "full_plan":"...", "eventType":"...", "solutionType":"..."}`;

  const jsonText = await callGeminiEdgeFunction(
    history,
    summaryPrompt,
    model,
    'אתה מחלץ JSON.'
  );

  const result = JSON.parse(cleanJsonResponse(jsonText));

  return {
    summary: result.summary || '',
    fullPlan: result.full_plan || '',
    eventType: result.eventType || 'סימולציה',
    solutionType: result.solutionType || 'כללי',
  };
}

export async function autoTagSummary(
  _apiKey: string,
  model: string,
  summaryText: string,
  existingEventTypes: string[],
  existingSolutionTypes: string[]
): Promise<{ eventType: string; solutionType: string }> {
  const prompt = `קרא את סיכום האירוע הבא שכתב מנהל בית ספר:\n"${summaryText}"\n\nבחר 1 או 2 תגיות 'סוג אירוע' שהכי מתאימות מתוך הרשימה הבאה: [${existingEventTypes.join(', ')}]. אם שום דבר לא מתאים, המצא תגית חדשה. (הפרד בין התגיות בפסיק). בנוסף, בחר 1 או 2 תגיות 'סוג פתרון' מתוך הרשימה: [${existingSolutionTypes.join(', ')}]. החזר רק JSON תקני במבנה: {"eventType":"...", "solutionType":"..."}`;

  const raw = await callGeminiEdgeFunction(
    [],
    prompt,
    model,
    ''
  );

  const parsed = JSON.parse(cleanJsonResponse(raw));

  return {
    eventType: parsed.eventType || 'כללי',
    solutionType: parsed.solutionType || 'כללי',
  };
}

export async function generateInsightsReport(
  _apiKey: string,
  model: string,
  journalData: string
): Promise<string> {
  const prompt = `אתה יועץ בכיר ומנטור למנהלי בתי ספר. 
קיבלת לידיך יומן אירועים של מנהל. לפי שיטת ד"ר זיו גלעד, המטרה היא לא לחפש את הבעיה הגדולה ביותר, אלא לחפש את הדפוסים שחוזרים על עצמם.
        
הנה היומן:
${journalData}

כתוב דוח תובנות למנהל (בעברית). אל תסכם אירועים בודדים.
1. מהם 2-3 הדפוסים המרכזיים שחוזרים על עצמם? (באילו נושאים הוא מתעסק הכי הרבה? האם הוא נוטה לפתרונות של פלסטר זמני או פתרונות מערכתיים?).
2. תן עצה מערכתית אחת ויחידה (Root cause analysis) שתעזור לו למנוע את החזרתיות הזו בחודש הבא.
כתוב בצורה נעימה, מקצועית ומעצימה, בגוף שני ("זיהיתי שאתה...").`;

  // For insights we don't need JSON mode
  const text = await callGeminiEdgeFunctionText(
    [],
    prompt,
    model,
    ''
  );

  return text;
}

function parseGeminiResponse(rawJson: string): { response: string; hat: Hat } {
  const cleanJson = cleanJsonResponse(rawJson);
  let finalResponse = '';
  let hat: Hat = null;

  try {
    const parsed: GeminiResponse = JSON.parse(cleanJson);
    finalResponse = parsed.response || parsed.Response || parsed.answer || parsed.message || '';
    // Map hat value to Hebrew (supports both old English and new Hebrew values)
    if (parsed.hat) {
      const hatValue = parsed.hat.trim();
      const hatMapping: Record<string, Hat> = {
        'coach': 'מאמן',
        'consultant': 'יועץ',
        'teacher': 'מלמד',
        'מאמן': 'מאמן',
        'יועץ': 'יועץ',
        'מלמד': 'מלמד',
      };
      hat = hatMapping[hatValue.toLowerCase()] ?? hatMapping[hatValue] ?? 'יועץ';
    }

    // If no response found, search for first Hebrew string
    if (!finalResponse) {
      for (const key in parsed) {
        const value = (parsed as Record<string, unknown>)[key];
        if (typeof value === 'string' && /[א-ת]/.test(value)) {
          finalResponse = value;
          break;
        }
      }
    }
  } catch {
    // Fallback: try to extract response field manually
    const match = cleanJson.match(/"(?:response|answer|message)"\s*:\s*"([\s\S]*?)"\s*}/i);
    if (match) {
      finalResponse = match[1].replace(/\\n/g, '\n').replace(/\\"/g, '"');
    } else {
      finalResponse = cleanJson;
    }
  }

  // Clean any leftover English blocks
  finalResponse = finalResponse.replace(/^[a-zA-Z0-9\s.,'";:?!()[\]\n\r]*(?=[א-ת])/i, '');
  finalResponse = finalResponse.replace(/(PRIVATE THOUGHT|THOUGHT|Plan|I need to)[\s\S]*/gi, '');

  // CRITICAL: Validate response is actual content, not JSON garbage
  // Must have Hebrew content and not be just JSON fragments like "{", "}", etc.
  const hasHebrewContent = /[א-ת]/.test(finalResponse);
  const isJsonGarbage = /^[\s{}[\]":,\d.-]*$/.test(finalResponse.trim());
  const isTooShort = finalResponse.trim().length < 5;
  
  if (!finalResponse.trim() || !hasHebrewContent || isJsonGarbage || isTooShort) {
    finalResponse = 'הבנתי. בוא נתקדם - מה הדבר הבא שתרצה לפתור?';
  }

  return { response: finalResponse, hat };
}

function cleanJsonResponse(text: string): string {
  return text.replace(/```json/gi, '').replace(/```/g, '').trim();
}
