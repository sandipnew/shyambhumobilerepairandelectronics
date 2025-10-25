/*
Shyambhu Mobile Repair & Electronics
Upgraded local React single-file app (App.jsx)
Features:
- Dark + neon-blue theme
- 3 categories with separate add-product forms (Mobile Accessories, Electronics Items, Wiring & Electrical)
- When you add a product from a category, it appears only in that category
- Sample products preloaded so you can see how it works
- Products stored in localStorage so they persist on your machine
- Uses Framer Motion for soft realistic animations
- **Admin login**: only logged-in admin (password: 0927) can add products

How to use:
1) Create a React project (Vite recommended):
   npm create vite@latest shyambhu-site -- --template react
   cd shyambhu-site
2) Install dependency:
   npm install framer-motion
3) Replace src/App.jsx with this file content.
4) Ensure Tailwind (optional) or add your own CSS. This file uses simple inline classes; works without Tailwind but looks best with Tailwind.
5) Run: npm install && npm run dev

*/

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ['Mobile Accessories', 'Electronics Items', 'Wiring & Electrical'];
const STORAGE_KEY = 'shyambhu_category_products_v2';
const ADMIN_PASSWORD = '0927'; // as requested by shop owner

const sampleProducts = [
  { id: 'm-1', category: 'Mobile Accessories', name: 'Fast Charger 18W', price: '399', desc: 'USB-C fast charger, compact', image: 'https://picsum.photos/seed/charger/600/400' },
  { id: 'm-2', category: 'Mobile Accessories', name: 'Tempered Glass', price: '149', desc: '9H tempered glass protector', image: 'https://picsum.photos/seed/glass/600/400' },
  { id: 'e-1', category: 'Electronics Items', name: 'Bluetooth Speaker', price: '1299', desc: 'Portable speaker with bass boost', image: 'https://picsum.photos/seed/speaker/600/400' },
  { id: 'e-2', category: 'Electronics Items', name: 'Portable LED Lamp', price: '799', desc: 'Rechargeable LED desk lamp', image: 'https://picsum.photos/seed/lamp/600/400' },
  { id: 'w-1', category: 'Wiring & Electrical', name: 'Copper Wire 2.5mm', price: '120/m', desc: 'Pure copper, insulated', image: 'https://picsum.photos/seed/wire/600/400' },
  { id: 'w-2', category: 'Wiring & Electrical', name: '2 Pin Switch', price: '60', desc: 'Durable switch, easy install', image: 'https://picsum.photos/seed/switch/600/400' }
];

function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleProducts;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : sampleProducts;
  } catch (e) {
    return sampleProducts;
  }
}

