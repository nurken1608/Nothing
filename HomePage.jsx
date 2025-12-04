import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { bannerData, spotlightProducts } from '../data/mockData'

const HomePage = () => {
  const [currentSlide, setCurrentSlide] = useState(0)
  
  // Hero slider content (2 images and 2 videos)
  const heroSlides = [
    {
      type: 'image',
      src: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&h=700&fit=crop',
      alt: 'Hero Image 1'
    },
    {
      type: 'video',
      src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      alt: 'Hero Video 1'
    },
    {
      type: 'image',
      src: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1200&h=700&fit=crop',
      alt: 'Hero Image 2'
    },
    {
      type: 'video',
      src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      alt: 'Hero Video 2'
    }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="pt-24">
      {/* Section 1: Hero Slider */}
      <section className="relative h-[700px] w-full overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {slide.type === 'image' ? (
              <img
                src={slide.src}
                alt={slide.alt}
                className="w-full h-full object-cover"
              />
            ) : (
              <video
                src={slide.src}
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback if video fails to load
                  e.target.style.display = 'none'
                }}
              />
            )}
          </div>
        ))}
        
        {/* Navigation Dots */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide ? 'bg-white' : 'bg-gray-400'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Section 2: Double Banner */}
      <section className="flex w-full">
        {bannerData.map((banner) => (
          <div
            key={banner.id}
            className="relative w-1/2 h-[700px] overflow-hidden group"
          >
            <img
              src={banner.image}
              alt={banner.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black bg-opacity-30 flex flex-col items-start justify-end p-10">
              <h2 className="text-4xl font-bold text-white mb-4">{banner.title}</h2>
              <Link
                to="/plp"
                className="bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-gray-200 transition"
              >
                {banner.buttonText}
              </Link>
            </div>
          </div>
        ))}
      </section>

      {/* Section 3: Spotlight */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4">SPOTLIGHT</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Classic silhouettes and cutting-edge innovation to build your game from the ground up.
          </p>
          
          {/* Product Grid */}
          <div className="flex justify-center gap-6 flex-wrap">
            {spotlightProducts.map((product) => (
              <Link
                key={product.id}
                to={`/pdp?productId=${product.id}`}
                className="group"
              >
                <div className="w-64 h-64 overflow-hidden rounded-lg mb-2">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <h3 className="text-center font-semibold">{product.name}</h3>
                <p className="text-center text-gray-600">${product.price}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage

