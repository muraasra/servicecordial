import React, { useState } from 'react';
import { resolveImage } from '../lib/media';

/**
 * Image responsive : <picture> AVIF → WebP → JPEG, srcset + sizes,
 * lazy loading natif par défaut et placeholder flou (LQIP) pendant le chargement.
 */
export default function Picture({
  image,
  alt = '',
  sizes = '100vw',
  className = '',
  imgClassName = '',
  style,
  imgStyle,
  priority = false,
  placeholder = true,
  ...rest
}) {
  const data = resolveImage(image);
  const [loaded, setLoaded] = useState(false);
  if (!data) return null;

  const showLqip = placeholder && data.lqip && !loaded;

  return (
    <picture
      className={className}
      style={{
        ...style,
        ...(showLqip ? { backgroundImage: `url("${data.lqip}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : null),
      }}
    >
      {data.sources.map((s) => (
        <source key={s.type} type={s.type} srcSet={s.srcSet} sizes={sizes} />
      ))}
      <img
        src={data.src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        className={`${imgClassName} transition-opacity duration-500`}
        style={{ opacity: showLqip ? 0 : 1, ...imgStyle }}
        {...rest}
      />
    </picture>
  );
}
