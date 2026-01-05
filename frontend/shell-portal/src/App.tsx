import { useEffect, useState } from 'react';

const routes = [
  { path: '/member', label: '會員中心' },
  { path: '/booking', label: '訂票服務' },
  { path: '/accounting', label: '會計儀表板' }
];

function App() {
  const [activePath, setActivePath] = useState(window.location.pathname || '/');

  useEffect(() => {
    const handler = () => setActivePath(window.location.pathname);
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  const navigate = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setActivePath(path);
    }
  };

  return (
    <div className="portal-shell">
      <header>
        <h1>Micro Frontend Shell</h1>
        <p>React + Qiankun + single-spa orchestrator</p>
      </header>

      <nav>
        {routes.map((route) => (
          <button
            key={route.path}
            className={activePath.startsWith(route.path) ? 'active' : ''}
            onClick={() => navigate(route.path)}
          >
            {route.label}
          </button>
        ))}
      </nav>

      <main>
        <section id="micro-member" data-app="member-app" className="micro-app-slot" />
        <section id="micro-booking" data-app="booking-app" className="micro-app-slot" />
        <section id="micro-accounting" data-app="accounting-app" className="micro-app-slot" />
      </main>
    </div>
  );
}

export default App;
