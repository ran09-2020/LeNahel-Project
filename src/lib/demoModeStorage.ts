/**
 * Cloud storage functions for demo modes
 */
import { supabase } from '@/integrations/supabase/client';
import type { DemoMode, PackageType } from '@/lib/featureConfig';

export interface DbDemoMode {
  id: string;
  name: string;
  enabled_features: string[];
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  package_type?: string | null; // Optional until migration runs
}

// Convert DB row to app type
function toAppMode(row: DbDemoMode): DemoMode {
  return {
    id: row.id,
    name: row.name,
    enabledFeatures: row.enabled_features,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    isActive: row.is_active,
    packageType: row.package_type as PackageType | null,
  };
}

// Load all demo modes
export async function loadDemoModes(): Promise<DemoMode[]> {
  if (!supabase) return [];
  
  const { data, error } = await supabase
    .from('demo_modes')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (error) {
    console.error('Error loading demo modes:', error);
    return [];
  }
  
  return (data ?? []).map(toAppMode);
}

// Load a single demo mode by name
export async function loadDemoModeByName(name: string): Promise<DemoMode | null> {
  if (!supabase) return null;
  
  const { data, error } = await supabase
    .from('demo_modes')
    .select('*')
    .eq('name', name)
    .eq('is_active', true)
    .single();
    
  if (error || !data) {
    return null;
  }
  
  return toAppMode(data);
}

// Check if a demo mode is valid (exists, active, not expired)
export async function isDemoModeValid(name: string): Promise<{ valid: boolean; mode: DemoMode | null; reason?: string }> {
  const mode = await loadDemoModeByName(name);
  
  if (!mode) {
    return { valid: false, mode: null, reason: 'מצב לא נמצא' };
  }
  
  if (!mode.isActive) {
    return { valid: false, mode, reason: 'מצב לא פעיל' };
  }
  
  if (mode.expiresAt) {
    const expiresAt = new Date(mode.expiresAt);
    if (expiresAt < new Date()) {
      return { valid: false, mode, reason: 'פג תוקף' };
    }
  }
  
  return { valid: true, mode };
}

// Create a new demo mode
export async function createDemoMode(
  name: string,
  enabledFeatures: string[],
  expiresAt: string | null,
  packageType?: PackageType | null
): Promise<DemoMode | null> {
  if (!supabase) return null;
  
  const { data, error } = await supabase
    .from('demo_modes')
    .insert({
      name,
      enabled_features: enabledFeatures,
      expires_at: expiresAt,
      is_active: true,
      package_type: packageType ?? null,
    })
    .select()
    .single();
    
  if (error) {
    console.error('Error creating demo mode:', error);
    return null;
  }
  
  return toAppMode(data);
}

// Update a demo mode
export async function updateDemoMode(
  id: string,
  updates: {
    name?: string;
    enabledFeatures?: string[];
    expiresAt?: string | null;
    isActive?: boolean;
    packageType?: PackageType | null;
  }
): Promise<boolean> {
  if (!supabase) return false;
  
  const dbUpdates: Record<string, unknown> = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.enabledFeatures !== undefined) dbUpdates.enabled_features = updates.enabledFeatures;
  if (updates.expiresAt !== undefined) dbUpdates.expires_at = updates.expiresAt;
  if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
  if (updates.packageType !== undefined) dbUpdates.package_type = updates.packageType;
  
  const { error } = await supabase
    .from('demo_modes')
    .update(dbUpdates)
    .eq('id', id);
    
  if (error) {
    console.error('Error updating demo mode:', error);
    return false;
  }
  
  return true;
}

// Delete a demo mode
export async function deleteDemoMode(id: string): Promise<boolean> {
  if (!supabase) return false;
  
  const { error } = await supabase
    .from('demo_modes')
    .delete()
    .eq('id', id);
    
  if (error) {
    console.error('Error deleting demo mode:', error);
    return false;
  }
  
  return true;
}