function saveProducts(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

export default function App() {
  const [products, setProducts] = useState(loadProducts);
  const [activeCat, setActiveCat] = useState(CATEGORIES[0]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', desc: '', imageData: null });
  const [toast, setToast] = useState('');

  // Admin login state
  const [adminLogged, setAdminLogged] = useState(() => localStorage.getItem('shyambhu_admin') === '1');
  const [showLogin, setShowLogin] = useState(false);
  const [loginPass, setLoginPass] = useState('');

  useEffect(() => saveProducts(products), [products]);
  useEffect(() => { if(!toast) return; const t=setTimeout(()=>setToast(''),3000); return ()=>clearTimeout(t); }, [toast]);

  function addProduct(e){
    e.preventDefault();
    if(!adminLogged){ setToast('पहले लॉगिन करें (Admin)'); return; }
    if(!form.name || !form.price){ setToast('कृपया नाम और कीमत डालें'); return; }
    const newP = { id: 'p-'+Date.now(), category: activeCat, name: form.name, price: form.price, desc: form.desc, image: form.imageData || null };
    setProducts(prev => [newP, ...prev]);
    setForm({ name:'', price:'', desc:'', imageData:null });
    setShowAdd(false);
    setToast('प्रोडक्ट जोड़ा गया');
  }

  function handleFile(e){
    const f = e.target.files && e.target.files[0];
    if(!f) return;
    const r = new FileReader();
    r.onload = ()=> setForm(prev=> ({...prev, imageData: r.result}));
    r.readAsDataURL(f);
  }

  function deleteProduct(id){
    if(!adminLogged){ setToast('केवल admin ही मिटा सकता है'); return; }
    if(!confirm('क्या आप हटाना चाहते हैं?')) return;
    setProducts(prev => prev.filter(p=>p.id!==id));
    setToast('प्रोडक्ट हटाया गया');
  }

  function tryLogin(e){
    e.preventDefault();
    if(loginPass === ADMIN_PASSWORD){
      setAdminLogged(true);
      localStorage.setItem('shyambhu_admin','1');
      setShowLogin(false);
      setLoginPass('');
      setToast('Admin के रूप में लॉग इन हो गया');
    } else {
      setToast('गलत पासवर्ड');
    }
  }

  function logoutAdmin(){
    setAdminLogged(false);
    localStorage.removeItem('shyambhu_admin');
    setToast('Admin लॉग आउट हो गया');
  }

  const visible = products.filter(p => p.category === activeCat);

  return (
    <div className="min-h-screen bg-[#05060a] text-white font-sans">
      {/* Header */}
      <header className="max-w-6xl mx-auto p-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-blue-300">Shyambhu Mobile Repair & Electronics</h1>
          <p className="text-sm text-gray-400">Sandip Kumar Verma • 9831367071</p>
          <p className="text-sm text-gray-500">Jhuthaam Near Petrolpump, Bharkatta Road, Birni, Giridih, Jharkhand</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="tel:9831367071" className="px-3 py-2 bg-blue-600 rounded-md">Call</a>
          {adminLogged ? (
            <>
              <button onClick={()=>{ setShowAdd(true); setActiveCat(CATEGORIES[0]); }} className="px-3 py-2 bg-yellow-400 rounded-md">Add Product</button>
              <button onClick={logoutAdmin} className="px-3 py-2 border rounded-md">Logout</button>
            </>
          ) : (
            <button onClick={()=>setShowLogin(true)} className="px-3 py-2 border rounded-md">Admin Login</button>
          )}
        </div>
      </header>

      {/* Category Tabs */}
      <nav className="max-w-6xl mx-auto px-4 flex gap-3 items-center overflow-x-auto">
        {CATEGORIES.map(cat=> (
          <button key={cat} onClick={()=>setActiveCat(cat)} className={`py-2 px-3 rounded-md text-sm ${activeCat===cat? 'bg-gradient-to-r from-blue-500/40 to-blue-400/20 text-blue-200':'text-gray-400 hover:text-blue-300'}`}>
            {cat}
          </button>
        ))}
      </nav>

      <main className="max-w-6xl mx-auto p-4">
        {/* Category Header + Add button */}
        <div className="flex items-center justify-between mt-6">
          <motion.h2 initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} className="text-xl font-semibold text-blue-200">{activeCat}</motion.h2>
          <div className="flex items-center gap-2">
            {adminLogged ? (
              <button onClick={()=>setShowAdd(true)} className="px-3 py-2 bg-green-500 rounded-md">Add to {activeCat.split(' ')[0]}</button>
            ) : (
              <button onClick={()=>setShowLogin(true)} className="px-3 py-2 border rounded-md">Admin Login to Add</button>
            )}
            <button onClick={()=>{ setProducts(sampleProducts); setToast('Sample products restored'); }} className="px-3 py-2 border rounded">Restore Samples</button>
          </div>
        </div>

        {/* Products Grid */}
        <section className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {visible.map(p=> (
              <motion.article key={p.id} layout initial={{opacity:0,scale:0.98}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.96}} className="bg-[#0b0c10] rounded-xl p-4 border border-blue-500/10">
                {p.image ? <img src={p.image} alt={p.name} className="w-full h-40 object-cover rounded-md mb-3"/> : <div className="h-40 bg-gray-900 mb-3 rounded-md flex items-center justify-center text-gray-500">No Image</div>}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-200">{p.name}</h3>
                    <p className="text-sm text-gray-400">{p.desc}</p>
                    <div className="mt-2 font-bold text-blue-300">₹{p.price}</div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={()=> navigator.clipboard.writeText(`${p.name} - ${p.price}`)} className="text-xs px-2 py-1 border rounded">Share</button>
                    {adminLogged && <button onClick={()=>deleteProduct(p.id)} className="text-xs px-2 py-1 bg-red-600 rounded">Delete</button>}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>

          {visible.length===0 && (
            <div className="col-span-full text-center text-gray-400 p-8 border border-dashed rounded">Is category me koi product nahi hai. "Add to {activeCat.split(' ')[0]}" se add karein.</div>
          )}
        </section>
      </main>

      {/* Add Modal */}
      <AnimatePresence>
        {showAdd && adminLogged && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4">
            <motion.div initial={{y:20,scale:0.98}} animate={{y:0,scale:1}} exit={{y:20,scale:0.98}} className="w-full max-w-xl bg-[#07080b] rounded-xl p-6 border border-blue-500/20">
              <div className="flex items-center justify-between">
                <h4 className="text-lg text-blue-200">Add Product to {activeCat}</h4>
                <button onClick={()=>setShowAdd(false)} className="text-gray-400">Close</button>
              </div>

              <form className="mt-4 space-y-3" onSubmit={addProduct}>
                <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Product Name" className="w-full p-2 rounded bg-black border border-blue-500/20" />
                <input value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="Price (e.g. 399)" className="w-full p-2 rounded bg-black border border-blue-500/20" />
                <textarea value={form.desc} onChange={e=>setForm({...form,desc:e.target.value})} placeholder="Short description" className="w-full p-2 rounded bg-black border border-blue-500/20" />
                <div>
                  <label className="text-sm text-gray-400">Image (optional)</label>
                  <input type="file" accept="image/*" onChange={handleFile} className="block mt-2" />
                  {form.imageData && <img src={form.imageData} alt="preview" className="mt-2 w-40 h-28 object-contain rounded" />}
                </div>
                <div className="flex items-center gap-3">
                  <button type="submit" className="px-4 py-2 bg-blue-600 rounded">Add Product</button>
                  <button type="button" onClick={()=>{ setForm({name:'',price:'',desc:'',imageData:null}); }} className="px-4 py-2 border rounded">Reset</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && !adminLogged && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4">
            <motion.div initial={{y:20,scale:0.98}} animate={{y:0,scale:1}} exit={{y:20,scale:0.98}} className="w-full max-w-md bg-[#07080b] rounded-xl p-6 border border-blue-500/20">
              <div className="flex items-center justify-between">
                <h4 className="text-lg text-blue-200">Admin Login</h4>
                <button onClick={()=>setShowLogin(false)} className="text-gray-400">Close</button>
              </div>
              <form className="mt-4 space-y-3" onSubmit={tryLogin}>
                <input type="password" value={loginPass} onChange={e=>setLoginPass(e.target.value)} placeholder="Enter admin password" className="w-full p-2 rounded bg-black border border-blue-500/20" />
                <div className="flex items-center gap-3">
                  <button type="submit" className="px-4 py-2 bg-blue-600 rounded">Login</button>
                  <button type="button" onClick={()=>{ setLoginPass(''); }} className="px-4 py-2 border rounded">Reset</button>
                </div>
                <p className="text-xs text-gray-500">(admin password aapne diya: 0927)</p>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      {toast && <motion.div initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} className="fixed right-6 bottom-6 bg-blue-600 text-white px-4 py-2 rounded">{toast}</motion.div>}

      <footer className="max-w-6xl mx-auto p-4 text-sm text-gray-500 text-center">© {new Date().getFullYear()} Shyambhu Mobile Repair & Electronics — Sandip Kumar Verma • 9831367071</footer>
    </div>
  );
}
