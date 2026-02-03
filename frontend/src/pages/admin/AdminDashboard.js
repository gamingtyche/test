import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingBag, Users, IndianRupee } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminDashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.is_admin) {
      navigate('/');
      return;
    }
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center">
        <p className="text-[#666666]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24" data-testid="admin-dashboard">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24">
        <h1 className="text-5xl font-medium tracking-tight mb-12" style={{ fontFamily: 'Playfair Display, serif' }}>
          Admin Dashboard
        </h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-8 shadow-sm border border-[#E5E5E5]">
            <div className="flex items-center justify-between mb-4">
              <Package className="w-8 h-8 text-[#064E3B]" />
              <span className="text-3xl font-normal">{stats?.total_products || 0}</span>
            </div>
            <p className="text-sm uppercase tracking-widest text-[#666666]">Products</p>
          </div>

          <div className="bg-white p-8 shadow-sm border border-[#E5E5E5]">
            <div className="flex items-center justify-between mb-4">
              <ShoppingBag className="w-8 h-8 text-[#064E3B]" />
              <span className="text-3xl font-normal">{stats?.total_orders || 0}</span>
            </div>
            <p className="text-sm uppercase tracking-widest text-[#666666]">Orders</p>
          </div>

          <div className="bg-white p-8 shadow-sm border border-[#E5E5E5]">
            <div className="flex items-center justify-between mb-4">
              <Users className="w-8 h-8 text-[#064E3B]" />
              <span className="text-3xl font-normal">{stats?.total_users || 0}</span>
            </div>
            <p className="text-sm uppercase tracking-widest text-[#666666]">Users</p>
          </div>

          <div className="bg-white p-8 shadow-sm border border-[#E5E5E5]">
            <div className="flex items-center justify-between mb-4">
              <IndianRupee className="w-8 h-8 text-[#064E3B]" />
              <span className="text-3xl font-normal">₹{stats?.total_revenue?.toFixed(2) || '0.00'}</span>
            </div>
            <p className="text-sm uppercase tracking-widest text-[#666666]">Revenue</p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/admin/products"
            className="bg-[#F2F2F0] p-8 hover:bg-[#E5E5E5] transition-colors"
          >
            <h3 className="text-xl font-normal mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
              Manage Products
            </h3>
            <p className="text-sm text-[#666666]">Add, edit, or remove products</p>
          </Link>

          <Link
            to="/admin/orders"
            className="bg-[#F2F2F0] p-8 hover:bg-[#E5E5E5] transition-colors"
          >
            <h3 className="text-xl font-normal mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
              Manage Orders
            </h3>
            <p className="text-sm text-[#666666]">View and update order status</p>
          </Link>

          <Link
            to="/admin/blog"
            className="bg-[#F2F2F0] p-8 hover:bg-[#E5E5E5] transition-colors"
          >
            <h3 className="text-xl font-normal mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
              Manage Blog
            </h3>
            <p className="text-sm text-[#666666]">Create and edit blog posts</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;