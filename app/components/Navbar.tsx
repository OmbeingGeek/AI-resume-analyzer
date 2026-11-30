import { Link, useNavigate } from 'react-router';
import { usePuterStore } from '~/lib/puter';

const Navbar = () => {
  const { auth } = usePuterStore();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await auth.signOut();
    navigate('/auth');
  };

  return (
    <nav className="navbar">
      <Link to="/">
        <p className="texxt-2xl font-bold text-gradient">RESUMIND</p>
      </Link>
      <div className="flex items-center gap-3">
        <Link to="/upload" className="primary-button w-fit">
          Upload Resume
        </Link>
        {auth.isAuthenticated && (
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="border border-gray-200 rounded-full px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Log Out
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
