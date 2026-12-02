import { useEffect, useState } from 'react';
import { imgUrl } from '../api.js';

const FALLBACK = '/images/placeholder.svg';

// Shows /images/<name>. If the file doesn't exist yet, shows the green X placeholder.
export default function ProductImage({ name, alt = '', className }) {
  const [src, setSrc] = useState(imgUrl(name));
  useEffect(() => {
    setSrc(imgUrl(name));
  }, [name]);

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => src !== FALLBACK && setSrc(FALLBACK)}
    />
  );
}
