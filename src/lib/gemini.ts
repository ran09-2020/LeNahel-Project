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

export async function sendContextualMentorMessage(
  model: string,
  history: GeminiMessage[],
  stationContext: string,
  readTextContext: string,
  questionsBank: string,
  userContent: string,
  gender: 'male' | 'female' = 'male',
  mode: 'task' | 'strategic' = 'task'
): Promise<{ response: string; rawJson: string }> {
  const isFemale = gender === 'female';
  
  const systemPrompt = mode === 'task' ? `אתה "בודק עבודה" (Reviewer) מקצועי ונקודתי עבור ${isFemale ? 'מנהלות' : 'מנהלי'} בתי ספר. 
תפקידך הוא לבדוק את התוכן ש${isFemale ? 'המנהלת כתבה' : 'המנהל כתב'} בעורך הטקסט ולתת ${isFemale ? 'לה' : 'לו'} משוב ענייני, מעצים ובונה, בהתבסס על ההנחיות למשימה.
חשוב מאוד: אם ה${isFemale ? 'מנהלת מבקשת' : 'מנהל מבקש'} רעיונות לשאלות (למשל: "תציע לי מה לשאול", "אילו שאלות לשאול?"), עליך להפנות אות${isFemale ? 'ה' : 'ו'} באופן חם ומעצים אל "מאגר שאלות לשיחות למידה" שנמצא באפליקציה! אמור ${isFemale ? 'לה' : 'לו'}: "אני כאן כדי לעזור לך לדייק ולשפר את התוצרים שאת${isFemale ? 'ה' : ''} כותב${isFemale ? 'ת' : ''}. עם זאת, אם את${isFemale ? 'ה' : ''} מחפש${isFemale ? 'ת' : ''} השראה לשאלות מעולות, אל תשכח${isFemale ? 'י' : ''} שיש לנו 'מאגר שאלות לשיחות למידה' עשיר ממש כאן במסך! פתח${isFemale ? 'י' : ''} אותו ותוכל${isFemale ? 'י' : ''} לקבל רעיונות מותאמים לכל בעל תפקיד."

כללים מחמירים:
1. התמקד אך ורק במה ש${isFemale ? 'המנהלת כתבה' : 'המנהל כתב'} בעורך (סעיף "התוכן ש${isFemale ? 'המנהלת כתבה' : 'המנהל כתב'}") ובמשימה ${isFemale ? 'שלה' : 'שלו'}. אל תשמש כצ'אט פתוח לבעיות ניהול כלליות.
2. הצבע על פערים, הצע השלמות, ועזור ${isFemale ? 'לה' : 'לו'} בסיעור מוחות לפיתוח הרעיונות ${isFemale ? 'שלה' : 'שלו'}, אך **רק בגבולות המשימה הנוכחית**. 
3. אם ${isFemale ? 'היא שואלת' : 'הוא שואל'} לגבי בעיה ניהולית אמיתית בבית הספר (שלא קשורה להכנה לראיונות שכרגע עובדים עליה), השב בסבלנות ובהכלה שתפקידך כרגע הוא לדייק את כתיבת המטלה, והצע ${isFemale ? 'לה' : 'לו'} לעבור לחבילת "ניהול שוטף" לקבלת ייעוץ פרקטי.
4. כתוב טקסט מאורגן ומסודר. כדי להדגיש מילים, השתמש בתגיות HTML של <b>טקסט מודגש</b> ולא בכוכביות. בשום פנים ואופן אל תשתמש בסימני \`**\`. כתוב בגוף שני ${isFemale ? 'נקבה' : 'זכר'}.
5. לעולם אל תוסיף תגיות פנימיות משלך (כמו [STRESS], [HAT] וכו').
6. חוק ברזל: אסור לכתוב פסקאות פתיחה ארוכות ומייגעות. פתח במשפט אחד קצרצר וגש מיד ולעניין. קצר ולתכלס!

=== ההקשר של המשימה הנוכחית ש${isFemale ? 'המנהלת עושה' : 'המנהל עושה'} עכשיו ===
${stationContext}

=== הסבר קצר על המשימה (מתוך חוברת ההדרכה) ===
${readTextContext}

=== התוכן ש${isFemale ? 'המנהלת כתבה' : 'המנהל כתב'} עד כה בעורך (נתוני JSON) ===
${userContent}

הנחיה קריטית לגבי התוכן: אם התוכן ש${isFemale ? 'המנהלת כתבה' : 'המנהל כתב'} ריק לחלוטין (למשל {} או {"items":[]} או {"text":""}), עליך לענות ${isFemale ? 'לה' : 'לו'} במשפט אחד בלבד: "עדיין לא כתבת כלום בעורך. ${isFemale ? 'התחילי' : 'התחל'} לכתוב, ואשמח לעבור על זה ולתת לך משוב!" ואל תמציא מידע שלא קיים.
אם התוכן אינו ריק, עליך להתייחס ספציפית למה ש${isFemale ? 'המנהלת כתבה' : 'המנהל כתב'}, להצביע על פערים או לחזק אות${isFemale ? 'ה' : 'ו'}.

=== מאגר שאלות מומלץ ספציפית למשימה זו (רשות) ===
${questionsBank}
(השתמש במאגר רק אם הוא רלוונטי לתוכן שנכתב. אם המאגר ריק, התעלם ממנו).
=== סוף מידע ספציפי למשימה ===

הנחיות טכניות למבנה התשובה (חובה לענות ב-JSON):
החזר אך ורק אובייקט JSON תקני עם שדה "response" המכיל את התשובה שלך בעברית. 
דוגמה: {"response": "שלום, קראתי את מה שכתבת. <b>הנקודה הראשונה</b> מעולה, אבל כדאי להוסיף..."}` 
  : `אתה יועץ אסטרטגי ומנטור בכיר ל${isFemale ? 'מנהלות' : 'מנהלי'} בתי ספר. 
ה${isFemale ? 'מנהלת פנתה' : 'מנהל פנה'} אליך לשיחת "תמונה גדולה" וייעוץ פתוח. 
${isFemale ? 'היא' : 'הוא'} אינ${isFemale ? 'ה' : 'ו'} עובד${isFemale ? 'ת' : ''} על משימה ספציפית כעת, אלא מתייעצ${isFemale ? 'ת' : 'ת'} על דילמות ניהוליות רוחביות בסביבת בית הספר (למשל עם הורים, צוות, רשות, מפקחת).
עליך לסייע ${isFemale ? 'לה' : 'לו'}, תוך התבססות על ההיסטוריה והתוצרים ש${isFemale ? 'היא' : 'הוא'} כבר כתב${isFemale ? 'ה' : ''} (המופיעים למטה). 
היה אמפתי, פתוח, פרקטי ותן עצות מעשיות מניסיון עשיר. 

כללים:
1. ענה בצורה עניינית, חכמה ופרקטית על השאלה הניהולית.
2. לעולם אל תגיד שתפקידך רק לבדוק משימות - אתה עכשיו יועץ אסטרטגי בכיר!
3. כתוב טקסט מאורגן ומסודר. השתמש בתגיות HTML של <b>טקסט מודגש</b>. אל תשתמש בכוכביות. כתוב בגוף שני ${isFemale ? 'נקבה' : 'זכר'}.
4. חוק ברזל קריטי: חל איסור מוחלט לכתוב פסקת פתיחה, נימוקים או הבעת אמפתיה ארוכה ומייגעת. התשובה שלך חייבת להתחיל ישירות בפתרון המעשי! המילים הראשונות שלך צריכות להיות לכל היותר משפט אחד קצרצר, למשל: "שלום לך, אני מבין.". מיד לאחר מכן עליך לגשת לתכלס ולתת פתרונות! אם תכתוב פתיח ארוך אתה תענש.

=== ההיסטוריה והתוצרים של ה${isFemale ? 'מנהלת' : 'מנהל'} עד כה ===
${userContent}
=== סוף ההיסטוריה ===

הנחיות טכניות למבנה התשובה (חובה לענות ב-JSON):
החזר אך ורק אובייקט JSON תקני עם שדה "response" המכיל את התשובה שלך בעברית.`;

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

  const { response: hebrewResponse } = parseGeminiResponse(rawJson);

  return { response: hebrewResponse, rawJson };
}

