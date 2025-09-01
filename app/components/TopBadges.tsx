import React, {useRef, useEffect, useState} from 'react';
import {useLoaderData} from 'react-router';

interface TopBadgesProps {
  collectionHandles: string[];
}

interface CollectionBadge {
  handle: string;
  title: string;
  imageUrl: string;
  href: string;
}

export const TopBadges: React.FC<TopBadgesProps> = ({collectionHandles}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [collections, setCollections] = useState<CollectionBadge[]>([]);

  // Get all collections from loader data (assuming they're loaded in parent route)
  const loaderData = useLoaderData() as any;
  // You may need to adjust this depending on your loader structure
  const allCollections = loaderData?.collections || [];

  useEffect(() => {
    // Map handles to collection data
    if (allCollections.length) {
      const mapped = collectionHandles.map((handle: string) => {
        const found = allCollections.find((c: any) => c.handle === handle);
        return found
          ? {
              handle,
              title: found.title,
              imageUrl: found.image?.url || '',
              href: `/collections/${handle}`,
            }
          : null;
      }).filter(Boolean) as CollectionBadge[];
      setCollections(mapped);
    }
  }, [allCollections, collectionHandles]);

  useEffect(() => {
    const checkOverflow = () => {
      if (scrollRef.current) {
        setIsOverflowing(scrollRef.current.scrollWidth > scrollRef.current.clientWidth);
      }
    };
    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [collections]);

  // Enable drag-to-scroll
  const isDown = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    isDown.current = true;
    startX.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeft.current = scrollRef.current.scrollLeft;
  };

  const handleMouseLeave = () => {
    isDown.current = false;
  };

  const handleMouseUp = () => {
    isDown.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDown.current || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5; // scroll speed
    scrollRef.current.scrollLeft = scrollLeft.current - walk;
  };

  return (
    <div className="w-full bg-white border-gray-100 py-5 flex justify-center">
      <div
        ref={scrollRef}
        className="flex flex-nowrap items-center space-x-8 sm:space-x-15 px-4 overflow-x-auto cursor-grab no-scrollbar"
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
      >
        {collections.map((col, idx) => (
          <a
            key={col.handle}
            href={col.href}
            className="inline-block flex-shrink-0 text-center"
            style={{ width: 110 }}
          >
            <img
              src={col.imageUrl}
              alt={col.title}
              className="h-15 sm:h-20 w-15 sm:w-20 object-cover mx-auto rounded"
              loading="lazy"
            />
            <div className="mt-2 text-xs font-medium text-gray-700 w-full">
              {col.title}
            </div>
          </a>
        ))}
      </div>
      {/* Arrow controls for desktop, only visible if overflowing */}
      {isOverflowing && (
        <div className="hidden md:flex justify-end m-5 space-x-6">
          <button
            type="button"
            aria-label="Scroll left"
            className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 transition"
            onClick={() => {
              if (scrollRef.current) {
                scrollRef.current.scrollBy({ left: -200, behavior: 'smooth' });
              }
            }}
          >
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button
            type="button"
            aria-label="Scroll right"
            className="p-2 rounded-full bg-gray-200 hover:bg-gray-300 transition"
            onClick={() => {
              if (scrollRef.current) {
                scrollRef.current.scrollBy({ left: 200, behavior: 'smooth' });
              }
            }}
          >
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default TopBadges;


