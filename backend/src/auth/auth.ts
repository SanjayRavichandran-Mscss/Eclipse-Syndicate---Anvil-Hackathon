// Authentication module
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'your-super-secret-jwt-key-change-in-production';
const SALT_ROUNDS = 10;

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  designation: string;
  role: 'admin' | 'employee';
}

// In-memory user store (replace with database in production)
const users: Map<string, User> = new Map();

// Initialize admin user
const initAdmin = () => {
  const adminPassword = bcrypt.hashSync('12345678', SALT_ROUNDS);
  const admin: User = {
    id: 'ADMIN001',
    name: 'Administrator',
    email: 'admin@gmail.com',
    password: adminPassword,
    designation: 'System Administrator',
    role: 'admin'
  };
  users.set(admin.email, admin);
  console.log('[Auth] Admin user initialized: admin@gmail.com');
};

initAdmin();

// Register new employee
export const register = async (name: string, email: string, password: string, designation: string): Promise<{ success: boolean; message: string; user?: any }> => {
  // Check if user exists
  if (users.has(email)) {
    return { success: false, message: 'User already exists' };
  }
  
  // Hash password
  const hashedPassword = bcrypt.hashSync(password, SALT_ROUNDS);
  
  // Create user
  const employeeId = `EMP${String(users.size + 1).padStart(3, '0')}`;
  const newUser: User = {
    id: employeeId,
    name,
    email,
    password: hashedPassword,
    designation,
    role: 'employee'
  };
  
  users.set(email, newUser);
  
  return {
    success: true,
    message: 'Registration successful',
    user: { id: newUser.id, name: newUser.name, email: newUser.email, designation: newUser.designation, role: newUser.role }
  };
};

// Login
export const login = async (email: string, password: string): Promise<{ success: boolean; message: string; token?: string; user?: any }> => {
  const user = users.get(email);
  
  if (!user) {
    return { success: false, message: 'Invalid email or password' };
  }
  
  const isValidPassword = bcrypt.compareSync(password, user.password);
  if (!isValidPassword) {
    return { success: false, message: 'Invalid email or password' };
  }
  
  // Generate JWT token
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  return {
    success: true,
    message: 'Login successful',
    token,
    user: { id: user.id, name: user.name, email: user.email, designation: user.designation, role: user.role }
  };
};

// Verify token
export const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
};

// Get user by email
export const getUserByEmail = (email: string): User | undefined => {
  return users.get(email);
};

// Get all employees (for admin)
export const getAllEmployees = (): any[] => {
  const employees: any[] = [];
  for (const [email, user] of users) {
    if (user.role === 'employee') {
      employees.push({
        id: user.id,
        name: user.name,
        email: user.email,
        designation: user.designation,
        role: user.role
      });
    }
  }
  return employees;
};