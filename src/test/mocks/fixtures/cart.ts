export const cartFixture = {
  id: 'gid://shopify/Cart/1',
  checkoutUrl: 'https://checkout.shopify.com/1',
  totalQuantity: 2,
  cost: {
    subtotalAmount: { amount: '300000', currencyCode: 'COP' },
    totalAmount: { amount: '300000', currencyCode: 'COP' },
  },
  lines: {
    edges: [
      {
        node: {
          id: 'gid://shopify/CartLine/1',
          quantity: 2,
          attributes: [
            { key: 'baby_name', value: 'Ana' },
            { key: 'selected_color', value: 'rosa_claro' },
            { key: 'selected_font', value: 'Clásica' },
            { key: 'selected_fabric', value: 'Flores' },
          ],
          cost: {
            subtotalAmount: { amount: '300000', currencyCode: 'COP' },
          },
          merchandise: {
            __typename: 'ProductVariant',
            id: 'gid://shopify/ProductVariant/11',
            title: '0-3M',
            price: { amount: '150000', currencyCode: 'COP' },
            product: {
              handle: 'conjunto-rosa',
              title: 'Conjunto Rosa',
              featuredImage: {
                url: 'https://cdn.shopify.com/featured.jpg',
                altText: 'Conjunto Rosa',
              },
            },
          },
        },
      },
    ],
  },
}

export const emptyCartFixture = {
  ...cartFixture,
  totalQuantity: 0,
  lines: { edges: [] },
  cost: {
    subtotalAmount: { amount: '0', currencyCode: 'COP' },
    totalAmount: { amount: '0', currencyCode: 'COP' },
  },
}
