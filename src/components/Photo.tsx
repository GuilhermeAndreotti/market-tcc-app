import { useState } from 'react';
import { photoUrl } from '../lib/photos';
import { CarMark } from './Logo';

/** Foto do veículo; sem foto, ou se ela não abrir, mostra a marca. */
export function Photo({
  image,
  alt = '',
  className = '',
}: {
  image?: string;
  alt?: string;
  className?: string;
}) {
  const [broken, setBroken] = useState<string>();
  if (!image || broken === image) {
    return (
      <div className={`photo photo--empty ${className}`}>
        <CarMark lights="#e4e9e5" />
      </div>
    );
  }
  return (
    <img
      className={`photo ${className}`}
      src={photoUrl(image)}
      alt={alt}
      loading="lazy"
      onError={() => setBroken(image)}
    />
  );
}
