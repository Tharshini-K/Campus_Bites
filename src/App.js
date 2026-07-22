import React, { useState } from 'react';
import './index.css';
import AdminMenuManager from './AdminMenuManager';

// ============================================================
//  COGNITO CONFIG
// ============================================================
const POOL_ID = 'us-east-1_TUAuAlYai';
const CLIENT_ID = '2laevpur4rsl1ugdb2slh8v8nm';

function getPool() {
  if (typeof window.AmazonCognitoIdentity === 'undefined') {
    console.error('SDK not loaded');
    return null;
  }
  return new window.AmazonCognitoIdentity.CognitoUserPool({
    UserPoolId: POOL_ID,
    ClientId: CLIENT_ID,
  });
}

function getCognitoUser(email) {
  const pool = getPool();
  if (!pool) return null;
  return new window.AmazonCognitoIdentity.CognitoUser({
    Username: email,
    Pool: pool,
  });
}

function getGroups(session) {
  try {
    return session.getIdToken().decodePayload()['cognito:groups'] || [];
  } catch (e) {
    return [];
  }
}

function cognitoError(err) {
  const m = err.message || String(err);
  if (m.indexOf('UserNotConfirmedException') > -1)
    return 'Email not verified. Check your inbox.';
  if (m.indexOf('NotAuthorizedException') > -1)
    return 'Incorrect email or password.';
  if (m.indexOf('UserNotFoundException') > -1)
    return 'No account found with this email.';
  if (m.indexOf('UsernameExistsException') > -1)
    return 'An account with this email already exists.';
  if (m.indexOf('InvalidPasswordException') > -1)
    return 'Password needs 8+ chars, uppercase, number & symbol.';
  if (m.indexOf('InvalidParameterException') > -1)
    return 'Invalid details. Check all fields.';
  if (m.indexOf('LimitExceededException') > -1)
    return 'Too many attempts. Wait a few minutes.';
  return m;
}

const AWS_API_URL = process.env.REACT_APP_AWS_API_URL || 'https://m4eu057tz9.execute-api.us-east-1.amazonaws.com/dev';

