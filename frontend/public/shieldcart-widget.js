/**
 * ShieldCart Embeddable Checkout Widget (Drop-in script for existing merchant checkouts).
 * Usage:
 *   <div id="shieldcart-widget" data-subtotal="2499" data-api="https://shieldcart-backend.onrender.com"></div>
 *   <script src="https://embedded-return-shipping-protection-delta.vercel.app/shieldcart-widget.js"></script>
 */
(function () {
  function formatINR(amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function computeFee(subtotal, cfg) {
    if (!cfg) return 0;
    if (cfg.pricingModel === 'FIXED') return Number(cfg.fixedFee || 0);
    if (cfg.pricingModel === 'TIERED') {
      return subtotal <= Number(cfg.tierLowThreshold || 0) ? Number(cfg.tierLowFee || 0) : Number(cfg.tierHighFee || 0);
    }
    return Math.round(subtotal * (Number(cfg.percentageRate || 0) / 100) * 100) / 100;
  }

  async function mountWidget(el) {
    const apiBase = el.getAttribute('data-api') || 'https://shieldcart-backend.onrender.com';
    const subtotal = Number(el.getAttribute('data-subtotal') || 0);
    let config = {
      planName: 'Return & Shipping Protection',
      pricingModel: 'PERCENTAGE',
      percentageRate: 5,
      claimWindowDays: 30,
      coveredReasons: ['LOST', 'STOLEN', 'DAMAGED', 'RETURN_SHIPPING'],
    };

    try {
      const res = await fetch(apiBase + '/api/embed/widget-config');
      if (res.ok) config = await res.json();
    } catch {
      // Fallback to default display config when offline
    }

    const fee = computeFee(subtotal, config);
    el.innerHTML =
      '<div style="border:1px solid #cbd5e1;border-radius:10px;padding:14px;background:#f8fafc;font-family:sans-serif">' +
      '<label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer">' +
      '<input type="checkbox" style="margin-top:3px;width:18px;height:18px" />' +
      '<div>' +
      '<strong style="color:#0f4c81">' + config.planName + ' (+' + formatINR(fee) + ')</strong>' +
      '<div style="font-size:13px;color:#475569;margin-top:4px">' +
      'Optional coverage for Lost, Stolen, Damaged parcels & Return Shipping within ' + config.claimWindowDays + ' days.' +
      '</div></div></label></div>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('#shieldcart-widget').forEach(mountWidget);
  });
})();
