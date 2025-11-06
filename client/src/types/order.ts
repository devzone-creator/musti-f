export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface OrderData {
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  paymentMethod: 'credit_card' | 'paypal' | 'cash';
}