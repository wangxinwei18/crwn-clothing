const express = require('express');
const Stripe = require('stripe');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = (app) => {
  app.post('/api/create-payment-intent', express.json(), async (req, res) => {
    const { amount } = req.body || {};

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).json({
        error: { message: 'Amount must be a positive integer in cents.' },
      });
    }

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'usd',
        automatic_payment_methods: { enabled: true },
      });

      return res.json({ paymentIntent });
    } catch (error) {
      console.error('Error creating payment intent:', error);
      return res.status(500).json({
        error: { message: 'Unable to create payment intent.' },
      });
    }
  });
};
