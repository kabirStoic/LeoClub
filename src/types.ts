export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'Shirts' | 'T-shirts' | 'Jeans' | 'Trousers' | 'Cargo Pants' | 'Shoes' | 'Overshirt' | 'Jackets';
  color: string;
  material: string;
  description: string;
  modelUrl: string; // GLB URL
  stripePriceId: string;
  image: string; // Fallback image
}

export interface CartItem extends Product {
  quantity: number;
}
