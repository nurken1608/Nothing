import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProductById } from '../data/mockData'

const FavoritesPage = () => {
  const [favoriteProducts, setFavoriteProducts] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    // BACKEND: Get user favorites. Expected endpoint: GET /api/favorites
    const favoriteIds = JSON.parse(localStorage.getItem('favorites') || '[]')
    const products = favoriteIds.map(id => getProductById(id)).filter(Boolean)
    setFavoriteProducts(products)
  }, [])

  const handleRemoveFromFavorites = (productId) => {
    // BACKEND: Remove from favorites. Expected endpoint: DELETE /api/favorites/:id
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
    const updated = favorites.filter(id => id !== productId)
    localStorage.setItem('favorites', JSON.stringify(updated))
    setFavoriteProducts(favoriteProducts.filter(p => p.id !== productId))
    window.dispatchEvent(new Event('favoritesUpdated'))
  }

  const handleAddToCart = (product) => {
    // BACKEND: Add to cart. Expected endpoint: POST /api/cart
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const cartItem = {
      productId: product.id,
      size: product.sizes[0], // Default to first size
      color: product.colors[0].name,
      quantity: 1
    }
    cart.push(cartItem)
    localStorage.setItem('cart', JSON.stringify(cart))
    window.dispatchEvent(new Event('cartUpdated'))
    alert('Added to cart!')
  }

  if (favoriteProducts.length === 0) {
    return (
      <div className="pt-32 pb-16">
        <div className="container mx-auto px-4 text-center py-16">
          <h2 className="text-3xl font-bold mb-4">Your Favorites</h2>
          <p className="text-gray-600 mb-8">Your favorites list is empty</p>
          <Link
            to="/plp"
            className="bg-black text-white px-8 py-3 rounded font-semibold hover:bg-gray-800 transition inline-block"
          >
            Browse Products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-32 pb-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold mb-8">Your Favorites</h2>
        
        <div className="grid grid-cols-4 gap-6">
          {favoriteProducts.map((product) => {
            const firstColor = product.colors[0]
            return (
              <div key={product.id} className="group relative">
                <Link to={`/pdp?productId=${product.id}`}>
                  <div className="w-full h-80 overflow-hidden rounded-lg mb-2">
                    <img
                      src={firstColor.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <h3 className="font-semibold">{product.name}</h3>
                  <p className="text-gray-600 text-sm capitalize">{product.subcategory}</p>
                  <p className="font-bold">${product.price}</p>
                </Link>
                
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="flex-1 bg-black text-white px-4 py-2 rounded text-sm font-semibold hover:bg-gray-800 transition"
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={() => handleRemoveFromFavorites(product.id)}
                    className="bg-gray-200 text-black px-4 py-2 rounded text-sm font-semibold hover:bg-gray-300 transition"
                    title="Remove from favorites"
                  >
                    <i className="fas fa-heart-broken"></i>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default FavoritesPage