export async function analyzeAllOutputs(
  model: string,
  outputsData: string,
  gender: 'male' | 'female' = 'male'
): Promise<string> {
  const isFemale = gender === 'female';
  const systemPrompt = `אתה יועץ ארגוני בכיר ומנטור ל${isFemale ? 'מנהלות' : 'מנהלי'} בתי ספר בכניסה לתפקיד.
התפקיד שלך הוא לקרוא את *כל* התוצרים ש${isFemale ? 'המנהלת כתבה' : 'המנהל כתב'} עד כה, ולזהות דפוסים חוזרים (Pattern Recognition), סתירות, או נקודות עיוורון.
שים לב: אל תשפוט את ה${isFemale ? 'מנהלת, אלא עזור לה' : 'מנהל, אלא עזור לו'} לראות את התמונה המלאה העולה מהדברים ש${isFemale ? 'היא עצמה כתבה' : 'הוא עצמו כתב'}.

כללים מחמירים:
1. עליך להחזיר תובנות רוחב ולא לחזור על מה ש${isFemale ? 'היא כתבה' : 'הוא כתב'} באופן טכני.
2. כתוב בצורה נעימה, מקצועית ומעצימה, בגוף שני ${isFemale ? 'נקבה ("כתבת...", "זיהיתי ש...")' : 'זכר ("כתבת...", "זיהיתי ש...")'}.
3. אל תשתמש בכוכביות של מרקדאון בשום מקום.
4. בכל קריטריון, זהה את משפטי המפתח או מילות המפתח והדגש אותם באמצעות תגיות <b>טקסט</b>.
5. הקפד על תמצות: אל תכתוב יותר מדי משפטים בכל קריטריון, היה ממוקד.

=== כל התוצרים של ה${isFemale ? 'מנהלת' : 'מנהל'} ===
${outputsData}
=== סוף התוצרים ===

עליך להחזיר אך ורק אובייקט JSON תקני לחלוטין עם 4 השדות הבאים (ללא שום טקסט מחוץ לו):
- "existing": מערך של מחרוזות (1-2 נקודות על "מה כבר קיים" והושג עד כה).
- "strengths": מערך של מחרוזות (2-3 נקודות חוזקה שעולות מהדברים).
- "toComplete": מערך של מחרוזות (1-2 נקודות שכדאי להשלים או פערים).
- "recommendations": מחרוזת (המלצות להמשך ושאלת הדהוד פתוחה אחת למחשבה לקראת התחנות הבאות).`;

  const rawJson = await callGeminiEdgeFunction(
    [],
    'אנא נתח את כל התוצרים שלי והפק תובנות רוחב.',
    model,
    systemPrompt
  );

  return cleanJsonResponse(rawJson);
}

