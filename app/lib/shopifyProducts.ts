
// Query to fetch a collection with its products
export const COLLECTION_WITH_PRODUCTS_QUERY = `#graphql
  fragment ProductCard on Product {
    id
    title
    handle
    featuredImage {
      id
      url
      altText
      width
      height
    }
    variants(first: 10) {
      nodes {
        id
        title
        price {
          amount
          currencyCode
        }
        compareAtPrice {
          amount
          currencyCode
        }
      }
    }
  }
  fragment FeaturedCollectionWithProducts on Collection {
    id
    title
    image {
      id
      url
      altText
      width
      height
    }
    handle
    products(first: $productsFirst) {
      nodes {
        ...ProductCard
      }
    }
  }
  query CollectionWithProducts($handle: String!, $productsFirst: Int, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      ...FeaturedCollectionWithProducts
    }
  }
` as const;

export const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  fragment RecommendedProduct on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
    variants(first: 10) {
  nodes {
    id
    title
    price {
      amount
      currencyCode
    }
    compareAtPrice {
      amount
      currencyCode
    }
  }
}
  }
  query RecommendedProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...RecommendedProduct
      }
    }
  }
` as const;


export async function fetchCollectionProducts(context: any, handle: string, productsFirst = 10) {
  const res = await context.storefront.query(COLLECTION_WITH_PRODUCTS_QUERY, {
    variables: { handle, productsFirst },
  });
  return res?.collection?.products?.nodes || [];
}

export async function fetchRecommendedProducts(context: any) {
  const res = await context.storefront.query(RECOMMENDED_PRODUCTS_QUERY);
  return res?.products?.nodes || [];
}
