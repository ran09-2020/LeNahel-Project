/**
 * Feature Configuration for Demo Modes
 * Defines all toggleable features in the application
 */

export interface FeatureCategory {
  id: string;
  name: string;
  icon: string;
  features: Feature[];
}

export interface Feature {
  id: string;
  name: string;
  description?: string;
  defaultEnabled: boolean;
}

export interface DemoMode {
  id: string;
  name: string;
  enabledFeatures: string[]; // Array of feature IDs
  expiresAt: string | null; // ISO date string or null for no expiry
  createdAt: string;
  isActive: boolean;
  packageType?: PackageType | null; // Which package this mode is based on
}

// Package types (legacy - kept for backward compatibility)
export type PackageType = 'basic' | 'new_manager' | 'practitioner' | 'full';

// New module-based system
export type ModuleType = 'entry_to_role' | 'ongoing' | 'both';
export type TierType = 'basic' | 'full';

export interface ModuleDefinition {
  id: ModuleType;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface TierDefinition {
  id: TierType;
  name: string;
  description: string;
  icon: string;
  color: string;
}

// Module definitions
export const MODULES: ModuleDefinition[] = [
  {
    id: 'entry_to_role',
    name: 'כניסה לתפקיד',
    description: 'תהליך ליווי מובנה למנהלים חדשים',
    icon: 'fa-rocket',
    color: 'orange'
  },
  {
    id: 'ongoing',
    name: 'ניהול שוטף',
    description: 'כלים וליווי לניהול יומיומי',
    icon: 'fa-compass',
    color: 'blue'
  },
  {
    id: 'both',
    name: 'ניהול שוטף + כניסה לתפקיד',
    description: 'גישה לכל המודולים',
    icon: 'fa-layer-group',
    color: 'purple'
  }
];

// Tier definitions
export const TIERS: TierDefinition[] = [
  {
    id: 'basic',
    name: 'בסיסי',
    description: 'גישה מוגבלת',
    icon: 'fa-seedling',
    color: 'emerald'
  },
  {
    id: 'full',
    name: 'מלא',
    description: 'הכל פתוח',
    icon: 'fa-crown',
    color: 'amber'
  }
];

// Features by module and tier
const MODULE_FEATURES: Record<ModuleType, { basic: string[]; full: string[] }> = {
  entry_to_role: {
    basic: [
      'feature_free_chat',
      'feature_journal',
      'widget_stations_track',
      'station_entry_to_role', // Only first 2 stations in basic
    ],
    full: [
      'feature_free_chat',
      'feature_journal',
      'feature_insights',
      'widget_stress_meter',
      'widget_tasks',
      'widget_stations_track',
      'station_entry_to_role',
      'station_vision_strategy',
      'station_partnerships',
      'station_conflict_management',
    ]
  },
  ongoing: {
    basic: [
      'feature_free_chat',
      'feature_journal',
    ],
    full: [
      'feature_free_chat',
      'feature_journal',
      'feature_insights',
      'feature_practice_space',
      'widget_stress_meter',
      'widget_tasks',
      'widget_observations',
      'widget_dashboard_summary',
      'sim_ziv_gilad',
      'sim_radar',
      'sim_root_cause',
      'sim_conversation_script',
      'sim_partnerships',
      'sim_three_horizons',
      'sim_parent_conversation',
      'sim_meeting_management',
      'sim_strategic_planning',
      'sim_improvement_team',
    ]
  },
  both: {
    basic: [
      'feature_free_chat',
      'feature_journal',
      'widget_stations_track',
      'station_entry_to_role',
    ],
    full: [] // Will be populated with all features
  }
};

// Get features by module and tier
export function getFeaturesByModuleAndTier(module: ModuleType, tier: TierType): string[] {
  if (module === 'both' && tier === 'full') {
    return getAllFeatureIds();
  }
  
  if (module === 'both') {
    // Basic tier with both modules - combine basic features from both
    const entryFeatures = MODULE_FEATURES.entry_to_role.basic;
    const ongoingFeatures = MODULE_FEATURES.ongoing.basic;
    return [...new Set([...entryFeatures, ...ongoingFeatures])];
  }
  
  return MODULE_FEATURES[module][tier];
}

// Get module by ID
export function getModuleById(moduleId: ModuleType): ModuleDefinition | undefined {
  return MODULES.find(m => m.id === moduleId);
}

// Get tier by ID
export function getTierById(tierId: TierType): TierDefinition | undefined {
  return TIERS.find(t => t.id === tierId);
}

export interface Package {
  id: PackageType;
  name: string;
  description: string;
  icon: string;
  color: string;
  features: string[];
}

// Package definitions with their included features
export const PACKAGES: Package[] = [
  {
    id: 'basic',
    name: 'בסיסי',
    description: 'צ\'אט חופשי ויומן אירועים',
    icon: 'fa-seedling',
    color: 'emerald',
    features: [
      'feature_free_chat',
      'feature_journal',
    ]
  },
  {
    id: 'new_manager',
    name: 'מנהל חדש',
    description: 'ליווי ותמיכה בתחילת הדרך',
    icon: 'fa-user-plus',
    color: 'blue',
    features: [
      // בסיסי
      'feature_free_chat',
      'feature_journal',
      // תוספות
      'feature_insights',
      'widget_stress_meter',
      'widget_tasks',
      'widget_stations_track',
      // תחנות בדרך
      'station_entry_to_role',
      'station_vision_strategy',
      'station_partnerships',
      'station_conflict_management',
    ]
  },
  {
    id: 'practitioner',
    name: 'מתרגל',
    description: 'סימולציות ותרגול מעמיק',
    icon: 'fa-dumbbell',
    color: 'purple',
    features: [
      // בסיסי
      'feature_free_chat',
      'feature_journal',
      // תוספות
      'feature_insights',
      'feature_practice_space',
      'widget_observations',
      'widget_dashboard_summary',
      // כל הסימולציות
      'sim_ziv_gilad',
      'sim_radar',
      'sim_root_cause',
      'sim_conversation_script',
      'sim_partnerships',
      'sim_three_horizons',
      'sim_parent_conversation',
      'sim_meeting_management',
      'sim_strategic_planning',
      'sim_improvement_team',
    ]
  },
  {
    id: 'full',
    name: 'מלא',
    description: 'כל הפיצ\'רים',
    icon: 'fa-crown',
    color: 'amber',
    features: [] // Will be populated with all features
  }
];

// Get features for a specific package
export function getPackageFeatures(packageId: PackageType): string[] {
  if (packageId === 'full') {
    return getAllFeatureIds();
  }
  const pkg = PACKAGES.find(p => p.id === packageId);
  return pkg?.features ?? [];
}

// Get package by ID
export function getPackageById(packageId: PackageType): Package | undefined {
  return PACKAGES.find(p => p.id === packageId);
}

// All features organized by category
export const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    id: 'stations_track',
    name: 'תחנות בדרך',
    icon: 'fa-route',
    features: [
      { id: 'station_entry_to_role', name: 'כניסה לתפקיד', defaultEnabled: true },
      { id: 'station_vision_strategy', name: 'חזון ואסטרטגיה', defaultEnabled: true },
      { id: 'station_partnerships', name: 'שותפויות', defaultEnabled: true },
      { id: 'station_conflict_management', name: 'ניהול קונפליקטים', defaultEnabled: true },
    ]
  },
  {
    id: 'simulation_modules',
    name: 'מרחב תירגול',
    icon: 'fa-brain',
    features: [
      { id: 'sim_ziv_gilad', name: 'ייצוב והשהייה', defaultEnabled: true },
      { id: 'sim_radar', name: 'תכנון אסטרטגי', defaultEnabled: true },
      { id: 'sim_root_cause', name: 'חקירת סיבת-שורש', defaultEnabled: true },
      { id: 'sim_conversation_script', name: 'תסריט שיחה', defaultEnabled: true },
      { id: 'sim_partnerships', name: 'בניית שותפויות', defaultEnabled: true },
      { id: 'sim_three_horizons', name: 'שלושת האופקים', defaultEnabled: true },
      { id: 'sim_parent_conversation', name: 'שיחה עם הורה', defaultEnabled: true },
      { id: 'sim_meeting_management', name: 'ניהול ישיבות', defaultEnabled: true },
      { id: 'sim_strategic_planning', name: 'תכנית אסטרטגית', defaultEnabled: true },
      { id: 'sim_improvement_team', name: 'צוות שיפור', defaultEnabled: true },
    ]
  },
  {
    id: 'sidebar_widgets',
    name: 'סיידבר',
    icon: 'fa-bars',
    features: [
      { id: 'widget_stress_meter', name: 'מד עומס', defaultEnabled: true },
      { id: 'widget_tasks', name: 'משימות', defaultEnabled: true },
      { id: 'widget_observations', name: 'תצפיות', defaultEnabled: true },
      { id: 'widget_stations_track', name: 'תחנות בדרך', defaultEnabled: true },
      { id: 'widget_dashboard_summary', name: 'סיכום יומן', defaultEnabled: true },
    ]
  },
  {
    id: 'general_features',
    name: 'פיצ\'רים כלליים',
    icon: 'fa-puzzle-piece',
    features: [
      { id: 'feature_journal', name: 'יומן אירועים', defaultEnabled: true },
      { id: 'feature_insights', name: 'תובנות ודפוסים', defaultEnabled: true },
      { id: 'feature_free_chat', name: 'צ\'אט חופשי', defaultEnabled: true },
      { id: 'feature_practice_space', name: 'מרחב תירגול (כפתור)', defaultEnabled: true },
    ]
  }
];