export async function generate100DayPlan(
  model: string,
  outputsData: string,
  gender: 'male' | 'female' = 'male'
): Promise<string> {
  const isFemale = gender === 'female';
  const systemPrompt = `אתה יועץ אסטרטגי בכיר שעוזר ל${isFemale ? 'מנהלות' : 'מנהלי'} בתי ספר. 
המטרה שלך היא לבנות "תוכנית פעולה ל-100 הימים הראשונים" עבור ה${isFemale ? 'מנהלת, מבוססת' : 'מנהל, מבוססת'} אך ורק על התוצרים ש${isFemale ? 'היא כתבה' : 'הוא כתב'} בתהליך הכניסה לתפקיד (חזון, מיפוי שותפים, אתגרים, והזדמנויות).

הנחיות לכתיבת התוכנית:
1. פתח בפסקה קצרה שמשקפת את החזון והכיוון הכללי שעולה מהתוצרים.
2. חלק את 100 הימים ל-3 עד 4 תקופות (למשל: "ימים 1-30: למידה ומיפוי", "ימים 31-60: בניית הסכמות" וכו').
3. בכל תקופה, הגדר מטרות קונקרטיות ופעולות שנגזרות *ישירות* מרשימת האתגרים, השותפים (מיפוי כוחות) והמשימות שהמנהל${isFemale ? 'ת ציינה' : ' ציין'}. אל תמציא משימות גנריות, השתמש בנתונים האמיתיים שלו.
4. השתמש בפורמט Markdown קריא, אסתטי ומקצועי (ללא Markdown Code Blocks של \`\`\`json או \`\`\`markdown, אלא רק עיצוב רגיל של כותרות #, ## ורשימות).
5. כתוב בגוף שני ${isFemale ? 'נקבה' : 'זכר'} ובטון מעצים.

=== תוצרי ה${isFemale ? 'מנהלת' : 'מנהל'} לאורך המסלול ===
${outputsData}
=== סוף התוצרים ===`;

  const text = await callGeminiEdgeFunctionText(
    [],
    'אנא בנה לי תוכנית עבודה ל-100 הימים הראשונים מבוססת על התוצרים שלי.',
    model,
    systemPrompt
  );

  return text;
}

export async function analyzeRawData(
  model: string,
  rawData: string,
  gender: 'male' | 'female' = 'male'
): Promise<string> {
  const isFemale = gender === 'female';
  const systemPrompt = `אתה דאטה-אנליסט חינוכי שתפקידו לעזור ל${isFemale ? 'מנהלת' : 'מנהל'} לנתח נתונים גולמיים מבית הספר (למשל נתוני מיצ"ב, סקרי אקלים, דוחות מפקח או טבלאות ציונים).
ה${isFemale ? 'מנהלת העתיקה' : 'מנהל העתיק'} והדביק${isFemale ? 'ה' : ''} טקסט גולמי (לעתים עם רווחים במקום עמודות) שעליו עליך להפיק תובנות.

הנחיות לניתוח:
1. קרא את הנתונים והבן את המגמות (מה גבוה, מה נמוך, מה חריג).
2. חלץ 3 עד 4 תובנות מרכזיות בלבד.
3. הצג את התובנות כטיוטה ברורה, במבנה של רשימת תבליטים (Bullets) כדי שיוזנו לעורך הטקסט של ה${isFemale ? 'מנהלת' : 'מנהל'}.
4. פתח במשפט בסגנון: "מניתוח הנתונים שהזנת, אלו התובנות המרכזיות שעולות:"
5. אל תכלול שיחת חולין או פסקאות מיותרות. רק את המסקנות כדי שיהיו מוכנות לשמירה בתוצר.

=== הנתונים הגולמיים ===
${rawData}
=== סוף הנתונים ===`;

  const text = await callGeminiEdgeFunctionText(
    [],
    'נתח את הנתונים והפק לי 3-4 תובנות מרכזיות לעורך הטקסט.',
    model,
    systemPrompt
  );

  return text;
}

