import React from 'react';
import { ProductItem } from './ProductItem';

interface CollectionProductsProps {
  handle: string;
  products: any[];
}

export function CollectionProducts({ handle, products }: CollectionProductsProps) {
  return (
    <div className="featured-collection-products px-5 sm:px-14 py-10">
      <h1 className="text-primary text-2xl mb-6">
        {handle.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Products
      </h1>
      <div className="products-grid">
        {(products ?? []).length > 0 ? (
          (products ?? []).map((product: any) => (
            <ProductItem key={product.id} product={product} />
          ))
        ) : (
          <div>No products found.</div>
        )}
      </div>
    </div>
  );
}

export default CollectionProducts;