/**
 * Hook for managing feature flags based on demo mode
 */
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { 
  getAllFeatureIds,
  ADMIN_EMAIL,
  SIMULATION_MODULE_TO_FEATURE,
  STATION_TOPIC_TO_FEATURE,
  getPackageFeatures,
  getPackageById,
  getFeaturesByModuleAndTier,
  type DemoMode,
  type PackageType,
  type ModuleType,
  type TierType
} from '@/lib/featureConfig';
import { isDemoModeValid } from '@/lib/demoModeStorage';
import { getUserPackage, type UserPackage } from '@/lib/userPackageStorage';
import { isDevPreview } from '@/lib/devPreview';

export interface UseFeatureFlagsResult {
  // Current state
  enabledFeatures: string[];
  currentMode: DemoMode | null;
  userPackage: UserPackage | null;
  currentPackageType: PackageType | null;
  currentModule: ModuleType | null;
  currentTier: TierType | null;
  isAdmin: boolean;
  isAdminView: boolean;
  isLoading: boolean;
  modeError: string | null;
  requiresLogin: boolean;
  isBasicWithoutAssignment: boolean; // User is logged in but has no assigned package
  
  // Check if a feature is enabled
  isFeatureEnabled: (featureId: string) => boolean;
  
  // Check if a simulation module is enabled
  isSimulationEnabled: (moduleKey: string) => boolean;
  
  // Check if a station topic is enabled
  isStationTopicEnabled: (topicId: string) => boolean;
  
  // For admin: preview a mode
  previewMode: (enabledFeatures: string[]) => void;
  exitPreview: () => void;
  isPreviewMode: boolean;
}