async function saveUserToAWS(payload) {
  const response = await fetch(`${AWS_API_URL}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.message || `AWS API error ${response.status}`);
  }

  return await response.json();
}

// ============================================================
//  MENU DATA
// ============================================================
const DB = {
  categories: ['All', 'Breakfast', 'Meals', 'Snacks', 'Juices & Drinks', 'Desserts'],
  menuItems: [
    { id: 'm1', img: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&q=80', name: 'Masala Dosa', category: 'Breakfast', price: 35, rating: 4.8, emoji: '🥘', desc: 'Crispy golden dosa with spiced potato filling, sambar & chutney', available: true, prepTime: 8, bestseller: true, veg: true },
    { id: 'm2', img: 'https://images.unsplash.com/photo-1630851840633-f96999247032?w=400&q=80', name: 'Idli Sambar (3)', category: 'Breakfast', price: 25, rating: 4.6, emoji: '🍲', desc: 'Soft steamed idlis with hot sambar & coconut chutney', available: true, prepTime: 5, bestseller: false, veg: true },
    { id: 'm3', img: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&q=80', name: 'Ven Pongal', category: 'Breakfast', price: 30, rating: 4.5, emoji: '🥙', desc: 'Creamy rice & moong dal with ghee, pepper & cashews', available: true, prepTime: 7, bestseller: true, veg: true },
    { id: 'm4', img: 'https://images.unsplash.com/photo-1626200419199-391ae4be7a41?w=400&q=80', name: 'Poha', category: 'Breakfast', price: 20, rating: 4.2, emoji: '🍜', desc: 'Light flattened rice with onion, chilli, curry leaves & peanuts', available: true, prepTime: 5, bestseller: false, veg: true },
    { id: 'm5', img: 'https://images.unsplash.com/photo-1631053560632-cf4ee16b1b5d?w=400&q=80', name: 'Chapati + Kurma', category: 'Breakfast', price: 30, rating: 4.4, emoji: '🥠', desc: 'Soft wheat chapati with vegetable kurma gravy', available: true, prepTime: 8, bestseller: false, veg: true },
    { id: 'm6', img: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&q=80', name: 'Puri Bhaji (2)', category: 'Breakfast', price: 30, rating: 4.5, emoji: '🍟', desc: 'Fluffy deep-fried puris with spiced potato bhaji', available: true, prepTime: 7, bestseller: false, veg: true },
    { id: 'm7', img: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80', name: 'Veg Meals', category: 'Meals', price: 70, rating: 4.8, emoji: '🍝', desc: 'Rice, sambar, rasam, 2 kootu, pickle, papad & curd', available: true, prepTime: 12, bestseller: true, veg: true },
    { id: 'm8', img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&q=80', name: 'Chicken Biryani', category: 'Meals', price: 90, rating: 4.9, emoji: '🍗', desc: 'Fragrant basmati with spiced chicken, fried onions & raita', available: true, prepTime: 15, bestseller: true, veg: false },
    { id: 'm9', img: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&q=80', name: 'Veg Biryani', category: 'Meals', price: 65, rating: 4.5, emoji: '🍚', desc: 'Fragrant rice with mixed vegetables & raita', available: true, prepTime: 13, bestseller: false, veg: true },
    { id: 'm10', img: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=400&q=80', name: 'Dal Rice + Papad', category: 'Meals', price: 50, rating: 4.4, emoji: '🍞', desc: 'Dal tadka with steamed white rice, papad & pickle', available: true, prepTime: 8, bestseller: false, veg: true },
    { id: 'm11', img: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80', name: 'Paneer Rice', category: 'Meals', price: 70, rating: 4.5, emoji: '🧀', desc: 'Spiced paneer curry served with steamed basmati rice', available: true, prepTime: 11, bestseller: false, veg: true },
    { id: 'm12', img: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400&q=80', name: 'Curd Rice', category: 'Meals', price: 40, rating: 4.6, emoji: '🍨', desc: 'Cooling curd rice with mustard, curry leaves & green chilli', available: true, prepTime: 5, bestseller: false, veg: true },
    { id: 'm13', img: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80', name: 'Egg Fried Rice', category: 'Meals', price: 60, rating: 4.5, emoji: '🍚', desc: 'Wok-tossed egg fried rice with veggies & soy sauce', available: false, prepTime: 10, bestseller: false, veg: false },
    { id: 'm14', img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80', name: 'Samosa (2 pcs)', category: 'Snacks', price: 15, rating: 4.6, emoji: '🥟', desc: 'Crispy pastry stuffed with spiced potato & peas', available: true, prepTime: 3, bestseller: true, veg: true },
    { id: 'm15', img: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&q=80', name: 'Maggi Noodles', category: 'Snacks', price: 25, rating: 4.7, emoji: '🍜', desc: 'Classic college canteen Maggi with extra masala', available: true, prepTime: 5, bestseller: true, veg: true },
    { id: 'm16', img: 'https://images.unsplash.com/photo-1606491956391-4168f7d4c719?w=400&q=80', name: 'Vada Pav', category: 'Snacks', price: 18, rating: 4.5, emoji: '🌭', desc: 'Spiced potato fritter in a pav bun with chutney', available: true, prepTime: 4, bestseller: false, veg: true },
    { id: 'm17', img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400&q=80', name: 'Bread Omelette', category: 'Snacks', price: 30, rating: 4.4, emoji: '🍳', desc: 'Egg omelette with onion & chilli on toasted bread', available: true, prepTime: 5, bestseller: false, veg: false },
    { id: 'm18', img: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&q=80', name: 'Onion Pakoda', category: 'Snacks', price: 20, rating: 4.5, emoji: '🌮', desc: 'Crispy onion fritters with mint chutney', available: true, prepTime: 5, bestseller: false, veg: true },
    { id: 'm19', img: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=400&q=80', name: 'Aloo Bonda', category: 'Snacks', price: 18, rating: 4.4, emoji: '🥒', desc: 'Deep fried spiced potato dumplings in besan batter', available: true, prepTime: 5, bestseller: false, veg: true },
    { id: 'm20', img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80', name: 'Masala Chai', category: 'Juices & Drinks', price: 12, rating: 4.9, emoji: '☕', desc: 'Freshly brewed ginger & cardamom spiced milk tea', available: true, prepTime: 3, bestseller: true, veg: true },
    { id: 'm21', img: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400&q=80', name: 'Mango Juice', category: 'Juices & Drinks', price: 25, rating: 4.7, emoji: '🥭', desc: 'Fresh mango pulp blended with chilled water', available: true, prepTime: 3, bestseller: true, veg: true },
    { id: 'm22', img: 'https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?w=400&q=80', name: 'Fresh Lime Soda', category: 'Juices & Drinks', price: 20, rating: 4.4, emoji: '🍋', desc: 'Sweet or salty lime squeezed into chilled soda', available: true, prepTime: 2, bestseller: false, veg: true },
    { id: 'm23', img: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&q=80', name: 'Buttermilk (Moru)', category: 'Juices & Drinks', price: 10, rating: 4.8, emoji: '🥛', desc: 'Chilled salted buttermilk with curry leaves & ginger', available: true, prepTime: 2, bestseller: true, veg: true },
    { id: 'm24', img: 'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=400&q=80', name: 'Sugarcane Juice', category: 'Juices & Drinks', price: 20, rating: 4.7, emoji: '🌾', desc: 'Freshly pressed sugarcane juice with ginger & lime', available: true, prepTime: 2, bestseller: false, veg: true },
    { id: 'm25', img: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80', name: 'Cold Coffee', category: 'Juices & Drinks', price: 35, rating: 4.5, emoji: '🍶', desc: 'Chilled blended coffee with milk and sugar', available: true, prepTime: 4, bestseller: false, veg: true },
    { id: 'm26', img: 'https://images.unsplash.com/photo-1571167330149-a253e5db3c8d?w=400&q=80', name: 'Gulab Jamun (2)', category: 'Desserts', price: 20, rating: 4.8, emoji: '🍮', desc: 'Soft milk dumplings soaked in rose-cardamom syrup', available: true, prepTime: 2, bestseller: false, veg: true },
    { id: 'm27', img: 'https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?w=400&q=80', name: 'Kesari Bath', category: 'Desserts', price: 25, rating: 4.5, emoji: '🌤', desc: 'Sweet semolina halwa with saffron, cashews & raisins', available: true, prepTime: 3, bestseller: false, veg: true },
  ],
  orders: [],
  announcements: [
    { id: 'a1', text: '🎉 Today special: Full Veg Meals at just ₹60!', time: '10:00 AM' },
    { id: 'a2', text: '⚠️ Counter 2 closed 2-3 PM for maintenance.', time: '09:30 AM' },
    { id: 'a3', text: '🥛 Fresh Buttermilk all day - only ₹10!', time: 'Yesterday' },
  ],
  _ordNum: 0,
  newOrderId: function () {
    return 'ORD' + String(++this._ordNum).padStart(3, '0');
  },
  newToken: function () {
    return 'T-' + (10 + this._ordNum);
  },
};

// ============================================================
//  MAIN APP COMPONENT
// ============================================================
export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [cognitoUser, setCognitoUser] = useState(null);
  const [cart, setCart] = useState({});
  const [favs, setFavs] = useState([]);
  const [wallet, setWallet] = useState(100);
  const [walletTx, setWalletTx] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [lastSignupEmail, setLastSignupEmail] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [menuSearch, setMenuSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState('home');
  const [loginTab, setLoginTab] = useState('login');
  const [adminTab, setAdminTab] = useState('dashboard');
  const [orderFilter, setOrderFilter] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    fname: '',
    lname: '',
    email: '',
    pass: '',
    cpass: '',
    phone: '',
    sid: '',
    terms: false,
  });
  const [adminLoginForm, setAdminLoginForm] = useState({ email: '', password: '' });
  const [verifyCode, setVerifyCode] = useState('');
  const [errors, setErrors] = useState({});

  const addToast = (type, title, message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const cartCount = () => Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const cartTotal = () => {
    let total = 0;
    for (const id in cart) {
      const item = DB.menuItems.find((m) => m.id === id);
      if (item) total += item.price * cart[id];
    }
    return total;
  };

  const cartItems = () => {
    return Object.keys(cart)
      .map((id) => {
        const item = DB.menuItems.find((m) => m.id === id);
        return item ? { item, qty: cart[id] } : null;
      })
      .filter(Boolean);
  };

  const addCart = (id, q) => {
    setCart((prev) => {
      const newCart = { ...prev };
      newCart[id] = (newCart[id] || 0) + q;
      if (newCart[id] <= 0) delete newCart[id];
      return newCart;
    });
  };

  const toggleFav = (id) => {
    setFavs((prev) => {
      const idx = prev.indexOf(id);
      if (idx > -1) {
        return prev.filter((_, i) => i !== idx);
      }
      return [...prev, id];
    });
  };

  const isFav = (id) => favs.includes(id);

  // Login
  const handleLogin = () => {
    setErrors({});
    const { email, password } = loginForm;
    if (!email) {
      setErrors((prev) => ({ ...prev, email: true }));
      return;
    }
    if (!password) {
      setErrors((prev) => ({ ...prev, password: true }));
      return;
    }

    const authDetails = new window.AmazonCognitoIdentity.AuthenticationDetails({
      Username: email,
      Password: password,
    });
    const cu = getCognitoUser(email);
    if (!cu) return;

    cu.authenticateUser(authDetails, {
      onSuccess: (session) => {
        const groups = getGroups(session);
        if (groups.indexOf('admins') > -1) {
          addToast('error', 'Access denied', 'Use the Staff / Admin login button.');
          return;
        }
        const payload = session.getIdToken().decodePayload();
        setCognitoUser(cu);
        setUser({
          email,
          name: payload.name || email.split('@')[0],
          sub: payload.sub,
          role: 'student',
        });
        setCart({});
        setWallet(100);
        setWalletTx([]);
        launchStudent();
      },
      onFailure: (err) => {
        if (err.code === 'UserNotConfirmedException') {
          setLastSignupEmail(email);
        }
        addToast('error', 'Login failed', cognitoError(err));
      },
      newPasswordRequired: () => {
        addToast('info', 'Password reset needed', 'Please reset your password first.');
      },
    });
  };

  // Signup
  const handleSignup = () => {
    setErrors({});
    const { fname, lname, email, pass, cpass, sid, phone, terms } = signupForm;
    let ok = true;

    if (!fname) {
      setErrors((prev) => ({ ...prev, fname: true }));
      ok = false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setErrors((prev) => ({ ...prev, email: true }));
      ok = false;
    }
    if (pass.length < 8) {
      setErrors((prev) => ({ ...prev, pass: true }));
      ok = false;
    }
    if (pass !== cpass) {
      setErrors((prev) => ({ ...prev, cpass: true }));
      ok = false;
    }
    if (!sid) {
      setErrors((prev) => ({ ...prev, sid: true }));
      ok = false;
    }
    if (!terms) {
      addToast('error', 'Required', 'Accept Terms & Privacy Policy.');
      return;
    }
    if (!ok) return;

    const fullName = fname + (lname ? ' ' + lname : '');
    const attrList = [
      new window.AmazonCognitoIdentity.CognitoUserAttribute({ Name: 'name', Value: fullName }),
      new window.AmazonCognitoIdentity.CognitoUserAttribute({ Name: 'email', Value: email }),
    ];

    let phoneNum = null;
    if (phone) {
      phoneNum = phone.replace(/\s+/g, '').replace(/-/g, '');
      if (phoneNum.charAt(0) !== '+') phoneNum = '+91' + phoneNum.replace(/^0/, '');
      attrList.push(new window.AmazonCognitoIdentity.CognitoUserAttribute({ Name: 'phone_number', Value: phoneNum }));
    }

    const pool = getPool();
    if (!pool) return;

    pool.signUp(email, pass, attrList, null, async (err, result) => {
      if (err) {
        addToast('error', 'Sign up failed', cognitoError(err));
        return;
      }

      setLastSignupEmail(email);
      setLoginTab('login');
      setLoginForm({ ...loginForm, email });

      try {
        await saveUserToAWS({
          name: fullName,
          username: sid,
          studentId: sid,
          email,
          password: pass,
          phone: phoneNum || null,
        });
      } catch (awsError) {
        addToast('warning', 'AWS save failed', awsError.message);
      }

      addToast('success', 'Account created!', 'Verify your email, then login.');
    });
  };

  // Verify Email
  const confirmVerification = () => {
    const code = verifyCode.trim();
    if (!code) {
      addToast('error', 'Error', 'Enter the verification code.');
      return;
    }
    if (!lastSignupEmail) {
      addToast('error', 'Error', 'Sign up again.');
      return;
    }
    const cu = getCognitoUser(lastSignupEmail);
    if (!cu) return;

    cu.confirmRegistration(code, true, (err, result) => {
      if (err) {
        addToast('error', 'Verification failed', cognitoError(err));
        return;
      }
      setVerifyCode('');
      addToast('success', 'Account verified!', 'You can now log in.');
    });
  };

  // Admin Login
  const handleAdminLogin = () => {
    setErrors({});
    const { email, password } = adminLoginForm;
    if (!email) {
      setErrors((prev) => ({ ...prev, admEmail: true }));
      return;
    }
    if (!password) {
      setErrors((prev) => ({ ...prev, admPass: true }));
      return;
    }

    const authDetails = new window.AmazonCognitoIdentity.AuthenticationDetails({
      Username: email,
      Password: password,
    });
    const cu = getCognitoUser(email);
    if (!cu) return;

    cu.authenticateUser(authDetails, {
      onSuccess: (session) => {
        const groups = getGroups(session);
        if (groups.indexOf('admins') === -1) {
          addToast('error', 'Access denied', 'Your account is not in the admins group.');
          return;
        }
        const payload = session.getIdToken().decodePayload();
        setCognitoUser(cu);
        setUser({
          email,
          name: payload.name || email.split('@')[0],
          sub: payload.sub,
          role: 'admin',
        });
        setAdminModalOpen(false);
        launchAdmin();
      },
      onFailure: (err) => {
        addToast('error', 'Login failed', cognitoError(err));
      },
    });
  };

  const logout = () => {
    if (cognitoUser) cognitoUser.signOut();
    setUser(null);
    setCognitoUser(null);
    setCart({});
    setFavs([]);
    setUserMenuOpen(false);
    setCurrentPage('landing');
    setLoginTab('login');
    addToast('info', 'Logged out', 'See you soon!');
  };

  const launchStudent = () => {
    setCurrentPage('page-student');
    setCurrentTab('home');
  };

  const launchAdmin = () => {
    setCurrentPage('page-admin');
    setAdminTab('dashboard');
  };

  const studentNav = (tab) => {
    setCurrentTab(tab);
    setUserMenuOpen(false);
  };

  const adminNav = (tab) => {
    setAdminTab(tab);
    setUserMenuOpen(false);
  };

  const placeOrder = () => {
    const sub = cartTotal();
    const tax = Math.round(sub * 0.05);
    const total = sub + tax;

    if (wallet < total) {
      addToast('error', 'Low balance', `Need ₹${total}, wallet has ₹${wallet}. Top up first.`);
      return;
    }

    const ordId = DB.newOrderId();
    const token = DB.newToken();
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });
    const items = [];
    for (const k in cart) {
      items.push({ itemId: k, qty: cart[k] });
    }

    DB.orders.unshift({
      id: ordId,
      userEmail: user.email,
      userName: user.name,
      items,
      total,
      status: 'preparing',
      time: now,
      token,
    });

    setWallet(wallet - total);
    setWalletTx((prev) => [{ desc: `Order #${ordId} paid`, amt: -total, time: now }, ...prev]);
    setCart({});
    setCartOpen(false);
    setLastOrder({ ordId, token, total });
    setOrderModalOpen(true);
    addToast('success', 'Order placed!', 'Your food is being prepared.');
  };

  const topupWallet = (amt) => {
    setWallet((prev) => prev + amt);
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });
    setWalletTx((prev) => [{ desc: 'Wallet top-up', amt, time: now }, ...prev]);
    addToast('success', 'Topped up!', `₹${amt} added to wallet.`);
  };

  const toggleItemAvail = (id, available) => {
    const item = DB.menuItems.find((m) => m.id === id);
    if (item) {
      item.available = available;
      addToast('info', 'Updated', `${item.name} is now ${available ? 'available' : 'unavailable'}`);
    }
  };

  const updateOrderStatus = (ordId, status) => {
    const order = DB.orders.find((o) => o.id === ordId);
    if (order) {
      order.status = status;
      addToast('success', 'Updated', `${ordId} is now ${status}`);
    }
  };

  // Render components
  const renderStudentApp = () => (
    <StudentApp
      user={user}
      cart={cart}
      cartCount={cartCount}
      cartTotal={cartTotal}
      cartItems={cartItems}
      addCart={addCart}
      toggleFav={toggleFav}
      isFav={isFav}
      favs={favs}
      wallet={wallet}
      walletTx={walletTx}
      walletTx_setWalletTx={setWalletTx}
      currentTab={currentTab}
      studentNav={studentNav}
      logout={logout}
      openCart={() => setCartOpen(true)}
      closeCart={() => setCartOpen(false)}
      cartOpen={cartOpen}
      placeOrder={placeOrder}
      orderModalOpen={orderModalOpen}
      closeOrderModal={() => setOrderModalOpen(false)}
      lastOrder={lastOrder}
      topupWallet={topupWallet}
      vegOnly={vegOnly}
      setVegOnly={setVegOnly}
      menuSearch={menuSearch}
      setMenuSearch={setMenuSearch}
      activeCategory={activeCategory}
      setActiveCategory={setActiveCategory}
      addToast={addToast}
      userMenuOpen={userMenuOpen}
      setUserMenuOpen={setUserMenuOpen}
    />
  );

  const renderAdminApp = () => (
    <AdminApp
      user={user}
      logout={logout}
      adminTab={adminTab}
      adminNav={adminNav}
      orderFilter={orderFilter}
      setOrderFilter={setOrderFilter}
      updateOrderStatus={updateOrderStatus}
      toggleItemAvail={toggleItemAvail}
      addToast={addToast}
      userMenuOpen={userMenuOpen}
      setUserMenuOpen={setUserMenuOpen}
    />
  );

  return (
    <div>
      <ToastContainer toasts={toasts} />

      {currentPage === 'landing' && (
        <LandingPage
          handleLogin={handleLogin}
          handleSignup={handleSignup}
          confirmVerification={confirmVerification}
          handleAdminLogin={handleAdminLogin}
          loginForm={loginForm}
          setLoginForm={setLoginForm}
          signupForm={signupForm}
          setSignupForm={setSignupForm}
          adminLoginForm={adminLoginForm}
          setAdminLoginForm={setAdminLoginForm}
          loginTab={loginTab}
          setLoginTab={setLoginTab}
          adminModalOpen={adminModalOpen}
          setAdminModalOpen={setAdminModalOpen}
          verifyCode={verifyCode}
          setVerifyCode={setVerifyCode}
          lastSignupEmail={lastSignupEmail}
          errors={errors}
          addToast={addToast}
        />
      )}

      {currentPage === 'page-student' && renderStudentApp()}
      {currentPage === 'page-admin' && renderAdminApp()}
    </div>
  );
}

