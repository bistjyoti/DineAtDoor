import { Suspense, lazy, useState } from 'react'
import Navbar from './components/Navbar/Navbar'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home/Home'
import Footer from './components/Footer/Footer'
import LoginPopup from './components/LoginPopup/LoginPopup'

const Cart = lazy(() => import('./pages/Cart/Cart'))
const PlaceOrder = lazy(() => import('./pages/PlaceOrder/PlaceOrder'))
const Verify = lazy(() => import('./pages/Verify/Verify'))
const MyOrders = lazy(() => import('./pages/MyOrders/MyOrders'))
const Menu = lazy(() => import('./components/Menu/Menu'))
const OrderTracking = lazy(() => import('./pages/OrderTracking/OrderTracking'))
const Admin = lazy(() => import('./pages/AdminPanel/AdminPanel'))
const DonateFood = lazy(() => import('./pages/DonateFood/DonateFood'))
const NGODashboard = lazy(() => import('./pages/NGODashboard/NGODashboard'))
const NGOHistory = lazy(() => import('./pages/NGOHistory/NGOHistory'))

const App = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [searchQuery, setSearchQuery] = useState(""); 

  return (
    <>
      {showLogin ? <LoginPopup setShowLogin={setShowLogin} /> : <></>}
      
      <div className='app'>
        <Navbar 
          setShowLogin={setShowLogin} 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
        />
        
        <Suspense fallback={<div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>}>
          <Routes>
            <Route path='/' element={<Home searchQuery={searchQuery} />} />
            <Route path='/menu/:id' element={<Menu />} />
            <Route path='/cart' element={<Cart setShowLogin={setShowLogin} />} />
            <Route path='/order' element={<PlaceOrder setShowLogin={setShowLogin} />} />
            <Route path='/verify' element={<Verify />} />
            <Route path='/myorders' element={<MyOrders />} />
            <Route path='/track-order' element={<OrderTracking />} />
            <Route path='/admin' element={<Admin />} />
            <Route path='/donate' element={<DonateFood />} /> 
            <Route path='/ngo' element={<NGODashboard />} /> 
            <Route path='/ngo-history' element={<NGOHistory />} /> 
          </Routes>
        </Suspense>
      </div>
      
      <Footer />
    </>
  )
}

export default App;