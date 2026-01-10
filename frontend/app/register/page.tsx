'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Category {
  category_id: number;
  name: string;
  parent_category_id: number | null;
}

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone: '',
    user_type: 'customer',
    // Professional-specific fields
    category_id: '',
    business_name: '',
    bio: '',
    years_of_experience: '',
    hourly_rate: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Categories for professionals (subcategories only)
  const categories: Category[] = [
    { category_id: 6, name: 'Plumbing', parent_category_id: 1 },
    { category_id: 7, name: 'Electrical', parent_category_id: 1 },
    { category_id: 8, name: 'Cleaning', parent_category_id: 1 },
    { category_id: 9, name: 'Hair Styling', parent_category_id: 2 },
    { category_id: 10, name: 'Massage Therapy', parent_category_id: 2 },
    { category_id: 11, name: 'Personal Training', parent_category_id: 3 },
    { category_id: 12, name: 'Nutrition Consulting', parent_category_id: 3 },
    { category_id: 13, name: 'Legal Services', parent_category_id: 4 },
    { category_id: 14, name: 'Accounting', parent_category_id: 4 },
    { category_id: 15, name: 'Tutoring', parent_category_id: 5 },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Step 1: Create user account
      const userResponse = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          first_name: formData.first_name,
          last_name: formData.last_name,
          phone: formData.phone,
          user_type: formData.user_type,
        }),
      });

      const userData = await userResponse.json();

      if (!userData.success) {
        setError(userData.error || 'Registration failed');
        setLoading(false);
        return;
      }

      // Store token
      localStorage.setItem('token', userData.data.token);
      localStorage.setItem('user', JSON.stringify(userData.data.user));

      // Step 2: If professional, create professional profile
      if (formData.user_type === 'professional') {
        const profileResponse = await fetch('http://localhost:5000/api/professionals', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${userData.data.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            business_name: formData.business_name || undefined,
            bio: formData.bio || undefined,
            years_of_experience: parseInt(formData.years_of_experience) || 0,
            hourly_rate: parseFloat(formData.hourly_rate) || undefined,
            category_id: parseInt(formData.category_id),
            skills: [],
            service_areas: [],
          }),
        });

        const profileData = await profileResponse.json();

        if (!profileData.success) {
          setError('User created but failed to create professional profile');
          setLoading(false);
          return;
        }
      }

      // Redirect based on user type
      if (formData.user_type === 'customer') {
        router.push('/customer');
      } else if (formData.user_type === 'professional') {
        router.push('/professional');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="text-3xl font-bold text-blue-600">
            GEEKLINK
          </Link>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Create Your Account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join GEEKLINK today
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* User Type Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                I am a:
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, user_type: 'customer' })}
                  className={`p-4 border-2 rounded-lg text-center transition-all ${
                    formData.user_type === 'customer'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="text-2xl mb-1">👤</div>
                  <div className="font-medium">Customer</div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, user_type: 'professional' })}
                  className={`p-4 border-2 rounded-lg text-center transition-all ${
                    formData.user_type === 'professional'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="text-2xl mb-1">💼</div>
                  <div className="font-medium">Professional</div>
                </button>
              </div>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  required
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="John"
                />
              </div>
              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  required
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Doe"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="john.doe@example.com"
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number (Optional)
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="+234 800 000 0000"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Min. 8 characters"
              />
              <p className="mt-1 text-xs text-gray-500">
                Must contain uppercase, lowercase, and number
              </p>
            </div>

            {/* Professional-Specific Fields */}
            {formData.user_type === 'professional' && (
              <>
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Professional Information</h3>

                  {/* Category */}
                  <div className="mb-4">
                    <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-1">
                      Professional Category *
                    </label>
                    <select
                      id="category_id"
                      name="category_id"
                      required
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select your specialty...</option>
                      {categories.map((cat) => (
                        <option key={cat.category_id} value={cat.category_id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Business Name */}
                  <div className="mb-4">
                    <label htmlFor="business_name" className="block text-sm font-medium text-gray-700 mb-1">
                      Business Name (Optional)
                    </label>
                    <input
                      id="business_name"
                      name="business_name"
                      type="text"
                      value={formData.business_name}
                      onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., John's Plumbing Services"
                    />
                  </div>

                  {/* Bio */}
                  <div className="mb-4">
                    <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                      Professional Bio *
                    </label>
                    <textarea
                      id="bio"
                      name="bio"
                      required
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Tell customers about your expertise and services..."
                    />
                  </div>

                  {/* Years of Experience and Hourly Rate */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="years_of_experience" className="block text-sm font-medium text-gray-700 mb-1">
                        Years of Experience *
                      </label>
                      <input
                        id="years_of_experience"
                        name="years_of_experience"
                        type="number"
                        required
                        min="0"
                        max="50"
                        value={formData.years_of_experience}
                        onChange={(e) => setFormData({ ...formData, years_of_experience: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="5"
                      />
                    </div>
                    <div>
                      <label htmlFor="hourly_rate" className="block text-sm font-medium text-gray-700 mb-1">
                        Hourly Rate (₦) *
                      </label>
                      <input
                        id="hourly_rate"
                        name="hourly_rate"
                        type="number"
                        required
                        min="0"
                        step="100"
                        value={formData.hourly_rate}
                        onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="5000"
                      />
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-gray-500">
                    Note: Your account will need to be verified by an admin before you can start accepting bookings.
                  </p>
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                Sign in
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
