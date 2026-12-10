export type MerchGalleryImage = {
  src: string;
  color: string;
  alt: string;
  cropPosition?: string;
};

export type MerchColor = {
  name: string;
  imageIndex: number;
  swatch: string;
};

export type MerchProduct = {
  slug: string;
  name: string;
  image: string;
  description: string;
  price: string;
  imageFit?: 'contain' | 'cover';
  images: readonly MerchGalleryImage[];
  colors: readonly MerchColor[];
};

export const merchProducts: MerchProduct[] = [
  {
    slug: 'jotter',
    name: 'Jotters',
    image: '/assets/merch/jotter-white.png',
    description: 'Two branded Beyond Code wire-bound jotters in white and navy.',
    price: '₦3,000',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/merch/jotter-white.png',
        color: 'White',
        alt: 'White Beyond Code branded jotter',
      },
      {
        src: '/assets/merch/jotter-navy.png',
        color: 'Navy',
        alt: 'Navy Beyond Code branded jotter',
      },
    ],
    colors: [
      { name: 'White', imageIndex: 0, swatch: 'bg-white' },
      { name: 'Navy', imageIndex: 1, swatch: 'bg-[#101C35]' },
    ],
  },
  {
    slug: 'pen',
    name: 'Pens',
    image: '/assets/merch/pen-colors.png',
    description: 'A free Beyond Code branded pen, available in assorted colors.',
    price: 'Free',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/merch/pen-colors.png',
        color: 'Assorted',
        alt: 'Assorted Beyond Code branded pens',
      },
      {
        src: '/assets/merch/pen-navy.png',
        color: 'Navy',
        alt: 'Navy Beyond Code branded pen',
      },
      {
        src: '/assets/merch/pen-white.png',
        color: 'White',
        alt: 'White Beyond Code branded pen',
      },
      {
        src: '/assets/merch/pen-purple.png',
        color: 'Purple',
        alt: 'Purple Beyond Code branded pen',
      },
    ],
    colors: [
      { name: 'Assorted', imageIndex: 0, swatch: 'bg-gradient-to-r from-[#101C35] via-white to-[#7C3AED]' },
      { name: 'Navy', imageIndex: 1, swatch: 'bg-[#101C35]' },
      { name: 'White', imageIndex: 2, swatch: 'bg-white' },
      { name: 'Purple', imageIndex: 3, swatch: 'bg-[#7C3AED]' },
    ],
  },
  {
    slug: 'bucket-hat',
    name: 'Bucket hats',
    image: '/assets/merch/bucket-hat.png',
    description: 'A clean everyday bucket hat in classic black and white.',
    price: '₦5,000',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/merch/bucket-hat.png',
        color: 'White',
        alt: 'White Beyond Code bucket hat',
        cropPosition: '0%',
      },
      {
        src: '/assets/merch/bucket-hat.png',
        color: 'Black',
        alt: 'Black Beyond Code bucket hat',
        cropPosition: '-102%',
      },
    ],
    colors: [
      { name: 'White', imageIndex: 0, swatch: 'bg-white' },
      { name: 'Black', imageIndex: 1, swatch: 'bg-ink' },
    ],
  },
  {
    slug: 't-shirt',
    name: 'T-shirts',
    image: '/assets/merch/tshirt-navy-logo.png',
    description: 'Six logo tee mockups in navy, black, and white.',
    price: '₦8,000',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/merch/tshirt-navy-logo.png',
        color: 'Navy',
        alt: 'Navy Beyond Code T-shirt with the colorful logo',
      },
      {
        src: '/assets/merch/tshirt-navy-logo-alt.png',
        color: 'Navy',
        alt: 'Alternate navy Beyond Code T-shirt mockup',
      },
      {
        src: '/assets/merch/tshirt-black-logo.png',
        color: 'Black',
        alt: 'Black Beyond Code T-shirt with the colorful logo',
      },
      {
        src: '/assets/merch/tshirt-black-graphic.png',
        color: 'Black',
        alt: 'Black Beyond Code graphic T-shirt',
      },
      {
        src: '/assets/merch/tshirt-white-geometric.png',
        color: 'White',
        alt: 'White Beyond Code geometric-logo T-shirt',
      },
      {
        src: '/assets/merch/tshirt-white-geometric-alt.png',
        color: 'White',
        alt: 'Alternate white Beyond Code geometric-logo T-shirt',
      },
    ],
    colors: [
      { name: 'Navy', imageIndex: 0, swatch: 'bg-[#101C35]' },
      { name: 'Black', imageIndex: 2, swatch: 'bg-ink' },
      { name: 'White', imageIndex: 4, swatch: 'bg-white' },
    ],
  },
  {
    slug: 'hoodie',
    name: 'Hoodies',
    image: '/assets/merch/hoodie-navy.jpg',
    description: 'Heavyweight pullover hoodies with the full-colour logo, in navy, black, and white.',
    price: '₦15,000',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/merch/hoodie-navy.jpg',
        color: 'Navy',
        alt: 'Navy Beyond Code hoodie with the colorful logo',
      },
      {
        src: '/assets/merch/hoodie-black.jpg',
        color: 'Black',
        alt: 'Black Beyond Code hoodie with the colorful logo',
      },
      {
        src: '/assets/merch/hoodie-white.jpg',
        color: 'White',
        alt: 'White Beyond Code hoodie with the colorful logo',
      },
    ],
    colors: [
      { name: 'Navy', imageIndex: 0, swatch: 'bg-[#101C35]' },
      { name: 'Black', imageIndex: 1, swatch: 'bg-ink' },
      { name: 'White', imageIndex: 2, swatch: 'bg-white' },
    ],
  },
  {
    slug: 'polo',
    name: 'Polo shirts',
    image: '/assets/merch/polo-navy.jpg',
    description: 'Piqué polo shirts with an embroidered chest logo, in navy, black, and white.',
    price: '₦15,000',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/merch/polo-navy.jpg',
        color: 'Navy',
        alt: 'Navy Beyond Code polo shirt with an embroidered logo',
      },
      {
        src: '/assets/merch/polo-black.jpg',
        color: 'Black',
        alt: 'Black Beyond Code polo shirt with an embroidered logo',
      },
      {
        src: '/assets/merch/polo-white.jpg',
        color: 'White',
        alt: 'White Beyond Code polo shirt with an embroidered logo',
      },
    ],
    colors: [
      { name: 'Navy', imageIndex: 0, swatch: 'bg-[#101C35]' },
      { name: 'Black', imageIndex: 1, swatch: 'bg-ink' },
      { name: 'White', imageIndex: 2, swatch: 'bg-white' },
    ],
  },
  {
    slug: 'tote-bag',
    name: 'Tote bags',
    image: '/assets/merch/tote-navy.png',
    description: 'Five Beyond Code tote mockups in navy, black, white, and natural canvas.',
    price: '₦5,000',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/merch/tote-navy.png',
        color: 'Navy',
        alt: 'Navy Beyond Code tote bag',
      },
      {
        src: '/assets/merch/tote-black-white-logo.png',
        color: 'Black',
        alt: 'Black Beyond Code tote bag with a white logo',
      },
      {
        src: '/assets/merch/tote-black-color-logo.png',
        color: 'Black',
        alt: 'Black Beyond Code tote bag with the colorful logo',
      },
      {
        src: '/assets/merch/tote-white-studio.png',
        color: 'White',
        alt: 'White Beyond Code tote bag in a modern studio',
      },
      {
        src: '/assets/merch/tote-natural-canvas.png',
        color: 'Natural',
        alt: 'Natural canvas Beyond Code tote bag',
      },
    ],
    colors: [
      { name: 'Navy', imageIndex: 0, swatch: 'bg-[#101C35]' },
      { name: 'Black', imageIndex: 1, swatch: 'bg-ink' },
      { name: 'White', imageIndex: 3, swatch: 'bg-white' },
      { name: 'Natural', imageIndex: 4, swatch: 'bg-[#E8DCC7]' },
    ],
  },
  {
    slug: 'bottle',
    name: 'Bottles',
    image: '/assets/merch/bottles.png',
    description: 'Branded reusable bottles in two understated finishes.',
    price: '₦10,000',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/merch/bottles.png',
        color: 'White',
        alt: 'White Beyond Code bottle',
      },
      {
        src: '/assets/merch/bottles.png',
        color: 'Black',
        alt: 'Black Beyond Code bottle',
      },
    ],
    colors: [
      { name: 'White', imageIndex: 0, swatch: 'bg-white' },
      { name: 'Black', imageIndex: 1, swatch: 'bg-ink' },
    ],
  },
];

export const merchBundle = {
  name: 'All-in bundle',
  price: '₦45,000',
  saving: 'Save ₦16,000',
  description:
    'Get one of everything: T-shirt, hoodie, polo, bucket hat, tote bag, bottle, jotter and pen, all for one bundle price.',
} as const;

export function getMerchOrderUrl(
  name: string,
  price: string,
  color?: string,
) {
  const message = [
    `Hi, I would like to order the Beyond Code ${name}.`,
    color ? `Color: ${color}.` : '',
    `Price: ${price}.`,
  ]
    .filter(Boolean)
    .join(' ');

  return `https://wa.me/2348059674789?text=${encodeURIComponent(message)}`;
}
