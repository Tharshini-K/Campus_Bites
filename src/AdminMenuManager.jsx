import React, { useState, useEffect } from 'react';
import './AdminMenuManager.css';
import api from './api';

const AdminMenuManager = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    category: 'General',
  });

  // Fetch all menu items
  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const data = await api.getMenu();
      setMenuItems(data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      alert('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit form (add or update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || formData.quantity === '') {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
      };

      if (editingId) {
        await api.updateMenuItem(editingId, payload);
        alert('Menu item updated successfully!');
      } else {
        await api.createMenuItem(payload.name, payload.description, payload.price, payload.category, payload.image_url);
        alert('Menu item added successfully!');
      }

      // Refresh list from server (ensures correct ids and data)
      await fetchMenuItems();

      // Reset form
      setFormData({
        name: '',
        description: '',
        price: '',
        quantity: '',
        category: 'General',
      });
      setEditingId(null);
    } catch (error) {
      console.error('Error saving menu item:', error);
      alert(error.message || 'Failed to save menu item');
    } finally {
      setLoading(false);
    }
  };

  // Edit existing item
  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      quantity: item.quantity.toString(),
      category: item.category || 'General',
    });
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete item
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      setLoading(true);
      await api.deleteMenuItem(id);
      await fetchMenuItems();
      alert('Menu item deleted successfully!');
    } catch (error) {
      console.error('Error deleting menu item:', error);
      alert(error.message || 'Failed to delete menu item');
    } finally {
      setLoading(false);
    }
  };

  // Cancel edit
  const handleCancel = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      quantity: '',
      category: 'General',
    });
    setEditingId(null);
  };

  return (
    <div className="admin-menu-manager">
      <div className="container">
        <h1>🍽️ Admin Menu Manager</h1>

        {/* Add/Edit Form */}
        <div className="form-section">
          <h2>{editingId ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="name">Item Name *</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Biryani"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  <option value="General">General</option>
                  <option value="Biryani">Biryani</option>
                  <option value="Curry">Curry</option>
                  <option value="Bread">Bread</option>
                  <option value="Rice">Rice</option>
                  <option value="Drinks">Drinks</option>
                  <option value="Desserts">Desserts</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="price">Price (₹) *</label>
                <input
                  id="price"
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="quantity">Available Quantity *</label>
                <input
                  id="quantity"
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the item..."
                rows="3"
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : editingId ? 'Update Item' : 'Add Item'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Menu Items List */}
        <div className="items-section">
          <h2>Menu Items ({menuItems.length})</h2>

          {loading && <div className="loading">Loading...</div>}

          {menuItems.length === 0 && !loading ? (
            <p className="empty-state">No menu items yet. Add your first item above!</p>
          ) : (
            <div className="items-grid">
              {menuItems.map((item) => (
                <div key={item.id} className="menu-card">
                  <div className="card-header">
                    <h3>{item.name}</h3>
                    <span className={`category-badge ${item.category?.toLowerCase()}`}>
                      {item.category}
                    </span>
                  </div>

                  {item.description && <p className="description">{item.description}</p>}

                  <div className="card-info">
                    <div className="info-item">
                      <span className="label">Price:</span>
                      <span className="value">₹{item.price.toFixed(2)}</span>
                    </div>
                    <div className="info-item">
                      <span className="label">Available:</span>
                      <span className={`value ${item.quantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
                        {item.quantity} units
                      </span>
                    </div>
                  </div>

                  <div className="card-actions">
                    <button
                      className="btn btn-edit"
                      onClick={() => handleEdit(item)}
                      disabled={loading}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-delete"
                      onClick={() => handleDelete(item.id)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminMenuManager;