// ============================================================
//  LANDING PAGE COMPONENT
// ============================================================
function LandingPage({
  handleLogin,
  handleSignup,
  confirmVerification,
  handleAdminLogin,
  loginForm,
  setLoginForm,
  signupForm,
  setSignupForm,
  adminLoginForm,
  setAdminLoginForm,
  loginTab,
  setLoginTab,
  adminModalOpen,
  setAdminModalOpen,
  verifyCode,
  setVerifyCode,
  lastSignupEmail,
  errors,
  addToast,
}) {
  return (
    <div className="landing-root">
      <div className="landing-topbar">
        <div className="ltb-brand">
          Campus<span>Bite</span>
          <div className="ltb-college">Sri Krishna College</div>
        </div>
        <button className="ltb-admin-btn" onClick={() => setAdminModalOpen(true)}>
          Staff / Admin Login
        </button>
      </div>

      <div className="landing-body">
        <div className="lb-left">
          <div className="lbl-college">Welcome to CampusBite</div>
          <div className="lbl-title">
            Order Food <span>Faster</span>
          </div>
          <div className="lbl-sub">Hot meals delivered to your room in just a few minutes</div>
          <div className="lbl-imgs">
            <div className="lbl-img">
              <img src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=200&q=80" alt="Meals" />
            </div>
            <div className="lbl-img">
              <img src="https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=200&q=80" alt="Food" />
            </div>
            <div className="lbl-img span2">
              <img src="https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=200&q=80" alt="Drinks" />
            </div>
          </div>
          <div className="lbl-quote">"Managing your meals just got a whole lot easier"</div>
        </div>

        <div className="lb-right">
          <div className="lbr-welcome">Welcome to CampusBite</div>
          <div className="lbr-sub">Sign in or create an account to start ordering</div>

          <div className="verify-banner" style={{ display: lastSignupEmail ? 'flex' : 'none' }}>
            <span>📧 Check your email for a verification code</span>
          </div>

          {lastSignupEmail && (
            <div className="form-group">
              <label className="form-label">Verification Code</label>
              <input
                className="form-input"
                type="text"
                placeholder="Enter code"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
              />
              <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                <button className="btn btn-primary btn-sm" onClick={confirmVerification}>
                  Verify Email
                </button>
                <button className="btn btn-sm" style={{ background: '#f0f2f5', color: '#555' }} onClick={() => setVerifyCode('')}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {!lastSignupEmail && (
            <>
              <div className="auth-tabs-main">
                <button
                  className={`atm-tab ${loginTab === 'login' ? 'active' : ''}`}
                  onClick={() => setLoginTab('login')}
                >
                  Login
                </button>
                <button
                  className={`atm-tab ${loginTab === 'signup' ? 'active' : ''}`}
                  onClick={() => setLoginTab('signup')}
                >
                  Sign Up
                </button>
              </div>

              {loginTab === 'login' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <div className="input-wrap">
                      <span className="input-icon">✉️</span>
                      <input
                        id="email"
                        className={`form-input ${errors.email ? 'error' : ''}`}
                        type="email"
                        placeholder="your@email.com"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      />
                      {errors.email && <div className="field-err show">Email is required</div>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <div className="input-wrap">
                      <span className="input-icon">🔒</span>
                      <input
                        id="password"
                        className={`form-input ${errors.password ? 'error' : ''}`}
                        type="password"
                        placeholder="••••••••"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      />
                      {errors.password && <div className="field-err show">Password is required</div>}
                    </div>
                  </div>

                  <button id="btn-login" className="btn btn-primary btn-full" onClick={handleLogin}>
                    Login to CampusBite
                  </button>
                </>
              )}

              {loginTab === 'signup' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">First Name</label>
                      <input
                        className={`form-input ${errors.fname ? 'error' : ''}`}
                        type="text"
                        placeholder="First name"
                        value={signupForm.fname}
                        onChange={(e) => setSignupForm({ ...signupForm, fname: e.target.value })}
                      />
                      {errors.fname && <div className="field-err show">First name required</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input
                        className="form-input"
                        type="text"
                        placeholder="Last name"
                        value={signupForm.lname}
                        onChange={(e) => setSignupForm({ ...signupForm, lname: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      className={`form-input ${errors.email ? 'error' : ''}`}
                      type="email"
                      placeholder="your@email.com"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    />
                    {errors.email && <div className="field-err show">Valid email required</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input
                      className={`form-input ${errors.pass ? 'error' : ''}`}
                      type="password"
                      placeholder="Min 8 chars, uppercase, number & symbol"
                      value={signupForm.pass}
                      onChange={(e) => setSignupForm({ ...signupForm, pass: e.target.value })}
                    />
                    {errors.pass && <div className="field-err show">Minimum 8 characters required</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Confirm Password</label>
                    <input
                      className={`form-input ${errors.cpass ? 'error' : ''}`}
                      type="password"
                      placeholder="Re-enter password"
                      value={signupForm.cpass}
                      onChange={(e) => setSignupForm({ ...signupForm, cpass: e.target.value })}
                    />
                    {errors.cpass && <div className="field-err show">Passwords must match</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Student ID</label>
                    <input
                      className={`form-input ${errors.sid ? 'error' : ''}`}
                      type="text"
                      placeholder="Your student ID"
                      value={signupForm.sid}
                      onChange={(e) => setSignupForm({ ...signupForm, sid: e.target.value })}
                    />
                    {errors.sid && <div className="field-err show">Student ID required</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone (Optional)</label>
                    <input
                      className="form-input"
                      type="tel"
                      placeholder="+91 XXXXX XXXXX"
                      value={signupForm.phone}
                      onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-check">
                    <input
                      type="checkbox"
                      id="su-terms"
                      checked={signupForm.terms}
                      onChange={(e) => setSignupForm({ ...signupForm, terms: e.target.checked })}
                    />
                    <label htmlFor="su-terms">I accept Terms & Privacy Policy</label>
                  </div>

                  <button id="btn-signup" className="btn btn-primary btn-full" onClick={handleSignup}>
                    Create Account
                  </button>
                </>
              )}
            </>
          )}

          <div className="lbr-demo">
            <strong>Demo Credentials:</strong>
            <br />
            Email: test@example.com
            <br />
            Password: Test@1234
          </div>
        </div>
      </div>

      {/* Admin Modal */}
      <div className={`modal-overlay ${adminModalOpen ? 'open' : ''}`}>
        <div className="modal-box">
          <button className="modal-close-btn" onClick={() => setAdminModalOpen(false)}>
            ✕
          </button>
          <h3>Staff / Admin Login</h3>
          <p className="modal-sub">Only authorized staff can access this area</p>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              id="adm-email"
              className="form-input"
              type="email"
              placeholder="admin@email.com"
              value={adminLoginForm.email}
              onChange={(e) => setAdminLoginForm({ ...adminLoginForm, email: e.target.value })}
            />
            {errors.admEmail && <div className="field-err show">Email required</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              id="adm-pass"
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={adminLoginForm.password}
              onChange={(e) => setAdminLoginForm({ ...adminLoginForm, password: e.target.value })}
            />
            {errors.admPass && <div className="field-err show">Password required</div>}
          </div>

          <button id="btn-adm-login" className="btn btn-primary btn-full" onClick={handleAdminLogin}>
            Login as Admin
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  STUDENT APP COMPONENT
// ============================================================
function StudentApp({
  user,
  cart,
  cartCount: getCartCount,
  cartTotal: getCartTotal,
  cartItems: getCartItems,
  addCart,
  toggleFav,
  isFav,
  favs,
  wallet,
  walletTx,
  currentTab,
  studentNav,
  logout,
  cartOpen,
 closeCart,
  openCart,
  placeOrder,
  orderModalOpen,
  closeOrderModal,
  lastOrder,
  topupWallet,
  vegOnly,
  setVegOnly,
  menuSearch,
  setMenuSearch,
  activeCategory,
  setActiveCategory,
  addToast,
  userMenuOpen,
  setUserMenuOpen,
}) {
  const firstName = (user.name || user.email).split(' ')[0];
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="app-layout">
      <div className="navbar">
        <div className="nav-brand">
          Campus<span>Bite</span>
          <small>Student — {greeting}, {firstName}!</small>
        </div>
        <div className="nav-links">
          <button
            className={`nav-btn ${currentTab === 'home' ? 'active' : ''}`}
            onClick={() => studentNav('home')}
          >
            🏠 Home
          </button>
          <button
            className={`nav-btn ${currentTab === 'orders' ? 'active' : ''}`}
            onClick={() => studentNav('orders')}
          >
            📦 Orders
          </button>
          <button
            className={`nav-btn ${currentTab === 'wallet' ? 'active' : ''}`}
            onClick={() => studentNav('wallet')}
          >
            💳 Wallet
          </button>
          <button
            className={`nav-btn ${currentTab === 'favorites' ? 'active' : ''}`}
            onClick={() => studentNav('favorites')}
          >
            ⭐ Favorites
          </button>
          <button
            className={`nav-btn ${currentTab === 'profile' ? 'active' : ''}`}
            onClick={() => studentNav('profile')}
          >
            👤 Profile
          </button>
        </div>
        <div className="nav-right">
          <button className="cart-pill" onClick={openCart}>
            🛒 Cart
            <span className="cart-badge">{getCartCount()}</span>
          </button>
          <div className="user-menu-wrap">
            <div className="user-chip" onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <div className="user-ava">👤</div>
              <div className="user-chip-name">{firstName}</div>
            </div>
            {userMenuOpen && (
              <div className="dropdown open">
                <div className="dropdown-item" onClick={() => studentNav('profile')}>
                  👤 Profile
                </div>
                <div className="dropdown-divider"></div>
                <div className="dropdown-item danger" onClick={logout}>
                  🚪 Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {currentTab === 'home' && (
        <StudentHome
          user={user}
          cart={cart}
          addCart={addCart}
          toggleFav={toggleFav}
          isFav={isFav}
          wallet={wallet}
          vegOnly={vegOnly}
          setVegOnly={setVegOnly}
          menuSearch={menuSearch}
          setMenuSearch={setMenuSearch}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          addToast={addToast}
          favs={favs}
        />
      )}

      {currentTab === 'orders' && <StudentOrders />}
      {currentTab === 'favorites' && <StudentFavorites favs={favs} addCart={addCart} toggleFav={toggleFav} isFav={isFav} cart={cart} />}

      {currentTab === 'wallet' && <StudentWallet wallet={wallet} walletTx={walletTx} topupWallet={topupWallet} />}

      {currentTab === 'profile' && <StudentProfile user={user} wallet={wallet} />}

      {/* Cart Sidebar */}
      <div className={`cart-overlay ${cartOpen ? 'open' : ''}`} onClick={closeCart}></div>
      <div className={`cart-sidebar ${cartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h3>Your Cart</h3>
          <button className="close-cart" onClick={closeCart}>
            ✕
          </button>
        </div>
        <CartSidebar items={getCartItems()} cart={cart} addCart={addCart} cartTotal={getCartTotal} placeOrder={placeOrder} />
      </div>

      {/* Order Modal */}
      {orderModalOpen && <OrderModal lastOrder={lastOrder} closeOrderModal={closeOrderModal} />}
    </div>
  );
}

// ============================================================
//  STUDENT HOME
// ============================================================
function StudentHome({
  user,
  cart,
  addCart,
  toggleFav,
  isFav,
  wallet,
  vegOnly,
  setVegOnly,
  menuSearch,
  setMenuSearch,
  activeCategory,
  setActiveCategory,
  addToast,
  favs,
}) {
  const q = menuSearch.toLowerCase();
  const items = DB.menuItems.filter((m) => {
    const mc = activeCategory === 'All' || m.category === activeCategory;
    const mq = !q || m.name.toLowerCase().indexOf(q) > -1 || m.desc.toLowerCase().indexOf(q) > -1;
    const mv = !vegOnly || m.veg;
    return mc && mq && mv;
  });

  const isAll = activeCategory === 'All' && !q;
  const bs = isAll ? items.filter((m) => m.bestseller && m.available) : [];
  const main = isAll ? items.filter((m) => !m.bestseller) : items;

  const h = new Date().getHours();
  const gr = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (user.name || user.email).split(' ')[0];
  const favoriteItems = DB.menuItems.filter((m) => favs.includes(m.id));

  return (
    <div className="main-content">
      <div className="hero-banner">
        <div className="hb-college">Sri Krishna College Canteen</div>
        <h1 id="hero-greeting">
          {gr}, {firstName}!
        </h1>
        <p>Quick, delicious meals delivered when you need them most</p>
        <div className="wallet-chip">
          💳 Wallet Balance: <strong id="hero-wallet">₹{wallet}</strong>
        </div>
      </div>

      {favoriteItems.length > 0 && (
        <div className="favorite-preview">
          <div className="favorite-header">
            <h3 className="section-title">Your Favorites</h3>
            <p className="section-note">Quick access to the items you love most</p>
          </div>
          <div className="menu-grid">
            {favoriteItems.slice(0, 4).map((item) => (
              <MenuCard key={item.id} item={item} cart={cart} addCart={addCart} toggleFav={toggleFav} isFav={isFav} />
            ))}
          </div>
        </div>
      )}

      <div className="notice-list" id="notice-list">
        {DB.announcements.map((a) => (
          <div key={a.id} className="notice-item">
            <span>{a.text}</span>
            <span className="notice-time">{a.time}</span>
          </div>
        ))}
      </div>

      <div className="search-bar-wrap">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search menu..."
            value={menuSearch}
            onChange={(e) => setMenuSearch(e.target.value)}
          />
        </div>
        <label className="veg-label">
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
          🥬 Vegetarian only
        </label>
      </div>

      <div className="cat-pills">
        {DB.categories.map((cat) => (
          <button
            key={cat}
            className={`cat-pill ${cat === activeCategory ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {bs.length > 0 && (
        <div id="bestseller-section">
          <h3 className="section-title">⭐ Bestsellers</h3>
          <div className="menu-grid">
            {bs.map((item) => (
              <MenuCard key={item.id} item={item} cart={cart} addCart={addCart} toggleFav={toggleFav} isFav={isFav} />
            ))}
          </div>
        </div>
      )}

      <h3 className="section-title">{isAll ? 'All Items' : activeCategory}</h3>
      <div className="menu-grid">
        {main.length > 0 ? (
          main.map((item) => (
            <MenuCard key={item.id} item={item} cart={cart} addCart={addCart} toggleFav={toggleFav} isFav={isFav} />
          ))
        ) : (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div className="es-icon">🔍</div>
            <h3>No items found</h3>
            <p>Try a different search or category.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
//  MENU CARD
// ============================================================
function MenuCard({ item, cart, addCart, toggleFav, isFav }) {
  const inCart = cart[item.id] || 0;
  const fav = isFav(item.id);

  return (
    <div className="menu-card">
      <div className="menu-card-img">
        {item.img ? (
          <img src={item.img} alt={item.name} loading="lazy" onError={(e) => (e.target.style.display = 'none')} />
        ) : (
          <span className="emoji-fallback">{item.emoji}</span>
        )}
        {item.bestseller && <span className="bestseller-tag">Bestseller</span>}
        {!item.available && <div className="unavail-overlay">UNAVAILABLE</div>}
        <button className="fav-btn" onClick={() => toggleFav(item.id)}>
          {fav ? '❤️' : '🤍'}
        </button>
        {item.veg ? (
          <div className="veg-mark">
            <div className="veg-mark-dot"></div>
          </div>
        ) : (
          <div className="nonveg-mark">
            <div className="nonveg-mark-dot"></div>
          </div>
        )}
      </div>
      <div className="menu-card-body">
        <div className="menu-card-name">{item.name}</div>
        <div className="menu-card-desc">{item.desc}</div>
        <div className="menu-card-meta">
          <span className="rating">⭐ {item.rating}</span>
          <span className="prep-time">⏱ {item.prepTime} min</span>
        </div>
        <div className="menu-card-footer">
          <div className="price">₹{item.price}</div>
          {item.available ? (
            inCart === 0 ? (
              <button className="add-btn" onClick={() => addCart(item.id, 1)}>
                + Add
              </button>
            ) : (
              <div className="qty-control">
                <button className="qty-btn" onClick={() => addCart(item.id, -1)}>
                  −
                </button>
                <span className="qty-val">{inCart}</span>
                <button className="qty-btn" onClick={() => addCart(item.id, 1)}>
                  +
                </button>
              </div>
            )
          ) : (
            <button className="add-btn" disabled>
              Unavailable
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  CART SIDEBAR
// ============================================================
function CartSidebar({ items, cart, addCart, cartTotal, placeOrder }) {
  const total = cartTotal();
  const tax = Math.round(total * 0.05);
  const grandTotal = total + tax;

  if (items.length === 0) {
    return (
      <div>
        <div className="empty-cart">
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🍽️</div>
          <p>
            Cart is empty.
            <br />
            Add some food!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="cart-items">
        {items.map((x) => (
          <div key={x.item.id} className="cart-item">
            <span className="cart-item-emoji">{x.item.emoji}</span>
            <div className="cart-item-info">
              <div className="cart-item-name">{x.item.name}</div>
              <div className="cart-item-price">₹{x.item.price} x {x.qty} = ₹{x.item.price * x.qty}</div>
            </div>
            <div className="cart-item-qty">
              <button className="cqb" onClick={() => addCart(x.item.id, -1)}>
                −
              </button>
              <span className="cqv">{x.qty}</span>
              <button className="cqb" onClick={() => addCart(x.item.id, 1)}>
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-footer">
        <div className="cart-summary">
          <div className="cart-row">
            <span>Subtotal</span>
            <span>₹{total}</span>
          </div>
          <div className="cart-row">
            <span>GST (5%)</span>
            <span>₹{tax}</span>
          </div>
          <div className="cart-row total">
            <span>Total</span>
            <span>₹{grandTotal}</span>
          </div>
        </div>
        <button className="btn btn-primary btn-full" onClick={placeOrder}>
          Place Order — ₹{grandTotal}
        </button>
      </div>
    </div>
  );
}

// ============================================================
//  ORDER MODAL
// ============================================================
function OrderModal({ lastOrder, closeOrderModal }) {
  return (
    <div className="order-modal-overlay open">
      <div className="order-modal">
        <h2 style={{ fontSize: '1.3rem', marginBottom: '10px' }}>✅ Order Confirmed!</h2>
        <p style={{ color: 'var(--text3)', marginBottom: '16px' }}>Your order has been placed successfully</p>

        <div id="modal-order-id" style={{ fontSize: '0.85rem', fontWeight: '700', marginBottom: '14px' }}>
          Order: {lastOrder?.ordId} | Total: ₹{lastOrder?.total}
        </div>

        <div className="token-box">
          <div className="token-label">Token Number</div>
          <div className="token-num" id="modal-token">
            {lastOrder?.token}
          </div>
        </div>

        <p style={{ fontSize: '0.82rem', color: 'var(--text3)', marginBottom: '16px' }}>
          Show this token at the counter to collect your order
        </p>

        <button className="btn btn-primary btn-full" onClick={closeOrderModal}>
          Done
        </button>
      </div>
    </div>
  );
}

// ============================================================
//  STUDENT ORDERS
// ============================================================
function StudentOrders() {
  const myOrders = DB.orders;

  if (!myOrders || myOrders.length === 0) {
    return (
      <div className="main-content">
        <div className="empty-state">
          <div className="es-icon">📋</div>
          <h3>No orders yet</h3>
          <p>Place your first order!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="orders-list">
        {myOrders.map((o) => {
          const itemStr = o.items
            .map((i) => {
              const it = DB.menuItems.find((m) => m.id === i.itemId);
              return it ? `${it.emoji} ${it.name} x${i.qty}` : '';
            })
            .filter(Boolean)
            .join(', ');

          return (
            <div key={o.id} className="order-card">
              <div className="order-card-top">
                <div>
                  <div className="order-id">{o.id}</div>
                  <div className="order-time">{o.time}</div>
                </div>
                <span className={`status-badge status-${o.status}`}>{o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span>
              </div>
              <div className="order-items">{itemStr}</div>
              <div className="order-footer">
                <span className="order-total">₹{o.total}</span>
                <span className="token-chip">Token: {o.token}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
//  STUDENT WALLET
// ============================================================
// ============================================================
//  STUDENT FAVORITES
function StudentFavorites({ favs, cart, addCart, toggleFav, isFav }) {
  const favorites = DB.menuItems.filter((item) => favs.includes(item.id));

  return (
    <div className="main-content">
      <div className="section-title-wrap">
        <h3 className="section-title">Saved Favorites</h3>
        <p className="section-note">Items you marked as favorites are easy to reorder from here.</p>
      </div>

      {favorites.length === 0 ? (
        <div className="empty-state">
          <div className="es-icon">💖</div>
          <h3>No favorites yet</h3>
          <p>Tap the heart icon on menu items to save them.</p>
        </div>
      ) : (
        <div className="menu-grid">
          {favorites.map((item) => (
            <MenuCard key={item.id} item={item} cart={cart} addCart={addCart} toggleFav={toggleFav} isFav={isFav} />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
//  STUDENT WALLET
function StudentWallet({ wallet, walletTx, topupWallet }) {
  return (
    <div className="main-content">
      <div className="wallet-card">
        <div className="wc-label">Your Wallet Balance</div>
        <div className="wc-amount">₹{wallet}</div>
        <div className="wc-sub">Ready to spend</div>
      </div>

      <div className="topup-grid">
        {[100, 200, 500, 1000].map((amt) => (
          <button key={amt} className="topup-btn" onClick={() => topupWallet(amt)}>
            + ₹{amt}
          </button>
        ))}
      </div>

      <div className="wallet-history">
        <div className="wh-header">Transaction History</div>
        {walletTx.length > 0 ? (
          walletTx.map((t, idx) => (
            <div key={idx} className="wh-row">
              <div>
                <div className="wh-desc">{t.desc}</div>
                <div className="wh-time">{t.time}</div>
              </div>
              <div className={`wh-amt ${t.amt > 0 ? 'cr' : 'dr'}`}>{t.amt > 0 ? '+' : '-'}₹{Math.abs(t.amt)}</div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <p>No transactions yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
//  STUDENT PROFILE
// ============================================================
function StudentProfile({ user, wallet }) {
  return (
    <div className="main-content">
      <div className="profile-card">
        <div className="profile-top">
          <div className="profile-ava">👤</div>
          <div className="profile-info">
            <h2>{user.name || user.email}</h2>
            <p>{user.role}</p>
            <span className="profile-badge">Student</span>
          </div>
        </div>

        <div className="profile-grid">
          {[
            ['Email', user.email],
            ['Wallet', `₹${wallet}`],
            ['User ID', user.sub ? user.sub.substring(0, 8) + '...' : '-'],
          ].map((f, idx) => (
            <div key={idx} className="profile-field">
              <label>{f[0]}</label>
              <p>{f[1]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  ADMIN APP
// ============================================================
function AdminApp({
  user,
  logout,
  adminTab,
  adminNav,
  orderFilter,
  setOrderFilter,
  updateOrderStatus,
  toggleItemAvail,
  addToast,
  userMenuOpen,
  setUserMenuOpen,
}) {
  const firstName = (user.name || user.email).split(' ')[0];

  return (
    <div className="app-layout">
      <div className="navbar">
        <div className="nav-brand">
          Campus<span>Bite</span>
          <small>Admin</small>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <div className="user-menu-wrap">
            <div className="user-chip" onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <div className="user-ava">👤</div>
              <div className="user-chip-name">{firstName}</div>
            </div>
            {userMenuOpen && (
              <div className="dropdown open">
                <div className="dropdown-divider"></div>
                <div className="dropdown-item danger" onClick={logout}>
                  🚪 Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-layout">
        <div className="admin-sidebar">
          {[
            { id: 'dashboard', label: '📊 Dashboard' },
            { id: 'orders', label: '📦 Orders' },
            { id: 'menu', label: '🍽️ Menu' },
            { id: 'add-items', label: '➕ Add Items' },
            { id: 'announce', label: '📢 Announcements' },
            { id: 'students', label: '👥 Students' },
          ].map((item) => (
            <button
              key={item.id}
              className={`sidebar-item ${adminTab === item.id ? 'active' : ''}`}
              onClick={() => adminNav(item.id)}
            >
              <span className="si-icon">{item.label.split(' ')[0]}</span>
              {item.label.split(' ').slice(1).join(' ')}
            </button>
          ))}
        </div>

        <div className="admin-main">
          {adminTab === 'dashboard' && <AdminDashboard />}
          {adminTab === 'orders' && (
            <AdminOrders
              orderFilter={orderFilter}
              setOrderFilter={setOrderFilter}
              updateOrderStatus={updateOrderStatus}
            />
          )}
          {adminTab === 'menu' && <AdminMenu toggleItemAvail={toggleItemAvail} />}
          {adminTab === 'add-items' && <AdminMenuManager />}
          {adminTab === 'announce' && <AdminAnnounce />}
          {adminTab === 'students' && <AdminStudents />}
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  ADMIN DASHBOARD
// ============================================================
function AdminDashboard() {
  const total = DB.orders.length;
  const rev = DB.orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + o.total, 0);
  const active = DB.menuItems.filter((m) => m.available).length;

  const stats = [
    { label: 'Orders', value: total, sub: 'This session' },
    { label: 'Revenue', value: `₹${rev}`, sub: 'All orders' },
    { label: 'Menu Items', value: active, sub: `${DB.menuItems.length - active} unavailable` },
    { label: 'Notices', value: DB.announcements.length, sub: 'Active' },
  ];

  return (
    <div>
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className={`stat-card ${idx === 0 ? 'primary' : ''}`}>
            <div className="sc-label">{stat.label}</div>
            <div className="sc-val">{stat.value}</div>
            <div className="sc-sub">{stat.sub}</div>
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <div className="table-header">
          <h3>Recent Orders</h3>
        </div>
        <OrdersTable orders={DB.orders.slice(0, 6)} showAction={false} updateOrderStatus={() => {}} />
      </div>
    </div>
  );
}

// ============================================================
//  ADMIN ORDERS
// ============================================================
function AdminOrders({ orderFilter, setOrderFilter, updateOrderStatus }) {
  const list = orderFilter ? DB.orders.filter((o) => o.status === orderFilter) : DB.orders;

  return (
    <div>
      <div className="table-wrap" style={{ marginBottom: '20px' }}>
        <div className="table-header">
          <h3>Filter by Status</h3>
        </div>
        <div style={{ padding: '12px 17px' }}>
          <select
            id="order-filter"
            className="form-select"
            value={orderFilter}
            onChange={(e) => setOrderFilter(e.target.value)}
            style={{ maxWidth: '200px' }}
          >
            <option value="">All Orders</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-header">
          <h3>Orders</h3>
        </div>
        <OrdersTable orders={list} showAction={true} updateOrderStatus={updateOrderStatus} />
      </div>
    </div>
  );
}

// ============================================================
//  ORDERS TABLE
// ============================================================
function OrdersTable({ orders, showAction, updateOrderStatus }) {
  if (!orders.length) {
    return <div className="empty-state"><p>No orders.</p></div>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Student</th>
          <th>Items</th>
          <th>Total</th>
          <th>Token</th>
          <th>Status</th>
          {showAction && <th>Update</th>}
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => {
          const items = o.items
            .map((i) => {
              const it = DB.menuItems.find((m) => m.id === i.itemId);
              return it ? `${it.emoji}x${i.qty}` : '';
            })
            .join(' ');

          return (
            <tr key={o.id}>
              <td>
                <strong>{o.id}</strong>
              </td>
              <td>{o.userName || o.userEmail}</td>
              <td>{items}</td>
              <td>
                <strong>₹{o.total}</strong>
              </td>
              <td>
                <span className="token-chip">{o.token}</span>
              </td>
              <td>
                <span className={`status-badge status-${o.status}`}>
                  {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                </span>
              </td>
              {showAction && (
                <td>
                  <select
                    className="action-select"
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                  >
                    <option value="preparing">Preparing</option>
                    <option value="ready">Ready</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// ============================================================
//  ADMIN MENU
// ============================================================
function AdminMenu({ toggleItemAvail }) {
  return (
    <div className="menu-mgmt-grid">
      {DB.menuItems.map((item) => (
        <div key={item.id} className="menu-mgmt-card">
          <div className="mmc-top">
            <div className="mmc-emoji">{item.emoji}</div>
            <div>
              <div className="mmc-name">{item.name}</div>
              <div className="mmc-cat">{item.category}</div>
            </div>
          </div>
          <div className="mmc-body">
            <div className="mmc-price">₹{item.price}</div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={item.available}
                onChange={(e) => toggleItemAvail(item.id, e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
//  ADMIN ANNOUNCEMENTS
// ============================================================
function AdminAnnounce() {
  return (
    <div>
      <div className="table-wrap">
        <div className="table-header">
          <h3>Active Announcements</h3>
        </div>
        <div style={{ padding: '12px 17px' }}>
          {DB.announcements.map((a) => (
            <div key={a.id} className="notice-item" style={{ marginBottom: '10px' }}>
              <span>{a.text}</span>
              <span className="notice-time">{a.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  ADMIN STUDENTS
// ============================================================
function AdminStudents() {
  const uniqueStudents = Array.from(new Set(DB.orders.map((o) => o.userEmail))).map((email) => {
    const order = DB.orders.find((o) => o.userEmail === email);
    return { email, name: order?.userName, orders: DB.orders.filter((o) => o.userEmail === email).length };
  });

  return (
    <div className="table-wrap">
      <div className="table-header">
        <h3>Registered Students</h3>
      </div>
      {uniqueStudents.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Orders</th>
            </tr>
          </thead>
          <tbody>
            {uniqueStudents.map((s, idx) => (
              <tr key={idx}>
                <td>{s.name || s.email}</td>
                <td>{s.email}</td>
                <td>{s.orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">
          <p>No student data yet.</p>
        </div>
      )}
    </div>
  );
}

// ============================================================
//  TOAST CONTAINER
// ============================================================
function ToastContainer({ toasts }) {
  return (
    <div className="toast-wrap">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast show ${toast.type}`}>
          <div className="t-icon">
            {toast.type === 'success' && '✅'}
            {toast.type === 'error' && '❌'}
            {toast.type === 'info' && 'ℹ️'}
          </div>
          <div className="t-text">
            <strong>{toast.title}</strong>
            <span>{toast.message}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
