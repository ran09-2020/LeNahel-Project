/**
 * Station Outputs Configuration
 * Based on "ערכת עבודה למנהלים חדשים בכניסה לתפקיד" by Dr. Ziv Gilad
 * 7 stations, 9 tools, 30 outputs
 */

export type OutputEditorType = 'list' | 'table' | 'text' | 'checklist';
export type OutputStatus = 'not_started' | 'in_progress' | 'complete';

export interface OutputColumn {
  key: string;
  label: string;
  type: 'text' | 'select' | 'checkbox' | 'date';
  options?: string[];
  required?: boolean;
}

export interface OutputDefinition {
  id: string; // e.g., '1.1', '3.2'
  stationId: number;
  toolId: number;
  title: string;
  description: string;
  editorType: OutputEditorType;
  columns?: OutputColumn[]; // For table type
  listPlaceholder?: string; // For list type
  textPlaceholder?: string; // For text type
  minItems?: number;
  maxItems?: number;
}

export interface ToolDefinition {
  id: number;
  stationId: number;
  title: string;
  description: string;
  outputs: string[]; // output IDs
}

export interface StationDefinition {
  id: number;
  title: string;
  description: string;
  shortExplanation: string; // Why and what to do
  extendedContent: string; // Detailed content from the booklet
  tools: number[]; // tool IDs
}

// ========== STATIONS ==========

import { MENTOR_KNOWLEDGE } from '@/lib/mentorKnowledge';
import { generateQuestionsBankText } from '@/lib/questionsBank';
import { useGenderedText } from '@/hooks/useGenderedText';

