import React, { useEffect, useRef, useState } from 'react';
import { resolveAssetUrl } from '@/utils/asset';

export interface SafeImageSource {
  srcSet: string;
  type?: string;
  media?: string;
}

export interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  containerClassName?: string;
  webpSrc?: string;
  sources?: SafeImageSource[];
  disableWebpAutoInfer?: boolean;
}

const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  fallbackSrc,
  containerClassName = '',
  className = '',
  webpSrc,
  sources,
  disableWebpAutoInfer = false,
  loading = 'lazy',
  decoding = 'async',
  onLoad,
  onError,
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const imgRef = useRef<HTMLImageElement>(null);

  // Resolve main image source
  const resolvedSrc = resolveAssetUrl(src);

  useEffect(() => {
    setHasError(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsLoading(false);
    }
  }, [resolvedSrc]);

  // Determine WebP source
  let resolvedWebpSrc = resolveAssetUrl(webpSrc);
  if (!resolvedWebpSrc && src && !disableWebpAutoInfer && /\.(png|jpe?g|gif)$/i.test(src)) {
    const autoWebp = src.replace(/\.(png|jpe?g|gif)$/i, '.webp');
    resolvedWebpSrc = resolveAssetUrl(autoWebp);
  }

  // Resolve additional sources if present
  const resolvedSources = sources?.map((source) => ({
    ...source,
    srcSet: resolveAssetUrl(source.srcSet) || source.srcSet,
  }));

  const hasPictureSources = Boolean(resolvedWebpSrc || (resolvedSources && resolvedSources.length > 0));

  const imageElement = (
    <img
      {...props}
      ref={imgRef}
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      className={`transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'} ${className}`}
      onLoad={(e) => {
        setIsLoading(false);
        onLoad?.(e);
      }}
      onError={(e) => {
        setHasError(true);
        setIsLoading(false);
        onError?.(e);
      }}
    />
  );

  return (
    <div className={`relative overflow-hidden bg-surface ${containerClassName}`}>
      {isLoading && (
        <div className="absolute inset-0 animate-pulse bg-surface-alt" aria-hidden="true" />
      )}
      {!hasError ? (
        hasPictureSources ? (
          <picture>
            {resolvedSources?.map((source, index) => (
              <source
                key={index}
                srcSet={source.srcSet}
                type={source.type}
                media={source.media}
              />
            ))}
            {resolvedWebpSrc && (
              <source srcSet={resolvedWebpSrc} type="image/webp" />
            )}
            {imageElement}
          </picture>
        ) : (
          imageElement
        )
      ) : fallbackSrc ? (
        <img
          {...props}
          src={resolveAssetUrl(fallbackSrc)}
          alt={alt}
          loading={loading}
          decoding={decoding}
          className={`object-cover ${className}`}
          onLoad={onLoad}
          onError={onError}
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center bg-surface-alt/80 px-4 text-center text-xs text-text-dim"
          role="img"
          aria-label={alt}
        >
          <span>{alt || 'Preview unavailable'}</span>
        </div>
      )}
    </div>
  );
};

export default SafeImage;
