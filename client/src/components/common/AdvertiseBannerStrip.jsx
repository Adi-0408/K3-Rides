import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdvertiseBanners } from '../../hooks/useAdvertiseBanners';
import { isValidImageSrc } from '../../services/admin/utils';

/**
 * Displays active advertise banner image(s) for `'customer'` or `'driver'` audiences.
 * Renders only the banner image without any title or description text.
 */
const AdvertiseBannerStrip = ({ audience, className = '' }) => {
  const { banners } = useAdvertiseBanners({ audience, activeOnly: true });
  const [failedUrls, setFailedUrls] = useState({});
  const validBanners = banners.filter(
    (b) => isValidImageSrc(b.imageUrl) && !failedUrls[b.imageUrl]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= validBanners.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, validBanners.length]);

  useEffect(() => {
    if (paused || validBanners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % validBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, validBanners.length]);

  if (validBanners.length === 0) {
    return null;
  }

  const currentBanner = validBanners[activeIndex % validBanners.length];
  const hasMultiple = validBanners.length > 1;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`group relative w-full max-w-[1024px] mx-auto aspect-[1024/500] overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white shadow-sm ${className}`}
    >
      <img
        src={currentBanner.imageUrl}
        alt="Advertise Banner"
        onError={() =>
          setFailedUrls((prev) => ({ ...prev, [currentBanner.imageUrl]: true }))
        }
        className="w-full h-full object-contain mx-auto block select-none"
      />

      {hasMultiple && (
        <>
          <button
            type="button"
            aria-label="Previous banner"
            onClick={() =>
              setActiveIndex((prev) => (prev - 1 + validBanners.length) % validBanners.length)
            }
            className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            aria-label="Next banner"
            onClick={() => setActiveIndex((prev) => (prev + 1) % validBanners.length)}
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-xs">
            {validBanners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Show banner ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex % validBanners.length
                    ? 'w-5 bg-white'
                    : 'w-1.5 bg-white/55 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AdvertiseBannerStrip;
