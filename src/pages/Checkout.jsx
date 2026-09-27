// src/pages/Checkout.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../components/ui/Button';
import useCartStore from '../store/useCartStore';
import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';

const steps = ['Contact', 'Delivery', 'Payment', 'Confirmation'];

export default function Checkout() {
  const [step, setStep] = useState(0);
  const { items } = useCartStore();
  const prefersReduced = useReducedMotion();
  const pageTransition = usePageTransition();
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const total = subtotal >= 2000 ? subtotal : subtotal + 300;
  const orderNumber = 'MV-' + Math.random().toString(36).substr(2, 6).toUpperCase();

  const [direction, setDirection] = useState(0);
  const move = (newStep) => { setDirection(newStep > step ? 1 : -1); setStep(newStep); };

  const stepVariants = prefersReduced ? {} : {
    enter: (dir) => ({ x: dir > 0 ? 50 : -50, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir < 0 ? 50 : -50, opacity: 0 }),
  };

  return (
    <motion.div {...pageTransition} className="max-w-3xl mx-auto px-4 pt-24 pb-16">
      <div className="flex items-center justify-between mb-10">
        {steps.map((label, i) => (
          <div key={label} className="flex items-center flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${i <= step ? 'bg-leaf text-white' : 'bg-mist text-soil'}`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`ml-2 text-sm ${i <= step ? 'text-forest font-medium' : 'text-soil/50'}`}>{label}</span>
            {i < steps.length - 1 && <div className="flex-1 h-px mx-2 bg-mist" />}
          </div>
        ))}
      </div>
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div key={step} custom={direction} variants={stepVariants} initial={prefersReduced ? false : "enter"} animate="center" exit={prefersReduced ? false : "exit"} className="bg-white rounded-2xl shadow-sm p-8">
          {step === 0 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">Contact Information</h2>
              <input placeholder="Full Name" className="w-full mb-3 px-4 py-3 border rounded-lg" />
              <input placeholder="Email" className="w-full mb-3 px-4 py-3 border rounded-lg" />
              <input placeholder="Phone" className="w-full px-4 py-3 border rounded-lg" />
            </div>
          )}
          {step === 1 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">Delivery Details</h2>
              <input placeholder="County" className="w-full mb-3 px-4 py-3 border rounded-lg" />
              <input placeholder="Town / Area" className="w-full mb-3 px-4 py-3 border rounded-lg" />
              <textarea placeholder="Specific directions (optional)" className="w-full px-4 py-3 border rounded-lg" rows={2} />
            </div>
          )}
          {step === 2 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">Payment Method</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf"><input type="radio" name="payment" defaultChecked /> <span>M-Pesa (Lipa na M-Pesa)</span></label>
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf"><input type="radio" name="payment" /> <span>Credit / Debit Card</span></label>
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf"><input type="radio" name="payment" /> <span>Pay on Delivery</span></label>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="text-center">
              <motion.div initial={prefersReduced ? false : { scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 bg-leaf/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg viewBox="0 0 24 24" className="h-10 w-10 text-leaf" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <motion.path d="M4 12l4 4L20 6" initial={prefersReduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: prefersReduced ? 0 : 0.6 }} />
                </svg>
              </motion.div>
              <h2 className="font-display text-2xl text-forest">Order Confirmed!</h2>
              <p className="text-soil mt-2">Order #{orderNumber}</p>
              <p className="text-sm text-soil/60 mt-1">Total: KES {total.toLocaleString()}</p>
              <p className="mt-4 text-sm">We'll send you updates via SMS.</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="flex justify-between mt-6">
        {step > 0 && step < 3 ? (
          <Button variant="ghost" onClick={() => move(step - 1)}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        ) : <div />}
        {step < 2 ? (
          <Button onClick={() => move(step + 1)}>Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
        ) : step === 2 ? (
          <Button onClick={() => move(3)}>Place Order</Button>
        ) : (
          <Button onClick={() => window.location.href = '/'}>Continue Shopping</Button>
        )}
      </div>
    </motion.div>
  );
}

