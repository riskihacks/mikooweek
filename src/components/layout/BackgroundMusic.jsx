import { useState, useEffect, useRef } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { useSiteSettings } from '../../hooks/useSiteSettings'

const BackgroundMusic = () => {
  const { settings } = useSiteSettings()
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [userInteracted, setUserInteracted] = useState(false)

  const musicUrl = settings.background_music_url
  const musicEnabled = settings.background_music_enabled === 'true'

  useEffect(() => {
    // Detect user interaction untuk autoplay (browser policy)
    const handleInteraction = () => {
      setUserInteracted(true)
      if (audioRef.current && musicEnabled && !isPlaying) {
        audioRef.current.play().catch(() => {})
        setIsPlaying(true)
      }
    }

    document.addEventListener('click', handleInteraction, { once: true })
    document.addEventListener('touchstart', handleInteraction, { once: true })

    return () => {
      document.removeEventListener('click', handleInteraction)
      document.removeEventListener('touchstart', handleInteraction)
    }
  }, [musicEnabled])

  useEffect(() => {
    if (!audioRef.current || !musicUrl || !musicEnabled) return

    // Reset audio element jika URL berubah
    audioRef.current.load()

    if (userInteracted) {
      audioRef.current.play().catch((err) => {
        console.error('Autoplay failed:', err)
      })
      setIsPlaying(true)
    }
  }, [musicUrl, musicEnabled, userInteracted])

  const togglePlay = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      // Set volume saat play
      audioRef.current.volume = 0.3
      audioRef.current.play().catch((err) => {
        console.error('Play failed:', err)
      })
      setIsPlaying(true)
    }
  }

  if (!musicUrl || !musicEnabled) return null

  return (
    <>
      <audio
        ref={audioRef}
        src={musicUrl}
        loop
        preload="auto"
        crossOrigin="anonymous"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={(e) => console.error('Audio error:', e)}
      />

      {/* Floating Music Control */}
      <button
        onClick={togglePlay}
        className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-primary-600 hover:bg-primary-700 text-white shadow-lg transition-all duration-300 hover:scale-110 group"
        aria-label={isPlaying ? 'Pause music' : 'Play music'}
        title={isPlaying ? 'Pause music' : 'Play music'}
      >
        {isPlaying ? (
          <Volume2 className="w-6 h-6" />
        ) : (
          <VolumeX className="w-6 h-6" />
        )}
        
        {/* Tooltip */}
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {isPlaying ? 'Pause' : 'Play'} Music
        </span>
      </button>
    </>
  )
}

export default BackgroundMusic
