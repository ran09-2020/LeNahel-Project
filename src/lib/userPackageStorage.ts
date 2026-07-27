/**
 * Cloud storage functions for user packages
 */
import { supabase } from '@/integrations/supabase/client';
import type { PackageType, ModuleType, TierType } from '@/lib/featureConfig';

export interface UserPackage {
  id: string;
  email: string;
  packageType: PackageType; // Legacy - kept for backward compatibility
  module: ModuleType;
  tier: TierType;
  createdAt: string;
  updatedAt: string;
  notes: string | null;
}

interface DbUserPackage {
  id: string;
  email: string;
  package_type: string;
  module: string;
  tier: string;
  created_at: string;
  updated_at: string;
  notes: string | null;
}

function toAppType(row: DbUserPackage): UserPackage {
  return {
    id: row.id,
    email: row.email,
    packageType: row.package_type as PackageType,
    module: row.module as ModuleType,
    tier: row.tier as TierType,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    notes: row.notes,
  };
}

// Get package for a specific email
export async function getUserPackage(email: string): Promise<UserPackage | null> {
  if (!supabase) return null;
  
  const { data, error } = await supabase
    .from('user_packages')
    .select('*')
    .ilike('email', email)
    .single();
    
  if (error || !data) {
    return null;
  }
  
  return toAppType(data as DbUserPackage);
}

// Load all user packages (admin only - requires service role or RLS bypass)
export async function loadAllUserPackages(): Promise<UserPackage[]> {
  if (!supabase) return [];
  
  const { data, error } = await supabase
    .from('user_packages')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (error) {
    console.error('Error loading user packages:', error);
    return [];
  }
  
  return (data ?? []).map(row => toAppType(row as DbUserPackage));
}

// Create a new user package
export async function createUserPackage(
  email: string,
  module: ModuleType,
  tier: TierType,
  notes?: string,
  packageType?: PackageType // Legacy - optional for backward compatibility
): Promise<UserPackage | null> {
  if (!supabase) return null;
  
  // Derive legacy packageType from module+tier if not provided
  const derivedPackageType = packageType ?? derivePackageType(module, tier);
  
  const { data, error } = await supabase
    .from('user_packages')
    .insert({
      email: email.toLowerCase().trim(),
      module,
      tier,
      package_type: derivedPackageType,
      notes: notes ?? null,
    })
    .select()
    .single();
    
  if (error) {
    console.error('Error creating user package:', error);
    return null;
  }
  
  return toAppType(data as DbUserPackage);
}

// Helper function to derive legacy packageType from module+tier
function derivePackageType(module: ModuleType, tier: TierType): PackageType {
  if (tier === 'full') {
    if (module === 'both') return 'full';
    if (module === 'entry_to_role') return 'new_manager';
    return 'practitioner';
  }
  return 'basic';
}

// Update a user package
export async function updateUserPackage(
  id: string,
  updates: {
    email?: string;
    module?: ModuleType;
    tier?: TierType;
    packageType?: PackageType; // Legacy
    notes?: string | null;
  }
): Promise<boolean> {
  if (!supabase) return false;
  
  const dbUpdates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.email !== undefined) dbUpdates.email = updates.email.toLowerCase().trim();
  if (updates.module !== undefined) dbUpdates.module = updates.module;
  if (updates.tier !== undefined) dbUpdates.tier = updates.tier;
  if (updates.packageType !== undefined) dbUpdates.package_type = updates.packageType;
  // Auto-update legacy packageType when module/tier change
  if (updates.module !== undefined || updates.tier !== undefined) {
    // We need to fetch current values if not provided
    if (updates.module !== undefined && updates.tier !== undefined) {
      dbUpdates.package_type = derivePackageType(updates.module, updates.tier);
    }
  }
  if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
  
  const { error } = await supabase
    .from('user_packages')
    .update(dbUpdates)
    .eq('id', id);
    
  if (error) {
    console.error('Error updating user package:', error);
    return false;
  }
  
  return true;
}

// Delete a user package
export async function deleteUserPackage(id: string): Promise<boolean> {
  if (!supabase) return false;
  
  const { error } = await supabase
    .from('user_packages')
    .delete()
    .eq('id', id);
    
  if (error) {
    console.error('Error deleting user package:', error);
    return false;
  }
  
  return true;
}
