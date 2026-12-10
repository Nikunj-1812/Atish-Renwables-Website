import React, { memo, useState } from 'react';
import fallbackLogo from '../assets/logo.webp';

function ImageCard({ src, alt, className = '', style = {} }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`image-card ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        borderRadius: 'inherit',
        background: 'var(--surface-soft)',
        ...style,
      }}
    >
      <img
        src={failed || !src ? fallbackLogo : src}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: failed ? 'contain' : 'cover',
          padding: failed ? '24px' : undefined,
          display: 'block',
          opacity: loaded ? 1 : 0.01,
          transition: 'opacity 0.25s ease',
        }}
      />
    </div>
  );
}

export default memo(ImageCard);
