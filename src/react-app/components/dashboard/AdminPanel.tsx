import { useState, useEffect } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { Crown, Users, AlertTriangle, Ban, UserCheck, Shield, Edit } from 'lucide-react';

interface UserProfile {
  id: number;
  user_id: string;
  rp_name?: string;
  character_origin?: string;
  is_admin: number;
  is_banned: number;
  warning_count: number;
  email: string;
  created_at: string;
}

export default function AdminPanel() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const userProfile = (user as any)?.profile;

  useEffect(() => {
    if (userProfile?.is_admin) {
      fetchUsers();
    }
  }, [userProfile]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (userId: string, updates: { isBanned?: boolean; warningCount?: number; isAdmin?: boolean }) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        fetchUsers();
        setShowEditModal(false);
        setSelectedUser(null);
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleBanUser = (userProfile: UserProfile) => {
    if (confirm(`Are you sure you want to ${userProfile.is_banned ? 'unban' : 'ban'} this user?`)) {
      updateUser(userProfile.user_id, { isBanned: !userProfile.is_banned });
    }
  };

  const handleToggleAdmin = (userProfile: UserProfile) => {
    if (confirm(`Are you sure you want to ${userProfile.is_admin ? 'remove admin from' : 'make admin'} this user?`)) {
      updateUser(userProfile.user_id, { isAdmin: !userProfile.is_admin });
    }
  };

  const handleAddWarning = (userProfile: UserProfile) => {
    updateUser(userProfile.user_id, { warningCount: userProfile.warning_count + 1 });
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString();
  };

  if (!userProfile?.is_admin) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Crown className="text-amber-400 mx-auto mb-4" size={48} />
          <h2 className="text-2xl font-playfair-display text-amber-400 mb-2">Access Denied</h2>
          <p className="text-amber-200/60 font-cinzel">
            Only Don-level members can access this panel.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-amber-400/30 bg-black/50">
        <div className="flex items-center space-x-2">
          <Crown className="text-amber-400" size={20} />
          <h2 className="text-xl font-cinzel text-amber-400">
            Don's Control Panel
          </h2>
        </div>
        <p className="text-amber-200/60 text-sm font-cinzel mt-1">
          Manage syndicate members and maintain order
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-black/60 border border-amber-400/30 rounded-lg p-4 shadow-gold">
                <div className="flex items-center space-x-2">
                  <Users className="text-amber-400" size={20} />
                  <span className="font-cinzel text-amber-400">Total Members</span>
                </div>
                <p className="text-2xl font-bold text-amber-200 mt-2">{users.length}</p>
              </div>
              
              <div className="bg-black/60 border border-amber-400/30 rounded-lg p-4 shadow-gold">
                <div className="flex items-center space-x-2">
                  <Ban className="text-red-400" size={20} />
                  <span className="font-cinzel text-amber-400">Banned Users</span>
                </div>
                <p className="text-2xl font-bold text-red-400 mt-2">
                  {users.filter(u => u.is_banned).length}
                </p>
              </div>
              
              <div className="bg-black/60 border border-amber-400/30 rounded-lg p-4 shadow-gold">
                <div className="flex items-center space-x-2">
                  <Shield className="text-amber-400" size={20} />
                  <span className="font-cinzel text-amber-400">Admins</span>
                </div>
                <p className="text-2xl font-bold text-amber-200 mt-2">
                  {users.filter(u => u.is_admin).length}
                </p>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-black/60 border border-amber-400/30 rounded-lg shadow-gold overflow-hidden">
              <div className="p-4 border-b border-amber-400/30">
                <h3 className="text-lg font-cinzel text-amber-400">Member Management</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-black/80">
                    <tr>
                      <th className="text-left p-4 font-cinzel text-amber-400">RP Name</th>
                      <th className="text-left p-4 font-cinzel text-amber-400">Origin</th>
                      <th className="text-left p-4 font-cinzel text-amber-400">Joined</th>
                      <th className="text-left p-4 font-cinzel text-amber-400">Warnings</th>
                      <th className="text-left p-4 font-cinzel text-amber-400">Status</th>
                      <th className="text-left p-4 font-cinzel text-amber-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((userProfile) => (
                      <tr key={userProfile.id} className="border-t border-amber-400/20 hover:bg-amber-400/5">
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center text-black font-bold text-sm">
                              {(userProfile.rp_name || 'M').charAt(0).toUpperCase()}
                            </div>
                            <span className="font-cinzel text-amber-200">
                              {userProfile.rp_name || 'Not Set'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 font-cinzel text-amber-200/80">
                          {userProfile.character_origin || 'Not Set'}
                        </td>
                        <td className="p-4 font-cinzel text-amber-200/80">
                          {formatDate(userProfile.created_at)}
                        </td>
                        <td className="p-4">
                          <span className={`font-cinzel ${
                            userProfile.warning_count > 0 ? 'text-yellow-400' : 'text-amber-200/80'
                          }`}>
                            {userProfile.warning_count}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            {userProfile.is_admin ? (
                              <span className="inline-flex items-center space-x-1 bg-amber-400/20 text-amber-400 px-2 py-1 rounded-full text-xs font-cinzel">
                                <Shield size={12} />
                                <span>Admin</span>
                              </span>
                            ) : null}
                            {userProfile.is_banned ? (
                              <span className="inline-flex items-center space-x-1 bg-red-400/20 text-red-400 px-2 py-1 rounded-full text-xs font-cinzel">
                                <Ban size={12} />
                                <span>Banned</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 bg-green-400/20 text-green-400 px-2 py-1 rounded-full text-xs font-cinzel">
                                <UserCheck size={12} />
                                <span>Active</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleAddWarning(userProfile)}
                              className="p-1 text-yellow-400 hover:text-yellow-300 transition-colors"
                              title="Add Warning"
                            >
                              <AlertTriangle size={16} />
                            </button>
                            <button
                              onClick={() => handleBanUser(userProfile)}
                              className={`p-1 transition-colors ${
                                userProfile.is_banned
                                  ? 'text-green-400 hover:text-green-300'
                                  : 'text-red-400 hover:text-red-300'
                              }`}
                              title={userProfile.is_banned ? 'Unban User' : 'Ban User'}
                            >
                              {userProfile.is_banned ? <UserCheck size={16} /> : <Ban size={16} />}
                            </button>
                            <button
                              onClick={() => handleToggleAdmin(userProfile)}
                              className="p-1 text-amber-400 hover:text-amber-300 transition-colors"
                              title={userProfile.is_admin ? 'Remove Admin' : 'Make Admin'}
                            >
                              <Shield size={16} />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedUser(userProfile);
                                setShowEditModal(true);
                              }}
                              className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                              title="Edit User"
                            >
                              <Edit size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowEditModal(false)}
          />
          
          <div className="relative bg-black border-2 border-amber-400/50 rounded-lg p-6 shadow-gold-lg max-w-md w-full mx-4">
            <h3 className="text-2xl font-playfair-display font-bold text-amber-400 mb-6">
              Edit Member
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-amber-200 font-cinzel mb-2">RP Name</label>
                <p className="text-amber-200/80 font-cinzel">{selectedUser.rp_name || 'Not Set'}</p>
              </div>
              
              <div>
                <label className="block text-amber-200 font-cinzel mb-2">Warning Count</label>
                <div className="flex items-center space-x-2">
                  <span className="text-amber-200 font-cinzel">{selectedUser.warning_count}</span>
                  <button
                    onClick={() => updateUser(selectedUser.user_id, { warningCount: selectedUser.warning_count + 1 })}
                    className="bg-yellow-600 hover:bg-yellow-500 text-white px-3 py-1 rounded text-sm font-cinzel"
                  >
                    +1
                  </button>
                  {selectedUser.warning_count > 0 && (
                    <button
                      onClick={() => updateUser(selectedUser.user_id, { warningCount: Math.max(0, selectedUser.warning_count - 1) })}
                      className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded text-sm font-cinzel"
                    >
                      -1
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="bg-transparent border border-amber-400/50 text-amber-400 hover:bg-amber-400/10 font-bold py-2 px-6 rounded-lg transition-all duration-200 font-cinzel"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