export function useStationOutputsConfig() {
  const { g } = useGenderedText();

const STATIONS: StationDefinition[] = [
  {
    id: 1,
    title: 'לייצב את המערכת ולהתחיל ללמוד',
    description: 'מיפוי נקודת המוצא והכנה לתקופת הלמידה',
    shortExplanation: 'בשבועות הראשונים חשוב להימנע מהחלטות חפוזות. במקום זאת, התמקד/י במיפוי מה כבר ידוע לך ומה עדיין חסר — זה יעזור לך להתחיל את תקופת הלמידה בצורה ממוקדת.',
    extendedContent: `## רקע
השבועות הראשונים בתפקיד ניהולי חדש מאופיינים בעומס מידע עצום ובלחץ לפעול. הנטייה הטבעית היא לנסות להוכיח את עצמך מהר, לעשות שינויים, להראות שאת/ה יודע/ת מה לעשות. אבל הניסיון מראה ש**החלטות מוקדמות הופכות לעיתים קרובות לטעויות** — כי הן נעשות בלי מספיק הבנה של המערכת.

האתגר המרכזי בתחנה זו הוא **לייצב את המערכת ולהתחיל ללמוד**. לא לשנות, לא לתקן, לא להחליט — אלא להבין מה כבר ידוע לך, מה עדיין חסר, ומהן מוקדי הלמידה שלך.

## מה עושים בתחנה זו?
- **ממפים מקורות מידע** — מי יכול לספר לך על בית הספר? אילו מסמכים קיימים?
- **בודקים מה כבר ידוע** — מה למדת בחפיפה? מה שמעת משיחות?
- **מזהים פערים** — מה עדיין לא ברור? אילו תחומים דורשים בירור?
- **בוחרים מוקדי למידה** — על מה להתמקד בשבועות הקרובים?

### קרן מספרת
קרן נכנסה לתפקיד ניהול בית ספר יסודי לאחר שהמנהל הקודם פרש באמצע השנה. בימים הראשונים היא הרגישה שהיא "חייבת" לעשות משהו מיד — להראות שהיא שונה מהמנהל הקודם. היא החליטה לשנות את סדר היום בשער הכניסה, אבל מהר הבינה שהשינוי גרם לבלבול ותסכול בצוות. "הבנתי שאני צריכה קודם להבין מה קורה כאן, ולמה — לפני שאני משנה," היא אמרה.

## ${g('קח איתך לדרך', 'קחי איתך לדרך')}
**לייצב לפני לפעול.** השבועות הראשונים הם להבנה, לא לפעולה. תעד/י הכל — זיכרון לא מספיק כשיש הרבה מידע חדש.`,
    tools: [1],
  },
  {
    id: 2,
    title: 'תכנון תקופת הלמידה',
    description: 'בניית תוכנית למידה מובנית ל-6 שבועות',
    shortExplanation: 'למידה אפקטיבית דורשת תכנון. בתחנה זו תבנה/י תוכנית מסודרת של שיחות, תצפיות וקריאת מסמכים לששת השבועות הקרובים.',
    extendedContent: `## רקע
למידה אפקטיבית דורשת תכנון. בלי תוכנית, הלמידה תהיה אקראית ותלויה במה שיזדמן. את/ה תלמד/י ממי שתפגוש/י במקרה, מה שתשמע/י בשיחה — אבל המידע הזה לא יהיה שלם.

**תוכנית למידה מבטיחה שתפגוש/י את כל האנשים הנכונים**, תתבונן/י בזירות החשובות, ותקרא/י את המסמכים הרלוונטיים.

## מה עושים בתחנה זו?
- **בונים רשימת בעלי עניין** — עם מי כדאי להיפגש? מנהל יוצא, סגן, רכזים, מורים ותיקים, יועצת, נציגי הורים
- **מזהים זירות לתצפיות** — היכן כדאי להתבונן? שיעורים, הפסקות, ישיבות צוות, כניסה בבוקר
- **בוחרים מסמכים לקריאה** — תוכנית עבודה, נתוני הישגים, סקרי אקלים, דוחות פיקוח
- **בונים לוח זמנים** — פריסה של 6 שבועות עם משימות ספציפיות

### קרן מספרת
קרן הכינה תוכנית למידה מפורטת כבר בשבוע הראשון. "בהתחלה נדמה לי שאני פשוט אצליח ללמוד את בית הספר תוך כדי לנהל אותו. אבל אז הבנתי שבלי תוכנית אני בעצם לא לומדת כלום — אני מקשיבה למי שהזדמן לי. התוכנית נתנה לי מבט של שליטה וביטחון שאני באמת לומדת את מה שחשוב."

## ${g('קח איתך לדרך', 'קחי איתך לדרך')}
**תוכנית למידה היא מפת הכניסה לתפקיד.** היה/היי ריאליסטי/ת, השאר/י גמישות לשינויים, ותתחל/י מהאנשים והמקומות הכי חשובים.`,
    tools: [2],
  },
  {
    id: 3,
    title: 'לומדים את בית הספר',
    description: 'שיחות, תצפיות ולמידה ממסמכים',
    shortExplanation: 'זו תקופת הלמידה עצמה. תנהל/י שיחות עם אנשי מפתח, תתבונן/י בזירות שונות, ותקרא/י מסמכים — ותתעד/י את מה שלמדת.',
    extendedContent: `## רקע
זו תקופת הלמידה עצמה. היא מתנהלת בשלושה ערוצים מקבילים: שיחות עם אנשים, תצפיות בזירות שונות, וקריאת מסמכים ונתונים.

**האתגר המרכזי הוא ללמוד לפני לשפוט.** כל שיחה, כל תצפית, כל מסמך — הם קודם כל חלקים בפאזל גדול יותר. המטרה היא להבין, לא להעריך.

## מה עושים בתחנה זו?
### שיחות למידה
שיחות עם אנשים שונים בארגון. כל אדם רואה את בית הספר מזווית אחרת. שאלות מומלצות: מה עובד טוב כאן? מה היית רוצה לשפר? מה חשוב לך שאדע? מה מדאיג אותך?

### תצפיות שיטתיות
התבוננות בזירות שונות — לא כדי להעריך, אלא כדי להבין את התרבות, הדינמיקות וההתנהלות היומיומית.

### למידה ממסמכים ונתונים
קריאת מסמכים ונתונים — תוכניות, דוחות, סקרים. הנתונים מספרים סיפור שצריך להשוות לשיחות ולתצפיות.

### קרן מספרת
קרן הקדישה שעות ליום לשיחות. בכל יום היא נפגשה עם לפחות 2-3 אנשים, ובמקביל — מתבוננת בשיעורים ובהפסקות. "בשיחה אחת מורה ותיקה אמרה לי שהיועצת הקודמת לא הייתה בישיבות צוות שנתיים. יום אחר כך ראיתי את זה בעצמי בתצפית. ההצלבה הזו — של שיחה ותצפית — נתנה לי תמונה עמוקה יותר."

## ${g('קח איתך לדרך', 'קחי איתך לדרך')}
**הקשבה לפני פרשנות.** כל שיחה, כל תצפית, כל מסמך — הם רק חלק מהתמונה. תעד/י הכל ותשווה/י בין מקורות המידע.`,
    tools: [3, 4, 5],
  },
  {
    id: 4,
    title: 'מגבשים תמונת מצב',
    description: 'סינתזה של כל מה שנלמד לתמונה אחת',
    shortExplanation: 'אחרי שאספת מידע רב, הגיע הזמן לסנתז אותו לתמונה אחת ברורה — חוזקות, אתגרים, הזדמנויות ונקודות לבירור נוסף.',
    extendedContent: `## רקע
אחרי שבועות של למידה אינטנסיבית, יש לך הרבה מידע — אולי יותר מדי. האתגר עכשיו הוא **להפוך את כל מה שלמדת לתמונה אחת ברורה**.

המטרה אינה לפרט הכל, אלא לזהות את הדברים המשמעותיים. זה השלב שבו הלמידה הופכת לבסיס לפעולה.

## מה עושים בתחנה זו?
- **מזהים חוזקות** — מה עובד טוב? על מה אפשר לבנות?
- **מזהים אתגרים** — מה מתפקד פחות טוב? מה דורש שיפור?
- **מזהים נושאים לבירור נוסף** — מה עדיין לא ברור? מה דורש בדיקה נוספת?
- **מזהים הזדמנויות** — אילו משאבים, אנשים או תהליכים יכולים לסייע?

**כלל הטריאנגולציה:** חוזקה או אתגר נחשבים מבוססים רק אם עלו מלפחות 3 מקורות שונים — למשל, משיחה, תצפית ונתונים.

### קרן מספרת
קרן ישבה על כל מה שלמדה ורשמה הכל בטבלה גדולה. "היו לי כל כך הרבה רשימות ודפי תיעוד שכמעט לא ראיתי את התמונה. הטבלה עזרה לי לראות איפה הכל מתחבר, מה חוזר על עצמו ומה סותר." בסוף היא כתבה גם תמונת מצב במשפט אחד — מה שאילץ אותה למקד את התובנות המרכזיות.

## ${g('קח איתך לדרך', 'קחי איתך לדרך')}
**הרבה מידע אינו תמונת מצב.** תמונת מצב היא הצלבה של מקורות שונים לתובנות מבוססות.`,
    tools: [6],
  },
  {
    id: 5,
    title: 'קובעים סדרי עדיפויות',
    description: 'בחירת מוקדי פעולה מתוך תמונת המצב',
    shortExplanation: 'לא ניתן לעשות הכל בשנה הראשונה. בתחנה זו תבחר/י 3 מוקדי פעולה מרכזיים ותחליט/י מה ימתין לשלב הבא.',
    extendedContent: `## רקע
תמונת המצב מראה לך הרבה דברים שדורשים טיפול. הנטייה הטבעית היא לרצות לתקן את הכל. אבל פיזור תשומת הלב על יותר מדי נושאים מוביל לכך שאף אחד מהם לא מקודם באמת.

**מיקוד הוא המפתח להצלחה.** בשנה הראשונה, את/ה לא יכול/ה לעשות הכל — וזה בסדר.

## מה עושים בתחנה זו?
לכל נושא שעלה מתמונת המצב, שואלים:
- **חשוב?** — האם זה באמת משמעותי להצלחת בית הספר?
- **דחוף?** — האם צריך לטפל בזה עכשיו או שיכול לחכות?
- **ניתן לקידום השנה?** — האם יש לי את המשאבים והזמן?
- **ישפיע?** — האם הטיפול בזה יביא לשינוי משמעותי?

**לא פחות חשוב: מה לא עושים עכשיו?** נושאים חשובים שאינם דחופים או שאין משאבים לקדם אותם — רשום/רשמי אותם ברשימת "ימתינו". הם לא נשכחים, רק נדחים באופן מודע.

### קרן מספרת
קרן הגיעה לשלב הזה עם רשימה ארוכה של דברים לשיפור. "בהתחלה חשבתי שאני צריכה לטפל בהכל. אחרי התחנה הזו הבנתי שאם אני מנסה לטפל ביותר משלושה דברים מרכזיים השנה, אני לא אטפל בשום דבר כמו שצריך. המיקוד נתן לי שקט — וזה גם נתן לצוות שקט שהם רואים."

## ${g('קח איתך לדרך', 'קחי איתך לדרך')}
**עדיף להצליח ב-3 דברים מאשר להיכשל ב-10.** בחר/י לפחות מוקד אחד שהוא "ניצחון מהיר" — משהו שאפשר להשיג בזמן קצר וייצר מומנטום.`,
    tools: [7],
  },
  {
    id: 6,
    title: 'מגייסים שותפים לדרך',
    description: 'מיפוי שותפים ובניית מחויבות',
    shortExplanation: 'שינוי אמיתי דורש שותפים. בתחנה זו תמפה/י מי השותפים המרכזיים לכל מוקד פעולה, ותבנה/י איך לגייס אותם לדרך.',
    extendedContent: `## רקע
שינוי אמיתי דורש שותפים. אף מנהל לא יכול לעשות הכל לבדו. שיתופים מביאים משאבים, ידע, והשפעה — ויוצרים מחויבות לתהליך.

**האתגר המרכזי הוא לזהות מי השותפים המרכזיים לכל מוקד פעולה**, ולבנות איך לגייס אותם לדרך.

## מה עושים בתחנה זו?
לכל שותף פוטנציאלי, מעריכים:
- **רמת השפעה** — כמה הם יכולים להשפיע על הנושא? (גבוהה/בינונית/נמוכה)
- **רמת מחויבות** — כמה הם מחויבים לנושא כרגע? (גבוהה/בינונית/נמוכה)

ומחליטים איך לגייס אותם: לשתף בהחלטות, להתייעץ, או לעדכן.

### קרן מספרת
קרן זיהתה את השותפים המרכזיים לכל מוקד. "היו לי שלושה שותפים מרכזיים לנושא של שיפור אקלים בבית הספר: היועצת, רכזת השכבה ואחד המורים הוותיקים שתלמידים רבים מקשרים איתו. נפגשתי עם כל אחד מהם ושאלתי: 'מה את/ה חושב/ת על הנושא? איך את/ה רואה את התפקיד שלך?' השיחות האלה הפכו אותם לשותפים אמיתיים."

## ${g('קח איתך לדרך', 'קחי איתך לדרך')}
**בנה/י אמון דרך הקשבה ושיחות.** התחל/י מהשותפים עם השפעה גבוהה, ואל תזלזל/י את המהססים — הם יכולים לעזור או לעכב.`,
    tools: [8],
  },
  {
    id: 7,
    title: 'מתרגמים את הלמידה לעשייה',
    description: 'בניית תוכנית עבודה ראשונית',
    shortExplanation: 'התחנה האחרונה — לתרגם את כל מה שלמדת לתוכנית עבודה עם צעדים ראשונים, מועדים ומעקב.',
    extendedContent: `## רקע
התחנה האחרונה — לתרגם את כל מה שלמדת לתוכנית עבודה. **זו לא תוכנית עבודה מלאה. זו תוכנית ראשונית** — צעדים ראשונים לחודשים הקרובים.

האתגר המרכזי הוא לוודא שהלמידה הופכת לפעולה ממוקדת ומתוכננת.

## מה עושים בתחנה זו?
- **מוקדי פעולה עם נימוקים** — למה בחרתם את 3 המוקדים האלה
- **צעדים ראשונים** — לכל מוקד: מה הצעד הראשון? מועד יעד? מי מוביל?
- **סימני התקדמות** — איך אדע שמתקדמים?
- **תוכנית מעקב** — פגישות כל 2-4 שבועות, עדכון אחרי חודש-חודשיים

### קרן מספרת
קרן הכינה תוכנית עבודה ראשונית ושיתפה אותה עם הצוות. "התוכנית לא הייתה מושלמת — היא הייתה נקודת התחלה. הדבר החשוב היה לשתף אותה עם הצוות. כשהם ראו את התוכנית הם הבינו שזה מה שאנחנו הולכים לעשות יחד. זה הפך אותם לשותפים ולי למנהלת שלא מנסה לעשות הכל לבד."

## ${g('קח איתך לדרך', 'קחי איתך לדרך')}
**צעדים ראשונים צריכים להיות קטנים ומשיגים.** המעקב מבטיח התקדמות, ושיתוף התוכנית עם הצוות יוצר מחויבות משותפת.`,
    tools: [9],
  },
];

// ========== TOOLS ==========
const TOOLS: ToolDefinition[] = [
  {
    id: 1,
    stationId: 1,
    title: 'מיפוי נקודת המוצא',
    description: 'איסוף מידע קיים וזיהוי פערים',
    outputs: ['1.1', '1.2', '1.3', '1.4'],
  },
  {
    id: 2,
    stationId: 2,
    title: 'תכנון תקופת הלמידה',
    description: 'הכנת תוכנית למידה מובנית',
    outputs: ['2.1', '2.2', '2.3', '2.4'],
  },
  {
    id: 3,
    stationId: 3,
    title: 'שיחות למידה',
    description: 'ניהול וסיכום שיחות עם בעלי עניין',
    outputs: ['3.1', '3.2'],
  },
  {
    id: 4,
    stationId: 3,
    title: 'תצפיות שיטתיות',
    description: 'תיעוד תצפיות בזירות שונות',
    outputs: ['3.3', '3.4'],
  },
  {
    id: 5,
    stationId: 3,
    title: 'למידה ממסמכים ונתונים',
    description: 'ניתוח מסמכים ונתונים קיימים',
    outputs: ['3.5', '3.6'],
  },
  {
    id: 6,
    stationId: 4,
    title: 'גיבוש תמונת מצב',
    description: 'סינתזה של ממצאי הלמידה',
    outputs: ['4.1', '4.2', '4.3', '4.4', '4.5'],
  },
  {
    id: 7,
    stationId: 5,
    title: 'קביעת סדרי עדיפויות',
    description: 'בחירת מוקדי פעולה',
    outputs: ['5.1', '5.2', '5.3', '5.4'],
  },
  {
    id: 8,
    stationId: 6,
    title: 'מיפוי שותפים ובניית מחויבות',
    description: 'זיהוי וגיוס שותפים לדרך',
    outputs: ['6.1', '6.2', '6.3'],
  },
  {
    id: 9,
    stationId: 7,
    title: 'בניית תוכנית עבודה ראשונית',
    description: 'תרגום הלמידה לצעדים מעשיים',
    outputs: ['7.1', '7.2', '7.3', '7.4'],
  },
];

// ========== OUTPUTS ==========
const OUTPUTS: OutputDefinition[] = [
  // Station 1 - Tool 1
  {
    id: '1.1',
    stationId: 1,
    toolId: 1,
    title: 'מיפוי מקורות מידע',
    description: 'אילו מקורות כבר עומדים לרשותי (חפיפה, שיחות, מסמכים)',
    editorType: 'list',
    listPlaceholder: 'הוסף מקור מידע...',
    minItems: 3,
  },
  {
    id: '1.2',
    stationId: 1,
    toolId: 1,
    title: 'טבלת "מה כבר ידוע לי"',
    description: 'לפי תחומים (צוות, אקלים, הישגים, תרבות) + על סמך מה',
    editorType: 'table',
    columns: [
      { key: 'domain', label: 'תחום', type: 'select', options: ['צוות', 'אקלים', 'הישגים', 'תרבות ארגונית', 'אחר'], required: true },
      { key: 'knowledge', label: 'מה ידוע לי', type: 'text', required: true },
      { key: 'source', label: 'על סמך מה', type: 'text', required: true },
    ],
  },
  {
    id: '1.3',
    stationId: 1,
    toolId: 1,
    title: 'רשימת פערי מידע',
    description: 'מה עדיין לא יודע - תחומים שחסר בהם מידע',
    editorType: 'list',
    listPlaceholder: 'הוסף פער מידע...',
  },
  {
    id: '1.4',
    stationId: 1,
    toolId: 1,
    title: '3 מוקדי למידה ראשונים',
    description: 'הנושאים שבהם אתמקד בשבועות הקרובים + נימוק לכל אחד',
    editorType: 'table',
    columns: [
      { key: 'topic', label: 'נושא', type: 'text', required: true },
      { key: 'reason', label: 'נימוק', type: 'text', required: true },
    ],
    minItems: 3,
    maxItems: 3,
  },

  // Station 2 - Tool 2
  {
    id: '2.1',
    stationId: 2,
    toolId: 2,
    title: 'רשימת בעלי עניין לפגישות',
    description: 'עם מי חשוב להיפגש (מנהל יוצא, סגן, רכזים, מורים, יועצת, הורים...)',
    editorType: 'table',
    columns: [
      { key: 'name', label: 'שם/תפקיד', type: 'text', required: true },
      { key: 'importance', label: 'למה חשוב', type: 'text' },
      { key: 'scheduled', label: 'נקבע', type: 'checkbox' },
    ],
  },
  {
    id: '2.2',
    stationId: 2,
    toolId: 2,
    title: 'רשימת זירות לתצפיות',
    description: 'היכן אתבונן (שיעורים, הפסקות, ישיבות, כניסה בבוקר...)',
    editorType: 'list',
    listPlaceholder: 'הוסף זירת תצפית...',
  },
  {
    id: '2.3',
    stationId: 2,
    toolId: 2,
    title: 'רשימת מסמכים לבדיקה',
    description: 'מה אקרא (תוכנית עבודה, נתוני הישגים, נתוני אקלים, דוחות פיקוח...)',
    editorType: 'checklist',
    listPlaceholder: 'הוסף מסמך...',
  },
  {
    id: '2.4',
    stationId: 2,
    toolId: 2,
    title: 'תוכנית למידה שבועית',
    description: 'לוח 6 שבועות - שיחות, תצפיות ומסמכים לכל שבוע',
    editorType: 'table',
    columns: [
      { key: 'week', label: 'שבוע', type: 'select', options: ['1', '2', '3', '4', '5', '6'], required: true },
      { key: 'conversations', label: 'שיחות', type: 'text' },
      { key: 'observations', label: 'תצפיות', type: 'text' },
      { key: 'documents', label: 'מסמכים', type: 'text' },
    ],
    minItems: 6,
    maxItems: 6,
  },

  // Station 3 - Tool 3 (Conversations)
  {
    id: '3.1',
    stationId: 3,
    toolId: 3,
    title: 'סיכומי שיחות למידה',
    description: 'לכל שיחה: עם מי, מה עלה, מה לבדוק בהמשך',
    editorType: 'table',
    columns: [
      { key: 'date', label: 'תאריך', type: 'date' },
      { key: 'person', label: 'עם מי', type: 'text', required: true },
      { key: 'topics', label: 'מה עלה', type: 'text', required: true },
      { key: 'followup', label: 'לבדוק בהמשך', type: 'text' },
    ],
  },
  {
    id: '3.2',
    stationId: 3,
    toolId: 3,
    title: 'דפוסים מהשיחות',
    description: 'נושאים שחזרו אצל כמה אנשים',
    editorType: 'list',
    listPlaceholder: 'הוסף דפוס שחזר...',
  },

  // Station 3 - Tool 4 (Observations)
  {
    id: '3.3',
    stationId: 3,
    toolId: 4,
    title: 'תיעוד תצפיות',
    description: 'לכל תצפית: היכן, מה ראיתי (עובדות), מה בלט',
    editorType: 'table',
    columns: [
      { key: 'date', label: 'תאריך', type: 'date' },
      { key: 'location', label: 'היכן', type: 'text', required: true },
      { key: 'facts', label: 'מה ראיתי', type: 'text', required: true },
      { key: 'notable', label: 'מה בלט', type: 'text' },
    ],
  },
  {
    id: '3.4',
    stationId: 3,
    toolId: 4,
    title: 'דפוסים מהתצפיות',
    description: 'מה חוזר, מה לבדוק עוד',
    editorType: 'list',
    listPlaceholder: 'הוסף דפוס שחזר...',
  },

  // Station 3 - Tool 5 (Documents)
  {
    id: '3.5',
    stationId: 3,
    toolId: 5,
    title: 'סיכומי מסמכים',
    description: 'לכל מסמך: מה למדתי, אילו שאלות עלו',
    editorType: 'table',
    columns: [
      { key: 'document', label: 'מסמך', type: 'text', required: true },
      { key: 'learned', label: 'מה למדתי', type: 'text', required: true },
      { key: 'questions', label: 'שאלות שעלו', type: 'text' },
    ],
  },
  {
    id: '3.6',
    stationId: 3,
    toolId: 5,
    title: 'תובנות מנתונים',
    description: 'מגמות, פערים, התאמה/סתירה לשיחות ותצפיות',
    editorType: 'text',
    textPlaceholder: 'תאר את התובנות שעלו מהנתונים...',
  },

  // Station 4 - Tool 6
  {
    id: '4.1',
    stationId: 4,
    toolId: 6,
    title: 'רשימת חוזקות',
    description: 'רק מה שעלה מלפחות 2 מקורות (שיחות/תצפיות/מסמכים)',
    editorType: 'table',
    columns: [
      { key: 'strength', label: 'חוזקה', type: 'text', required: true },
      { key: 'sources', label: 'מקורות (2+)', type: 'text', required: true },
    ],
  },
  {
    id: '4.2',
    stationId: 4,
    toolId: 6,
    title: 'רשימת אתגרים',
    description: 'רק מה שעלה מלפחות 2 מקורות',
    editorType: 'table',
    columns: [
      { key: 'challenge', label: 'אתגר', type: 'text', required: true },
      { key: 'sources', label: 'מקורות (2+)', type: 'text', required: true },
    ],
  },
  {
    id: '4.3',
    stationId: 4,
    toolId: 6,
    title: 'נושאים לבירור נוסף',
    description: 'מה עדיין לא ברור ודורש בדיקה',
    editorType: 'list',
    listPlaceholder: 'הוסף נושא לבירור...',
  },
  {
    id: '4.4',
    stationId: 4,
    toolId: 6,
    title: 'הזדמנויות',
    description: 'משאבים, אנשים או תהליכים שיכולים לסייע',
    editorType: 'list',
    listPlaceholder: 'הוסף הזדמנות...',
  },
  {
    id: '4.5',
    stationId: 4,
    toolId: 6,
    title: 'תמונת מצב במשפט',
    description: 'סיכום בית הספר במשפט אחד',
    editorType: 'text',
    textPlaceholder: 'סכם את מצב בית הספר במשפט אחד...',
  },

  // Station 5 - Tool 7
  {
    id: '5.1',
    stationId: 5,
    toolId: 7,
    title: 'רשימת נושאים מתהליך הלמידה',
    description: 'כל מה שעלה כחוזקה, אתגר או הזדמנות',
    editorType: 'list',
    listPlaceholder: 'הוסף נושא...',
  },
  {
    id: '5.2',
    stationId: 5,
    toolId: 7,
    title: 'דירוג לפי קריטריונים',
    description: 'לכל נושא: חשוב? דחוף? ניתן לקדם השנה? ישפיע?',
    editorType: 'table',
    columns: [
      { key: 'topic', label: 'נושא', type: 'text', required: true },
      { key: 'important', label: 'חשוב', type: 'checkbox' },
      { key: 'urgent', label: 'דחוף', type: 'checkbox' },
      { key: 'feasible', label: 'ניתן לקדם', type: 'checkbox' },
      { key: 'impactful', label: 'ישפיע', type: 'checkbox' },
    ],
  },
  {
    id: '5.3',
    stationId: 5,
    toolId: 7,
    title: '3 מוקדי פעולה נבחרים',
    description: 'המוקדים שבהם אתמקד + נימוק לכל אחד',
    editorType: 'table',
    columns: [
      { key: 'focus', label: 'מוקד', type: 'text', required: true },
      { key: 'reason', label: 'נימוק', type: 'text', required: true },
    ],
    minItems: 3,
    maxItems: 3,
  },
  {
    id: '5.4',
    stationId: 5,
    toolId: 7,
    title: 'רשימת "ימתינו"',
    description: 'נושאים חשובים שידחו לשלב הבא',
    editorType: 'list',
    listPlaceholder: 'הוסף נושא להמתנה...',
  },

  // Station 6 - Tool 8
  {
    id: '6.1',
    stationId: 6,
    toolId: 8,
    title: 'רשימת שותפים מרכזיים',
    description: 'מי השותפים הרלוונטיים לכל מוקד פעולה',
    editorType: 'table',
    columns: [
      { key: 'focus', label: 'מוקד פעולה', type: 'text', required: true },
      { key: 'partners', label: 'שותפים רלוונטיים', type: 'text', required: true },
    ],
  },
  {
    id: '6.2',
    stationId: 6,
    toolId: 8,
    title: 'מיפוי השפעה ומחויבות',
    description: 'לכל שותף: רמת השפעה + רמת מחויבות נוכחית',
    editorType: 'table',
    columns: [
      { key: 'partner', label: 'שותף', type: 'text', required: true },
      { key: 'influence', label: 'השפעה', type: 'select', options: ['גבוהה', 'בינונית', 'נמוכה'], required: true },
      { key: 'commitment', label: 'מחויבות', type: 'select', options: ['גבוהה', 'בינונית', 'נמוכה'], required: true },
    ],
  },
  {
    id: '6.3',
    stationId: 6,
    toolId: 8,
    title: 'תוכנית גיוס שותפים',
    description: 'איך לרתום כל שותף (לשתף/להתייעץ/לעדכן)',
    editorType: 'table',
    columns: [
      { key: 'partner', label: 'שותף', type: 'text', required: true },
      { key: 'approach', label: 'גישה', type: 'select', options: ['לשתף בהחלטות', 'להתייעץ', 'לעדכן'], required: true },
      { key: 'action', label: 'פעולה ספציפית', type: 'text', required: true },
    ],
  },

  // Station 7 - Tool 9
  {
    id: '7.1',
    stationId: 7,
    toolId: 9,
    title: 'מוקדי פעולה עם נימוקים',
    description: 'מדוע נבחר כל מוקד',
    editorType: 'table',
    columns: [
      { key: 'focus', label: 'מוקד', type: 'text', required: true },
      { key: 'why', label: 'מדוע נבחר', type: 'text', required: true },
    ],
  },
  {
    id: '7.2',
    stationId: 7,
    toolId: 9,
    title: 'צעדים ראשונים',
    description: 'לכל מוקד: צעד ראשון + מועד יעד + מוביל',
    editorType: 'table',
    columns: [
      { key: 'focus', label: 'מוקד', type: 'text', required: true },
      { key: 'firstStep', label: 'צעד ראשון', type: 'text', required: true },
      { key: 'deadline', label: 'מועד יעד', type: 'date' },
      { key: 'leader', label: 'מוביל', type: 'text' },
    ],
  },
  {
    id: '7.3',
    stationId: 7,
    toolId: 9,
    title: 'סימני התקדמות',
    description: 'איך אדע שמתקדמים בכל מוקד',
    editorType: 'table',
    columns: [
      { key: 'focus', label: 'מוקד', type: 'text', required: true },
      { key: 'indicators', label: 'סימני הצלחה', type: 'text', required: true },
    ],
  },
  {
    id: '7.4',
    stationId: 7,
    toolId: 9,
    title: 'תוכנית מעקב',
    description: 'מתי פגישות מעקב, מתי עדכון התוכנית',
    editorType: 'table',
    columns: [
      { key: 'type', label: 'סוג', type: 'select', options: ['פגישת מעקב', 'עדכון תוכנית', 'סיכום ביניים'], required: true },
      { key: 'date', label: 'תאריך', type: 'date', required: true },
      { key: 'participants', label: 'משתתפים', type: 'text' },
      { key: 'notes', label: 'הערות', type: 'text' },
    ],
  },
];

// ========== HELPER FUNCTIONS ==========

function getStationById(id: number): StationDefinition | undefined {
  return STATIONS.find((s) => s.id === id);
}

function getToolById(id: number): ToolDefinition | undefined {
  return TOOLS.find((t) => t.id === id);
}

function getOutputById(id: string): OutputDefinition | undefined {
  return OUTPUTS.find((o) => o.id === id);
}

function getOutputsByStation(stationId: number): OutputDefinition[] {
  return OUTPUTS.filter((o) => o.stationId === stationId);
}

function getOutputsByTool(toolId: number): OutputDefinition[] {
  return OUTPUTS.filter((o) => o.toolId === toolId);
}

function getToolsByStation(stationId: number): ToolDefinition[] {
  return TOOLS.filter((t) => t.stationId === stationId);
}

function getTotalOutputs(): number {
  return OUTPUTS.length;
}

function getStationProgress(
  stationId: number,
  completedOutputIds: Set<string>
): { completed: number; total: number; percentage: number } {
  const stationOutputs = getOutputsByStation(stationId);
  const completed = stationOutputs.filter((o) => completedOutputIds.has(o.id)).length;
  const total = stationOutputs.length;
  return {
    completed,
    total,
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

function getOverallProgress(
  completedOutputIds: Set<string>
): { completed: number; total: number; percentage: number } {
  const total = OUTPUTS.length;
  const completed = completedOutputIds.size;
  return {
    completed,
    total,
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

// ========== QUESTIONS BANK ==========
const QUESTIONS_BANK = generateQuestionsBankText();


  return {
    STATIONS,
    OUTPUTS,
    QUESTIONS_BANK,
    getOutputsByStation,
    getStationById,
    getToolById,
    getOutputById,
    getTotalOutputs,
    getToolsByStation,
    getOutputsByTool,
    getStationProgress,
    getOverallProgress
  };
}
