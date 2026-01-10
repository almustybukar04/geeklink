'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface ProfessionalProfile {
  id: number;
  business_name: string | null;
  category_id: number;
  category_name: string;
  description: string;
  hourly_rate: number;
  years_of_experience: number;
  is_verified: boolean;
  nin_verified: boolean;
  police_certificate_verified: boolean;
  average_rating: number;
  total_reviews: number;
}

export default function ProfessionalDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [formData, setFormData] = useState({
    business_name: '',
    category_id: '1',
    description: '',
    hourly_rate: '',
    years_of_experience: '',
  });
  const [categories] = useState([
    { id: '1', name: 'Home Services' },
    { id: '2', name: 'Personal Care' },
    { id: '3', name: 'Health & Fitness' },
    { id: '4', name: 'Professional Services' },
    { id: '5', name: 'Education & Tutoring' },
  ]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!storedUser || !token) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.user_type !== 'professional') {
      router.push('/');
      return;
    }

    setUser(parsedUser);
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/professionals/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const data = await response.json();
      if (data.success && data.data) {
        setProfile(data.data);
        setFormData({
          business_name: data.data.business_name || '',
          category_id: data.data.category_id.toString(),
          description: data.data.description || '',
          hourly_rate: data.data.hourly_rate.toString(),
          years_of_experience: data.data.years_of_experience.toString(),
        });
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/professionals/profile', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          category_id: parseInt(formData.category_id),
          hourly_rate: parseFloat(formData.hourly_rate),
          years_of_experience: parseInt(formData.years_of_experience),
        }),
      });

      const data = await response.json();
      if (data.success) {
        await fetchProfile();
        setActiveTab('overview');
      }
    } catch (err) {
      console.error('Failed to create profile:', err);
    } finally {
      setLoading(false);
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
                <span className="hidden lg:inline text-gray-600">Professional Dashboard</span>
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
                Welcome, {user.first_name}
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
        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'profile'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Profile
              </button>
              <button
                onClick={() => setActiveTab('verification')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'verification'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Verification
              </button>
            </nav>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {profile ? (
              <>
                {/* Verification Status */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                  <h2 className="text-xl font-bold mb-4">Verification Status</h2>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className={`p-4 rounded-lg ${profile.is_verified ? 'bg-green-50' : 'bg-yellow-50'}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Profile Status</span>
                        {profile.is_verified ? (
                          <span className="text-green-600 font-bold">✓ Verified</span>
                        ) : (
                          <span className="text-yellow-600 font-bold">⏳ Pending</span>
                        )}
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg ${profile.nin_verified ? 'bg-green-50' : 'bg-yellow-50'}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">NIN Verification</span>
                        {profile.nin_verified ? (
                          <span className="text-green-600 font-bold">✓ Verified</span>
                        ) : (
                          <span className="text-yellow-600 font-bold">⏳ Pending</span>
                        )}
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg ${profile.police_certificate_verified ? 'bg-green-50' : 'bg-yellow-50'}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Police Certificate</span>
                        {profile.police_certificate_verified ? (
                          <span className="text-green-600 font-bold">✓ Verified</span>
                        ) : (
                          <span className="text-yellow-600 font-bold">⏳ Pending</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {!profile.is_verified && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        Complete your verification to appear in customer searches and receive bookings.
                        Upload your NIN and Police Certificate in the Verification tab.
                      </p>
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="grid md:grid-cols-4 gap-6 mb-6">
                  <div className="bg-white rounded-lg shadow p-6 text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">0</div>
                    <p className="text-gray-600">Active Bookings</p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6 text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">0</div>
                    <p className="text-gray-600">Completed Jobs</p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6 text-center">
                    <div className="text-3xl font-bold text-yellow-600 mb-2">
                      {profile.average_rating.toFixed(1)}⭐
                    </div>
                    <p className="text-gray-600">Average Rating</p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6 text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                      ₦{profile.hourly_rate.toLocaleString()}
                    </div>
                    <p className="text-gray-600">Hourly Rate</p>
                  </div>
                </div>

                {/* Profile Summary */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold mb-4">Profile Summary</h2>
                  <div className="space-y-3">
                    <div>
                      <span className="font-medium">Business Name:</span>
                      <span className="ml-2 text-gray-700">
                        {profile.business_name || `${user.first_name} ${user.last_name}`}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Category:</span>
                      <span className="ml-2 text-gray-700">{profile.category_name}</span>
                    </div>
                    <div>
                      <span className="font-medium">Experience:</span>
                      <span className="ml-2 text-gray-700">{profile.years_of_experience} years</span>
                    </div>
                    <div>
                      <span className="font-medium">Description:</span>
                      <p className="mt-1 text-gray-700">{profile.description}</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <h3 className="text-xl font-bold mb-4">Create Your Professional Profile</h3>
                <p className="text-gray-600 mb-6">
                  Set up your professional profile to start receiving bookings from customers.
                </p>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Create Profile Now
                </button>
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-6">
              {profile ? 'Update Your Profile' : 'Create Your Profile'}
            </h2>
            <form onSubmit={handleCreateProfile} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.business_name}
                  onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., John's Plumbing Services"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Category
                </label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe your services, skills, and experience..."
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hourly Rate (₦)
                  </label>
                  <input
                    type="number"
                    value={formData.hourly_rate}
                    onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 5000"
                    required
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    value={formData.years_of_experience}
                    onChange={(e) => setFormData({ ...formData, years_of_experience: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 5"
                    required
                    min="0"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : profile ? 'Update Profile' : 'Create Profile'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Verification Tab */}
        {activeTab === 'verification' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-6">Verification Documents</h2>

            <div className="space-y-6">
              {/* NIN Upload */}
              <div className="border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">National Identification Number (NIN)</h3>
                    <p className="text-sm text-gray-600">Upload your NIN verification document</p>
                  </div>
                  {profile?.nin_verified && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                      ✓ Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    id="nin-upload"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <label
                    htmlFor="nin-upload"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium cursor-pointer"
                  >
                    Choose File
                  </label>
                  <span className="text-sm text-gray-600">PDF, JPG, or PNG (Max 5MB)</span>
                </div>
              </div>

              {/* Police Certificate Upload */}
              <div className="border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">Police Background Certificate</h3>
                    <p className="text-sm text-gray-600">Upload your police clearance certificate</p>
                  </div>
                  {profile?.police_certificate_verified && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                      ✓ Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    id="police-upload"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <label
                    htmlFor="police-upload"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium cursor-pointer"
                  >
                    Choose File
                  </label>
                  <span className="text-sm text-gray-600">PDF, JPG, or PNG (Max 5MB)</span>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Important Information</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• All documents will be reviewed by our admin team</li>
                  <li>• Verification typically takes 24-48 hours</li>
                  <li>• You'll be notified once your documents are verified</li>
                  <li>• Your profile will only appear in searches after verification</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
