import Navbar from "../components/Navbar";
import "../styles/app-layout.css";

const AppLayout = ({ children }) => {
  return (
    <div className="app-root">
      <Navbar />
      <main className="app-content">
        {children}
      </main>
    </div>
  );
};

export default AppLayout;
