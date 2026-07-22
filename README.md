# CampusBite - Campus Canteen Ordering System

A complete React-based digital ordering system for Sri Krishna College Canteen. Features student ordering, real-time cart management, wallet system, and admin dashboard.

## Features

✅ **Student Features**
- User authentication with AWS Cognito
- Browse menu by categories
- Search & filter items (vegetarian, price, etc.)
- Shopping cart with real-time updates
- Digital wallet with top-up options
- Order tracking with token numbers
- Favorites/Wishlist system
- Order history

✅ **Admin Features**
- Order management dashboard
- Real-time order status updates
- Menu item availability/pricing
- Student analytics
- Revenue tracking
- Announcements management

✅ **Technical Stack**
- React 18 with Hooks
- AWS Cognito for authentication
- All original CSS preserved
- Responsive design (Mobile & Desktop)
- Light/Dark mode ready

## Setup Instructions

### Prerequisites
- Node.js 14+ and npm installed
- AWS Cognito configured (Pool ID & Client ID)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Local Backend**
   - Copy `.env.example` to `.env`
   - Update database and JWT values as needed
   - If using local backend, set `REACT_APP_API_URL=http://localhost:5000`

3. **Configure Cognito** (optional)
   - Update `POOL_ID` and `CLIENT_ID` in `src/App.js` with your AWS Cognito credentials
   - Current credentials are placeholders

4. **Start the Backend**
   ```bash
   npm run server
   ```

5. **Start the Frontend**
   ```bash
   npm start
   ```
   The app will open at `http://localhost:3000`

6. **Start Both Frontend and Backend Together**
   ```bash
   npm run dev
   ```

7. **Build for Production**
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── App.js                 # Main component with all logic
├── index.js              # Entry point
├── index.css             # Complete styling from original HTML
public/
├── index.html            # HTML template
package.json              # Dependencies & scripts
```

## Key Differences from Original HTML

The conversion maintains **100% feature parity** with the original application:

| Category | HTML Version | React Version |
|----------|-------------|---------------|
| State Management | Global variables (S, DB) | React useState hooks |
| DOM Updates | Direct manipulation | React virtual DOM |
| Event Handling | Inline onclick | onClick handlers |
| Styling | Inline & stylesheet | Same CSS file |
| Authentication | Cognito SDK | Cognito SDK (same) |

## Default Login Credentials (for testing)

```
Email: test@example.com
Password: Test@1234
Role: Student
```

## Component Architecture

### Main Components
- **App** - Root component with global state
- **LandingPage** - Login/Signup page
- **StudentApp** - Student dashboard and features
- **AdminApp** - Admin panel
- **MenuCard** - Individual menu item card
- **CartSidebar** - Shopping cart UI
- **OrderModal** - Order confirmation

### Supporting Components
- StudentHome, StudentOrders, StudentWallet, StudentProfile
- AdminDashboard, AdminOrders, AdminMenu
- ToastContainer - Notifications
- OrdersTable - Data table

## API Integration (Future)

To connect to a backend API, replace the local DB object with API calls:

```javascript
// Example: Fetch menu items from API
const [menuItems, setMenuItems] = useState([]);
useEffect(() => {
  fetch('/api/menu')
    .then(res => res.json())
    .then(data => setMenuItems(data));
}, []);
```

## Styling

All CSS from the original HTML is preserved in `src/index.css`:
- CSS Grid for layouts
- Flexbox for components
- CSS variables for theming
- Mobile-first responsive design
- Smooth animations & transitions

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers

## Troubleshooting

**Issue**: Cognito SDK not loading
- **Solution**: Ensure CDN script in `public/index.html` loads successfully

**Issue**: Styles not applying
- **Solution**: Check that `src/index.css` is properly imported in `src/index.js`

**Issue**: Cart not updating
- **Solution**: Verify state updates in `addCart()` function

## Future Enhancements

- [ ] Backend API integration
- [ ] Real payment gateway
- [ ] Push notifications
- [ ] Offline support (PWA)
- [ ] Dark mode toggle
- [ ] Advanced analytics dashboard
- [ ] Customer reviews & ratings
- [ ] Recommendation engine

## License

Proprietary - Campus Canteen System

## Support

For issues or feature requests, contact the development team.

---

**Note**: This is an exact React conversion of the original HTML application with zero feature loss. All business logic, UI, and functionality remain identical.
