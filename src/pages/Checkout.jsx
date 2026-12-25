// src/pages/Checkout.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';

import Button from '../components/ui/Button';
import useCartStore from '../store/useCartStore';
import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';

const steps = ['Contact', 'Delivery', 'Payment', 'Confirmation'];

const inputClass =
  'w-full mb-3 px-4 py-3 border rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/50';

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function Checkout() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const { items } = useCartStore();
  const prefersReduced = useReducedMotion();
  const pageTransition = usePageTransition();

  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [delivery, setDelivery] = useState({
    county: '',
    town: '',
    directions: '',
  });
  const [orderNumber] = useState(
    () => 'MV-DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase()
  );

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  // Existing demonstration rule. Real delivery pricing is an unresolved
  // owner decision (D-20 direction: every delivery is chargeable).
  // TODO: replace this flat fee/threshold with a server-issued DeliveryQuote
  // once the delivery zones and rates are approved (see
  // backend/src/shared/policies/delivery-pricing.ts, BD-11–BD-14).
  const total = subtotal >= 2000 ? subtotal : subtotal + 300;

  const canContinue =
    step === 0
      ? contact.name.trim().length > 0 &&
        isValidEmail(contact.email) &&
        contact.phone.trim().length > 0
      : step === 1
        ? delivery.county.trim().length > 0 && delivery.town.trim().length > 0
        : true;

  const move = (newStep) => {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
  };

  const stepVariants = prefersReduced
    ? {}
    : {
        enter: (dir) => ({ x: dir > 0 ? 50 : -50, opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir) => ({ x: dir < 0 ? 50 : -50, opacity: 0 }),
      };

  return (
    <motion.div {...pageTransition} className="max-w-3xl mx-auto px-4 pt-24 pb-16">
      <p className="mb-6 rounded-lg border border-clay/30 bg-clay/5 px-4 py-3 text-xs leading-relaxed text-soil">
        Demonstration checkout: no order is persisted and no payment is
        processed. Delivery pricing is illustrative until owner-approved rates
        exist.
      </p>

      <h1 className="sr-only">Checkout</h1>

      <div className="mb-10">
        <div className="flex items-center">
          {steps.map((label, i) => (
            <div
              key={label}
              className="flex flex-1 items-center last:flex-none"
              aria-current={i === step ? 'step' : undefined}
            >
              <div
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-medium ${
                  i <= step ? 'bg-leaf text-white' : 'bg-mist text-soil'
                }`}
              >
                {i < step ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
              </div>
              <span
                className={`ml-2 hidden text-sm sm:inline ${
                  i <= step ? 'text-forest font-medium' : 'text-soil/50'
                }`}
              >
                {label}
              </span>
              {i < steps.length - 1 && (
                <div className="flex-1 h-px mx-2 bg-mist" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>

        {/* Labels sit under the connected track on narrow screens so the
            fourth step cannot force the page wider than the viewport. */}
        <div className="mt-2 grid grid-cols-4 gap-1 sm:hidden">
          {steps.map((label, i) => (
            <span
              key={label}
              className={`min-w-0 break-words text-center text-[10px] leading-tight ${
                i <= step ? 'text-forest font-medium' : 'text-soil/50'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          variants={stepVariants}
          initial={prefersReduced ? false : 'enter'}
          animate="center"
          exit={prefersReduced ? false : 'exit'}
          className="bg-white rounded-2xl shadow-sm p-8"
        >
          {step === 0 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">
                Contact Information
              </h2>

              <label htmlFor="checkout-name" className="sr-only">
                Full name
              </label>
              <input
                id="checkout-name"
                value={contact.name}
                onChange={(event) =>
                  setContact({ ...contact, name: event.target.value })
                }
                placeholder="Full Name"
                autoComplete="name"
                required
                className={inputClass}
              />

              <label htmlFor="checkout-email" className="sr-only">
                Email
              </label>
              <input
                id="checkout-email"
                type="email"
                value={contact.email}
                onChange={(event) =>
                  setContact({ ...contact, email: event.target.value })
                }
                placeholder="Email"
                autoComplete="email"
                required
                className={inputClass}
              />

              <label htmlFor="checkout-phone" className="sr-only">
                Phone
              </label>
              <input
                id="checkout-phone"
                type="tel"
                value={contact.phone}
                onChange={(event) =>
                  setContact({ ...contact, phone: event.target.value })
                }
                placeholder="Phone"
                autoComplete="tel"
                required
                className={inputClass}
              />
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">
                Delivery Details
              </h2>

              <label htmlFor="checkout-county" className="sr-only">
                County
              </label>
              <input
                id="checkout-county"
                value={delivery.county}
                onChange={(event) =>
                  setDelivery({ ...delivery, county: event.target.value })
                }
                placeholder="County"
                autoComplete="address-level1"
                required
                className={inputClass}
              />

              <label htmlFor="checkout-town" className="sr-only">
                Town or area
              </label>
              <input
                id="checkout-town"
                value={delivery.town}
                onChange={(event) =>
                  setDelivery({ ...delivery, town: event.target.value })
                }
                placeholder="Town / Area"
                autoComplete="address-level2"
                required
                className={inputClass}
              />

              <label htmlFor="checkout-directions" className="sr-only">
                Specific directions
              </label>
              <textarea
                id="checkout-directions"
                value={delivery.directions}
                onChange={(event) =>
                  setDelivery({ ...delivery, directions: event.target.value })
                }
                placeholder="Specific directions (optional)"
                className={inputClass}
                rows={2}
              />
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">
                Payment Method
              </h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf">
                  <input type="radio" name="payment" defaultChecked />
                  <span>M-Pesa (Lipa na M-Pesa)</span>
                </label>
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf">
                  <input type="radio" name="payment" />
                  <span>Credit / Debit Card</span>
                </label>
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf">
                  <input type="radio" name="payment" />
                  <span>Pay on Delivery</span>
                </label>
              </div>
              <p className="mt-4 text-xs text-soil">
                Payment selection is a demonstration only. No payment is
                collected in this checkout.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="text-center">
              <motion.div
                initial={prefersReduced ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                className="w-20 h-20 bg-leaf/10 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-10 w-10 text-forest"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M4 12l4 4L20 6"
                    initial={prefersReduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: prefersReduced ? 0 : 0.6 }}
                  />
                </svg>
              </motion.div>
              <h2 className="font-display text-2xl text-forest">
                Demonstration Complete
              </h2>
              <p className="text-soil mt-2">Reference #{orderNumber}</p>
              <p className="text-sm text-soil/60 mt-1">
                Total: KES {total.toLocaleString()}
              </p>
              <p className="mt-4 text-sm">
                This is a simulated confirmation. No order was created and no
                payment was taken.
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-6">
        {step > 0 && step < 3 ? (
          <Button variant="ghost" onClick={() => move(step - 1)}>
            <ChevronLeft className="h-4 w-4 mr-1" aria-hidden="true" /> Back
          </Button>
        ) : (
          <div />
        )}

        {step < 2 ? (
          <Button onClick={() => move(step + 1)} disabled={!canContinue}>
            Next <ChevronRight className="h-4 w-4 ml-1" aria-hidden="true" />
          </Button>
        ) : step === 2 ? (
          <Button onClick={() => move(3)} disabled={items.length === 0}>
            Place Order
          </Button>
        ) : (
          <Button onClick={() => navigate('/shop')}>
            Continue Shopping
          </Button>
        )}
      </div>
    </motion.div>
  );
}
