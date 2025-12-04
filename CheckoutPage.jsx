import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProductById } from '../data/mockData'

const shippingOptions = {
  free: {
    id: 'free',
    label: 'Free Shipping',
    price: 0,
    eta: 'Arrives by Mon, Dec 8',
    description: ''
  },
  expedited: {
    id: 'expedited',
    label: 'Expedited delivery',
    price: 15,
    eta: 'Arrives by Mon, Dec 5',
    description: 'It arrives faster'
  },
  express: {
    id: 'express',
    label: 'Express delivery',
    price: 25,
    eta: 'Arrives by Mon, Dec 2',
    description: 'Arrives as quickly as possible'
  }
}



const CheckoutPage = () => {
  const navigate = useNavigate()

  const [step, setStep] = useState(1) // 1: Delivery, 2: Payment, 3: Review
  const [deliveryType, setDeliveryType] = useState('') // 'home' | 'kazpost'
  const [selectedShippingSpeed, setSelectedShippingSpeed] = useState('')
  const [cartItems, setCartItems] = useState([])
  const [promoCode, setPromoCode] = useState('')
  const [promoValue, setPromoValue] = useState(0)

  const [addressData, setAddressData] = useState({
    firstName: '',
    lastName: '',
    region: '',
    city: '',
    street: '',
    house: '',
    apartment: '',
    email: '',
    phone: '',
    postalCode: ''
  })
  const [hasSavedAddress, setHasSavedAddress] = useState(false)
  const [isEditingAddress, setIsEditingAddress] = useState(false)
  const [addingNewAddress, setAddingNewAddress] = useState(false)

  const [cardNumber, setCardNumber] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [cvv, setCvv] = useState('')
  const [saveCard, setSaveCard] = useState(false)
  const [showPromoInput, setShowPromoInput] = useState(false)
  const [showCvvInfo, setShowCvvInfo] = useState(false)

  useEffect(() => {
    // BACKEND: Get cart items. Expected endpoint: GET /api/cart
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const itemsWithProducts = cart.map(item => ({
      ...item,
      product: getProductById(item.productId)
    })).filter(item => item.product)
    setCartItems(itemsWithProducts)

    // BACKEND: Get user saved address. Expected endpoint: GET /api/user/address
    const authUser = localStorage.getItem('authUser')
    if (authUser) {
      const user = JSON.parse(authUser)
      if (user.address) {
        setAddressData(prev => ({
          ...prev,
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          region: user.address.region || '',
          city: user.address.city || '',
          street: user.address.street || '',
          house: user.address.house || '',
          apartment: user.address.apartment || '',
          email: user.email || '',
          phone: user.phone || '',
          postalCode: user.address.postalCode || ''
        }))
        setHasSavedAddress(true)
      }
    }
  }, [])

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    424.07 // example baseline; BACKEND: this should come from /api/cart/totals
  )

  const currentShippingOption = selectedShippingSpeed
    ? shippingOptions[selectedShippingSpeed]
    : shippingOptions.free

  const shippingCost = currentShippingOption.price
  const total = subtotal + shippingCost - promoValue

  const isAddressValid = () => {
    if (!addressData.firstName || !addressData.lastName) return false
    if (!addressData.city || !addressData.street || !addressData.house) return false
    if (!addressData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addressData.email)) return false
    if (!addressData.phone) return false
    if (deliveryType === 'kazpost') {
      if (!addressData.postalCode || addressData.postalCode.length !== 6) return false
    }
    return true
  }

  const canContinueToPayment = () => {
    return (
      deliveryType &&
      isAddressValid() &&
      !!selectedShippingSpeed
    )
  }

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\D/g, '')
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

  const isPaymentValid = () => {
    const cardDigits = cardNumber.replace(/\s/g, '')
    if (cardDigits.length !== 16) return false
    if (!expiryDate || expiryDate.length !== 5) return false
    if (!cvv || cvv.length !== 3) return false
    return true
  }

  const handleApplyPromo = () => {
    // BACKEND: Apply promo code. Expected endpoint: POST /api/checkout/apply-promo
    // Payload: { code }
    // Response: { amount: number }
    if (promoCode.toLowerCase() === 'save10') {
      setPromoValue(10)
    } else {
      setPromoValue(0)
    }
  }

  const handleGoToReview = () => {
    if (!isPaymentValid()) return
    setStep(3)
  }

  const handleConfirmOrder = () => {
    if (!isPaymentValid()) return

    // BACKEND: Create order. Expected endpoint: POST /api/checkout
    // Payload: { items, deliveryType, address, shippingSpeed, paymentMethod, promoCode }
    // Response: { orderId, status, ... }
    const newOrder = {
      id: Date.now(),
      orderId: `ORD-${Math.floor(Math.random() * 900 + 100)}`,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
      }),
      items: cartItems.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        color: item.color,
        size: item.size,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.colors.find(c => c.name === item.color)?.image || item.product.colors[0].image
      })),
      total: total,
      status: 'In Transit'
    }

    const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]')
    const updatedOrders = [newOrder, ...existingOrders]
    localStorage.setItem('orders', JSON.stringify(updatedOrders))

    // BACKEND: After successful order creation, redirect to My Account → Orders
    navigate('/account?tab=orders')
  }

  const arrivalText = currentShippingOption.eta

  return (
    <div className="pt-32 pb-16 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 max-w-6xl grid grid-cols-3 gap-10">
        {/* LEFT COLUMN: Multi-step form */}
        <div className="col-span-2">
          <h1 className="text-3xl font-bold mb-6">Checkout</h1>

          {/* Progress indicator */}
          <div className="flex items-center mb-8">
            {[1, 2, 3].map((s) => (
              <React.Fragment key={s}>
                <div className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      step >= s ? 'bg-black text-white' : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {s}
                  </div>
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    {s === 1 ? 'Delivery' : s === 2 ? 'Payment' : 'Review'}
                  </span>
                </div>
                {s < 3 && (
                  <div className="flex-1 h-px bg-gray-300 mx-3" />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Step 1: Delivery Options */}
          <section className="mb-6 bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Delivery Options</h2>
              {step > 1 && (
                <span className="text-sm text-gray-500">
                  {deliveryType === 'home' ? 'Home Delivery' : 'Kazpost Office'} •{' '}
                  {currentShippingOption.label}
                </span>
              )}
            </div>

            {step === 1 && (
              <>
                {/* Delivery Type */}
                <div className="mb-6">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="deliveryType"
                        value="home"
                        checked={deliveryType === 'home'}
                        onChange={() => setDeliveryType('home')}
                      />
                      <span>Before home</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="deliveryType"
                        value="kazpost"
                        checked={deliveryType === 'kazpost'}
                        onChange={() => setDeliveryType('kazpost')}
                      />
                      <span>Kazpost Office</span>
                    </label>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="mb-6 border-t pt-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold">Shipping Address</h3>
                    {hasSavedAddress && !addingNewAddress && (
                      <button
                        className="text-xs font-medium text-black-600 underline underline-offset-2 hover:text-gray-500"
                        onClick={() => {
                          setIsEditingAddress(true)
                          setAddingNewAddress(false)
                        }}
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  {!isEditingAddress && !addingNewAddress && hasSavedAddress && (
                    <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-1">
                      <p className="font-semibold">
                        {addressData.firstName} {addressData.lastName}
                      </p>
                      <p>
                        {addressData.street} {addressData.house}
                        {addressData.apartment && `, Apt ${addressData.apartment}`}
                      </p>
                      <p>
                        {addressData.city}
                        {addressData.region && `, ${addressData.region}`}
                      </p>
                      {deliveryType === 'kazpost' && addressData.postalCode && (
                        <p>Postal code: {addressData.postalCode}</p>
                      )}
                      <p>{addressData.email}</p>
                      <p>{addressData.phone}</p>
                    </div>
                  )}

                  {(isEditingAddress || addingNewAddress || !hasSavedAddress) && (
                    <div className="mt-4 border border-gray-300 rounded-lg p-4 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">First Name *</label>
                          <input
                            type="text"
                            value={addressData.firstName}
                            onChange={(e) =>
                              setAddressData({ ...addressData, firstName: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Last Name *</label>
                          <input
                            type="text"
                            value={addressData.lastName}
                            onChange={(e) =>
                              setAddressData({ ...addressData, lastName: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Region</label>
                          <input
                            type="text"
                            value={addressData.region}
                            onChange={(e) =>
                              setAddressData({ ...addressData, region: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">City *</label>
                          <input
                            type="text"
                            value={addressData.city}
                            onChange={(e) =>
                              setAddressData({ ...addressData, city: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Street *</label>
                          <input
                            type="text"
                            value={addressData.street}
                            onChange={(e) =>
                              setAddressData({ ...addressData, street: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">House *</label>
                          <input
                            type="text"
                            value={addressData.house}
                            onChange={(e) =>
                              setAddressData({ ...addressData, house: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Apartment</label>
                          <input
                            type="text"
                            value={addressData.apartment}
                            onChange={(e) =>
                              setAddressData({ ...addressData, apartment: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Email *</label>
                          <input
                            type="email"
                            value={addressData.email}
                            onChange={(e) =>
                              setAddressData({ ...addressData, email: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Phone *</label>
                          <input
                            type="tel"
                            value={addressData.phone}
                            onChange={(e) =>
                              setAddressData({ ...addressData, phone: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      {deliveryType === 'kazpost' && (
                        <div>
                          <label className="block text-xs font-semibold mb-1">Postal code *</label>
                          <input
                            type="text"
                            value={addressData.postalCode}
                            maxLength={6}
                            onChange={(e) =>
                              setAddressData({
                                ...addressData,
                                postalCode: e.target.value.replace(/\D/g, '').substring(0, 6)
                              })
                            }
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex justify-end mt-3 gap-3">
                    <button
                      type="button"
                      className="text-xs font-medium underline underline-offset-2 hover:text-gray-500"
                      onClick={() => {
                        setAddingNewAddress(true)
                        setIsEditingAddress(true)
                      }}
                    >
                      Add new address
                    </button>
                  </div>
                </div>

                {/* Shipping Speed */}
                <div className="border-t pt-4 space-y-3">
                  <h3 className="font-semibold mb-2">Shipping Speed</h3>
                  {Object.values(shippingOptions).map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between border rounded-lg px-4 py-3 cursor-pointer ${
                        selectedShippingSpeed === opt.id ? 'border-black' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shippingSpeed"
                          value={opt.id}
                          checked={selectedShippingSpeed === opt.id}
                          onChange={() => setSelectedShippingSpeed(opt.id)}
                        />
                        <div>
                          <p className="font-semibold">{opt.label}</p>
                          <p className="text-sm text-gray-600">{opt.eta}</p>
                          {opt.description && (
                            <p className="text-xs text-gray-500">{opt.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="font-semibold">
                        {opt.price === 0 ? '$0.00' : `$${opt.price.toFixed(2)}`}
                      </div>
                    </label>
                  ))}
                </div>
              </>
            )}

            {step > 1 && (
              <div className="text-sm text-gray-600 mt-2">
                {addressData.street} {addressData.house}, {addressData.city}{' '}
                {deliveryType === 'kazpost' && addressData.postalCode && `(${addressData.postalCode})`}{' '}
                • {currentShippingOption.label}
              </div>
            )}
          </section>

          {/* Step 2: Payment */}
          <section className="mb-6 bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Payment
              </h2>
              {step < 2 && (
                <span className="text-sm text-gray-400">Complete delivery options first</span>
              )}
            </div>

            {step >= 2 && (
              <>
                {/* Promo Code */}
                <div className="mb-6">
                  <button
                    type="button"
                    className="text-m font-meduim text-black underline underline-offset-4 hover:text-gray-500"
                    onClick={() => setShowPromoInput(!showPromoInput)}
                  >
                    Do you have a promo code?
                  </button>
                  {showPromoInput && (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="Enter promo code"
                        className="flex-1 border border-gray-400 rounded px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="bg-black text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </div>

                {/* Payment Method - only debit card for now */}
                <div className="mb-4">
                  <h3 className="font-semibold mb-2">Payment Method</h3>
                  <div className="flex gap-4 text-sm">
                    <span className="px-4 py-2 rounded-full bg-black text-white">
                      Debit card
                    </span>
                  </div>
                </div>

                {/* Add Card */}
                <div className="mt-4 space-y-4 border border-gray-400 rounded-lg p-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      className="w-full border border-gray-400 rounded px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-semibold mb-1">MM/YY</label>
                      <input
                        type="text"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full border border-gray-400 rounded px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">CVV</label>
                      <input
                        type="text"
                        value={cvv}
                        onChange={(e) =>
                          setCvv(e.target.value.replace(/\D/g, '').substring(0, 3))
                        }
                        placeholder="123"
                        maxLength={3}
                        className="w-full border border-gray-400 rounded px-3 py-2 text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      className="text-xs text-black font-medium underline justify-self-start underline-offset-4 hover:text-gray-500"
                      onClick={() => setShowCvvInfo(true)}
                    >
                      Where is my CVV?
                    </button>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={saveCard}
                      onChange={(e) => setSaveCard(e.target.checked)}
                    />
                    Save credit card for later use
                  </label>
                </div>
              </>
            )}
          </section>

          {/* Step 3: Order Review */}
          <section className="mb-6 bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-xl font-semibold">Order Review</h2>
              {step < 3 && <span className="text-sm text-gray-400">Will be available after payment</span>}
            </div>
            {step === 3 && (
              <div className="space-y-6 text-sm text-gray-700">
                {/* Delivery Summary */}
                <div>
                  <h3 className="font-semibold mb-2">Delivery Summary</h3>
                  <p><span className="font-medium">Delivery type:</span> {deliveryType === 'home' ? 'Home Delivery' : 'Kazpost Office'}</p>
                  <div className="mt-2 space-y-1">
                    <p><span className="font-medium">Name:</span> {addressData.firstName} {addressData.lastName}</p>
                    <p><span className="font-medium">Region:</span> {addressData.region}</p>
                    <p><span className="font-medium">City:</span> {addressData.city}</p>
                    <p><span className="font-medium">Street:</span> {addressData.street}</p>
                    <p><span className="font-medium">House:</span> {addressData.house}</p>
                    <p><span className="font-medium">Apartment:</span> {addressData.apartment || '—'}</p>
                    <p><span className="font-medium">Email:</span> {addressData.email}</p>
                    <p><span className="font-medium">Phone:</span> {addressData.phone}</p>
                    {deliveryType === 'kazpost' && (
                      <p><span className="font-medium">Postal Code:</span> {addressData.postalCode}</p>
                    )}
                  </div>
                  <div className="mt-2">
                    <p><span className="font-medium">Shipping speed:</span> {currentShippingOption.label}</p>
                    <p><span className="font-medium">Estimated arrival:</span> {arrivalText}</p>
                  </div>
                </div>

                {/* Payment Summary */}
                <div>
                  <h3 className="font-semibold mb-2">Payment Summary</h3>
                  <p><span className="font-medium">Payment method:</span> Debit card</p>
                  <p>
                    <span className="font-medium">Card:</span>{' '}
                    {cardNumber
                      ? `•••• •••• •••• ${cardNumber.replace(/\s/g, '').slice(-4)}`
                      : 'Not provided'}
                  </p>
                  {promoValue > 0 && (
                    <p><span className="font-medium">Promo code discount:</span> -${promoValue.toFixed(2)}</p>
                  )}
                </div>

                {/* Reviews Info */}
                <div className="pt-2 border-t">
                  <p className="text-gray-600">
                    After your order is delivered, you will be able to leave reviews for each item in the
                    <span className="font-semibold"> My Account → Orders </span>
                    section.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Bottom button */}
          <div className="mt-4 flex justify-end">
            {step === 1 && (
              <button
                type="button"
                disabled={!canContinueToPayment()}
                onClick={() => setStep(2)}
                className="bg-black text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Continue to Payment
              </button>
            )}
            {step === 2 && (
              <button
                type="button"
                disabled={!isPaymentValid()}
                onClick={handleGoToReview}
                className="bg-black text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Continue to Order Review
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                disabled={!isPaymentValid()}
                onClick={handleConfirmOrder}
                className="bg-black text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Confirm Order
              </button>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: In Your Bag */}
        <div className="col-span-1">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">In Your Bag</h2>
              <button
                type="button"
                className="text-sm text-black font-medium underline underline-offset-2 hover:text-gray-500"
                onClick={() => navigate('/cart')}
              >
                Edit
              </button>
            </div>

            {/* Cost details */}
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>${shippingCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Promocode</span>
                <span>- ${promoValue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t mt-2">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Arrival info */}
            <div className="mb-3">
              <p className="text-sm font-semibold">{arrivalText}</p>
            </div>

            {/* Products list */}
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {cartItems.map((item, index) => {
                const product = item.product
                const colorImage = product.colors.find(c => c.name === item.color) || product.colors[0]
                return (
                  <div key={index} className="flex gap-3 border-b pb-3">
                    <img
                      src={colorImage.image}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-grow text-sm">
                      <div className="flex justify-between">
                        <p className="font-semibold">{product.name}</p>
                        <p className="font-semibold">${product.price}</p>
                      </div>
                      <p className="text-gray-600 capitalize text-xs">{product.subcategory}</p>
                      <p className="text-gray-600 text-xs capitalize">Color: {item.color}</p>
                      <p className="text-gray-600 text-xs">
                        Qty: {item.quantity} | Size: {item.size}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* CVV Info Modal */}
      {showCvvInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Where is my CVV?</h3>
              <button
                type="button"
                className="text-gray-500 hover:text-black text-2xl"
                onClick={() => setShowCvvInfo(false)}
              >
                ×
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              The CVV (Card Verification Value) is a 3-digit number on the back of your card, usually
              next to the signature strip.
            </p>
            <div className="bg-gray-100 rounded-lg h-40 flex items-center justify-center text-gray-500 text-sm">
              {/* BACKEND: Optionally serve an image here explaining CVV location */}
              CVV illustration will be shown here.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CheckoutPage


