'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Professional {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  business_name: string | null;
  category_id: number;
  category_name: string;
  description: string;
  hourly_rate: number;
  is_verified: boolean;
  average_rating: number;
  total_reviews: number;
  years_of_experience: number;
}

export default function CustomerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [bookingForm, setBookingForm] = useState({
    service_date: '',
    service_time: '',
    notes: '',
  });
  const [categories] = useState([
    { id: 'all', name: 'All Categories' },
    { id: '1', name: 'Home Services' },
    { id: '2', name: 'Personal Care' },
    { id: '3', name: 'Health & Fitness' },
    { id: '4', name: 'Professional Services' },
    { id: '5', name: 'Education & Tutoring' },
  ]);

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!storedUser || !token) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.user_type !== 'customer') {
      router.push('/');
      return;
    }

    setUser(parsedUser);
    fetchProfessionals();
  }, []);

  const fetchProfessionals = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/professionals/search', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (data.success) {
        setProfessionals(data.data.professionals || []);
      }
    } catch (err) {
      console.error('Failed to fetch professionals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchProfessionals();
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/professionals/search?q=${encodeURIComponent(searchTerm)}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setProfessionals(data.data.professionals || []);
      }
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const handleBookNow = (prof: Professional) => {
    setSelectedProfessional(prof);
    setShowBookingModal(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          professional_id: selectedProfessional?.id,
          ...bookingForm,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setShowBookingModal(false);
        setBookingForm({ service_date: '', service_time: '', notes: '' });
        alert('Booking created successfully!');
      } else {
        alert(data.error || 'Failed to create booking');
      }
    } catch (err) {
      alert('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const filteredProfessionals = professionals.filter((prof) => {
    if (selectedCategory === 'all') return true;
    return prof.category_id.toString() === selectedCategory;
  });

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
                <span className="hidden lg:inline text-gray-600">Customer Dashboard</span>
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
        {/* Search Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Find Professionals</h2>
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Search by name, skill, or service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Search
            </button>
          </div>
        </div>

        {/* Professionals Grid */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">
              Available Professionals ({filteredProfessionals.length})
            </h2>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading professionals...</p>
            </div>
          ) : filteredProfessionals.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <p className="text-gray-600 text-lg">
                No professionals found. Try adjusting your search criteria.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProfessionals.map((prof) => (
                <div
                  key={prof.id}
                  className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold">
                        {prof.business_name || `${prof.first_name} ${prof.last_name}`}
                      </h3>
                      <p className="text-sm text-gray-600">{prof.category_name}</p>
                    </div>
                    {prof.is_verified && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ✓ Verified
                      </span>
                    )}
                  </div>

                  <p className="text-gray-700 mb-4 line-clamp-3">{prof.description}</p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm">
                      <span className="text-yellow-500">⭐</span>
                      <span className="ml-1 font-medium">
                        {prof.average_rating.toFixed(1)}
                      </span>
                      <span className="ml-1 text-gray-600">
                        ({prof.total_reviews} reviews)
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span>💼</span>
                      <span className="ml-1">{prof.years_of_experience} years experience</span>
                    </div>
                    <div className="flex items-center text-sm font-medium text-blue-600">
                      <span>💰</span>
                      <span className="ml-1">₦{prof.hourly_rate.toLocaleString()}/hour</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleBookNow(prof)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                    >
                      Book Now
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
                      View Profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">0</div>
            <p className="text-gray-600">Active Bookings</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">0</div>
            <p className="text-gray-600">Completed Services</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">0</div>
            <p className="text-gray-600">Reviews Written</p>
          </div>
        </div>
      </main>

      {/* Booking Modal */}
      {showBookingModal && selectedProfessional && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Book Service</h3>
              <button
                onClick={() => setShowBookingModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="mb-4 pb-4 border-b">
              <h4 className="font-medium">
                {selectedProfessional.business_name ||
                  `${selectedProfessional.first_name} ${selectedProfessional.last_name}`}
              </h4>
              <p className="text-sm text-gray-600">{selectedProfessional.category_name}</p>
              <p className="text-sm font-medium text-blue-600 mt-1">
                ₦{selectedProfessional.hourly_rate.toLocaleString()}/hour
              </p>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Date
                </label>
                <input
                  type="date"
                  required
                  value={bookingForm.service_date}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, service_date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Time
                </label>
                <input
                  type="time"
                  required
                  value={bookingForm.service_time}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, service_time: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  value={bookingForm.notes}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, notes: e.target.value })
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Any specific requirements or details..."
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
