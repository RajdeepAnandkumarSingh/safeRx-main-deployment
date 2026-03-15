import React, { useEffect, useRef, useState } from 'react';

const FRAME_COUNT = 157; 

const ScrollSequence = ({ onFrameChange }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [images, setImages] = useState([]);
  const [imagesLoaded, setImagesLoaded] = useState(0);

  useEffect(() => {
    const loadedImages = [];
    let loadedCount = 0;

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();

      const frameNum = i.toString().padStart(3, '0');
      img.src = `/images/sequence/ezgif-frame-${frameNum}.jpg`;

      img.onload = () => {
        loadedCount++;
        setImagesLoaded(loadedCount);
      };

      loadedImages.push(img);
    }
    setImages(loadedImages);
  }, []);

  useEffect(() => {
    if (imagesLoaded < 1) return; 

    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');

    const render = (frameIndex) => {
      if (!images[frameIndex] || !images[frameIndex].complete) return;

      const img = images[frameIndex];

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
      const x = (canvas.width / 2) - (img.width / 2) * scale;
      const y = (canvas.height / 2) - (img.height / 2) * scale;

      context.drawImage(img, x, y, img.width * scale, img.height * scale);
    };

    render(0);

    const handleScroll = () => {
      if (!containerRef.current) return;

      const html = document.documentElement;
      const scrollTop = html.scrollTop;

      const containerTop = containerRef.current.offsetTop;
      const containerHeight = containerRef.current.offsetHeight;

      let scrollFraction = 0;
      if (scrollTop >= containerTop) {
        const scrollableDistance = (containerHeight - window.innerHeight) * 0.95;
        scrollFraction = (scrollTop - containerTop) / scrollableDistance;
      }
      scrollFraction = Math.max(0, Math.min(1, scrollFraction));

      const frameIndex = Math.min(
        FRAME_COUNT - 1,
        Math.max(0, Math.floor(scrollFraction * FRAME_COUNT))
      );

      if (onFrameChange) {
        onFrameChange(frameIndex);
      }

      requestAnimationFrame(() => render(frameIndex));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', () => handleScroll(), { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', () => handleScroll());
    };
  }, [images, imagesLoaded, onFrameChange]);

  return (
    <div ref={containerRef} className="relative w-full" style={{ height: '800vh' }}>
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden flex items-center justify-center bg-[#0d0d0d]">

        {}
        {imagesLoaded < FRAME_COUNT * 0.2 && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0d0d0d]/80 backdrop-blur-sm text-white">
            <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4"></div>
            <p className="text-lg font-medium tracking-wide">Initializing Experience...</p>
            <div className="w-48 h-1 bg-gray-700 rounded-full mt-4 overflow-hidden relative">
              <div 
                className="absolute top-0 left-0 h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${(imagesLoaded / FRAME_COUNT) * 100}%` }}
              ></div>
            </div>
          </div>
        )}

        <canvas 
          ref={canvasRef} 
          className="w-full h-full object-cover transition-opacity duration-500"
          style={{ opacity: imagesLoaded > 0 ? 1 : 0 }}
        />

        {}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/80 via-transparent to-black/60 z-0 opacity-80"></div>

      </div>
    </div>
  );
};

export default ScrollSequence;
