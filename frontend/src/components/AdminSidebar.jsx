import React from 'react';
import {
  Box,
  Typography,
  Avatar,
  Divider,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Event as EventIcon,
  Business as BusinessIcon,
  BarChart as AnalyticsIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 280;

const AdminSidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    {
      text: 'Overview',
      icon: <DashboardIcon />,
      tab: 0,
    },
    {
      text: 'Events',
      icon: <EventIcon />,
      tab: 1,
    },
    {
      text: 'Exhibitors',
      icon: <BusinessIcon />,
      tab: 2,
    },
    {
      text: 'Analytics',
      icon: <AnalyticsIcon />,
      tab: 3,
    },
    {
      text: 'Users',
      icon: <PeopleIcon />,
      tab: 4,
    },
  ];

  const handleMenuClick = (tab) => {
    setActiveTab(tab);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Box
      sx={{
        width: drawerWidth,
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        background: `linear-gradient(180deg, #1a237e 0%, #3949ab 50%, #3f51b5 100%)`,
        color: 'white',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 8px rgba(0,0,0,0.15)',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 3,
          textAlign: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <Avatar
          sx={{
            width: 64,
            height: 64,
            mx: 'auto',
            mb: 2,
            bgcolor: 'rgba(255,255,255,0.2)',
            fontSize: '1.5rem',
            fontWeight: 'bold',
          }}
        >
          {user?.name?.charAt(0).toUpperCase()}
        </Avatar>
        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
          {user?.name}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8, textTransform: 'capitalize' }}>
          {user?.role} Dashboard
        </Typography>
      </Box>

      {/* Navigation Menu */}
      <Box sx={{ flex: 1, pt: 2, px: 2 }}>
        {menuItems.map((item) => (
          <Box
            key={item.text}
            onClick={() => handleMenuClick(item.tab)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              mb: 1,
              p: 2,
              borderRadius: 2,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              backgroundColor: activeTab === item.tab ? 'rgba(255,255,255,0.15)' : 'transparent',
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.1)',
                transform: 'translateX(4px)',
              },
            }}
          >
            <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
              {item.icon}
            </Box>
            <Typography
              sx={{
                fontSize: '1rem',
                fontWeight: activeTab === item.tab ? 600 : 400,
                color: 'white',
              }}
            >
              {item.text}
            </Typography>
          </Box>
        ))}
      </Box>

      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />

      {/* Footer Actions */}
      <Box sx={{ p: 2 }}>
        <Box
          onClick={handleLogout}
          sx={{
            display: 'flex',
            alignItems: 'center',
            p: 2,
            mx: 2,
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            '&:hover': {
              backgroundColor: 'rgba(244, 67, 54, 0.2)',
              transform: 'translateX(4px)',
            },
          }}
        >
          <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
            <LogoutIcon />
          </Box>
          <Typography
            sx={{
              fontSize: '1rem',
              fontWeight: 500,
              color: 'white',
            }}
          >
            Logout
          </Typography>
        </Box>
      </Box>
  </Box>
);
};

export default AdminSidebar;