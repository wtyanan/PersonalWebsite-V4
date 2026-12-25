import { Header } from './components/Header';
import { History } from './components/History';
import { Ribbon } from './components/Ribbon';
import { profile } from './data/profile';
import { BUILD_MONTH } from './months';

export default function App() {
  return (
    <>
      <div className="aura" aria-hidden="true">
        <span />
        <span />
      </div>
      <Ribbon />
      <div className="page">
        <Header />
        <History />
        <footer className="footer">
          © {Math.floor(BUILD_MONTH / 12)} {profile.name}
        </footer>
      </div>
    </>
  );
}
