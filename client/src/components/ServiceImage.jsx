import { Wrench } from 'lucide-react';
import { useState } from 'react';

export default function ServiceImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-mauve-50 text-stone-900/70 ${className}`}
      >
        <Wrench className="h-8 w-8 mb-2 stroke-[1.5]" />
        <span className="text-xs font-medium px-3 text-center text-stone-600">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
