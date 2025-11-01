import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

// Inicialización del Contexto
export const UserContext = createContext();

// Hook personalizado para simplificar el uso y evitar importar useContext y UserContext en cada componente
export const useUser = () => {
  return useContext(UserContext);
};

// Componente Proveedor
const UserProvider = ({ children }) => {
  // Restauramos token y email desde localStorage al iniciar
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [email, setEmail] = useState(() => localStorage.getItem("email"));
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Función para obtención de token (login y register)
  const authReq = async (email, password, endpoint) => {
    try {
      const res = await fetch(`http://localhost:5000/api/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });
      const data = await res.json();

      if (res.ok && data.token) {
        setToken(data.token);
        setEmail(data.email);
        localStorage.setItem("token", data.token);
        localStorage.setItem("email", data.email);
        await getUser(data.token);
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error("authReq error:", error);
      return false;
    }
  };

  // Función para obtención de usuario
  const getUser = async (token) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      setUser(data);
      return data;
    } catch (error) {
      console.log("getUser error:", error);
      setUser(null);
      return null;
    }
  };

  // Función para cierre de sesión
  const logout = () => {
    setToken(null);
    setEmail(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    navigate("/");
  };

  const contextValue = {
    token,
    setToken,
    authReq,
    getUser,
    user,
    email,
    setEmail,
    logout,
  };

  return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
};

export default UserProvider;
