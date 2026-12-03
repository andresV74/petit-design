export const productFixture = {
  id: 'gid://shopify/Product/1',
  title: 'Conjunto Rosa',
  nameEn: { value: 'Pink Set' },
  description: 'Conjunto de cuna personalizado',
  descriptionHtml: '<p>Conjunto de cuna personalizado</p>',
  handle: 'conjunto-rosa',
  featuredImage: {
    url: 'https://cdn.shopify.com/featured.jpg',
    altText: 'Conjunto Rosa',
  },
  images: {
    edges: [
      { node: { id: 'img-1', url: 'https://cdn.shopify.com/1.jpg', altText: 'Conjunto Rosa 1' } },
      { node: { id: 'img-2', url: 'https://cdn.shopify.com/2.jpg', altText: 'Conjunto Rosa 2' } },
    ],
  },
  collections: {
    edges: [
      {
        node: {
          id: 'gid://shopify/Collection/1',
          handle: 'cuna',
          title: 'Cuna',
          description: 'Colección cuna',
          image: { url: 'https://cdn.shopify.com/collection.jpg', altText: 'Cuna' },
        },
      },
    ],
  },
  options: [
    { id: 'opt-size', name: 'Talla', values: ['0-3M', '3-6M'] },
  ],
  variants: {
    edges: [
      {
        node: {
          id: 'gid://shopify/ProductVariant/11',
          title: '0-3M',
          image: { url: 'https://cdn.shopify.com/variant-1.jpg' },
          selectedOptions: [{ name: 'Talla', value: '0-3M' }],
          price: { amount: '150000', currencyCode: 'COP' },
        },
      },
      {
        node: {
          id: 'gid://shopify/ProductVariant/12',
          title: '3-6M',
          image: { url: 'https://cdn.shopify.com/variant-2.jpg' },
          selectedOptions: [{ name: 'Talla', value: '3-6M' }],
          price: { amount: '160000', currencyCode: 'COP' },
        },
      },
    ],
  },
  priceRange: {
    minVariantPrice: { amount: '150000', currencyCode: 'COP' },
  },
  productionDays: { value: '5' },
  useFabrics: { value: 'true' },
  whatsAppButton: { value: 'true' },
  fabricsQuantity: { value: '2' },
  isCharacterPriced: { value: 'false' },
  isFeatured: { value: 'true' },
  longDescriptionEn: { value: '[]' },
  shortDescriptionEs: { value: 'Conjunto suave y personalizado' },
  shortDescriptionEn: { value: 'Soft and personalized set' },
  color: {
    references: {
      nodes: [
        {
          __typename: 'Metaobject',
          id: 'color-rosa',
          type: 'color',
          fields: [
            { key: 'value', value: 'rosa_claro' },
            { key: 'color', value: '#F8B4C4' },
            { key: 'border', value: '#E58AA0' },
          ],
        },
        {
          __typename: 'Metaobject',
          id: 'color-azul',
          type: 'color',
          fields: [
            { key: 'value', value: 'azul_cielo' },
            { key: 'color', value: '#B4D4F8' },
            { key: 'border', value: '#8AB6E5' },
          ],
        },
      ],
    },
  },
  girlFabrics: {
    references: {
      nodes: [
        {
          __typename: 'Metaobject',
          id: 'fabric-1',
          type: 'fabric',
          fields: [
            { key: 'gender', value: 'girl' },
            { key: 'name_es', value: 'Flores' },
            { key: 'name_en', value: 'Flowers' },
            {
              key: 'image',
              value: '',
              reference: { __typename: 'MediaImage', image: { url: 'https://cdn.shopify.com/fabric-1.jpg' } },
            },
          ],
        },
      ],
    },
  },
  boyFabrics: {
    references: {
      nodes: [
        {
          __typename: 'Metaobject',
          id: 'fabric-2',
          type: 'fabric',
          fields: [
            { key: 'gender', value: 'boy' },
            { key: 'name_es', value: 'Nubes' },
            { key: 'name_en', value: 'Clouds' },
            {
              key: 'image',
              value: '',
              reference: { __typename: 'MediaImage', image: { url: 'https://cdn.shopify.com/fabric-2.jpg' } },
            },
          ],
        },
      ],
    },
  },
}

export const productsFixture = [productFixture]
