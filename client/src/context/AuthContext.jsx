import React, { useEffect, useState } from 'react';
import { fetchCurrentUser } from '../services/api';
import { AuthContext } from './useAuth';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('sb_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('sb_token') || null;
  });

  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('sb_token')));

  // Verify stored token against backend on initial mount
  useEffect(() => {
    let isMounted = true;
    const storedToken = localStorage.getItem('sb_token');

    if (!storedToken) {
      return undefined;
    }

    fetchCurrentUser(storedToken)
      .then((freshUser) => {
        if (isMounted) {
          setUser(freshUser);
          localStorage.setItem('sb_user', JSON.stringify(freshUser));
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setUser(null);
          setToken(null);
          localStorage.removeItem('sb_user');
          localStorage.removeItem('sb_token');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Login action: saves user & token in state and localStorage
  const loginUser = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    setLoading(false);
    localStorage.setItem('sb_user', JSON.stringify(userData));
    localStorage.setItem('sb_token', jwtToken);
  };

  // Logout action: clears state and localStorage
  const logoutUser = () => {
    setUser(null);
    setToken(null);
    setLoading(false);
    localStorage.removeItem('sb_user');
    localStorage.removeItem('sb_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login: loginUser,
        logout: logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
