import { AppProvider, useApp } from './app/AppContext'
import { useReveal } from './hooks/useReveal'

import Header from './components/Header'
import MobileBar from './components/MobileBar'
import CallFab from './components/CallFab'
import OrderModal from './components/OrderModal'

import Hero from './sections/Hero'
import Products from './sections/Products'
import Production from './sections/Production'
import Why from './sections/Why'
import Applications from './sections/Applications'
import About from './sections/About'
import Contact from './sections/Contact'
import Footer from './sections/Footer'

function Shell() {
  const { t } = useApp()
  useReveal()

  return (
    <>
      <div className="ambient" aria-hidden="true">
        <div className="ambient__grid" />
      </div>

      <a href="#products" className="skip-link">
        {t('nav.products')}
      </a>

      <Header />

      <main id="main">
        <Hero />
        <Products />
        <Production />
        <Why />
        <Applications />
        <About />
        <Contact />
      </main>

      <Footer />
      <MobileBar />
      <CallFab />
      <OrderModal />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
