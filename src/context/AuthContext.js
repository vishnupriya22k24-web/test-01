import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = '@littlecoders_users';
const SESSION_KEY = '@littlecoders_session';

const AuthContext = createContext(null);

export function getUserDataKey(userId) {
  return `@littlecoders_user_data_${userId}`;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const sessionJson = await AsyncStorage.getItem(SESSION_KEY);
        if (sessionJson && isMounted) {
          setUser(JSON.parse(sessionJson));
        }
      } catch (err) {
        console.warn('Failed to restore session:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const register = async ({ name, username, email, age, password }) => {
    try {
      const usersJson = await AsyncStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : [];

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedUsername = username.trim().toLowerCase();

      const duplicate = users.find(
        (u) =>
          u.email.toLowerCase() === normalizedEmail ||
          u.username.toLowerCase() === normalizedUsername
      );

      if (duplicate) {
        if (duplicate.email.toLowerCase() === normalizedEmail) {
          return {
            success: false,
            error: 'An account with this email already exists.',
          };
        }
        return {
          success: false,
          error: 'This username is already taken. Please choose another.',
        };
      }

      const newUser = {
        id: `user_${Date.now()}`,
        name: name.trim(),
        username: username.trim(),
        email: normalizedEmail,
        age: Number(age),
        password,
        avatar: '🤖',
        createdAt: new Date().toISOString(),
      };

      const updatedUsers = [...users, newUser];
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

      // Initialize separated per-user progress data
      const initialUserData = {
        completedLevels: 0,
        totalStars: 0,
        progressPercent: 0,
        achievements: [],
        projects: [],
      };
      await AsyncStorage.setItem(
        getUserDataKey(newUser.id),
        JSON.stringify(initialUserData)
      );

      const sessionUser = {
        id: newUser.id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        age: newUser.age,
        avatar: newUser.avatar,
      };
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);

      return { success: true, user: sessionUser };
    } catch (err) {
      return {
        success: false,
        error: 'Could not create your account. Please try again.',
      };
    }
  };

  const login = async ({ identifier, password }) => {
    try {
      const usersJson = await AsyncStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : [];

      const normalizedId = identifier.trim().toLowerCase();
      const matchedUser = users.find(
        (u) =>
          u.email.toLowerCase() === normalizedId ||
          u.username.toLowerCase() === normalizedId
      );

      if (!matchedUser) {
        return {
          success: false,
          error: 'No account found with that email or username.',
        };
      }

      if (matchedUser.password !== password) {
        return {
          success: false,
          error: 'Incorrect password. Please try again.',
        };
      }

      const sessionUser = {
        id: matchedUser.id,
        name: matchedUser.name,
        username: matchedUser.username,
        email: matchedUser.email,
        age: matchedUser.age,
        avatar: matchedUser.avatar || '🤖',
      };
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);

      return { success: true, user: sessionUser };
    } catch (err) {
      return {
        success: false,
        error: 'Login failed. Please try again.',
      };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
      setUser(null);
    } catch (err) {
      console.warn('Failed to log out:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export default AuthContext;
