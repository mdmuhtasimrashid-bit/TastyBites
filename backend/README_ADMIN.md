# Creating Initial Admin User

This guide explains how to create an initial admin user for the TastyBites admin panel.

## Method 1: Using the Admin Creation Script (Recommended)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Run the admin creation script:
   ```bash
   node createAdmin.js
   ```

3. The script will create an admin user with the following credentials:
   - **Email**: admin@tastybites.com
   - **Password**: admin123456
   - **Role**: admin

4. **Important**: Change the password after first login for security.

## Method 2: Manual Database Entry

If you prefer to create the admin user manually:

1. Connect to your MongoDB database
2. Insert a document into the `users` collection:
   ```javascript
   {
     "name": "Admin",
     "email": "admin@tastybites.com",
     "password": "$2b$10$hashedPasswordHere", // Use bcrypt to hash your password
     "role": "admin",
     "cartData": {}
   }
   ```

## Login to Admin Panel

1. Start the backend server:
   ```bash
   node server.js
   ```

2. Start the admin frontend:
   ```bash
   cd ../admin
   npm run dev
   ```

3. Open the admin panel in your browser (usually http://localhost:5173)

4. Login with the admin credentials created above

## Security Notes

- Always change the default password after first login
- Use strong passwords for production environments
- Consider using environment variables for admin credentials in production
- The script checks if an admin user already exists to prevent duplicates