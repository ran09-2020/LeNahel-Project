import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Users, LayoutList, Trash2 } from 'lucide-react';

// Definitions
interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

interface UserPackage {
  email: string;
  package_type: string;
}

export default function AdminPanel() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [packages, setPackages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!supabase) return;

      try {
        // Fetch users
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (profilesError) throw profilesError;
        setUsers(profilesData || []);

        // Fetch packages
        const { data: packagesData, error: packagesError } = await supabase
          .from('user_packages')
          .select('email, package_type');
          
        if (packagesError) throw packagesError;
        
        const pkgMap: Record<string, string> = {};
        packagesData?.forEach((pkg: UserPackage) => {
          pkgMap[pkg.email] = pkg.package_type;
        });
        setPackages(pkgMap);

      } catch (err) {
        console.error('Error fetching admin data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const updatePackage = async (userEmail: string, newPackage: string) => {
    if (!supabase) return;
    
    try {
      if (newPackage === 'none') {
        const { error } = await supabase
          .from('user_packages')
          .delete()
          .eq('email', userEmail);
        if (error) throw error;
        
        setPackages(prev => {
          const next = { ...prev };
          delete next[userEmail];
          return next;
        });
      } else {
        let module = 'ongoing';
        let tier = 'basic';
        
        if (newPackage === 'knisa') {
          module = 'entry_to_role';
          tier = 'full';
        } else if (newPackage === 'shotef') {
          module = 'ongoing';
          tier = 'full';
        } else if (newPackage === 'hybrid') {
          module = 'both';
          tier = 'full';
        }
      
        const { error } = await supabase
          .from('user_packages')
          .upsert({ 
            email: userEmail, 
            package_type: newPackage,
            module: module,
            tier: tier
          }, { onConflict: 'email' });
        if (error) throw error;
        
        setPackages(prev => ({ ...prev, [userEmail]: newPackage }));
      }
    } catch (err) {
      console.error('Error updating package:', err);
      alert('שגיאה בעדכון חבילה');
    }
  };

  const deleteUser = async (userId: string, userEmail: string) => {
    if (!supabase) return;
    
    const confirmDelete = window.confirm(`האם אתה בטוח שברצונך למחוק לחלוטין את המשתמש ${userEmail}? פעולה זו תמחק את כל הנתונים והשיחות שלו ולא ניתנת לביטול.`);
    if (!confirmDelete) return;
    
    try {
      const { error } = await supabase.rpc('delete_user_by_admin', { target_user_id: userId });
      if (error) {
        throw error;
      }
      
      // Update local state
      setUsers(prev => prev.filter(u => u.id !== userId));
      setPackages(prev => {
        const next = { ...prev };
        delete next[userEmail];
        return next;
      });
      alert('המשתמש נמחק בהצלחה');
    } catch (err: any) {
      console.error('Error deleting user:', err);
      alert(`שגיאה במחיקת המשתמש: ${err.message || 'שגיאה לא ידועה'}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] p-8" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-[#1e3a5f] rounded-xl flex items-center justify-center shadow-sm">
            <LayoutList className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-[#1e3a5f]">פאנל ניהול</h1>
            <p className="text-gray-500 text-sm mt-1">ניהול משתמשים וחבילות</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-500" />
            <h2 className="font-semibold text-gray-700">משתמשים רשומים ({users.length})</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-white text-gray-500 text-sm">
                <tr>
                  <th className="px-6 py-4 font-medium border-b border-gray-100">שם משתמש</th>
                  <th className="px-6 py-4 font-medium border-b border-gray-100">אימייל</th>
                  <th className="px-6 py-4 font-medium border-b border-gray-100">תאריך הרשמה</th>
                  <th className="px-6 py-4 font-medium border-b border-gray-100">חבילה</th>
                  <th className="px-6 py-4 font-medium border-b border-gray-100 text-center">פעולות</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{user.full_name || 'ללא שם'}</td>
                    <td className="px-6 py-4 text-gray-600">{user.email}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {new Date(user.created_at).toLocaleDateString('he-IL')}
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={packages[user.email] || 'none'}
                        onChange={(e) => updatePackage(user.email, e.target.value)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#1e3a5f] focus:border-[#1e3a5f] block w-full p-2"
                      >
                        <option value="none">ללא חבילה</option>
                        <option value="knisa">כניסה לתפקיד</option>
                        <option value="shotef">ניהול שוטף</option>
                        <option value="hybrid">הכל ביחד</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => deleteUser(user.id, user.email)}
                        className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                        title="מחק משתמש לצמיתות"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      אין משתמשים להצגה
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
