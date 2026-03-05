import { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import { Web3Provider } from './context/Web3Context';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import PDFEditorPage from './pages/PDFEditorPage';
import DocumentsPage from './pages/DocumentsPage';
import MarketplacePage from './pages/MarketplacePage';

function App() {
  const [activePage, setActivePage] = useState('home');

  const renderPage = () => {
    switch (activePage) {
      case 'home': return <HomePage setActivePage={setActivePage} />;
      case 'editor': return <PDFEditorPage />;
      case 'documents': return <DocumentsPage setActivePage={setActivePage} />;
      case 'marketplace': return <MarketplacePage setActivePage={setActivePage} />;
      default: return <HomePage setActivePage={setActivePage} />;
    }
  };

  return (
    <Web3Provider>
      <div className="app">
        {/* Background mesh */}
        <div className="bg-mesh">
          <div className="bg-orb"></div>
        </div>

        {/* Navigation */}
        <Navbar activePage={activePage} setActivePage={setActivePage} />

        {/* Main content */}
        <main className="main-content">
          {renderPage()}
        </main>

        {/* Toast notifications */}
        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss={false}
          draggable
          pauseOnHover
          theme="dark"
        />
      </div>
    </Web3Provider>
  );
}

export default App;
