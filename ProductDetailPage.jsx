import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { getProductById, productsData } from '../data/mockData'

const ProductDetailPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const productId = searchParams.get('productId')
  const colorParam = searchParams.get('color')
  
  const [product, setProduct] = useState(null)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [mainImageIndex, setMainImageIndex] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('') // 'favorites' or 'cart'
  const [userReview, setUserReview] = useState(null)

  useEffect(() => {
    if (productId) {
      const foundProduct = getProductById(productId)
      setProduct(foundProduct)
      
      if (foundProduct) {
        // Set initial color from URL or first color
        const initialColor = colorParam || foundProduct.colors[0].name
        setSelectedColor(initialColor)

        // BACKEND: Get product reviews. Expected endpoint: GET /api/reviews?productId=...
        const storedReviews = JSON.parse(localStorage.getItem('productReviews') || '{}')
        if (storedReviews[foundProduct.id]) {
          setUserReview(storedReviews[foundProduct.id])
        }
      }
    }
  }, [productId, colorParam])

  if (!product) {
    return (
      <div className="pt-32 pb-16 text-center">
        <p className="text-gray-500">Product not found</p>
      </div>
    )
  }

  const currentColorImages = product.colors.find(c => c.name === selectedColor) || product.colors[0]
  const mainImage = currentColorImages.image

  const handleColorChange = (colorName) => {
    setSelectedColor(colorName)
    // Update URL
    navigate(`/pdp?productId=${productId}&color=${colorName}`, { replace: true })
  }

  const handleAddToFavorites = () => {
    // BACKEND: Add to favorites. Expected endpoint: POST /api/favorites
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
    if (!favorites.includes(product.id)) {
      favorites.push(product.id)
      localStorage.setItem('favorites', JSON.stringify(favorites))
      window.dispatchEvent(new Event('favoritesUpdated'))
    }
    setModalType('favorites')
    setShowModal(true)
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }
    
    // BACKEND: Add to cart. Expected endpoint: POST /api/cart
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const cartItem = {
      productId: product.id,
      size: selectedSize,
      color: selectedColor,
      quantity: 1
    }
    cart.push(cartItem)
    localStorage.setItem('cart', JSON.stringify(cart))
    window.dispatchEvent(new Event('cartUpdated'))
    
    setModalType('cart')
    setShowModal(true)
  }

  // Get similar products (same category/subcategory, different product)
  const similarProducts = productsData
    .filter(p => p.category === product.category && 
                  p.subcategory === product.subcategory && 
                  p.id !== product.id)
    .slice(0, 5)

  return (
    <div className="pt-32 pb-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-12 mb-16">
          {/* Left Side: Image Gallery */}
          <div>
            {/* Main Image */}
            <div className="mb-4">
              <img
                src={mainImage}
                alt={product.name}
                className="w-full h-[600px] object-cover rounded-lg"
              />
            </div>
            
            {/* Thumbnail Images */}
            <div className="flex gap-4">
              {product.colors.map((color, index) => (
                <button
                  key={color.name}
                  onClick={() => {
                    handleColorChange(color.name)
                    setMainImageIndex(index)
                  }}
                  onMouseEnter={() => {
                    handleColorChange(color.name)
                    setMainImageIndex(index)
                  }}
                  className={`w-24 h-24 rounded-lg overflow-hidden border-2 ${
                    selectedColor === color.name ? 'border-black' : 'border-gray-300'
                  }`}
                >
                  <img
                    src={color.image}
                    alt={`${product.name} ${color.name}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right Side: Product Information */}
          <div>
            <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
            <p className="text-gray-600 text-lg mb-4 capitalize">{product.subcategory}</p>
            <p className="text-3xl font-bold mb-6">${product.price}</p>

            {/* Color Selector */}
            <div className="mb-6">
              <h3 className="font-semibold mb-2">Color: {selectedColor}</h3>
              <div className="flex gap-2">
                {product.colors.map((color) => {
                  const colorClasses = {
                    'black': 'bg-black',
                    'white': 'bg-white border border-gray-300',
                    'red': 'bg-red-500',
                    'blue': 'bg-blue-500',
                    'pink': 'bg-pink-500',
                    'brown': 'bg-amber-800'
                  }
                  return (
                    <button
                      key={color.name}
                      onClick={() => handleColorChange(color.name)}
                      className={`w-12 h-12 rounded border-2 ${
                        selectedColor === color.name ? 'border-black' : 'border-gray-300'
                      } ${colorClasses[color.name] || 'bg-gray-400'}`}
                      title={color.name}
                    />
                  )
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mb-6">
              <h3 className="font-semibold mb-2">Size</h3>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 border-2 rounded ${
                      selectedSize === size
                        ? 'border-black bg-black text-white'
                        : 'border-gray-300 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={handleAddToFavorites}
                className="flex-1 bg-gray-200 text-black px-6 py-3 rounded font-semibold hover:bg-gray-300 transition"
              >
                Add to Favorites
              </button>
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-black text-white px-6 py-3 rounded font-semibold hover:bg-gray-800 transition"
              >
                Add to Cart
              </button>
            </div>

            {/* Product Description */}
            <div className="mb-8">
              <h3 className="font-semibold text-lg mb-2">Description</h3>
              <p className="text-gray-600">{product.description}</p>
            </div>

            {/* Reviews */}
            <div>
              <h3 className="font-semibold text-lg mb-4">Reviews</h3>
              {product.reviews && product.reviews.length > 0 ? (
                <div className="space-y-4">
                  {product.reviews.map((review) => (
                    <div key={review.id} className="border-b pb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold">{review.user}</span>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={i < review.rating ? 'text-yellow-400' : 'text-gray-300'}>
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600">{review.comment}</p>
                    </div>
                  ))}

                  {userReview && (
                    <div className="border-b pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">You</span>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={i < userReview.rating ? 'text-yellow-400' : 'text-gray-300'}>
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      {userReview.title && (
                        <p className="font-semibold text-sm">{userReview.title}</p>
                      )}
                      <p className="text-gray-600 text-sm">{userReview.text}</p>
                    </div>
                  )}
                </div>
              ) : userReview ? (
                <div className="space-y-4">
                  <div className="border-b pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">You</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={i < userReview.rating ? 'text-yellow-400' : 'text-gray-300'}>
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                    {userReview.title && (
                      <p className="font-semibold text-sm">{userReview.title}</p>
                    )}
                    <p className="text-gray-600 text-sm">{userReview.text}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">No reviews yet</p>
              )}
            </div>
          </div>
        </div>

        {/* You May Also Like Section */}
        {similarProducts.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
            <div className="overflow-x-auto">
              <div className="flex gap-6 pb-4" style={{ width: 'max-content' }}>
                {similarProducts.map((similarProduct) => {
                  const firstColor = similarProduct.colors[0]
                  return (
                    <Link
                      key={similarProduct.id}
                      to={`/pdp?productId=${similarProduct.id}`}
                      className="flex-shrink-0 w-64 group"
                    >
                      <div className="w-64 h-64 overflow-hidden rounded-lg mb-2">
                        <img
                          src={firstColor.image}
                          alt={similarProduct.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                      <h3 className="font-semibold">{similarProduct.name}</h3>
                      <p className="text-gray-600 text-sm capitalize">{similarProduct.subcategory}</p>
                      <p className="font-bold">${similarProduct.price}</p>
                    </Link>
                  )
                })}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-4">
              {modalType === 'favorites' ? 'Added to Favorites!' : 'Added to Cart!'}
            </h2>
            <div className="flex items-center gap-4 mb-6">
              <img
                src={mainImage}
                alt={product.name}
                className="w-24 h-24 object-cover rounded"
              />
              <div>
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-gray-600 text-sm capitalize">{product.subcategory}</p>
                <p className="font-bold">${product.price}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowModal(false)
                  navigate(modalType === 'favorites' ? '/favorites' : '/cart')
                }}
                className="flex-1 bg-black text-white px-6 py-3 rounded font-semibold hover:bg-gray-800 transition"
              >
                View {modalType === 'favorites' ? 'Favorites' : 'Cart'}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-200 text-black px-6 py-3 rounded font-semibold hover:bg-gray-300 transition"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductDetailPage

