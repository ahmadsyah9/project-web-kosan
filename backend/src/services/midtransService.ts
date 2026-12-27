import Midtrans from 'midtrans-client';

const snap = new Midtrans.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: 'SB-Mid-client-uo3rI_RG9Q2sG1nF', // Public key untuk browser
});

interface TransactionDetails {
  orderId: string;
  amount: number;
  description: string;
  userId: string;
  tagihanId: string;
}

export const midtransService = {
  /**
   * Create Snap payment token for Virtual Account
   */
  async createVAPayment(details: TransactionDetails) {
    try {
      const { orderId, amount, description, userId, tagihanId } = details;

      const parameter = {
        transaction_details: {
          order_id: orderId,
          gross_amount: amount,
        },
        customer_details: {
          email: `tenant_${userId}@kosan.local`,
          phone: '08123456789',
          first_name: `Tenant ${userId}`,
        },
        item_details: [
          {
            id: tagihanId,
            price: amount,
            quantity: 1,
            name: `Pembayaran Tagihan #${tagihanId}`,
          },
        ],
        enabled_payments: ['bank_transfer', 'permata', 'bca', 'bni', 'mandiri'],
        bank_transfer: {
          bank: 'bca',
        },
        callbacks: {
          finish: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/pembayaran/success`,
          error: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/pembayaran/error`,
          pending: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/pembayaran/pending`,
        },
      };

      // Generate Snap token
      const transaction = await snap.createTransaction(parameter);
      const snapToken = transaction.token;

      return {
        success: true,
        snapToken,
        transactionId: transaction.transaction_id,
        orderId,
        redirectUrl: transaction.redirect_url,
      };
    } catch (error) {
      console.error('Midtrans createVAPayment error:', error);
      throw new Error('Failed to create payment');
    }
  },

  /**
   * Get transaction status from Midtrans
   */
  async getTransactionStatus(transactionId: string) {
    try {
      const status = await snap.transaction.status(transactionId);
      return status;
    } catch (error) {
      console.error('Midtrans getTransactionStatus error:', error);
      throw new Error('Failed to get transaction status');
    }
  },

  /**
   * Handle Midtrans webhook callback
   */
  async handleCallback(notification: any) {
    try {
      const { transaction_status, transaction_id, order_id, gross_amount } =
        notification;

      // Map Midtrans status to our pembayaran status
      let pembayaranStatus = 'PENDING';

      if (transaction_status === 'capture' || transaction_status === 'settlement') {
        pembayaranStatus = 'SUKSES';
      } else if (transaction_status === 'deny' || transaction_status === 'cancel') {
        pembayaranStatus = 'GAGAL';
      } else if (transaction_status === 'pending') {
        pembayaranStatus = 'PENDING';
      }

      return {
        success: true,
        transactionId: transaction_id,
        orderId: order_id,
        amount: gross_amount,
        status: pembayaranStatus,
      };
    } catch (error) {
      console.error('Midtrans handleCallback error:', error);
      throw new Error('Failed to handle callback');
    }
  },

  /**
   * Verify webhook signature from Midtrans
   */
  verifySignature(
    orderId: string,
    statusCode: string,
    grossAmount: string,
    serverKey: string,
    signature: string,
  ) {
    const crypto = require('crypto');

    const data = orderId + statusCode + grossAmount + serverKey;
    const hash = crypto.createHash('sha512').update(data).digest('hex');

    return hash === signature;
  },
};
