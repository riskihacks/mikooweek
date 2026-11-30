import { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Package } from 'lucide-react'
import { apiService } from '../../services/api'
import { Badge } from '../common'
import { formatDateShort } from '../../utils/helpers'
import { lazy, Suspense } from 'react'

// Lazy load images
const LazyImage = ({ src, alt, ...props }) => {
  const [imageSrc, setImageSrc] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const imgRef = useRef()

  useEffect(() => {
    let observer
    if (imgRef.current) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setImageSrc(src)
            observer.disconnect()
          }
        },
        { threshold: 0.01 }
      )
      observer.observe(imgRef.current)
    }
    return () => observer?.disconnect()
  }, [src])

  return (
    <div ref={imgRef} {...props}>
      {imageSrc && (
        <img
          src={imageSrc}
          alt={alt}
          onLoad={() => setIsLoading(false)}
          className={`transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
        />
      )}
    </div>
  )
}

const OrderCarousel = () => {
  const [orders, setOrders] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const carouselRef = useRef(null)
  const autoPlayRef = useRef(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  useEffect(() => {
    if (isAutoPlaying && orders.length > 0) {
      autoPlayRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % orders.length)
      }, 5000) // Auto slide every 5 seconds
    }

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current)
      }
    }
  }, [isAutoPlaying, orders.length])

  const fetchOrders = async () => {
    try {
      const res = await apiService.getRecentOrders(10)
      if (res.data.success) {
        // Filter only active orders
        const activeOrders = (res.data.orders || []).filter(
          (o) => o.order_status !== 'DIBATALKAN'
        )
        setOrders(activeOrders)
      }
    } catch (error) {
      console.error('Error fetching orders for carousel:', error)
    }
  }

  const goToPrevious = () => {
    setIsAutoPlaying(false)
    setCurrentIndex((prev) => (prev === 0 ? orders.length - 1 : prev - 1))
  }

  const goToNext = () => {
    setIsAutoPlaying(false)
    setCurrentIndex((prev) => (prev + 1) % orders.length)
  }

  const goToSlide = (index) => {
    setIsAutoPlaying(false)
    setCurrentIndex(index)
  }

  const handleDragStart = (e) => {
    e.preventDefault()
    const startX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX
    const handleMove = (moveEvent) => {
      const currentX = moveEvent.type === 'touchmove' ? moveEvent.touches[0].clientX : moveEvent.clientX
      const diff = startX - currentX
      
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          goToNext()
        } else {
          goToPrevious()
        }
        cleanup()
      }
    }

    const cleanup = () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('touchmove', handleMove)
      document.removeEventListener('mouseup', cleanup)
      document.removeEventListener('touchend', cleanup)
    }

    document.addEventListener('mousemove', handleMove)
    document.addEventListener('touchmove', handleMove)
    document.addEventListener('mouseup', cleanup)
    document.addEventListener('touchend', cleanup)
  }

  if (orders.length === 0) return null

  const visibleOrders = orders.slice(currentIndex, currentIndex + 3).concat(
    orders.slice(0, Math.max(0, (currentIndex + 3) - orders.length))
  )

  return (
    <section className="py-16 bg-white dark:bg-[#0e172a] border-y border-gray-200 dark:border-white/10">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold flex items-center gap-3">
              <Package className="w-8 h-8" />
              Pesanan Terbaru
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Lihat pesanan yang sedang dikerjakan
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={goToPrevious}
              className="p-2 rounded-xl bg-gray-100 dark:bg-white/10 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={goToNext}
              className="p-2 rounded-xl bg-gray-100 dark:bg-white/10 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
              aria-label="Next slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="relative overflow-hidden"
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          style={{ cursor: 'grab' }}
        >
          <div
            className="flex gap-4 transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${currentIndex * (100 / 3)}%)`
            }}
          >
            {orders.map((order, idx) => (
              <div
                key={order.order_id}
                className="min-w-[calc(33.333%-0.67rem)] flex-shrink-0"
                style={{ scrollSnapAlign: 'start' }}
              >
                <div className="rounded-2xl bg-[#f4f7fb] dark:bg-[#111a2e] border border-gray-200 dark:border-white/10 p-5 space-y-3 hover:border-primary-500 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        USER ID
                      </p>
                      <p className="font-display text-2xl font-extrabold tracking-wide truncate">
                        {order.user_id}
                      </p>
                    </div>
                    <Badge variant={order.order_status} size="sm">
                      {order.order_status}
                    </Badge>
                  </div>

                  <div>
                    <p className="font-bold text-lg truncate">{order.service}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {order.customer_name}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      {formatDateShort(order.created_at)}
                    </span>
                    <Badge variant={order.payment_status} size="sm">
                      {order.payment_status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dots indicator */}
        <div className="flex justify-center gap-2 mt-6">
          {orders.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goToSlide(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === currentIndex
                  ? 'w-8 bg-primary-600'
                  : 'w-2 bg-gray-300 dark:bg-white/20'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default OrderCarousel
