/**
 * Admin Panel for managing demo modes / feature flags
 */
import { useState, useEffect } from 'react';
import { Modal } from '@/components/Modal/Modal';
import {
  FEATURE_CATEGORIES,
  getAllFeatureIds,
  PACKAGES,
  getPackageFeatures,
  getPackageById,
  MODULES,
  TIERS,
  getModuleById,
  getTierById,
  getFeaturesByModuleAndTier,
  type DemoMode,
  type PackageType,
  type ModuleType,
  type TierType } from
'@/lib/featureConfig';
import {
  loadDemoModes,
  createDemoMode,
  updateDemoMode,
  deleteDemoMode } from
'@/lib/demoModeStorage';
import {
  loadAllUserPackages,
  createUserPackage,
  updateUserPackage,
  deleteUserPackage,
  type UserPackage } from
'@/lib/userPackageStorage';
import { ChevronDown, ChevronUp, Plus, Trash2, Copy, Eye, EyeOff, Save, X, Pencil, Users, LayoutGrid } from 'lucide-react';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onPreview: (enabledFeatures: string[]) => void;
  isPreviewMode: boolean;
  onExitPreview: () => void;
}

export function AdminPanel({ isOpen, onClose, onPreview, isPreviewMode, onExitPreview }: AdminPanelProps) {
  // Tab state
  const [activeTab, setActiveTab] = useState<'modes' | 'users'>('modes');

  // Demo modes state
  const [modes, setModes] = useState<DemoMode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [editingMode, setEditingMode] = useState<DemoMode | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // User packages state
  const [userPackages, setUserPackages] = useState<UserPackage[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userFormEmail, setUserFormEmail] = useState('');
  const [userFormModule, setUserFormModule] = useState<ModuleType>('ongoing');
  const [userFormTier, setUserFormTier] = useState<TierType>('basic');
  const [userFormNotes, setUserFormNotes] = useState('');

  // Form state (for both create and edit)
  const [formModeName, setFormModeName] = useState('');
  const [formModeFeatures, setFormModeFeatures] = useState<string[]>(getAllFeatureIds());
  const [formModeExpiry, setFormModeExpiry] = useState<'7d' | '30d' | 'custom' | 'none'>('7d');
  const [formModeCustomDate, setFormModeCustomDate] = useState('');
  const [editingModeId, setEditingModeId] = useState<string | null>(null);
  const [formPackageType, setFormPackageType] = useState<PackageType | null>(null);
  // New module/tier state for demo modes
  const [formDemoModule, setFormDemoModule] = useState<ModuleType>('entry_to_role');
  const [formDemoTier, setFormDemoTier] = useState<TierType>('basic');

  // Load data on mount and tab change
  useEffect(() => {
    if (isOpen) {
      if (activeTab === 'modes') {
        loadModes();
      } else {
        loadUsers();
      }
    }
  }, [isOpen, activeTab]);

  async function loadModes() {
    setIsLoading(true);
    const data = await loadDemoModes();
    setModes(data);
    setIsLoading(false);
  }

  async function loadUsers() {
    setIsLoadingUsers(true);
    const data = await loadAllUserPackages();
    setUserPackages(data);
    setIsLoadingUsers(false);
  }

  function resetUserForm() {
    setIsCreatingUser(false);
    setEditingUserId(null);
    setUserFormEmail('');
    setUserFormModule('ongoing');
    setUserFormTier('basic');
    setUserFormNotes('');
  }

  async function handleSaveUser() {
    if (!userFormEmail.trim()) {
      alert('נא להזין אימייל');
      return;
    }

    if (editingUserId) {
      const success = await updateUserPackage(editingUserId, {
        email: userFormEmail,
        module: userFormModule,
        tier: userFormTier,
        notes: userFormNotes || null
      });
      if (success) {
        await loadUsers();
        resetUserForm();
      } else {
        alert('שגיאה בעדכון');
      }
    } else {
      const result = await createUserPackage(userFormEmail, userFormModule, userFormTier, userFormNotes);
      if (result) {
        await loadUsers();
        resetUserForm();
      } else {
        alert('שגיאה ביצירה - ייתכן שהאימייל כבר קיים');
      }
    }
  }

  function handleEditUser(pkg: UserPackage) {
    setEditingUserId(pkg.id);
    setUserFormEmail(pkg.email);
    setUserFormModule(pkg.module);
    setUserFormTier(pkg.tier);
    setUserFormNotes(pkg.notes || '');
    setIsCreatingUser(true);
  }

  async function handleDeleteUser(pkg: UserPackage) {
    if (!confirm(`למחוק את החבילה של "${pkg.email}"?`)) return;
    const success = await deleteUserPackage(pkg.id);
    if (success) {
      await loadUsers();
    }
  }

  function toggleFeature(featureId: string) {
    setFormModeFeatures((prev) =>
    prev.includes(featureId) ?
    prev.filter((f) => f !== featureId) :
    [...prev, featureId]
    );
  }

  function toggleCategory(categoryId: string) {
    const category = FEATURE_CATEGORIES.find((c) => c.id === categoryId);
    if (!category) return;

    const categoryFeatureIds = category.features.map((f) => f.id);
    const allEnabled = categoryFeatureIds.every((id) => formModeFeatures.includes(id));

    if (allEnabled) {
      // Disable all
      setFormModeFeatures((prev) => prev.filter((f) => !categoryFeatureIds.includes(f)));
    } else {
      // Enable all
      setFormModeFeatures((prev) => [...new Set([...prev, ...categoryFeatureIds])]);
    }
  }

  function selectPackage(packageId: PackageType) {
    setFormPackageType(packageId);
    setFormModeFeatures(getPackageFeatures(packageId));
  }

  function selectModuleAndTier(module: ModuleType, tier: TierType) {
    setFormDemoModule(module);
    setFormDemoTier(tier);
    setFormModeFeatures(getFeaturesByModuleAndTier(module, tier));
  }

  function selectAll() {
    setFormPackageType(null);
    setFormModeFeatures(getAllFeatureIds());
  }

  function selectNone() {
    setFormPackageType(null);
    setFormModeFeatures([]);
  }

  function getExpiryDate(): string | null {
    switch (formModeExpiry) {
      case '7d':
        return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      case '30d':
        return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      case 'custom':
        return formModeCustomDate ? new Date(formModeCustomDate).toISOString() : null;
      case 'none':
        return null;
    }
  }

  async function handleSave() {
    if (!formModeName.trim()) {
      alert('נא להזין שם למצב');
      return;
    }

    if (formModeFeatures.length === 0) {
      alert('נא לבחור לפחות פיצ\'ר אחד');
      return;
    }

    if (editingModeId) {
      // Update existing mode
      const success = await updateDemoMode(editingModeId, {
        name: formModeName.trim().toLowerCase().replace(/\s+/g, '-'),
        enabledFeatures: formModeFeatures,
        expiresAt: getExpiryDate(),
        packageType: formPackageType
      });

      if (success) {
        await loadModes();
        resetForm();
      } else {
        alert('שגיאה בעדכון המצב');
      }
    } else {
      // Create new mode
      const mode = await createDemoMode(
        formModeName.trim().toLowerCase().replace(/\s+/g, '-'),
        formModeFeatures,
        getExpiryDate(),
        formPackageType
      );

      if (mode) {
        await loadModes();
        resetForm();
      } else {
        alert('שגיאה ביצירת המצב');
      }
    }
  }

  function handleEdit(mode: DemoMode) {
    setEditingModeId(mode.id);
    setFormModeName(mode.name);
    setFormModeFeatures(mode.enabledFeatures);
    setFormPackageType(mode.packageType ?? null);
    // Determine expiry type from existing date
    if (!mode.expiresAt) {
      setFormModeExpiry('none');
      setFormModeCustomDate('');
    } else {
      setFormModeExpiry('custom');
      setFormModeCustomDate(mode.expiresAt.split('T')[0]);
    }
    setIsCreating(true);
  }

  async function handleToggleActive(mode: DemoMode) {
    const success = await updateDemoMode(mode.id, { isActive: !mode.isActive });
    if (success) {
      await loadModes();
    }
  }

  async function handleDelete(mode: DemoMode) {
    if (!confirm(`למחוק את המצב "${mode.name}"?`)) return;

    const success = await deleteDemoMode(mode.id);
    if (success) {
      await loadModes();
    }
  }

  function copyLink(mode: DemoMode) {
    const url = `${window.location.origin}${window.location.pathname}?mode=${mode.name}`;
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    alert('הקישור הועתק!');
  }

  function handlePreview(mode: DemoMode) {
    onPreview(mode.enabledFeatures);
  }

  function resetForm() {
    setIsCreating(false);
    setEditingModeId(null);
    setFormModeName('');
    setFormModeFeatures(getAllFeatureIds());
    setFormModeExpiry('7d');
    setFormModeCustomDate('');
    setFormPackageType(null);
  }

  function formatExpiry(expiresAt: string | null): string {
    if (!expiresAt) return 'ללא הגבלה';
    const date = new Date(expiresAt);
    const now = new Date();
    if (date < now) return 'פג תוקף';
    const days = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (days === 1) return 'מחר';
    if (days <= 7) return `עוד ${days} ימים`;
    return date.toLocaleDateString('he-IL');
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="700px">
      <div data-ev-id="ev_8f4d38c317" className="text-right max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div data-ev-id="ev_375d4069f5" className="mb-4 pb-3 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 data-ev-id="ev_e1ddfcd5bb" className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <i data-ev-id="ev_7a5734c84e" className="fa-solid fa-sliders" style={{ color: '#6366f1' }} />
            פאנל ניהול
          </h2>
          
          {/* Tabs */}
          <div data-ev-id="ev_admin_tabs" className="flex gap-2 mt-3">
            <button
              data-ev-id="ev_tab_modes"
              onClick={() => setActiveTab('modes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'modes' ?
              'bg-indigo-100 text-indigo-700' :
              'bg-gray-100 text-gray-600 hover:bg-gray-200'}`
              }>

              <LayoutGrid className="w-4 h-4" />
              מצבים (דמו)
            </button>
            <button
              data-ev-id="ev_tab_users"
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'users' ?
              'bg-indigo-100 text-indigo-700' :
              'bg-gray-100 text-gray-600 hover:bg-gray-200'}`
              }>

              <Users className="w-4 h-4" />
              משתמשים
            </button>
          </div>
        </div>
        
        {/* Preview Mode Banner */}
        {isPreviewMode &&
        <div data-ev-id="ev_4d3f9123c7" className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg flex items-center justify-between">
            <span data-ev-id="ev_919f3f7c1b" className="text-purple-800 text-sm">
              <Eye className="w-4 h-4 inline ml-1" />
              מצב תצוגה מקדימה פעיל
            </span>
            <button data-ev-id="ev_4787e2ef75"
          onClick={onExitPreview}
          className="text-purple-600 hover:text-purple-800 text-sm font-medium">

              צא מתצוגה מקדימה
            </button>
          </div>
        }
        
        {/* Modes Tab Content */}
        {activeTab === 'modes' &&
        <>
        {/* Existing Modes */}
        <div data-ev-id="ev_fb48dedff3" className="mb-6">
          <h3 data-ev-id="ev_7144c0fd09" className="font-semibold text-gray-700 mb-3">מצבים קיימים</h3>
          
          {isLoading ?
            <p data-ev-id="ev_75762f41cb" className="text-gray-500 text-sm">טוען...</p> :
            modes.length === 0 ?
            <p data-ev-id="ev_34a803f0e3" className="text-gray-500 text-sm">אין מצבים עדיין. צור את הראשון!</p> :

            <div data-ev-id="ev_dd2812924b" className="flex flex-col gap-2">
              {modes.map((mode) =>
              <ModeCard
                key={mode.id}
                mode={mode}
                onToggleActive={() => handleToggleActive(mode)}
                onDelete={() => handleDelete(mode)}
                onCopyLink={() => copyLink(mode)}
                onPreview={() => handlePreview(mode)}
                onEdit={() => handleEdit(mode)} />

              )}
            </div>
            }
        </div>
        
        {/* Create New Mode */}
        {!isCreating ?
          <button data-ev-id="ev_0b9f3abc2f"
          onClick={() => setIsCreating(true)}
          className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-400 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2">

            <Plus className="w-5 h-5" />
            צור מצב חדש
          </button> :

          <div data-ev-id="ev_bafc0c9d69" className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div data-ev-id="ev_1035b313a4" className="flex items-center justify-between mb-4">
              <h3 data-ev-id="ev_24cc66a823" className="font-semibold text-gray-700">
                {editingModeId ? 'עריכת מצב' : 'מצב חדש'}
              </h3>
              <button data-ev-id="ev_f5a7a70264" onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Name */}
            <div data-ev-id="ev_a6e103c685" className="mb-4">
              <label data-ev-id="ev_6c8af783dd" className="block text-sm font-medium text-gray-700 mb-1">שם המצב</label>
              <input data-ev-id="ev_47be1062ff"
              type="text"
              value={formModeName}
              onChange={(e) => setFormModeName(e.target.value)}
              placeholder="למשל: pilot-a, test-strategic"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              dir="ltr" />

            </div>
            
            {/* Expiry */}
            <div data-ev-id="ev_05705f8a94" className="mb-4">
              <label data-ev-id="ev_c9c48edcf8" className="block text-sm font-medium text-gray-700 mb-1">תוקף</label>
              <div data-ev-id="ev_c78b7c39be" className="flex flex-wrap gap-2">
                {[
                { value: '7d', label: '7 ימים' },
                { value: '30d', label: '30 יום' },
                { value: 'custom', label: 'תאריך' },
                { value: 'none', label: 'ללא הגבלה' }].
                map((opt) =>
                <button data-ev-id="ev_4cde0a37e6"
                key={opt.value}
                onClick={() => setFormModeExpiry(opt.value as typeof formModeExpiry)}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                formModeExpiry === opt.value ?
                'bg-indigo-100 border-indigo-400 text-indigo-700' :
                'bg-white border-gray-300 text-gray-600 hover:border-gray-400'}`
                }>

                    {opt.label}
                  </button>
                )}
              </div>
              {formModeExpiry === 'custom' &&
              <input data-ev-id="ev_db2d252089"
              type="date"
              value={formModeCustomDate}
              onChange={(e) => setFormModeCustomDate(e.target.value)}
              className="mt-2 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              dir="ltr" />

              }
            </div>
            
            {/* Module Selection */}
            <div data-ev-id="ev_module_select" className="mb-4">
              <label data-ev-id="ev_module_label" className="block text-sm font-medium text-gray-700 mb-2">בחר מודול</label>
              <div data-ev-id="ev_module_btns" className="grid grid-cols-3 gap-2">
                {MODULES.map((mod) => {
                  const isSelected = formDemoModule === mod.id;
                  const colorClasses: Record<string, string> = {
                    orange: isSelected ? 'bg-orange-100 border-orange-400 text-orange-700' : 'bg-white border-gray-200 hover:border-orange-300',
                    blue: isSelected ? 'bg-blue-100 border-blue-400 text-blue-700' : 'bg-white border-gray-200 hover:border-blue-300',
                    purple: isSelected ? 'bg-purple-100 border-purple-400 text-purple-700' : 'bg-white border-gray-200 hover:border-purple-300'
                  };
                  return (
                    <button
                      key={mod.id}
                      data-ev-id={`ev_mod_${mod.id}`}
                      onClick={() => selectModuleAndTier(mod.id, formDemoTier)}
                      className={`p-3 rounded-lg border-2 transition-colors text-center ${colorClasses[mod.color]}`}>
                      <div data-ev-id="ev_56821de8ce" className="flex flex-col items-center gap-1">
                        <i data-ev-id="ev_5174fd205c" className={`fa-solid ${mod.icon} text-lg`} />
                        <span data-ev-id="ev_16466337da" className="font-medium text-sm">{mod.name}</span>
                      </div>
                    </button>);

                })}
              </div>
            </div>
            
            {/* Tier Selection */}
            <div data-ev-id="ev_tier_select_demo" className="mb-4">
              <label data-ev-id="ev_tier_label_demo" className="block text-sm font-medium text-gray-700 mb-2">בחר רמה</label>
              <div data-ev-id="ev_tier_btns_demo" className="grid grid-cols-2 gap-2">
                {TIERS.map((tier) => {
                  const isSelected = formDemoTier === tier.id;
                  const colorClasses: Record<string, string> = {
                    emerald: isSelected ? 'bg-emerald-100 border-emerald-400 text-emerald-700' : 'bg-white border-gray-200 hover:border-emerald-300',
                    amber: isSelected ? 'bg-amber-100 border-amber-400 text-amber-700' : 'bg-white border-gray-200 hover:border-amber-300'
                  };
                  return (
                    <button
                      key={tier.id}
                      data-ev-id={`ev_tier_${tier.id}`}
                      onClick={() => selectModuleAndTier(formDemoModule, tier.id)}
                      className={`p-3 rounded-lg border-2 transition-colors text-right ${colorClasses[tier.color]}`}>
                      <div data-ev-id="ev_46e54017ee" className="flex items-center gap-2">
                        <i data-ev-id="ev_2c6e7b9dc5" className={`fa-solid ${tier.icon} text-lg`} />
                        <div data-ev-id="ev_bafbec7b2d" className="flex flex-col">
                          <span data-ev-id="ev_fdcc917999" className="font-medium">{tier.name}</span>
                          <span data-ev-id="ev_fd79c90c11" className="text-xs opacity-70">{tier.description}</span>
                        </div>
                      </div>
                    </button>);

                })}
              </div>
              <p data-ev-id="ev_tier_hint" className="text-xs text-gray-500 mt-2">
                <i data-ev-id="ev_4ce9cd8acd" className="fa-solid fa-circle-info ml-1" />
                אפשר לערוך את הפיצ'רים למטה אחרי הבחירה
              </p>
            </div>
            
            {/* Features */}
            <div data-ev-id="ev_10d3a72517" className="mb-4">
              <div data-ev-id="ev_8fc8a93965" className="flex items-center justify-between mb-2">
                <label data-ev-id="ev_26d66b74be" className="block text-sm font-medium text-gray-700">פיצ'רים פעילים</label>
                <div data-ev-id="ev_dae807cbac" className="flex gap-2">
                  <button data-ev-id="ev_485e6721b1" onClick={selectAll} className="text-xs text-indigo-600 hover:underline">הכל</button>
                  <button data-ev-id="ev_9f3a2ba8fb" onClick={selectNone} className="text-xs text-gray-500 hover:underline">כבה הכל</button>
                </div>
              </div>
              
              <div data-ev-id="ev_ee593ed4f4" className="flex flex-col gap-2">
                {FEATURE_CATEGORIES.map((category) => {
                  const categoryFeatureIds = category.features.map((f) => f.id);
                  const enabledCount = categoryFeatureIds.filter((id) => formModeFeatures.includes(id)).length;
                  const isExpanded = expandedCategory === category.id;

                  return (
                    <div data-ev-id="ev_5005542504" key={category.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <button data-ev-id="ev_1efc622485"
                      onClick={() => setExpandedCategory(isExpanded ? null : category.id)}
                      className="w-full p-3 bg-white hover:bg-gray-50 flex items-center justify-between text-right">

                        <div data-ev-id="ev_27e6105576" className="flex items-center gap-2">
                          <input data-ev-id="ev_0c3e0dab03"
                          type="checkbox"
                          checked={enabledCount === category.features.length}
                          ref={(el) => {if (el) el.indeterminate = enabledCount > 0 && enabledCount < category.features.length;}}
                          onChange={() => toggleCategory(category.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 text-indigo-600" />

                          <i data-ev-id="ev_cf1b082c53" className={`fa-solid ${category.icon} w-4 text-gray-500`} />
                          <span data-ev-id="ev_649c4c69e8" className="font-medium text-gray-700">{category.name}</span>
                          <span data-ev-id="ev_33118dbf04" className="text-xs text-gray-400">({enabledCount}/{category.features.length})</span>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                      </button>
                      
                      {isExpanded &&
                      <div data-ev-id="ev_1f3c3d7498" className="p-3 pt-0 bg-gray-50 flex flex-col gap-1">
                          {category.features.map((feature) =>
                        <label data-ev-id="ev_ec7115dc3a" key={feature.id} className="flex items-center gap-2 p-2 hover:bg-white rounded cursor-pointer">
                              <input data-ev-id="ev_ebf7d1d654"
                          type="checkbox"
                          checked={formModeFeatures.includes(feature.id)}
                          onChange={() => toggleFeature(feature.id)}
                          className="w-4 h-4 text-indigo-600" />

                              <span data-ev-id="ev_83d91a235b" className="text-sm text-gray-700">{feature.name}</span>
                            </label>
                        )}
                        </div>
                      }
                    </div>);

                })}
              </div>
            </div>
            
            {/* Actions */}
            <div data-ev-id="ev_c30f5537a6" className="flex gap-2">
              <button data-ev-id="ev_994c1ac798"
              onClick={handleSave}
              className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2">

                <Save className="w-4 h-4" />
                {editingModeId ? 'שמור שינויים' : 'צור מצב'}
              </button>
              <button data-ev-id="ev_a6450dd06c"
              onClick={() => onPreview(formModeFeatures)}
              className="py-2 px-4 bg-purple-100 hover:bg-purple-200 text-purple-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2">

                <Eye className="w-4 h-4" />
                תצוגה מקדימה
              </button>
            </div>
          </div>
          }
          </>
        }
        
        {/* Users Tab Content */}
        {activeTab === 'users' &&
        <div data-ev-id="ev_users_tab">
            <div data-ev-id="ev_users_list" className="mb-6">
              <h3 data-ev-id="ev_users_title" className="font-semibold text-gray-700 mb-3">משתמשים וחבילות</h3>
              
              {isLoadingUsers ?
            <p data-ev-id="ev_364b075870" className="text-gray-500 text-sm">טוען...</p> :
            userPackages.length === 0 ?
            <p data-ev-id="ev_2941eedff4" className="text-gray-500 text-sm">אין משתמשים עדיין. הוסף את הראשון!</p> :

            <div data-ev-id="ev_users_cards" className="flex flex-col gap-2">
                  {userPackages.map((pkg) =>
              <UserPackageCard
                key={pkg.id}
                userPackage={pkg}
                onEdit={() => handleEditUser(pkg)}
                onDelete={() => handleDeleteUser(pkg)} />

              )}
                </div>
            }
            </div>
            
            {/* Create/Edit User Form */}
            {!isCreatingUser ?
          <button
            data-ev-id="ev_add_user_btn"
            onClick={() => setIsCreatingUser(true)}
            className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-400 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2">

                <Plus className="w-5 h-5" />
                הוסף משתמש
              </button> :

          <div data-ev-id="ev_user_form" className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div data-ev-id="ev_d50413fcd7" className="flex items-center justify-between mb-4">
                  <h3 data-ev-id="ev_8850c8d974" className="font-semibold text-gray-700">
                    {editingUserId ? 'עריכת משתמש' : 'משתמש חדש'}
                  </h3>
                  <button data-ev-id="ev_580c7d173c" onClick={resetUserForm} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                {/* Email */}
                <div data-ev-id="ev_57a4681b34" className="mb-4">
                  <label data-ev-id="ev_56553694f2" className="block text-sm font-medium text-gray-700 mb-1">אימייל</label>
                  <input data-ev-id="ev_d13164c182"
              type="email"
              value={userFormEmail}
              onChange={(e) => setUserFormEmail(e.target.value)}
              placeholder="user@example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              dir="ltr" />

                </div>
                
                {/* Module Selection */}
                <div data-ev-id="ev_79972a47a0" className="mb-4">
                  <label data-ev-id="ev_617af0da76" className="block text-sm font-medium text-gray-700 mb-2">מודול</label>
                  <div data-ev-id="ev_15da1ca906" className="grid grid-cols-3 gap-2">
                    {MODULES.map((mod) => {
                  const isSelected = userFormModule === mod.id;
                  const colorClasses: Record<string, string> = {
                    orange: isSelected ? 'bg-orange-100 border-orange-400 text-orange-700' : 'bg-white border-gray-200 hover:border-orange-300',
                    blue: isSelected ? 'bg-blue-100 border-blue-400 text-blue-700' : 'bg-white border-gray-200 hover:border-blue-300',
                    purple: isSelected ? 'bg-purple-100 border-purple-400 text-purple-700' : 'bg-white border-gray-200 hover:border-purple-300'
                  };
                  return (
                    <button data-ev-id="ev_7c19485a32"
                    key={mod.id}
                    onClick={() => setUserFormModule(mod.id)}
                    className={`p-3 rounded-lg border-2 transition-colors text-right ${colorClasses[mod.color]}`}>

                          <div data-ev-id="ev_c91b2396fe" className="flex flex-col items-center gap-1">
                            <i data-ev-id="ev_e212b582d2" className={`fa-solid ${mod.icon} text-lg`} />
                            <span data-ev-id="ev_cdb643f22c" className="font-medium text-xs text-center">{mod.name}</span>
                          </div>
                        </button>);

                })}
                  </div>
                </div>
                
                {/* Tier Selection */}
                <div data-ev-id="ev_tier_select" className="mb-4">
                  <label data-ev-id="ev_tier_label" className="block text-sm font-medium text-gray-700 mb-2">רמה</label>
                  <div data-ev-id="ev_tier_grid" className="grid grid-cols-2 gap-2">
                    {TIERS.map((tier) => {
                  const isSelected = userFormTier === tier.id;
                  const colorClasses: Record<string, string> = {
                    emerald: isSelected ? 'bg-emerald-100 border-emerald-400 text-emerald-700' : 'bg-white border-gray-200 hover:border-emerald-300',
                    amber: isSelected ? 'bg-amber-100 border-amber-400 text-amber-700' : 'bg-white border-gray-200 hover:border-amber-300'
                  };
                  return (
                    <button data-ev-id="ev_tier_btn"
                    key={tier.id}
                    onClick={() => setUserFormTier(tier.id)}
                    className={`p-3 rounded-lg border-2 transition-colors text-right ${colorClasses[tier.color]}`}>

                          <div data-ev-id="ev_tier_content" className="flex items-center gap-2">
                            <i data-ev-id="ev_tier_icon" className={`fa-solid ${tier.icon} text-lg`} />
                            <div data-ev-id="ev_tier_text" className="flex flex-col">
                              <span data-ev-id="ev_tier_name" className="font-medium">{tier.name}</span>
                              <span data-ev-id="ev_tier_desc" className="text-xs opacity-70">{tier.description}</span>
                            </div>
                          </div>
                        </button>);

                })}
                  </div>
                </div>
                
                {/* Notes */}
                <div data-ev-id="ev_dda021df26" className="mb-4">
                  <label data-ev-id="ev_eecc3e00cc" className="block text-sm font-medium text-gray-700 mb-1">הערות (אופציונלי)</label>
                  <input data-ev-id="ev_dd1f5fbd6d"
              type="text"
              value={userFormNotes}
              onChange={(e) => setUserFormNotes(e.target.value)}
              placeholder="למשל: בית ספר אלון, תקופת ניסיון..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />

                </div>
                
                {/* Actions */}
                <div data-ev-id="ev_62e6e41ac9" className="flex gap-2">
                  <button data-ev-id="ev_3256831dce"
              onClick={handleSaveUser}
              className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2">

                    <Save className="w-4 h-4" />
                    {editingUserId ? 'שמור שינויים' : 'הוסף משתמש'}
                  </button>
                </div>
              </div>
          }
          </div>
        }
      </div>
    </Modal>);

}

interface ModeCardProps {
  mode: DemoMode;
  onToggleActive: () => void;
  onDelete: () => void;
  onCopyLink: () => void;
  onPreview: () => void;
  onEdit: () => void;
}

function ModeCard({ mode, onToggleActive, onDelete, onCopyLink, onPreview, onEdit }: ModeCardProps) {
  const isExpired = mode.expiresAt && new Date(mode.expiresAt) < new Date();

  return (
    <div data-ev-id="ev_aa0837a8d2" className={`p-3 border rounded-lg ${
    !mode.isActive || isExpired ?
    'bg-gray-50 border-gray-200 opacity-60' :
    'bg-white border-gray-200'}`
    }>
      <div data-ev-id="ev_5518f039bf" className="flex items-start justify-between">
        <div data-ev-id="ev_549732ac8e">
          <div data-ev-id="ev_811a397b58" className="flex items-center gap-2">
            <span data-ev-id="ev_d31bdb8dd2" className="font-medium text-gray-800" dir="ltr">{mode.name}</span>
            {!mode.isActive &&
            <span data-ev-id="ev_98ff7a2330" className="text-xs px-2 py-0.5 bg-gray-200 text-gray-600 rounded">מושבת</span>
            }
            {isExpired && mode.isActive &&
            <span data-ev-id="ev_d9e8133940" className="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded">פג תוקף</span>
            }
          </div>
          <div data-ev-id="ev_6c140c72d0" className="text-xs text-gray-500 mt-1 flex items-center gap-2">
            {mode.packageType &&
            <span data-ev-id="ev_e95d31933a" className={`px-1.5 py-0.5 rounded text-xs font-medium ${
            mode.packageType === 'basic' ? 'bg-emerald-100 text-emerald-700' :
            mode.packageType === 'new_manager' ? 'bg-blue-100 text-blue-700' :
            mode.packageType === 'practitioner' ? 'bg-purple-100 text-purple-700' :
            'bg-amber-100 text-amber-700'}`
            }>
                {getPackageById(mode.packageType)?.name ?? mode.packageType}
              </span>
            }
            <span data-ev-id="ev_cd768db24e">{mode.enabledFeatures.length} פיצ'רים</span>
            <span data-ev-id="ev_01284f5ef7">•</span>
            <span data-ev-id="ev_b447ef82e9">תוקף: {formatExpiry(mode.expiresAt)}</span>
          </div>
        </div>
        
        <div data-ev-id="ev_3a7c1b5a40" className="flex items-center gap-1">
          <button data-ev-id="ev_bc25b780b2"
          onClick={onPreview}
          className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
          title="תצוגה מקדימה">

            <Eye className="w-4 h-4" />
          </button>
          <button data-ev-id="ev_edit_mode_btn"
          onClick={onEdit}
          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
          title="ערוך">

            <Pencil className="w-4 h-4" />
          </button>
          <button data-ev-id="ev_7884718256"
          onClick={onCopyLink}
          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
          title="העתק קישור">

            <Copy className="w-4 h-4" />
          </button>
          <button data-ev-id="ev_2ca757e002"
          onClick={onToggleActive}
          className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded transition-colors"
          title={mode.isActive ? 'השבת' : 'הפעל'}>

            {mode.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button data-ev-id="ev_129507ddd6"
          onClick={onDelete}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
          title="מחק">

            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>);

}

function formatExpiry(expiresAt: string | null): string {
  if (!expiresAt) return 'ללא הגבלה';
  const date = new Date(expiresAt);
  const now = new Date();
  if (date < now) return 'פג תוקף';
  const days = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (days === 1) return 'מחר';
  if (days <= 7) return `עוד ${days} ימים`;
  return date.toLocaleDateString('he-IL');
}

interface UserPackageCardProps {
  userPackage: UserPackage;
  onEdit: () => void;
  onDelete: () => void;
}

function UserPackageCard({ userPackage, onEdit, onDelete }: UserPackageCardProps) {
  const mod = getModuleById(userPackage.module);
  const tier = getTierById(userPackage.tier);

  const moduleColorClasses: Record<string, string> = {
    entry_to_role: 'bg-orange-100 text-orange-700',
    ongoing: 'bg-blue-100 text-blue-700',
    both: 'bg-purple-100 text-purple-700'
  };

  const tierColorClasses: Record<string, string> = {
    basic: 'bg-emerald-100 text-emerald-700',
    full: 'bg-amber-100 text-amber-700'
  };

  return (
    <div data-ev-id="ev_user_card" className="p-3 border rounded-lg bg-white border-gray-200">
      <div data-ev-id="ev_6039ac7cd2" className="flex items-start justify-between">
        <div data-ev-id="ev_667c8bc94b">
          <div data-ev-id="ev_cd2c5565e9" className="flex items-center gap-2 flex-wrap">
            <span data-ev-id="ev_c4ba539b72" className="font-medium text-gray-800" dir="ltr">{userPackage.email}</span>
            <span data-ev-id="ev_module_badge" className={`text-xs px-2 py-0.5 rounded font-medium ${moduleColorClasses[userPackage.module] || 'bg-gray-100 text-gray-700'}`}>
              {mod?.name || userPackage.module}
            </span>
            <span data-ev-id="ev_tier_badge" className={`text-xs px-2 py-0.5 rounded font-medium ${tierColorClasses[userPackage.tier] || 'bg-gray-100 text-gray-700'}`}>
              {tier?.name || userPackage.tier}
            </span>
          </div>
          {userPackage.notes &&
          <p data-ev-id="ev_08cca86f63" className="text-xs text-gray-500 mt-1">{userPackage.notes}</p>
          }
          <p data-ev-id="ev_1957866ddf" className="text-xs text-gray-400 mt-1">
            נוסף: {new Date(userPackage.createdAt).toLocaleDateString('he-IL')}
          </p>
        </div>
        
        <div data-ev-id="ev_f15c547511" className="flex items-center gap-1">
          <button data-ev-id="ev_d6eaef48a0"
          onClick={onEdit}
          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
          title="ערוך">

            <Pencil className="w-4 h-4" />
          </button>
          <button data-ev-id="ev_ae388168f0"
          onClick={onDelete}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
          title="מחק">

            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>);

}