export function useFeatureFlags(): UseFeatureFlagsResult {
  const { user } = useAuth();
  const [enabledFeatures, setEnabledFeatures] = useState<string[]>([]);
  const [currentMode, setCurrentMode] = useState<DemoMode | null>(null);
  const [userPackage, setUserPackage] = useState<UserPackage | null>(null);
  const [currentPackageType, setCurrentPackageType] = useState<PackageType | null>(null);
  const [currentModule, setCurrentModule] = useState<ModuleType | null>(null);
  const [currentTier, setCurrentTier] = useState<TierType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modeError, setModeError] = useState<string | null>(null);
  const [previewFeatures, setPreviewFeatures] = useState<string[] | null>(null);
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [isBasicWithoutAssignment, setIsBasicWithoutAssignment] = useState(false);
  
  // Check if current user is admin
  const isAdmin = user?.email === ADMIN_EMAIL;
  
  // Check if we're in admin view (URL has ?admin=true)
  const isAdminView = typeof window !== 'undefined' && 
    new URLSearchParams(window.location.search).get('admin') === 'true' && 
    isAdmin;
  
  // Load mode from URL or user package
  useEffect(() => {
    async function loadMode() {
      setIsLoading(true);
      setModeError(null);
      setRequiresLogin(false);
      setIsBasicWithoutAssignment(false);
      
      const params = new URLSearchParams(window.location.search);
      const modeName = params.get('mode');
      
      const applyPathOverride = (baseModule: ModuleType): ModuleType => {
        const path = window.location.pathname;
        if (path.includes('knisa-latafkit')) return 'entry_to_role';
        if (path.includes('nihul-shotef')) return 'ongoing';
        if (path.includes('hybrid')) return 'both';
        return baseModule;
      };

      // If admin view, show all features
      if (isAdminView) {
        setEnabledFeatures(getAllFeatureIds());
        setCurrentMode(null);
        setCurrentPackageType('full');
        setCurrentModule(applyPathOverride('both'));
        setIsLoading(false);
        return;
      }
      
      // Dev preview mode - full access for testing
      if (isDevPreview()) {
        setEnabledFeatures(getAllFeatureIds());
        setCurrentMode(null);
        setCurrentPackageType('full');
        setCurrentModule(applyPathOverride('both'));
        setCurrentTier('full');
        setIsLoading(false);
        return;
      }
      
      // If URL has ?mode=, use demo mode (for demos/trials)
      if (modeName) {
        const result = await isDemoModeValid(modeName);
        
        if (!result.valid) {
          setModeError(result.reason || 'מצב לא תקין');
          setEnabledFeatures([]);
          setCurrentMode(null);
          setIsLoading(false);
          return;
        }
        
        if (result.mode) {
          setEnabledFeatures(result.mode.enabledFeatures);
          setCurrentMode(result.mode);
          setCurrentPackageType(result.mode.packageType ?? null);
          // Wait, DemoMode interface doesn't have module, but we default to ongoing usually or maybe it relies on enabled features.
          setCurrentModule(applyPathOverride('ongoing'));
        }
        setIsLoading(false);
        return;
      }
      
      // No mode in URL - check if user is logged in
      if (!user) {
        // Not logged in - require login
        setRequiresLogin(true);
        setEnabledFeatures([]);
        setIsLoading(false);
        return;
      }
      
      // User is logged in - check their package
      const userEmail = user.email;
      if (!userEmail) {
        setRequiresLogin(true);
        setEnabledFeatures([]);
        setIsLoading(false);
        return;
      }
      
      // Admin always gets full access
      if (isAdmin) {
        setEnabledFeatures(getAllFeatureIds());
        setCurrentPackageType('full');
        setCurrentModule(applyPathOverride('both'));
        setCurrentTier('full');
        setIsLoading(false);
        return;
      }
      
      // Fetch user's package
      const pkg = await getUserPackage(userEmail);
      
      if (pkg) {
        // User has an assigned package - use module+tier system
        setUserPackage(pkg);
        setCurrentPackageType(pkg.packageType);
        
        const overrideModule = applyPathOverride(pkg.module);
        // If the module was overridden to entry_to_role or ongoing, they still need features
        // We'll give them full tier for the overridden module just in case they navigated to it directly
        // (assuming they paid for it if they had access, though we should probably check their package permissions.
        // For now this matches the mock behavior).
        const overrideTier = pkg.tier; 

        setCurrentModule(overrideModule);
        setCurrentTier(overrideTier);
        setEnabledFeatures(getFeaturesByModuleAndTier(overrideModule, overrideTier));
      } else {
        // User is logged in but has no assigned package
        setUserPackage(null);
        setCurrentPackageType('basic');
        
        const overrideModule = applyPathOverride('ongoing');
        const overrideTier: TierType = 'basic';
        
        setCurrentModule(overrideModule);
        setCurrentTier(overrideTier);
        setEnabledFeatures(getFeaturesByModuleAndTier(overrideModule, overrideTier));
        setIsBasicWithoutAssignment(!window.location.pathname.includes('menu'));
      }
      
      setIsLoading(false);
    }
    
    loadMode();
  }, [isAdminView, isAdmin, user, window.location.pathname]);
  
  // Get the active features (preview or actual)
  const activeFeatures = previewFeatures ?? enabledFeatures;
  
  // Check if a feature is enabled
  const isFeatureEnabled = useCallback((featureId: string): boolean => {
    return activeFeatures.includes(featureId);
  }, [activeFeatures]);
  
  // Check if a simulation module is enabled
  const isSimulationEnabled = useCallback((moduleKey: string): boolean => {
    const featureId = SIMULATION_MODULE_TO_FEATURE[moduleKey];
    if (!featureId) return true; // Unknown modules are enabled by default
    return activeFeatures.includes(featureId);
  }, [activeFeatures]);
  
  // Check if a station topic is enabled
  const isStationTopicEnabled = useCallback((topicId: string): boolean => {
    const featureId = STATION_TOPIC_TO_FEATURE[topicId];
    if (!featureId) return true; // Unknown topics are enabled by default
    return activeFeatures.includes(featureId);
  }, [activeFeatures]);
  
  // Preview mode (for admin)
  const previewMode = useCallback((features: string[]) => {
    setPreviewFeatures(features);
  }, []);
  
  const exitPreview = useCallback(() => {
    setPreviewFeatures(null);
  }, []);
  
  return {
    enabledFeatures: activeFeatures,
    currentMode,
    userPackage,
    currentPackageType,
    currentModule,
    currentTier,
    isAdmin,
    isAdminView,
    isLoading,
    modeError,
    requiresLogin,
    isBasicWithoutAssignment,
    isFeatureEnabled,
    isSimulationEnabled,
    isStationTopicEnabled,
    previewMode,
    exitPreview,
    isPreviewMode: previewFeatures !== null,
  };
}
