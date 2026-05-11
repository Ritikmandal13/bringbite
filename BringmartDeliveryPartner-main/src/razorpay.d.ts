declare module 'react-native-razorpay' {
  interface RazorpayOptions {
    description: string;
    image?: string;
    currency: string;
    key: string;
    amount: number;
    name: string;
    order_id: string;
    prefill?: {
      email?: string;
      contact?: string;
      name?: string;
    };
    theme?: {
      color: string;
    };
    method?: {
      netbanking?: boolean;
      card?: boolean;
      upi?: boolean;
      wallet?: boolean;
    };
  }

  interface PaymentResponse {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }

  interface RazorpayError {
    code: string;
    description: string;
  }

  class RazorpayCheckout {
    static open(options: RazorpayOptions): Promise<PaymentResponse>;
  }

  export default RazorpayCheckout;
}
