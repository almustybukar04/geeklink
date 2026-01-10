'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Professional {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  business_name: string | null;
  category_name: string;
  is_verified: boolean;
  nin_verified: boolean;
  police_certificate_verified: boolean;
  created_at: string;
}

interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  user_type: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState('verification');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProfessionals: 0,
    verifiedProfessionals: 0,
    pendingVerification: 0,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!storedUser || !token) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.user_type !== 'admin') {
      router.push('/');
      return;
    }

    setUser(parsedUser);
    fetchData();
  }, []);

  const fetchData = async () => {
    await Promise.all([
      fetchProfessionals(),
      fetchUsers(),
      fetchStats(),
    ]);
    setLoading(false);
  };

  const fetchProfessionals = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/professionals/pending', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setProfessionals(data.data.professionals || []);
      }
    } catch (err) {
      console.error('Failed to fetch professionals:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setUsers(data.data.users || []);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setStats(data.data || stats);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleVerifyProfessional = async (professionalId: number) => {
    try {
      const response = await fetch(`http://localhost:5000/api/professionals/${professionalId}/verify`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ is_verified: true }),
      });

      const data = await response.json();
      if (data.success) {
        await fetchData();
      }
    } catch (err) {
      console.error('Failed to verify professional:', err);
    }
  };

  const handleRejectProfessional = async (professionalId: number) => {
    try {
      const response = await fetch(`http://localhost:5000/api/professionals/${professionalId}/verify`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ is_verified: false }),
      });

      const data = await response.json();
      if (data.success) {
        await fetchData();
      }
    } catch (err) {
      console.error('Failed to reject professional:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between py-3 sm:py-0 sm:h-16 sm:items-center gap-2 sm:gap-0">
            <div className="flex items-center justify-between w-full sm:w-auto">
              <div className="flex items-center gap-2 sm:gap-4">
                <Link href="/" className="text-xl sm:text-2xl font-bold text-blue-600">
                  GEEKLINK
                </Link>
                <span className="hidden lg:inline text-gray-600">Admin Dashboard</span>
              </div>
              <button
                onClick={handleLogout}
                className="sm:hidden px-3 py-1 text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Logout
              </button>
            </div>
            <div className="flex items-center justify-between sm:justify-end sm:gap-4 w-full sm:w-auto">
              <span className="text-sm sm:text-base text-gray-700 whitespace-nowrap">
                Admin: {user.first_name}
              </span>
              <button
                onClick={handleLogout}
                className="hidden sm:block px-4 py-2 text-red-600 hover:text-red-800 font-medium whitespace-nowrap"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Total Users</div>
            <div className="text-3xl font-bold text-blue-600">{stats.totalUsers}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Total Professionals</div>
            <div className="text-3xl font-bold text-green-600">{stats.totalProfessionals}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Verified Professionals</div>
            <div className="text-3xl font-bold text-purple-600">{stats.verifiedProfessionals}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Pending Verification</div>
            <div className="text-3xl font-bold text-orange-600">{stats.pendingVerification}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('verification')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'verification'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Pending Verification ({professionals.length})
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'users'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                All Users
              </button>
            </nav>
          </div>
        </div>

        {/* Verification Tab */}
        {activeTab === 'verification' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Professionals Pending Verification</h2>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">Loading...</p>
              </div>
            ) : professionals.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-600 text-lg">No pending verifications</p>
              </div>
            ) : (
              <div className="space-y-4">
                {professionals.map((prof) => (
                  <div key={prof.id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold">
                            {prof.business_name || `${prof.first_name} ${prof.last_name}`}
                          </h3>
                          {prof.is_verified && (
                            <span className="px-2.5 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                              ✓ Verified
                            </span>
                          )}
                        </div>
                        <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                          <div>
                            <p><span className="font-medium">Email:</span> {prof.email}</p>
                            <p><span className="font-medium">Category:</span> {prof.category_name}</p>
                          </div>
                          <div>
                            <p>
                              <span className="font-medium">NIN:</span>{' '}
                              {prof.nin_verified ? (
                                <span className="text-green-600 font-medium">✓ Verified</span>
                              ) : (
                                <span className="text-orange-600 font-medium">⏳ Pending</span>
                              )}
                            </p>
                            <p>
                              <span className="font-medium">Police Certificate:</span>{' '}
                              {prof.police_certificate_verified ? (
                                <span className="text-green-600 font-medium">✓ Verified</span>
                              ) : (
                                <span className="text-orange-600 font-medium">⏳ Pending</span>
                              )}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Registered: {new Date(prof.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        {!prof.is_verified && (
                          <>
                            <button
                              onClick={() => handleVerifyProfessional(prof.id)}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => handleRejectProfessional(prof.id)}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">All Users</h2>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">Loading...</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Registered
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900">
                            {u.first_name} {u.last_name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {u.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            u.user_type === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : u.user_type === 'professional'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {u.user_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            u.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