/**
 * FOR COMPARISON PURPOSES
 * 
 * // src/pages/Checkout.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../components/ui/Button';
import useCartStore from '../store/useCartStore';
import useReducedMotion from '../hooks/useReducedMotion';

const steps = ['Contact', 'Delivery', 'Payment', 'Confirmation'];

export default function Checkout() {
  const [step, setStep] = useState(0);
  const { items } = useCartStore();
  const prefersReduced = useReducedMotion();
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const total = subtotal >= 2000 ? subtotal : subtotal + 300;
  const orderNumber = 'MV-' + Math.random().toString(36).substr(2, 6).toUpperCase();

  const [direction, setDirection] = useState(0);
  const move = (newStep) => {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
  };

  const stepVariants = prefersReduced ? {} : {
    enter: (dir) => ({ x: dir > 0 ? 50 : -50, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir < 0 ? 50 : -50, opacity: 0 }),
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      animate={prefersReduced ? false : { opacity: 1, y: 0 }}
      exit={prefersReduced ? false : { opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto px-4 pt-24 pb-16"
    >
      <div className="flex items-center justify-between mb-10">
        {steps.map((label, i) => (
          <div key={label} className="flex items-center flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${i <= step ? 'bg-leaf text-white' : 'bg-mist text-soil'}`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`ml-2 text-sm ${i <= step ? 'text-forest font-medium' : 'text-soil/50'}`}>{label}</span>
            {i < steps.length - 1 && <div className="flex-1 h-px mx-2 bg-mist" />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          variants={stepVariants}
          initial={prefersReduced ? false : "enter"}
          animate="center"
          exit={prefersReduced ? false : "exit"}
          className="bg-white rounded-2xl shadow-sm p-8"
        >
          {step === 0 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">Contact Information</h2>
              <input placeholder="Full Name" className="w-full mb-3 px-4 py-3 border rounded-lg" />
              <input placeholder="Email" className="w-full mb-3 px-4 py-3 border rounded-lg" />
              <input placeholder="Phone" className="w-full px-4 py-3 border rounded-lg" />
            </div>
          )}
          {step === 1 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">Delivery Details</h2>
              <input placeholder="County" className="w-full mb-3 px-4 py-3 border rounded-lg" />
              <input placeholder="Town / Area" className="w-full mb-3 px-4 py-3 border rounded-lg" />
              <textarea placeholder="Specific directions (optional)" className="w-full px-4 py-3 border rounded-lg" rows={2} />
            </div>
          )}
          {step === 2 && (
            <div>
              <h2 className="font-display text-2xl text-forest mb-4">Payment Method</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf">
                  <input type="radio" name="payment" defaultChecked /> <span>M-Pesa (Lipa na M-Pesa)</span>
                </label>
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf">
                  <input type="radio" name="payment" /> <span>Credit / Debit Card</span>
                </label>
                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:border-leaf">
                  <input type="radio" name="payment" /> <span>Pay on Delivery</span>
                </label>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="text-center">
              <motion.div
                initial={prefersReduced ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                className="w-20 h-20 bg-leaf/10 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <svg viewBox="0 0 24 24" className="h-10 w-10 text-leaf" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <motion.path
                    d="M4 12l4 4L20 6"
                    initial={prefersReduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: prefersReduced ? 0 : 0.6 }}
                  />
                </svg>
              </motion.div>
              <h2 className="font-display text-2xl text-forest">Order Confirmed!</h2>
              <p className="text-soil mt-2">Order #{orderNumber}</p>
              <p className="text-sm text-soil/60 mt-1">Total: KES {total.toLocaleString()}</p>
              <p className="mt-4 text-sm">We'll send you updates via SMS.</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-6">
        {step > 0 && step < 3 ? (
          <Button variant="ghost" onClick={() => move(step - 1)}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        ) : <div />}
        {step < 2 ? (
          <Button onClick={() => move(step + 1)}>Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
        ) : step === 2 ? (
          <Button onClick={() => move(3)}>Place Order</Button>
        ) : (
          <Button onClick={() => window.location.href = '/'}>Continue Shopping</Button>
        )}
      </div>
    </motion.div>
  );
}
 * 
 * 
*/