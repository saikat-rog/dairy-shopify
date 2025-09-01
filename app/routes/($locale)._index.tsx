import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {Await, useLoaderData, Link, type MetaFunction} from 'react-router';
import {Suspense} from 'react';
import type {
  RecommendedProductsQuery,
} from 'storefrontapi.generated';
import {ProductItem} from '~/components/ProductItem';
import TopBadges from '~/components/TopBadges';
import Banners from '~/components/Banners';
import CollectionProducts from '~/components/CollectionProducts';
import {RECOMMENDED_PRODUCTS_QUERY} from '~/lib/shopifyProducts';
import {fetchCollectionProducts} from '~/lib/shopifyProducts';

export const meta: MetaFunction = () => {
  return [{title: 'Hydrogen | Home'}];
};

export async function loader(args: LoaderFunctionArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  // Fetch all collections for TopBadges
  const {context} = args;
  const collectionsResult = await context.storefront.query(
    `#graphql
    query AllCollections($first: Int) {
      collections(first: $first) {
        nodes {
          id
          title
          handle
          image {
            id
            url
            altText
            width
            height
          }
        }
      }
    }
  `,
    {variables: {first: 20}},
  );
  const allCollections = collectionsResult?.collections?.nodes || [];

  return {...deferredData, ...criticalData, collections: allCollections};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, request}: LoaderFunctionArgs) {
  // Fetch products for multiple handles in a loop
  const handles = ['under-999'];
  const results = await Promise.all(
    handles.map((handle) => fetchCollectionProducts(context, handle, 10)),
  );

  const productsByHandle: Record<string, any[]> = {};
  handles.forEach((handle, idx) => {
    productsByHandle[handle] = results[idx] || [];
  });
  return {
    productsByHandle,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: LoaderFunctionArgs) {
  const recommendedProducts = context.storefront
    .query(RECOMMENDED_PRODUCTS_QUERY)
    .catch((error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });

  return {
    recommendedProducts,
  };
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();
  const handles = ['under-999', 'collection-three'];
  return (
    <div className="home mt-15 sm:mt-30">
      <TopBadges collectionHandles={['ganesh-chaturthi', 'new-launches', 'shop-by-concern', 'under-499', 'under-999', 'best-sellers', 'all-products', 'shop-by-concern']} />
      <Banners collectionHandles={['collection-one', 'collection-two', 'collection-three']} />

      <CollectionProducts
        handle={'under-999'}
        products={data.productsByHandle['under-999']}
      />

      <RecommendedProducts products={data.recommendedProducts} />
    </div>
  );
}

function RecommendedProducts({
  products,
}: {
  products: Promise<RecommendedProductsQuery | null>;
}) {
  return (
    <div className="recommended-products px-5 sm:px-14 py-20">
      <h1 className="text-primary">Check our Most Loved Products 💛</h1>
      <Suspense fallback={<div>Loading...</div>}>
        <Await resolve={products}>
          {(response) => (
            <div className="recommended-products-grid">
              {response
                ? response.products.nodes.map((product) => (
                    <ProductItem key={product.id} product={product} />
                  ))
                : null}
            </div>
          )}
        </Await>
      </Suspense>
      <br />
    </div>
  );
}
