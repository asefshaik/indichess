import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import React, { useState, useEffect } from "react";
import axios from "axios";
import HomeCard from "./pages/HomeCard";
import HomePage from "./pages/Home";
import Game from "./pages/Game";
import './App.css';

// Layout component to maintain theme and user state
const Layout = ({ theme, user, toggleTheme, fetchUser }) => {
  return (
    <div className={theme === "light" ? "light-theme" : ""}>
      <Outlet context={{ theme, user, toggleTheme, fetchUser }} />
    </div>
  );
};

function App() {
  const [theme, setTheme] = useState("dark");
  const [user, setUser] = useState(null);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const fetchUser = async () => {
    try {
      const response = await axios.get("http://localhost:8080/auth/user", {
        withCredentials: true,
      });
      if (response.status === 200) {
        setUser(response.data);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      setUser(null);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const router = createBrowserRouter([
    {
      element: <Layout theme={theme} user={user} toggleTheme={toggleTheme} fetchUser={fetchUser} />,
      children: [
        {
          path: "/",
          element: <HomeCard onLoginSuccess={fetchUser} />,
        },
        {
          path: "/home",
          element: <HomePage user={user} toggleTheme={toggleTheme} theme={theme} onUpdateSuccess={fetchUser} />,
        },
        {
          path: "/game",
          element: <Game user={user} />,
        },
        {
          path: "/game/:matchId",
          element: <Game user={user} />,
        },
      ],
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
