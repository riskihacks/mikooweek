import Navbar from './Navbar'
import Footer from './Footer'

const MainLayout = ({ children, showFooter = true }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] dark:bg-[#0b1220]">
      <Navbar />
      <main className="flex-grow pt-24">
        {children}
      </main>
      {showFooter && <Footer />}
    </div>
  )
}

export default MainLayout
