import { User } from "@/types";

const USERS_KEY = 'edu_platform_users';
const CURRENT_USER_KEY = 'edu_platform_current_user';

// Default admin user
const defaultAdmin: User = {
  id: 'admin-1',
  name: 'System Administrator',
  email: 'admin@eduplatform.com',
  role: 'admin',
  createdAt: new Date().toISOString(),
};

// Initialize with default admin
export const initializeAuth = () => {
  const users = getUsers();
  const adminExists = users.some(user => user.role === 'admin');
  
  if (!adminExists) {
    users.push(defaultAdmin);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

export const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

export const saveUser = (user: User): void => {
  const users = getUsers();
  const existingIndex = users.findIndex(u => u.id === user.id);
  
  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }
  
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(CURRENT_USER_KEY);
  return user ? JSON.parse(user) : null;
};

export const setCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  // Min 8 characters, 1 special char, 1 number
  const minLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  return minLength && hasNumber && hasSpecial;
};

export const hashPassword = (password: string): string => {
  // Simple hash for demo (in real app, use bcrypt)
  return btoa(password + 'salt_key_123');
};

export const verifyPassword = (password: string, hash: string): boolean => {
  return hashPassword(password) === hash;
};

export const login = (email: string, password: string): User | null => {
  const users = getUsers();
  const user = users.find(u => u.email === email);
  
  if (!user) return null;
  
  // For demo, admin password is 'Admin123!' and default users use hashed passwords
  if (user.role === 'admin' && email === 'admin@eduplatform.com') {
    if (password === 'Admin123!') {
      setCurrentUser(user);
      return user;
    }
    return null;
  }
  
  // For regular users, check hashed password
  const storedHash = localStorage.getItem(`password_${user.id}`);
  if (storedHash && verifyPassword(password, storedHash)) {
    if (user.isBlocked) {
      throw new Error('Your account has been blocked. Please contact administrator.');
    }
    setCurrentUser(user);
    return user;
  }
  
  return null;
};

export const register = (name: string, email: string, password: string): User => {
  const users = getUsers();
  
  if (users.some(u => u.email === email)) {
    throw new Error('Email already exists');
  }
  
  const user: User = {
    id: `user_${Date.now()}`,
    name,
    email,
    role: 'student',
    createdAt: new Date().toISOString(),
  };
  
  const hashedPassword = hashPassword(password);
  localStorage.setItem(`password_${user.id}`, hashedPassword);
  
  saveUser(user);
  setCurrentUser(user);
  
  return user;
};

export const logout = (): void => {
  setCurrentUser(null);
};

export const updateProfile = (updates: Partial<User>): User => {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error('No user logged in');
  
  const updatedUser = { ...currentUser, ...updates };
  saveUser(updatedUser);
  setCurrentUser(updatedUser);
  
  return updatedUser;
};

export const changePassword = (currentPassword: string, newPassword: string): void => {
  const user = getCurrentUser();
  if (!user) throw new Error('No user logged in');
  
  const storedHash = localStorage.getItem(`password_${user.id}`);
  if (!storedHash || !verifyPassword(currentPassword, storedHash)) {
    throw new Error('Current password is incorrect');
  }
  
  const newHash = hashPassword(newPassword);
  localStorage.setItem(`password_${user.id}`, newHash);
};