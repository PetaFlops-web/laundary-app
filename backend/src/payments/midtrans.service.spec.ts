import { MidtransService } from './midtrans.service.js';

describe('MidtransService', () => {
  const service = new MidtransService();

  describe('mapToPaymentStatus', () => {
    it('capture + fraud accept → PAID', () => {
      expect(service.mapToPaymentStatus('capture', 'accept')).toBe('PAID');
    });

    it('capture + fraud deny → FAILED', () => {
      expect(service.mapToPaymentStatus('capture', 'deny')).toBe('FAILED');
    });

    it('capture + fraud challenge → PENDING (tunggu review manual)', () => {
      expect(service.mapToPaymentStatus('capture', 'challenge')).toBe('PENDING');
    });

    it('settlement → PAID', () => {
      expect(service.mapToPaymentStatus('settlement')).toBe('PAID');
    });

    it('deny/failure → FAILED', () => {
      expect(service.mapToPaymentStatus('deny')).toBe('FAILED');
      expect(service.mapToPaymentStatus('failure')).toBe('FAILED');
    });

    it('expire → EXPIRED, cancel → CANCELLED', () => {
      expect(service.mapToPaymentStatus('expire')).toBe('EXPIRED');
      expect(service.mapToPaymentStatus('cancel')).toBe('CANCELLED');
    });

    it('status tidak dikenal → PENDING', () => {
      expect(service.mapToPaymentStatus('pending')).toBe('PENDING');
      expect(service.mapToPaymentStatus('')).toBe('PENDING');
    });
  });

  describe('isPaymentSuccess', () => {
    it('settlement → sukses', () => {
      expect(service.isPaymentSuccess('settlement')).toBe(true);
    });

    it('capture + accept → sukses', () => {
      expect(service.isPaymentSuccess('capture', 'accept')).toBe(true);
    });

    it('capture + deny/challenge → gagal', () => {
      expect(service.isPaymentSuccess('capture', 'deny')).toBe(false);
      expect(service.isPaymentSuccess('capture', 'challenge')).toBe(false);
    });

    it('status non-sukses → gagal', () => {
      expect(service.isPaymentSuccess('pending')).toBe(false);
      expect(service.isPaymentSuccess('expire')).toBe(false);
    });
  });

  describe('createSnapTransaction', () => {
    it('mengirim callbacks.finish saat finishCallbackUrl diisi', async () => {
      process.env.MIDTRANS_SERVER_KEY = 'Mid-server-test';
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ token: 'tok-1', redirect_url: 'https://app.midtrans.com/snap/v4/redirection/1' }),
      });
      vi.stubGlobal('fetch', fetchMock);

      await service.createSnapTransaction({
        orderId: 'ORD-1-123',
        grossAmount: 5000,
        customerFirstName: 'Budi',
        customerEmail: 'budi@example.com',
        customerPhone: '081234567890',
        finishCallbackUrl: 'https://achila-laundary.web.id/orders/uuid-1/payment/success',
      });

      const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
      expect(body.callbacks).toEqual({
        finish: 'https://achila-laundary.web.id/orders/uuid-1/payment/success',
      });
      vi.unstubAllGlobals();
    });
  });
});
