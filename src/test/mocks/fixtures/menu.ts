export const menuFixture = [
  {
    id: 'menu-item-1',
    title: 'Cuna',
    resource: { id: 'gid://shopify/Collection/1', handle: 'cuna' },
    items: [],
  },
  {
    id: 'menu-item-2',
    title: 'Accesorios',
    resource: null,
    items: [
      {
        id: 'menu-subitem-1',
        title: 'Cobijas',
        resource: { id: 'gid://shopify/Collection/2', handle: 'cobijas' },
        items: [],
      },
    ],
  },
]

export const bannerFixture = [
  {
    id: 'banner-1',
    imagen: {
      reference: {
        __typename: 'MediaImage',
        image: { url: 'https://cdn.shopify.com/banner-1.jpg' },
      },
    },
  },
  {
    id: 'banner-2',
    imagen: {
      reference: {
        __typename: 'MediaImage',
        image: { url: 'https://cdn.shopify.com/banner-2.jpg' },
      },
    },
  },
]
