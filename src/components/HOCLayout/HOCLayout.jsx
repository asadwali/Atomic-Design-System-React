import { useEffect, useState } from "react";
import { Download, FileIcon, LogOut, UploadIcon } from "lucide-react";
import Navbar from "../molecules/Navbar/Navbar";
import AppSidebar from "../molecules/Sidebar/AppSidebar";
import { SidebarProvider } from "../ui/sidebar";
import { toggleTheme } from "../themeSwitch/themeSwitch";

// Demo-app data: the library Navbar takes all of this through props.
const demoUser = {
  name: "Asad Wali",
  email: "asadwali@gmail.com",
  imageUrl: "https://i.pravatar.cc/300",
};

const demoMenuItems = [
  { label: "New File", icon: <FileIcon className="size-4" />, checked: true, count: 2, shortcut: "⌘N" },
  { label: "Upload", icon: <UploadIcon className="size-4" />, checked: true, count: 2, shortcut: "⌘U" },
  { label: "Download", icon: <Download className="size-4" />, checked: true, count: 2, shortcut: "⌘D" },
  { label: "Logout", icon: <LogOut className="size-4" />, checked: true, count: 2, shortcut: "⌘Q" },
];


const DashboardLayout = ({ children }) => {
  // The demo app owns its theming; Navbar only reports the toggle.
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    setTheme(document.body.classList.contains("dark") ? "dark" : "light");
  }, []);

  const handleThemeToggle = () => {
    toggleTheme();
    setTheme(document.body.classList.contains("dark") ? "dark" : "light");
  };

  return (
    <div className="flex">
      <SidebarProvider>
        {/* Fixed Sidebar */}
        <AppSidebar parentClass="w-64 h-full flex-shrink-0 bg-white dark:bg-gray-900" />

        {/* Main Section */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Fixed Navbar */}
          <Navbar
            className="flex-shrink-0 bg-gray-100 dark:bg-gray-900"
            theme={theme}
            onThemeToggle={handleThemeToggle}
            user={demoUser}
            menuItems={demoMenuItems}
            onMenuSelect={(item) => console.log("Selected:", item)}
            showNotificationDot
          />

          {/* Auto Height Content */}
          <main className="flex-1 bg-gray-100 dark:bg-gray-900 p-4">
            {children}
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default DashboardLayout;
