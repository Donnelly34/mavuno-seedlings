// src/pages/Cart.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import ButtonLink from '../components/ui/ButtonLink';
import ProductImage from '../components/product/ProductImage';
import {
  iconButtonProps,
  TOUCH_TARGET_MIN,
} from '../design/accessibility/interaction';
import useCartStore from '../store/useCartStore';
import usePageTransition from '../hooks/usePageTransition';
import useReducedMotion from '../hooks/useReducedMotion';

const DELIVERY_FEE = 300;
const FREE_DELIVERY_THRESHOLD = 2000;

export default function Cart() {
  const { items, removeItem, updateQty, clearCart } = useCartStore();
  const [county, setCounty] = useState('');
  const prefersReduced = useReducedMotion();
  const pageTransition = usePageTransition();

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  return (
    <motion.div {...pageTransition} className="max-w-5xl mx-auto px-4 pt-24 pb-16">
      <h1 className="font-display text-4xl text-forest mb-8">Your Cart</h1>
      {items.length === 0 ? (
        <motion.div initial={prefersReduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
          <ShoppingBag className="h-16 w-16 text-soil/30 mx-auto mb-4" />
          <p className="text-soil mb-6">Your cart is empty. Start growing!</p>
          <ButtonLink to="/shop">Browse Seedlings</ButtonLink>
        </motion.div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map(item => (
                <motion.div key={item.product.id} initial={prefersReduced ? false : { x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={prefersReduced ? false : { x: -50, opacity: 0 }} className="flex gap-4 bg-white rounded-xl p-4 shadow-sm">
                  <ProductImage product={item.product} className="w-24 h-24 object-cover rounded-lg" />
                  <div className="flex-1">
                    <h3 className="font-medium text-forest">{item.product.name}</h3>
                    <p className="text-sm text-soil">KES {item.product.price.toLocaleString()} / each</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button {...iconButtonProps('Decrease quantity')} onClick={() => updateQty(item.product.id, item.quantity - 1)} className={`${TOUCH_TARGET_MIN} p-1 border rounded`}><Minus className="h-4 w-4" aria-hidden="true" /></button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button {...iconButtonProps('Increase quantity')} onClick={() => updateQty(item.product.id, item.quantity + 1)} className={`${TOUCH_TARGET_MIN} p-1 border rounded`}><Plus className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-forest">KES {(item.product.price * item.quantity).toLocaleString()}</p>
                    <button {...iconButtonProps(`Remove ${item.product.name} from cart`)} onClick={() => removeItem(item.product.id)} className="text-red-500 hover:text-red-700 mt-3"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <button onClick={clearCart} className="text-sm text-forest">Clear cart</button>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm h-fit">
            <h2 className="font-display text-xl text-forest mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>KES {subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>{delivery === 0 ? 'Free' : `KES ${delivery}`}</span></div>
              <div className="border-t pt-3 flex justify-between font-bold text-forest"><span>Total</span><span>KES {total.toLocaleString()}</span></div>
            </div>
            <div className="mt-4">
              <label className="text-xs text-soil">Delivery County</label>
              <select value={county} onChange={e => setCounty(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-lg">
                <option value="">Select county</option>
                <option value="Nairobi">Nairobi</option>
                <option value="Kiambu">Kiambu</option>
                <option value="Machakos">Machakos</option>
              </select>
            </div>
            <ButtonLink to="/checkout" className="mt-6 w-full">Proceed to Checkout</ButtonLink>
          </div>
        </div>
      )}
    </motion.div>
  );
}