import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {useState} from 'react';
import * as Select from '@radix-ui/react-select';

import type {
  ProductItemFragment,
  CollectionItemFragment,
  RecommendedProductFragment,
} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';
import {AddToCartButton} from './AddToCartButton';

export function ProductItem({
  product,
  loading,
}: {
  product:
    | CollectionItemFragment
    | ProductItemFragment
    | RecommendedProductFragment;
  loading?: 'eager' | 'lazy';
}) {
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  // Get variants array if present
  const variants: any[] = Array.isArray((product as any)?.variants?.nodes)
    ? (product as any).variants.nodes
    : [];

  // State for selected variant
  const [selectedVariantId, setSelectedVariantId] = useState(
    variants[0]?.id || '',
  );
  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0];

  // Get compare at price for selected variant if available
  const compareAtPrice = selectedVariant?.compareAtPrice?.amount;
  const price = selectedVariant?.price?.amount;
  const currencyCode =
    selectedVariant?.price?.currencyCode ||
    product.priceRange?.minVariantPrice?.currencyCode;

  // Dummy data for badges, ratings, member price, etc. Replace with real data if available
  const isBestSeller = (product as any)?.tags?.includes('Best Seller');

  const [isAdding, setIsAdding] = useState(false);
  const [showDialog, setShowDialog] = useState(false);

  return (
    <div className="rounded-xl overflow-hidden shadow bg-white flex flex-col w-full max-w-full sm:max-w-xs mx-auto sm:mx-0">
      {/* Image and badge */}
      <div className="relative aspect-square w-full">
        <Link to={variantUrl} prefetch="intent">
          {image && (
            <Image
              alt={image.altText || product.title}
              aspectRatio="1/1"
              data={image}
              loading={loading}
              sizes="(min-width: 45em) 400px, 100vw"
              className="w-full h-full object-cover"
            />
          )}
        </Link>

        {/* Wishlist icon - always top right, above Best Seller badge */}
        <span className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white rounded-full p-1 shadow text-green-600 z-0">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
            <path
              stroke="currentColor"
              strokeWidth="2"
              d="M12 21s-7-5.686-7-10.5A4.5 4.5 0 0 1 12 6.5a4.5 4.5 0 0 1 7 4.001C19 15.314 12 21 12 21Z"
            />
          </svg>
        </span>
      </div>

      {/* Card body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-0">
          <div className="font-semibold text-gray-800 text-base leading-tight line-clamp-2">
            {product.title}
          </div>
          <div className="flex flex-row sm:flex-col items-end sm:items-end gap-2 sm:gap-0">
            {price && currencyCode ? (
              <span className="text-2xl text-primary">
                <Money data={{amount: price, currencyCode}} />
              </span>
            ) : null}
            {compareAtPrice && currencyCode ? (
              <span className="text-gray-400 text-sm line-through">
                <Money data={{amount: compareAtPrice, currencyCode}} />
              </span>
            ) : null}
          </div>
        </div>

        {/* Variant dropdown */}
        {variants.length > 1 && (
          <div className="relative mt-2 sm:mt-3">
            <Select.Root
              value={selectedVariantId}
              onValueChange={setSelectedVariantId}
            >
              <Select.Trigger className="w-full flex items-center justify-between rounded-xl border border-gray-200 bg-white py-2.5 pl-4 pr-12 text-base font-medium text-gray-800 shadow-lg focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none ring-1 ring-gray-100 hover:ring-green-200 hover:border-green-400 focus:shadow-xl duration-200 cursor-pointer">
                <Select.Value placeholder="Select variant" />
                <Select.Icon className="absolute right-4">
                  <svg width="22" height="22" fill="none" viewBox="0 0 22 22">
                    <rect width="22" height="22" rx="6" fill="#F3F4F6" />
                    <path
                      d="M7.5 9.5l3.5 3 3.5-3"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className="z-20 mt-2 max-h-60 w-full overflow-auto rounded-xl bg-white py-2 shadow-2xl ring-1 ring-primary ring-opacity-5 focus:outline-none">
                  <Select.Viewport>
                    {variants.map((variant) => (
                      <Select.Item
                        key={variant.id}
                        value={variant.id}
                        className="cursor-pointer select-none relative py-2 pl-4 pr-10 text-base text-gray-800 hover:bg-green-50 data-[state=checked]:bg-green-100 data-[state=checked]:font-semibold"
                      >
                        <Select.ItemText>{variant.title}</Select.ItemText>
                        <Select.ItemIndicator className="absolute inset-y-0 right-4 flex items-center text-green-600 focus:outline-none">
                          
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>
        )}
      </div>

      {/* Add to Cart Button */}
      <div className="p-3 pt-0 sm:p-4 w-full">
        {selectedVariantId && (
          <AddToCartButton
            lines={[
              {
                merchandiseId: selectedVariantId,
                quantity: 1,
              },
            ]}
            onClick={async () => {
              setIsAdding(true);
              try {
                await new Promise((res) => setTimeout(res, 500));
                setShowDialog(true);
                setTimeout(() => setShowDialog(false), 2000);
              } finally {
                setIsAdding(false);
              }
            }}
          >
            <span className="bg-green-700 text-white px-3 py-2 sm:px-4 sm:py-3 rounded-md w-full text-center text-base sm:text-lg font-bold tracking-wide flex items-center justify-center">
              {isAdding ? (
                <svg
                  className="animate-spin mr-2 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
              ) : null}
              {isAdding ? 'ADDING...' : 'ADD TO CART'}
            </span>
          </AddToCartButton>
        )}
      </div>
      {/* Add to Cart Success Dialog */}
      {showDialog && (
        <div className="fixed inset-0 z-50 pointer-events-none">
          <div className="absolute top-6 left-0 sm:top-8 sm:left-8 w-[90vw] max-w-xs bg-white rounded-lg shadow-2xl px-6 py-5 flex flex-col items-center animate-slide-in-left pointer-events-auto">
            <svg
              className="h-10 w-10 text-green-600 mb-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
            <div className="text-lg font-semibold text-green-700 mb-1">
              Added to cart!
            </div>
            <div className="text-gray-600 text-sm text-center">
              {product.title} has been added to your cart.
            </div>
          </div>
          <style>{`
            @keyframes slide-in-left {
              0% { transform: translateX(-120%); opacity: 0; }
              80% { opacity: 1; }
              100% { transform: translateX(0); opacity: 1; }
            }
            .animate-slide-in-left {
              animation: slide-in-left 0.4s cubic-bezier(0.4,0,0.2,1);
            }
          `}</style>
        </div>
      )}
    </div>
  );
}
