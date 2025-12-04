import React, { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { filterProducts, sortProducts, productsData } from '../data/mockData'

const ProductListingPage = () => {
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    colors: [],
    sizes: [],
    brands: []
  })
  const [sortBy, setSortBy] = useState('')
  const [hoveredProduct, setHoveredProduct] = useState(null)
  const [hoveredColor, setHoveredColor] = useState({})

  useEffect(() => {
    // Parse URL parameters
    const category = searchParams.get('category')
    const subcategory = searchParams.get('subcategory')
    const search = searchParams.get('search')

    // Apply filters
    let filtered = filterProducts({
      category,
      subcategory,
      search,
      minPrice: filters.minPrice ? parseFloat(filters.minPrice) : undefined,
      maxPrice: filters.maxPrice ? parseFloat(filters.maxPrice) : undefined,
      colors: filters.colors,
      sizes: filters.sizes,
      brands: filters.brands
    })

    // Apply sorting
    if (sortBy) {
      filtered = sortProducts(filtered, sortBy)
    }

    setProducts(filtered)
  }, [searchParams, filters, sortBy])

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => {
      if (filterType === 'colors' || filterType === 'sizes' || filterType === 'brands') {
        const current = prev[filterType]
        const updated = current.includes(value)
          ? current.filter(item => item !== value)
          : [...current, value]
        return { ...prev, [filterType]: updated }
      } else {
        return { ...prev, [filterType]: value }
      }
    })
  }

  // Get unique values for filters
  const allColors = [...new Set(productsData.flatMap(p => p.colors.map(c => c.name)))]
  const allSizes = [...new Set(productsData.flatMap(p => p.sizes))].sort((a, b) => a - b)
  const allBrands = [...new Set(productsData.map(p => p.brand))]

  return (
    <div className="pt-32 pb-16">
      <div className="container mx-auto px-4">
        <div className="flex gap-8">
          {/* Left Column: Filters */}
          <aside className="w-64 flex-shrink-0">
            <div className="bg-gray-50 p-6 rounded-lg space-y-6">
              <h2 className="text-xl font-bold mb-4">Filters</h2>

              {/* Price Filter */}
              <div>
                <h3 className="font-semibold mb-2">Price</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                  />
                </div>
              </div>

              {/* Sort */}
              <div>
                <h3 className="font-semibold mb-2">Sort</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                >
                  <option value="">Default</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>

              {/* Color Filter */}
              <div>
                <h3 className="font-semibold mb-2">Color</h3>
                <div className="space-y-2">
                  {allColors.map(color => (
                    <label key={color} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={filters.colors.includes(color)}
                        onChange={() => handleFilterChange('colors', color)}
                        className="rounded"
                      />
                      <span className="text-sm capitalize">{color}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Size Filter */}
              <div>
                <h3 className="font-semibold mb-2">Size</h3>
                <div className="space-y-2">
                  {allSizes.map(size => (
                    <label key={size} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={filters.sizes.includes(size)}
                        onChange={() => handleFilterChange('sizes', size)}
                        className="rounded"
                      />
                      <span className="text-sm">{size}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Brand Filter */}
              <div>
                <h3 className="font-semibold mb-2">Brand</h3>
                <div className="space-y-2">
                  {allBrands.map(brand => (
                    <label key={brand} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={filters.brands.includes(brand)}
                        onChange={() => handleFilterChange('brands', brand)}
                        className="rounded"
                      />
                      <span className="text-sm">{brand}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Right Column: Product Grid */}
          <div className="flex-grow">
            <div className="mb-4">
              <p className="text-gray-600">
                {products.length} {products.length === 1 ? 'product' : 'products'} found
              </p>
            </div>
            
            {/* BACKEND: Get products by category/subcategory. Expected endpoint: /api/products?category=...&subcategory=... */}
            <div className="grid grid-cols-3 gap-6">
              {products.map((product) => {
                const hoveredColorName = hoveredColor[product.id] || product.colors[0].name
                const hoveredColorData = product.colors.find(c => c.name === hoveredColorName) || product.colors[0]
                
                return (
                  <Link
                    key={product.id}
                    to={`/pdp?productId=${product.id}`}
                    className="group"
                    onMouseEnter={() => setHoveredProduct(product.id)}
                    onMouseLeave={() => setHoveredProduct(null)}
                  >
                    <div className="mb-4">
                      <div className="relative w-full h-80 overflow-hidden rounded-lg mb-2">
                        <img
                          src={hoveredColorData.image}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                      
                      {/* Color Thumbnails */}
                      <div className="flex gap-2 mb-2">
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
                              onClick={(e) => {
                                e.preventDefault()
                                setHoveredColor({ ...hoveredColor, [product.id]: color.name })
                              }}
                              onMouseEnter={() => setHoveredColor({ ...hoveredColor, [product.id]: color.name })}
                              className={`w-8 h-8 rounded-full border-2 ${
                                hoveredColorName === color.name ? 'border-black' : 'border-gray-300'
                              } ${colorClasses[color.name] || 'bg-gray-400'}`}
                              title={color.name}
                            />
                          )
                        })}
                      </div>
                      
                      <h3 className="font-semibold">{product.name}</h3>
                      <p className="text-gray-600 text-sm capitalize">{product.subcategory}</p>
                      <p className="font-bold">${product.price}</p>
                    </div>
                  </Link>
                )
              })}
            </div>

            {products.length === 0 && (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">No products found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductListingPage

