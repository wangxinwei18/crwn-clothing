import { useState, FormEvent } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { StripeCardElement } from '@stripe/stripe-js';
import { useSelector } from 'react-redux';

import { selectCurrentUser } from '../../store/user/user.selector';
import { selectCartTotal } from '../../store/cart/cart.selector';

import { BUTTON_TYPE_CLASSES } from '../button/button.component';

import {
  PaymentFormContainer,
  FormContainer,
  PaymentButton,
} from './payment-form.styles';

const ifValidCardElement = (
  card: StripeCardElement | null,
): card is StripeCardElement => card !== null;
const PaymentForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const amount = useSelector(selectCartTotal);
  const currentUser = useSelector(selectCurrentUser);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const paymentHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!stripe || !elements) {
      alert('Stripe has not loaded yet. Please try again.');
      return;
    }

    setIsProcessingPayment(true);

    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: Math.round(amount * 100) }),
      });

      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error(
          'The payment API is unavailable. Restart the development server and try again.',
        );
      }

      const responseBody = await response.json();

      if (!response.ok) {
        throw new Error(
          responseBody.error?.message ||
            'Unable to create the payment intent.',
        );
      }

      const clientSecret = responseBody.paymentIntent?.client_secret;
      if (!clientSecret) {
        throw new Error('The payment service returned an invalid response.');
      }

      const cardDetails = elements.getElement(CardElement);

      if (!ifValidCardElement(cardDetails)) {
        throw new Error('Enter valid card details.');
      }

      const paymentResult = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardDetails,
          billing_details: {
            name: currentUser ? currentUser.displayName : 'Guest',
          },
        },
      });

      if (paymentResult.error) {
        alert(paymentResult.error.message);
      } else if (paymentResult.paymentIntent.status === 'succeeded') {
        alert('Payment Successful!');
      }
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'An unexpected payment error occurred.',
      );
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <PaymentFormContainer>
      <FormContainer onSubmit={paymentHandler}>
        <h2>Credit Card Payment:</h2>
        <CardElement />
        <PaymentButton
          isLoading={isProcessingPayment}
          buttonType={BUTTON_TYPE_CLASSES.inverted}
        >
          Pay Now
        </PaymentButton>
      </FormContainer>
    </PaymentFormContainer>
  );
};

export default PaymentForm;
