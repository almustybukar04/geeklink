import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <h1 className="text-xl sm:text-2xl font-bold text-blue-600">GEEKLINK</h1>
              <p className="hidden sm:block ml-3 text-sm text-gray-600">Professional Services Hub</p>
            </div>
            <div className="flex gap-2 sm:gap-4">
              <Link
                href="/login"
                className="px-3 sm:px-4 py-2 text-sm sm:text-base text-blue-600 hover:text-blue-800 font-medium"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-3 sm:px-4 py-2 text-sm sm:text-base bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Connect with Verified Professionals
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto">
            Find trusted and skilled professionals for all your service needs.
            From home services to professional consulting, we&apos;ve got you covered.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="What service are you looking for?"
                className="flex-1 px-6 py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                Search
              </button>
            </div>
          </div>

          {/* Action Cards */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mt-16">
            <Link href="/customer" className="p-8 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">👤</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">I&apos;m a Customer</h3>
              <p className="text-gray-700">Find and book verified professionals for your needs</p>
            </Link>
            <Link href="/professional" className="p-8 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">💼</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">I&apos;m a Professional</h3>
              <p className="text-gray-700">Grow your business and connect with clients</p>
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-24">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">Why Choose GEEKLINK?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-4">✓</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">Verified Professionals</h3>
              <p className="text-gray-700">All professionals are verified with NIN and police certificates</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">⭐</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">Ratings & Reviews</h3>
              <p className="text-gray-700">Read genuine reviews from real customers</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">Secure Platform</h3>
              <p className="text-gray-700">Safe and secure transactions with trusted professionals</p>
            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div className="mt-24 bg-blue-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-4 text-gray-900">How GEEKLINK Works</h2>
            <p className="text-center text-gray-700 mb-12 max-w-2xl mx-auto">
              Finding and hiring verified professionals has never been easier. Follow these simple steps to get started.
            </p>
            <div className="grid md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">1</div>
                <h3 className="font-bold mb-2 text-gray-900">Search</h3>
                <p className="text-sm text-gray-700">Browse professionals by category or search for specific services</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">2</div>
                <h3 className="font-bold mb-2 text-gray-900">Compare</h3>
                <p className="text-sm text-gray-700">Review profiles, ratings, and qualifications to find the right fit</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">3</div>
                <h3 className="font-bold mb-2 text-gray-900">Book</h3>
                <p className="text-sm text-gray-700">Schedule your service with instant confirmation</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">4</div>
                <h3 className="font-bold mb-2 text-gray-900">Review</h3>
                <p className="text-sm text-gray-700">Share your experience to help others make informed decisions</p>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Section */}
        <div className="mt-24">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">Popular Service Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { name: 'Home Services', icon: '🏠' },
              { name: 'Personal Care', icon: '💇' },
              { name: 'Health & Fitness', icon: '💪' },
              { name: 'Professional Services', icon: '💼' },
              { name: 'Education', icon: '📚' }
            ].map((category) => (
              <div key={category.name} className="p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow text-center cursor-pointer">
                <div className="text-3xl mb-2">{category.icon}</div>
                <p className="font-medium text-gray-900">{category.name}</p>
              </div>
            ))}
          </div>
        </div>

        {/* About Section */}
        <div className="mt-24">
          <div className="bg-white rounded-2xl shadow-lg p-12">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-900">About GEEKLINK</h2>
            <div className="max-w-4xl mx-auto">
              <p className="text-lg text-gray-700 mb-6">
                GEEKLINK is Nigeria&apos;s premier professional services platform, connecting customers with verified and skilled professionals across various fields. Our mission is to create a trustworthy marketplace where quality meets reliability.
              </p>
              <p className="text-lg text-gray-700 mb-6">
                Every professional on our platform undergoes rigorous verification including NIN validation and police background checks, ensuring you get only the best service providers for your needs.
              </p>
              <div className="grid md:grid-cols-3 gap-6 mt-12">
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">10,000+</div>
                  <p className="text-gray-700">Verified Professionals</p>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">50,000+</div>
                  <p className="text-gray-700">Happy Customers</p>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">4.8/5</div>
                  <p className="text-gray-700">Average Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-24">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">Benefits for Everyone</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-blue-50 rounded-xl p-8">
              <h3 className="text-2xl font-bold mb-4 text-blue-900">For Customers</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  <span className="text-gray-900">Access to verified and qualified professionals</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  <span className="text-gray-900">Transparent pricing and reviews</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  <span className="text-gray-900">Secure booking and payment system</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  <span className="text-gray-900">24/7 customer support</span>
                </li>
              </ul>
            </div>
            <div className="bg-green-50 rounded-xl p-8">
              <h3 className="text-2xl font-bold mb-4 text-green-900">For Professionals</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-gray-900">Grow your client base and visibility</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-gray-900">Flexible scheduling and pricing</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-gray-900">Build your professional reputation</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-gray-900">Guaranteed payment protection</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-24 bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8">Join thousands of satisfied customers and professionals on GEEKLINK today</p>
          <div className="flex gap-4 justify-center">
            <Link href="/register" className="px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-gray-100 font-bold text-lg">
              Sign Up Now
            </Link>
            <Link href="/login" className="px-8 py-4 border-2 border-white text-white rounded-lg hover:bg-blue-700 font-bold text-lg">
              Login
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-24 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold mb-2">GEEKLINK</h2>
          <p className="text-gray-400">Professional Services Hub</p>
          <p className="text-gray-500 mt-4">© 2025 GEEKLINK. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
