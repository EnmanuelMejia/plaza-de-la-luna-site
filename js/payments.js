/* ═════════ Plaza de la Luna — payments.js ═════════
   Payment processor adapters + account ledger helpers.
   Every adapter exposes the same contract:
     adapter.process({amount, currency, card, unit, concept})
       → Promise<{ok, mode:'demo'|'live', ref, message}>
   In demo mode (or when a processor is not configured live) the
   adapter SIMULATES approval and says so. A live adapter posts to
   the configured backend endpoint, which performs the real Azul /
   CardNet / Stripe / PayPal call server-side — secret keys never
   belong in the browser.                                        */
'use strict';

function makeRef(prefix) {
  const n = new Date();
  return prefix + '-' + n.getFullYear() + String(n.getMonth() + 1).padStart(2, '0') + '-' +
    Math.random().toString(36).slice(2, 7).toUpperCase();
}
const demoDelay = ms => new Promise(r => setTimeout(r, ms));

async function livePost(endpoint, payload) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json(); // expected: {ok:true, ref:'…'}
}

const Payments = {

  adapters: {

    /* AZUL — Banco Popular gateway (redirect/API via your backend). */
    azul: {
      async process(req) {
        if (!processorIsLive('azul')) return demoApprove('AZUL');
        const cfg = PLAZA_CONFIG.processors.azul;
        const out = await livePost(cfg.endpoint, {
          merchantId: cfg.merchantId, amount: req.amount, currency: req.currency,
          unit: req.unit, concept: req.concept, cardToken: req.cardToken || null
        });
        return { ok: !!out.ok, mode: 'live', ref: out.ref || makeRef('AZUL'), message: out.message || '' };
      }
    },

    /* CARDNET — Consorcio de Tarjetas Dominicanas. */
    cardnet: {
      async process(req) {
        if (!processorIsLive('cardnet')) return demoApprove('CDNT');
        const cfg = PLAZA_CONFIG.processors.cardnet;
        const out = await livePost(cfg.endpoint, {
          merchantId: cfg.merchantId, amount: req.amount, currency: req.currency,
          unit: req.unit, concept: req.concept, cardToken: req.cardToken || null
        });
        return { ok: !!out.ok, mode: 'live', ref: out.ref || makeRef('CDNT'), message: out.message || '' };
      }
    },

    /* STRIPE — international cards; backend creates the PaymentIntent. */
    stripe: {
      async process(req) {
        if (!processorIsLive('stripe')) return demoApprove('STRIPE');
        const cfg = PLAZA_CONFIG.processors.stripe;
        const out = await livePost(cfg.endpoint, {
          amount: req.amount, currency: req.currency, unit: req.unit,
          concept: req.concept, paymentMethod: req.paymentMethod || null
        });
        return { ok: !!out.ok, mode: 'live', ref: out.ref || makeRef('STRIPE'), message: out.message || '' };
      }
    },

    /* PAYPAL — backend creates/captures the order. */
    paypal: {
      async process(req) {
        if (!processorIsLive('paypal')) return demoApprove('PPL');
        const cfg = PLAZA_CONFIG.processors.paypal;
        const out = await livePost(cfg.endpoint, {
          amount: req.amount, currency: req.currency, unit: req.unit, concept: req.concept
        });
        return { ok: !!out.ok, mode: 'live', ref: out.ref || makeRef('PPL'), message: out.message || '' };
      }
    }
  },

  /* Process through the chosen adapter (falls back to the first). */
  async process(processorKey, req) {
    const a = this.adapters[processorKey] || this.adapters.azul;
    return a.process(req);
  },

  /* Available processors for the checkout selector. */
  list() {
    return Object.keys(PLAZA_CONFIG.processors).map(k => ({
      key: k,
      label: PLAZA_CONFIG.processors[k].label,
      currencies: PLAZA_CONFIG.processors[k].currencies,
      live: processorIsLive(k)
    }));
  }
};

async function demoApprove(prefix) {
  await demoDelay(900);
  return { ok: true, mode: 'demo', ref: makeRef(prefix), message: 'demo' };
}

/* ═════════ Ledger helpers ═════════
   state.charges: [{date, concept, amountDOP}]   (dues, late fees…)
   state.payments:[{date, amountDOP, currency, amount, processor, ref…}]
   Statement = charges + payments merged chronologically with a
   running balance.                                               */
const Ledger = {
  entries(state) {
    const ev = [];
    state.charges.forEach(c => ev.push({ date: c.date, concept: c.concept, charge: c.amountDOP, payment: 0, ref: null }));
    state.payments.forEach(p => ev.push({ date: p.date, concept: 'payment', charge: 0, payment: p.amountDOP, ref: p.ref, processor: p.processor || 'azul' }));
    ev.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    let run = 0;
    ev.forEach(e => { run += e.charge - e.payment; e.balance = run; });
    return ev;
  },
  balance(state) {
    const ev = this.entries(state);
    return ev.length ? ev[ev.length - 1].balance : 0;
  }
};
