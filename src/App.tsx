import { Header } from './components/Header';
import { History } from './components/History';
import { profile } from './data/profile';
import { BUILD_MONTH } from './months';

export default function App() {
  return (
    <div className="page">
      <Header />
      <History />
      <footer className="footer">
        © {Math.floor(BUILD_MONTH / 12)} {profile.name}
      </footer>
    </div>
  );
}
