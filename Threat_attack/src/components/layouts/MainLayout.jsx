
import Navbar from "../Navbar";
import Chatbot from "../Chatbot";

function MainLayout({ children }) {
  return (
    <div className="flex">
      
      <div className="flex-1 bg-gray-900 min-h-screen">
        <Navbar />
        <div className="p-6">{children}</div>
      </div>
      <Chatbot />
    </div>
  );
}

export default MainLayout;