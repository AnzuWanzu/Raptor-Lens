/** Body of POST /payments. */
export interface PaymentRequest {
  orderId: string;
  /** Whole pesos. */
  amount: number;
}

/** payment-service answers 201 with this when it takes the money. */
export interface PaymentApproved {
  paymentId: string;
  orderId: string;
  status: 'approved';
}

/** payment-service answers 402 with this when it refuses the amount. */
export interface PaymentDeclined {
  orderId: string;
  status: 'declined';
}
