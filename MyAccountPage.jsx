import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { User, Package, MapPin, Settings } from 'lucide-react';

const MyAccountPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const activeTab = searchParams.get('tab') || 'profile'
  
  const [user, setUser] = useState(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isEditingAddress, setIsEditingAddress] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showOrderModal, setShowOrderModal] = useState(null)
  const [orders, setOrders] = useState([])
  const [showReviewModal, setShowReviewModal] = useState(null) // order being reviewed
  const [activeReviewItem, setActiveReviewItem] = useState(null) // product in order
  
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    title: '',
    text: ''
  })
  const [reviewErrors, setReviewErrors] = useState({})
  const [productReviews, setProductReviews] = useState({}) // productId -> review

  const tabIcons = {
    profile: User,
    orders: Package,
    addresses: MapPin,
    settings: Settings,
  };
  
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  })
  
  const [addressData, setAddressData] = useState({
    region: '',
    city: '',
    street: '',
    house: '',
    apartment: '',
    zipCode: ''
  })
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  
  const [passwordErrors, setPasswordErrors] = useState({})
  
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  })
  
  const [paymentErrors, setPaymentErrors] = useState({})

  useEffect(() => {
    // BACKEND: Get current user. Expected endpoint: GET /api/user/current
    // Response: { id, email, firstName, lastName, phone, address: { street, city, state, zipCode } }
    const authUser = localStorage.getItem('authUser')
    if (authUser) {
      const userData = JSON.parse(authUser)
      setUser(userData)
      setProfileData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        email: userData.email || '',
        phone: userData.phone || ''
      })
      setAddressData({
        region: userData.address?.region || '',
        city: userData.address?.city || '',
        street: userData.address?.street || '',
        house: userData.address?.house || '',
        apartment: userData.address?.apartment || '',
        zipCode: userData.address?.zipCode || ''
      })
    } else {
      navigate('/auth')
    }
    
    // BACKEND: Get user orders. Expected endpoint: GET /api/user/orders
    // Response: [{ id, orderId, date, items: [{ productId, name, color, size, price, quantity, image }], total, status }]
    const mockOrders = [
      {
        id: 1,
        orderId: 'ORD-001',
        date: 'January 15, 2024',
        items: [
          { productId: 1, name: 'Air Max 90', color: 'black', size: 9, price: 120, quantity: 1, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&h=100&fit=crop' },
          { productId: 2, name: 'Jordan 1 Retro High', color: 'red', size: 9, price: 170, quantity: 2, image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=100&h=100&fit=crop' }
        ],
        total: 460,
        status: 'Delivered'
      },
      {
        id: 2,
        orderId: 'ORD-002',
        date: 'February 3, 2024',
        items: [
          { productId: 3, name: 'Air Force 1', color: 'white', size: 10, price: 90, quantity: 1, image: 'https://images.unsplash.com/photo-1605348532760-6753d2a43373?w=100&h=100&fit=crop' }
        ],
        total: 90,
        status: 'In Transit'
      }
    ]

    // BACKEND: Get user orders. Expected endpoint: GET /api/user/orders
    const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]')
    setOrders(storedOrders.length ? storedOrders : mockOrders)

    // BACKEND: Get existing product reviews. Expected endpoint: GET /api/reviews/user
    const storedReviews = JSON.parse(localStorage.getItem('productReviews') || '{}')
    setProductReviews(storedReviews)
  }, [navigate])

  const handleProfileSave = async () => {
    // BACKEND: Update user profile. Expected endpoint: PUT /api/user/profile
    // Payload: { firstName, lastName, phone }
    // Response: { success: true, user: { ... } }
    const updatedUser = { ...user, ...profileData }
    localStorage.setItem('authUser', JSON.stringify(updatedUser))
    setUser(updatedUser)
    setIsEditingProfile(false)
    window.dispatchEvent(new Event('authStatusChanged'))
  }

  const handleAddressSave = async () => {
    // BACKEND: Update user address. Expected endpoint: PUT /api/user/address
    // Payload: { region, city, street, house, apartment, zipCode }
    // Response: { success: true }
    const updatedUser = { ...user, address: addressData }
    localStorage.setItem('authUser', JSON.stringify(updatedUser))
    setUser(updatedUser)
    setIsEditingAddress(false)
  }

  // Check if password form is valid (without setting errors)
  const isPasswordValid = () => {
    return (
      passwordData.currentPassword &&
      passwordData.newPassword &&
      passwordData.newPassword.length >= 6 &&
      passwordData.newPassword === passwordData.confirmPassword
    )
  }

  const validatePassword = () => {
    const errors = {}
    if (!passwordData.currentPassword) {
      errors.currentPassword = 'Current password is required'
    }
    if (!passwordData.newPassword || passwordData.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters'
    }
    if (passwordData.newPassword && passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }
    setPasswordErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handlePasswordChange = async () => {
    if (!validatePassword()) return
    
    // BACKEND: Change password. Expected endpoint: PUT /api/user/password
    // Payload: { currentPassword, newPassword }
    // Response: { success: true } or { error: 'Invalid current password' }
    setShowPasswordModal(false)
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordErrors({})
    alert('Password changed successfully!')
  }

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\s/g, '')
    const chunks = cleaned.match(/.{1,4}/g) || []
    return chunks.join(' ').substring(0, 19)
  }

  const formatExpiryDate = (value) => {
    const cleaned = value.replace(/\D/g, '')
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4)
    }
    return cleaned
  }

  // Check if payment form is valid (without setting errors)
  const isPaymentValid = () => {
    return (
      paymentData.cardNumber &&
      paymentData.cardNumber.replace(/\s/g, '').length === 16 &&
      paymentData.expiryDate &&
      paymentData.expiryDate.length === 5 &&
      paymentData.cvv &&
      paymentData.cvv.length === 3
    )
  }

  const validatePayment = () => {
    const errors = {}
    if (!paymentData.cardNumber || paymentData.cardNumber.replace(/\s/g, '').length !== 16) {
      errors.cardNumber = 'Card number must be 16 digits'
    }
    if (!paymentData.expiryDate || paymentData.expiryDate.length !== 5) {
      errors.expiryDate = 'Expiry date is required'
    }
    if (!paymentData.cvv || paymentData.cvv.length !== 3) {
      errors.cvv = 'CVV must be 3 digits'
    }
    setPaymentErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handlePaymentSave = async () => {
    if (!validatePayment()) return
    
    // BACKEND: Save payment method. Expected endpoint: POST /api/user/payment-methods
    // Payload: { cardNumber, expiryDate, cvv }
    // Response: { success: true, paymentMethodId: ... }
    setShowPaymentModal(false)
    setPaymentData({ cardNumber: '', expiryDate: '', cvv: '' })
    setPaymentErrors({})
    alert('Payment method saved successfully!')
  }

  const handleDeleteAccount = async () => {
    // BACKEND: Delete user account. Expected endpoint: DELETE /api/user/account
    // Response: { success: true }
    localStorage.removeItem('authUser')
    localStorage.removeItem('favorites')
    localStorage.removeItem('cart')
    window.dispatchEvent(new Event('authStatusChanged'))
    navigate('/')
  }

  const getStatusBadgeClass = (status) => {
    if (status === 'Delivered') return 'bg-green-100 text-green-800'
    if (status === 'In Transit') return 'bg-blue-100 text-blue-800'
    return 'bg-gray-100 text-gray-800'
  }

  const isItemReviewed = (productId) => {
    return !!productReviews[productId]
  }

  const handleOpenReviewOrder = (order) => {
    setShowReviewModal(order)
  }

  const handleOpenReviewItem = (item, order) => {
    setActiveReviewItem({ ...item, orderId: order.orderId })
    const existing = productReviews[item.productId]
    setReviewForm({
      rating: existing?.rating || 0,
      title: existing?.title || '',
      text: existing?.text || ''
    })
    setReviewErrors({})
  }

  const validateReview = () => {
    const errors = {}
    if (!reviewForm.rating || reviewForm.rating < 1 || reviewForm.rating > 5) {
      errors.rating = 'Please select a rating between 1 and 5'
    }
    if (!reviewForm.text.trim()) {
      errors.text = 'Review text is required'
    }
    setReviewErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmitReview = () => {
    if (!activeReviewItem) return
    if (!validateReview()) return

    // BACKEND: Submit review. Expected endpoint: POST /api/reviews
    // Payload: { productId, rating, title, text, orderId }
    const updatedReviews = {
      ...productReviews,
      [activeReviewItem.productId]: {
        rating: reviewForm.rating,
        title: reviewForm.title,
        text: reviewForm.text,
        orderId: activeReviewItem.orderId,
        createdAt: new Date().toISOString()
      }
    }
    localStorage.setItem('productReviews', JSON.stringify(updatedReviews))
    setProductReviews(updatedReviews)
    setActiveReviewItem(null)
    setShowReviewModal(null)
    setReviewForm({ rating: 0, title: '', text: '' })
    setReviewErrors({})
  }

  return (
    <div className="pt-48 pb-32 min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">My Account</h1>
        </div>
        {/* Navigation Tabs */}
        <div className="bg-gray-800 rounded-lg shadow-sm mb-6">
          <nav className="flex">
            {['profile', 'orders', 'addresses', 'settings'].map((tab) => {
              const Icon = tabIcons[tab];

              return (
                <button
                  key={tab}
                  onClick={() => navigate(`/account?tab=${tab}`)}
                  className={`px-6 py-4 font-semibold capitalize flex items-center gap-2 transition-all ${
                    activeTab === tab
                      ? 'bg-white text-black rounded-lg shadow-sm'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-xl shadow-gray-300 p-8">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Profile</h2>
              {!isEditingProfile ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-600">Full Name</label>
                    <p className="text-lg font-semibold">{profileData.firstName} {profileData.lastName}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Email</label>
                    <p className="text-lg">{profileData.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Phone</label>
                    <p className="text-lg">{profileData.phone || 'Not provided'}</p>
                  </div>
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition mt-4"
                  >
                    Edit Profile
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">First Name</label>
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Last Name</label>
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled
                      className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Phone</label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div className="flex gap-4">
                    <button
                      onClick={handleProfileSave}
                      className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setIsEditingProfile(false)}
                      className="bg-gray-200 text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Order History</h2>
              <p className="text-gray-600 mb-6">View and track your orders</p>
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <button
                          onClick={() => setShowOrderModal(order)}
                          className="text-lg font-bold text-blue-600 hover:underline mb-2"
                        >
                          {order.orderId}
                        </button>
                        <p className="text-gray-600">{order.date}</p>
                        <p className="text-sm text-gray-500 mt-1">{order.items.length} items</p>
                      </div>
                      <div className="text-right-8">
                        <p className="text-xl font-bold mb-2">${order.total.toFixed(2)}</p>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadgeClass(order.status)}`}>
                          {order.status}
                        </span>
                        {order.status === 'Delivered' && (
                          <button
                            className="mt-2 text-xs font-medium text-black underline block underline-offset-4"
                            onClick={() => handleOpenReviewOrder(order)}
                          >
                            Review Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Addresses Tab */}
          {activeTab === 'addresses' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Shipping Address</h2>
              {!isEditingAddress ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-600">Region</label>
                      <p className="text-lg">{addressData.region || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">City</label>
                      <p className="text-lg">{addressData.city || 'Not provided'}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Street</label>
                    <p className="text-lg">{addressData.street || 'Not provided'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-600">House</label>
                      <p className="text-lg">{addressData.house || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Apartment</label>
                      <p className="text-lg">{addressData.apartment || 'Not provided'}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">ZIP Code</label>
                    <p className="text-lg">{addressData.zipCode || 'Not provided'}</p>
                  </div>
                  <button
                    onClick={() => setIsEditingAddress(true)}
                    className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition mt-4"
                  >
                    Edit Address
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Region</label>
                      <input
                        type="text"
                        value={addressData.region}
                        onChange={(e) => setAddressData({ ...addressData, region: e.target.value })}
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">City</label>
                      <input
                        type="text"
                        value={addressData.city}
                        onChange={(e) => setAddressData({ ...addressData, city: e.target.value })}
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Street</label>
                    <input
                      type="text"
                      value={addressData.street}
                      onChange={(e) => setAddressData({ ...addressData, street: e.target.value })}
                      className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">House</label>
                      <input
                        type="text"
                        value={addressData.house}
                        onChange={(e) => setAddressData({ ...addressData, house: e.target.value })}
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Apartment</label>
                      <input
                        type="text"
                        value={addressData.apartment}
                        onChange={(e) => setAddressData({ ...addressData, apartment: e.target.value })}
                        className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">ZIP Code</label>
                    <input
                      type="text"
                      value={addressData.zipCode}
                      onChange={(e) => setAddressData({ ...addressData, zipCode: e.target.value })}
                      className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div className="flex gap-4">
                    <button
                      onClick={handleAddressSave}
                      className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setIsEditingAddress(false)}
                      className="bg-gray-200 text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold mb-6">Settings</h2>
              
              {/* Change Password */}
              <div className="border-b pb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Change Password</h3>
                    <p className="text-gray-600">Update your password to keep your account secure</p>
                  </div>
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition whitespace-nowrap"
                  >
                    Change
                  </button>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="border-b pb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Payment Methods</h3>
                    <p className="text-gray-600">Manage your payment methods</p>
                  </div>
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition whitespace-nowrap"
                  >
                    Manage
                  </button>
                </div>
              </div>

              {/* Delete Account */}
              <div>
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Delete Account</h3>
                    <p className="text-gray-600">Permanently delete your account and all associated data</p>
                  </div>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="bg-red-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-red-700 transition whitespace-nowrap"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold">Order {showOrderModal.orderId}</h3>
                <button
                  onClick={() => setShowOrderModal(null)}
                  className="text-gray-500 hover:text-black text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="space-y-4">
                {showOrderModal.items.map((item, index) => (
                  <div key={index} className="flex gap-4 border-b pb-4">
                    <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded" />
                    <div className="flex-grow">
                      <h4 className="font-semibold text-lg">{item.name}</h4>
                      <p className="text-gray-600 text-sm capitalize">Color: {item.color}</p>
                      <p className="text-gray-600 text-sm">Size: {item.size}</p>
                      <p className="text-gray-600 text-sm">Quantity: {item.quantity}</p>
                      <p className="font-bold text-lg mt-2">${item.price}</p>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-4">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-2xl font-bold">${showOrderModal.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Order Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold">Leave a Review</h3>
                <button
                  onClick={() => {
                    setShowReviewModal(null)
                    setActiveReviewItem(null)
                  }}
                  className="text-gray-500 hover:text-black text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="space-y-4">
                {showReviewModal.items.map((item, index) => (
                  <div key={index} className="flex gap-4 border-b pb-4 items-center">
                    <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded" />
                    <div className="flex-grow text-sm">
                      <h4 className="font-semibold">{item.name}</h4>
                      <p className="text-gray-600 capitalize">Color: {item.color}</p>
                      <p className="text-gray-600">Size: {item.size}</p>
                      <p className="text-gray-600">Qty: {item.quantity}</p>
                      <p className="font-semibold mt-1">${item.price}</p>
                    </div>
                    <div className="text-right text-xs">
                      <span className={`inline-block px-2 py-1 rounded-full mb-2 ${isItemReviewed(item.productId) ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                        {isItemReviewed(item.productId) ? 'Reviewed' : 'Delivered'}
                      </span>
                      <button
                        className="block text-blue-600 underline"
                        onClick={() => handleOpenReviewItem(item, showReviewModal)}
                      >
                        {isItemReviewed(item.productId) ? 'View Review' : 'Write Review'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Write/View Review Modal */}
      {activeReviewItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold">
                {isItemReviewed(activeReviewItem.productId) ? 'Review' : 'Write a Review'}
              </h3>
              <button
                onClick={() => {
                  setActiveReviewItem(null)
                  setReviewForm({ rating: 0, title: '', text: '' })
                  setReviewErrors({})
                }}
                className="text-gray-500 hover:text-black text-2xl"
              >
                ×
              </button>
            </div>
            <div className="flex gap-3 mb-4">
              <img src={activeReviewItem.image} alt={activeReviewItem.name} className="w-16 h-16 object-cover rounded" />
              <div className="text-sm">
                <h4 className="font-semibold">{activeReviewItem.name}</h4>
                <p className="text-gray-600 capitalize">Color: {activeReviewItem.color}</p>
                <p className="text-gray-600">Size: {activeReviewItem.size}</p>
              </div>
            </div>
            <div className="space-y-4 text-sm">
              {/* Star rating */}
              <div>
                <label className="block font-semibold mb-1">Rating</label>
                <div className="flex gap-1 text-xl">
                  {[1,2,3,4,5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      className={star <= reviewForm.rating ? 'text-yellow-400' : 'text-gray-300'}
                      disabled={isItemReviewed(activeReviewItem.productId)}
                    >
                      ★
                    </button>
                  ))}
                </div>
                {reviewErrors.rating && (
                  <p className="text-red-600 text-xs mt-1">{reviewErrors.rating}</p>
                )}
              </div>
              <div>
                <label className="block font-semibold mb-1">Review Title (optional)</label>
                <input
                  type="text"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  disabled={isItemReviewed(activeReviewItem.productId)}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Review Text</label>
                <textarea
                  rows="4"
                  value={reviewForm.text}
                  onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  disabled={isItemReviewed(activeReviewItem.productId)}
                />
                {reviewErrors.text && (
                  <p className="text-red-600 text-xs mt-1">{reviewErrors.text}</p>
                )}
              </div>
              <div>
                <label className="block font-semibold mb-1">Upload Photos (up to 5)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={isItemReviewed(activeReviewItem.productId)}
                  className="text-xs"
                />
                {/* BACKEND: Upload review photos. Expected endpoint: POST /api/reviews/:id/photos */}
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              {!isItemReviewed(activeReviewItem.productId) && (
                <button
                  onClick={handleSubmitReview}
                  disabled={reviewForm.rating === 0 || !reviewForm.text.trim()}
                  className="flex-1 bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Submit Review
                </button>
              )}
              <button
                onClick={() => {
                  setActiveReviewItem(null)
                  setReviewForm({ rating: 0, title: '', text: '' })
                  setReviewErrors({})
                }}
                className="flex-1 bg-gray-200 text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-300 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-2xl font-bold mb-6">Change Password</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Current Password</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => {
                    setPasswordData({ ...passwordData, currentPassword: e.target.value })
                    setPasswordErrors({ ...passwordErrors, currentPassword: '' })
                  }}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                />
                {passwordErrors.currentPassword && (
                  <p className="text-red-600 text-sm mt-1">{passwordErrors.currentPassword}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">New Password</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => {
                    setPasswordData({ ...passwordData, newPassword: e.target.value })
                    setPasswordErrors({ ...passwordErrors, newPassword: '' })
                    if (passwordData.confirmPassword && e.target.value !== passwordData.confirmPassword) {
                      setPasswordErrors({ ...passwordErrors, confirmPassword: 'Passwords do not match' })
                    } else {
                      setPasswordErrors({ ...passwordErrors, confirmPassword: '' })
                    }
                  }}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                />
                {passwordErrors.newPassword && (
                  <p className="text-red-600 text-sm mt-1">{passwordErrors.newPassword}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => {
                    setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                    if (e.target.value !== passwordData.newPassword) {
                      setPasswordErrors({ ...passwordErrors, confirmPassword: 'Passwords do not match' })
                    } else {
                      setPasswordErrors({ ...passwordErrors, confirmPassword: '' })
                    }
                  }}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                />
                {passwordErrors.confirmPassword && (
                  <p className="text-red-600 text-sm mt-1">{passwordErrors.confirmPassword}</p>
                )}
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={handlePasswordChange}
                disabled={!isPasswordValid()}
                className="flex-1 bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setShowPasswordModal(false)
                  setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                  setPasswordErrors({})
                }}
                className="flex-1 bg-gray-200 text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Methods Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-2xl font-bold mb-6">Add Payment Method</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Card Number</label>
                <input
                  type="text"
                  value={paymentData.cardNumber}
                  onChange={(e) => {
                    const formatted = formatCardNumber(e.target.value)
                    setPaymentData({ ...paymentData, cardNumber: formatted })
                    setPaymentErrors({ ...paymentErrors, cardNumber: '' })
                  }}
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                />
                {paymentErrors.cardNumber && (
                  <p className="text-red-600 text-sm mt-1">{paymentErrors.cardNumber}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">MM/YY</label>
                  <input
                    type="text"
                    value={paymentData.expiryDate}
                    onChange={(e) => {
                      const formatted = formatExpiryDate(e.target.value)
                      setPaymentData({ ...paymentData, expiryDate: formatted })
                      setPaymentErrors({ ...paymentErrors, expiryDate: '' })
                    }}
                    placeholder="MM/YY"
                    maxLength={5}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                  />
                  {paymentErrors.expiryDate && (
                    <p className="text-red-600 text-sm mt-1">{paymentErrors.expiryDate}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">CVV</label>
                  <input
                    type="text"
                    value={paymentData.cvv}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/\D/g, '').substring(0, 3)
                      setPaymentData({ ...paymentData, cvv: cleaned })
                      setPaymentErrors({ ...paymentErrors, cvv: '' })
                    }}
                    placeholder="123"
                    maxLength={3}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-black"
                  />
                  {paymentErrors.cvv && (
                    <p className="text-red-600 text-sm mt-1">{paymentErrors.cvv}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={handlePaymentSave}
                disabled={!isPaymentValid()}
                className="flex-1 bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setShowPaymentModal(false)
                  setPaymentData({ cardNumber: '', expiryDate: '', cvv: '' })
                  setPaymentErrors({})
                }}
                className="flex-1 bg-gray-200 text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-2xl font-bold mb-4">Delete Account</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to delete your account? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button
                onClick={handleDeleteAccount}
                className="flex-1 bg-red-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-red-700 transition"
              >
                Yes
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 bg-gray-200 text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-300 transition"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyAccountPage
