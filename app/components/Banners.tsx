import React, {useState, useEffect} from 'react';
import {useLoaderData} from 'react-router';

type BannersProps = {
  collectionHandles: string[];
};

const Banners: React.FC<BannersProps> = ({collectionHandles}) => {
  const loaderData = useLoaderData() as any;
  const allCollections = loaderData?.collections || [];
  const [images, setImages] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (allCollections.length) {
      const mapped = collectionHandles
        .map((handle: string) => {
          const found = allCollections.find((c: any) => c.handle === handle);
          return found?.image?.url || null;
        })
        .filter(Boolean) as string[];
      setImages(mapped);
    }
  }, [allCollections, collectionHandles]);

  // Auto-slide
  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images]);

  // Touch and drag state
  const [dragStartX, setDragStartX] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    setDragStartX(e.touches[0].clientX);
    setDragging(false);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartX === null) return;
    const diff = e.touches[0].clientX - dragStartX;
    if (Math.abs(diff) > 50) {
      setDragging(true);
      if (diff > 0) {
        setCurrent((prev) => (prev - 1 + images.length) % images.length);
      } else {
        setCurrent((prev) => (prev + 1) % images.length);
      }
      setDragStartX(null);
    }
  };
  const handleTouchEnd = () => {
    setDragStartX(null);
    setDragging(false);
  };

  // Mouse drag events
  const [mouseStartX, setMouseStartX] = useState<number | null>(null);
  const handleMouseDown = (e: React.MouseEvent) => {
    setMouseStartX(e.clientX);
    setDragging(false);
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (mouseStartX === null) return;
    const diff = e.clientX - mouseStartX;
    if (Math.abs(diff) > 50) {
      setDragging(true);
      if (diff > 0) {
        setCurrent((prev) => (prev - 1 + images.length) % images.length);
      } else {
        setCurrent((prev) => (prev + 1) % images.length);
      }
      setMouseStartX(null);
    }
  };
  const handleMouseUp = () => {
    setMouseStartX(null);
    setDragging(false);
  };

  if (images.length === 0) return null;

  return (
    <div
      className="banner-slideshow px-8 sm:px-6 md:px-20 lg:px-40 w-full flex flex-col items-center select-none overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={mouseStartX !== null ? handleMouseMove : undefined}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{cursor: dragging ? 'grabbing' : 'grab'}}
    >
      <div
        className="relative w-full h-[16rem] sm:h-[24rem] md:h-[32rem] lg:h-[40rem] rounded-2xl overflow-hidden"
        style={{
          overflow: 'hidden',
        }}
      >
        <div
          className="flex transition-transform duration-500 ease-in-out h-full"
          style={{
            width: `${images.length * 100}%`,
            transform: `translateX(-${current * (100 / images.length)}%)`,
          }}
        >
          {images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`Banner ${idx + 1}`}
              className="w-full h-[16rem] sm:h-[24rem] md:h-[32rem] lg:h-[40rem] object-cover rounded-2xl flex-shrink-0"
              draggable={false}
              style={{width: `${100 / images.length}%`}}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-center mt-2 space-x-2">
        {images.map((_, idx) => (
          <span
            key={idx}
            className={`inline-block w-2 h-2 rounded-full transition-colors duration-300 ${idx === current ? 'bg-gray-800' : 'bg-gray-300'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default Banners;