// Get all feature IDs (flat list)
export function getAllFeatureIds(): string[] {
  return FEATURE_CATEGORIES.flatMap(cat => cat.features.map(f => f.id));
}

// Get all default enabled features
export function getDefaultEnabledFeatures(): string[] {
  return FEATURE_CATEGORIES.flatMap(cat => 
    cat.features.filter(f => f.defaultEnabled).map(f => f.id)
  );
}

// Check if a feature is enabled given a list of enabled features
export function isFeatureEnabled(featureId: string, enabledFeatures: string[]): boolean {
  return enabledFeatures.includes(featureId);
}

// Map simulation module keys to feature IDs
export const SIMULATION_MODULE_TO_FEATURE: Record<string, string> = {
  'ziv_gilad': 'sim_ziv_gilad',
  'radar': 'sim_radar',
  'root_cause': 'sim_root_cause',
  'conversation_script': 'sim_conversation_script',
  'partnerships': 'sim_partnerships',
  'three_horizons': 'sim_three_horizons',
  'parent_conversation': 'sim_parent_conversation',
  'meeting_management': 'sim_meeting_management',
  'strategic_planning': 'sim_strategic_planning',
  'improvement_team': 'sim_improvement_team',
};

// Map stations track topics to feature IDs
export const STATION_TOPIC_TO_FEATURE: Record<string, string> = {
  'entry_to_role': 'station_entry_to_role',
  'vision_strategy': 'station_vision_strategy',
  'partnerships': 'station_partnerships',
  'conflict_management': 'station_conflict_management',
};

// Admin email - only this user can access admin panel
export const ADMIN_EMAIL = 'raanan.arbel@gmail.com';
