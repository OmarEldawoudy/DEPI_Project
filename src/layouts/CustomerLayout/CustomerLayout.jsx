import { Outlet } from 'react-router-dom'

import Header from '../../components/customer/Header/Header'
import Footer from '../../components/customer/Footer/Footer'

function CustomerLayout() {
  return (
    <div className="customer-layout">

      <Header />

      <main className="customer-main">
        <Outlet />
      </main>

      <Footer />

    </div>
  )
}

export default CustomerLayout