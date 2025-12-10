import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Grid,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Fab,
  Avatar,
  LinearProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  CheckCircle,
  Event,
  Business,
  Analytics,
  TrendingUp,
  People,
  BarChart,
  PieChart,
  Timeline,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { expoAPI, exhibitorAPI, analyticsAPI, userAPI } from '../api/api';
import AdminSidebar from '../components/AdminSidebar';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell,
  Pie,
} from 'recharts';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [expos, setExpos] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');

  // Dialog states
  const [expoDialog, setExpoDialog] = useState({ open: false, mode: 'create', data: {} });
  const [exhibitorDialog, setExhibitorDialog] = useState({ open: false, mode: 'view', data: {} });
  const [addExhibitorDialog, setAddExhibitorDialog] = useState({ open: false, data: {} });
  const [editExhibitorDialog, setEditExhibitorDialog] = useState({ open: false, data: {} });

  useEffect(() => {
    loadDashboardData();

    // Set up polling for real-time updates (every 30 seconds)
    const interval = setInterval(() => {
      loadDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    setLoadingData(true);
    setError('');

    try {
      const promises = [
        expoAPI.getAllExpos(),
        exhibitorAPI.getAll(),
        analyticsAPI.getAttendeeReport(),
        analyticsAPI.getExhibitorReport(),
        analyticsAPI.getSessionReport(),
        userAPI.getAllUsers()
      ];

      const results = await Promise.all(promises);

      setExpos(results[0].data || []);
      setExhibitors(results[1].data || []);
      setAnalytics({
        attendees: results[2].data,
        exhibitors: results[3].data,
        sessions: results[4].data,
      });
      setUsers(results[5].data || []);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoadingData(false);
    }
  };

  // Expo CRUD operations
  const handleCreateExpo = () => {
    setExpoDialog({ open: true, mode: 'create', data: {} });
  };

  const handleEditExpo = (expo) => {
    setExpoDialog({ open: true, mode: 'edit', data: expo });
  };

  const handleDeleteExpo = async (expoId) => {
    if (window.confirm('Are you sure you want to delete this expo?')) {
      try {
        await expoAPI.deleteExpo(expoId);
        loadDashboardData();
      } catch (err) {
        setError('Failed to delete expo');
      }
    }
  };

  const handleSaveExpo = async () => {
    try {
      if (expoDialog.mode === 'create') {
        await expoAPI.createExpo(expoDialog.data);
      } else {
        await expoAPI.updateExpo(expoDialog.data._id, expoDialog.data);
      }
      setExpoDialog({ open: false, mode: 'create', data: {} });
      loadDashboardData();
    } catch (err) {
      setError('Failed to save expo');
    }
  };

  // Exhibitor operations
  const handleApproveExhibitor = async (exhibitorId) => {
    try {
      await exhibitorAPI.approve(exhibitorId);
      loadDashboardData();
    } catch (err) {
      setError('Failed to approve exhibitor');
    }
  };

  const handleViewExhibitor = (exhibitor) => {
    setExhibitorDialog({ open: true, mode: 'view', data: exhibitor });
  };

  const handleEditExhibitor = (exhibitor) => {
    // Convert products array to text format for editing
    const productsText = exhibitor.products?.map(p => `${p.name}:${p.price}`).join(', ') || '';
    setEditExhibitorDialog({
      open: true,
      data: {
        ...exhibitor,
        productsText
      }
    });
  };

  const handleSaveEditExhibitor = async () => {
    try {
      // Parse products with prices
      const parseProducts = (productsText) => {
        if (!productsText) return [];
        return productsText.split(',').map(product => {
          const [name, price] = product.trim().split(':');
          return {
            name: name?.trim() || product.trim(),
            description: `${name?.trim() || product.trim()} description`,
            price: price ? parseFloat(price.trim()) || 0 : 0
          };
        });
      };

      const updatedData = {
        companyName: editExhibitorDialog.data.companyName,
        description: editExhibitorDialog.data.description,
        logo: editExhibitorDialog.data.logo || '',
        boothNumber: editExhibitorDialog.data.boothNumber || '',
        status: editExhibitorDialog.data.status,
        products: parseProducts(editExhibitorDialog.data.productsText)
      };

      // Use exhibitorAPI.update() - assuming it exists
      const response = await fetch(`http://localhost:5000/api/exhibitors/${editExhibitorDialog.data._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(updatedData),
      });

      if (!response.ok) {
        throw new Error('Failed to update exhibitor');
      }

      setEditExhibitorDialog({ open: false, data: {} });
      loadDashboardData();
    } catch (err) {
      setError('Failed to update exhibitor');
    }
  };

  const handleAddExhibitor = () => {
    setAddExhibitorDialog({ open: true, data: {} });
  };

  const handleSaveNewExhibitor = async () => {
    try {
      // Parse products with prices (format: "name:price")
      const parseProducts = (productsText) => {
        if (!productsText) return [];
        return productsText.split(',').map(product => {
          const [name, price] = product.trim().split(':');
          return {
            name: name?.trim() || product.trim(),
            description: `${name?.trim() || product.trim()} description`,
            price: price ? parseFloat(price.trim()) || 0 : 0
          };
        });
      };

      // Format the data for the API
      const exhibitorData = {
        expoId: addExhibitorDialog.data.expoId,
        companyName: addExhibitorDialog.data.companyName,
        description: addExhibitorDialog.data.description,
        logo: addExhibitorDialog.data.logo || '',
        boothNumber: addExhibitorDialog.data.boothNumber || '',
        status: addExhibitorDialog.data.status || 'approved',
        products: parseProducts(addExhibitorDialog.data.productsText)
      };

      // Use admin endpoint for adding exhibitors
      const response = await fetch('http://localhost:5000/api/exhibitors/admin/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(exhibitorData),
      });

      if (!response.ok) {
        throw new Error('Failed to add exhibitor');
      }

      setAddExhibitorDialog({ open: false, data: {} });
      loadDashboardData();
    } catch (err) {
      setError('Failed to add exhibitor');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Admin Sidebar */}
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          ml: '280px',
          p: 3,
          minHeight: '100vh',
          bgcolor: '#f5f5f5',
        }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Admin Dashboard
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
            Welcome back, {user?.name}!
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Overview Stats Cards - Only show on Overview tab */}
        {activeTab === 0 && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                sx={{
                  background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: -50,
                    right: -50,
                    width: 100,
                    height: 100,
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '50%',
                  },
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: 2 }}>
                      <People />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {analytics.attendees?.totalAttendees || 0}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Total Attendees
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={75}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: 'rgba(255,255,255,0.8)',
                      },
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                sx={{
                  background: `linear-gradient(135deg, #f093fb 0%, #f5576c 100%)`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(240, 147, 251, 0.3)',
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: 2 }}>
                      <Business />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {analytics.exhibitors?.totalExhibitors || 0}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Total Exhibitors
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={60}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: 'rgba(255,255,255,0.8)',
                      },
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                sx={{
                  background: `linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(79, 172, 254, 0.3)',
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: 2 }}>
                      <Event />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {analytics.sessions?.totalExpos || 0}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Total Events
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={85}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: 'rgba(255,255,255,0.8)',
                      },
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                sx={{
                  background: `linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(67, 233, 123, 0.3)',
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: 2 }}>
                      <TrendingUp />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {analytics.attendees?.totalAttendees ? Math.round(analytics.attendees.totalAttendees * 1.2) : 0}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Growth Rate
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={90}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: 'rgba(255,255,255,0.8)',
                      },
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Main Content Area */}
        <Card sx={{ borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
          {/* Overview Tab */}
          {activeTab === 0 && (
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                Platform Overview
              </Typography>

              <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <Card sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                      Registration Trends
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analytics.attendees?.registrationTrends || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="_id" stroke="#666" />
                        <YAxis stroke="#666" />
                        <Tooltip
                          contentStyle={{
                            background: 'white',
                            border: 'none',
                            borderRadius: 8,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="count"
                          stroke="#1976d2"
                          strokeWidth={3}
                          dot={{ fill: '#1976d2', strokeWidth: 2, r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Card sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                      User Distribution
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPieChart>
                        <Pie
                          data={[
                            { name: 'Attendees', value: analytics.attendees?.totalAttendees || 0, color: '#1976d2' },
                            { name: 'Exhibitors', value: analytics.exhibitors?.totalExhibitors || 0, color: '#dc004e' },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {[
                            { name: 'Attendees', value: analytics.attendees?.totalAttendees || 0, color: '#1976d2' },
                            { name: 'Exhibitors', value: analytics.exhibitors?.totalExhibitors || 0, color: '#dc004e' },
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          )}

          {/* Events Tab */}
          {activeTab === 1 && (
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Event Management
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleCreateExpo}
                  sx={{
                    borderRadius: 3,
                    px: 3,
                    py: 1.5,
                    fontWeight: 600,
                    boxShadow: '0 4px 14px rgba(25, 118, 210, 0.3)',
                    '&:hover': {
                      boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Create Event
                </Button>
              </Box>

              <TableContainer
                component={Paper}
                sx={{
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  overflow: 'hidden',
                }}
              >
                <Table>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Attendees</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Theme</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {expos.map((expo) => {
                      // Find attendee count for this expo
                      const attendeeData = analytics.attendees?.attendeesPerExpo?.find(
                        item => item._id === expo.title
                      );
                      const attendeeCount = attendeeData ? attendeeData.count : 0;

                      return (
                        <TableRow key={expo._id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                          <TableCell sx={{ fontWeight: 500 }}>{expo.title}</TableCell>
                          <TableCell>{new Date(expo.date).toLocaleDateString()}</TableCell>
                          <TableCell>{expo.location}</TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {attendeeCount}
                              </Typography>
                              <People sx={{ fontSize: 16, color: 'text.secondary' }} />
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip label={expo.theme} size="small" color="primary" variant="outlined" />
                          </TableCell>
                          <TableCell>
                          <IconButton
                            onClick={() => handleEditExpo(expo)}
                            sx={{
                              color: 'primary.main',
                              '&:hover': { bgcolor: 'primary.light', color: 'white' },
                            }}
                          >
                            <Edit />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDeleteExpo(expo._id)}
                            sx={{
                              color: 'error.main',
                              '&:hover': { bgcolor: 'error.light', color: 'white' },
                            }}
                          >
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          )}

          {/* Exhibitors Tab */}
          {activeTab === 2 && (
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Exhibitor Management
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleAddExhibitor}
                  sx={{
                    borderRadius: 3,
                    px: 3,
                    py: 1.5,
                    fontWeight: 600,
                    boxShadow: '0 4px 14px rgba(25, 118, 210, 0.3)',
                    '&:hover': {
                      boxShadow: '0 6px 20px rgba(25, 118, 210, 0.4)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Add Exhibitor
                </Button>
              </Box>

              <TableContainer
                component={Paper}
                sx={{
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  overflow: 'hidden',
                }}
              >
                <Table>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Company</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>User</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {exhibitors.map((exhibitor) => (
                      <TableRow key={exhibitor._id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                        <TableCell sx={{ fontWeight: 500 }}>{exhibitor.companyName}</TableCell>
                        <TableCell>{exhibitor.userId?.name || 'Admin Added'}</TableCell>
                        <TableCell>
                          <Chip
                            label={exhibitor.status}
                            color={exhibitor.status === 'approved' ? 'success' : 'warning'}
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            onClick={() => handleViewExhibitor(exhibitor)}
                            sx={{
                              color: 'info.main',
                              '&:hover': { bgcolor: 'info.light', color: 'white' },
                              mr: 1,
                            }}
                            title="View Details"
                          >
                            <Business />
                          </IconButton>
                          <IconButton
                            onClick={() => handleEditExhibitor(exhibitor)}
                            sx={{
                              color: 'primary.main',
                              '&:hover': { bgcolor: 'primary.light', color: 'white' },
                            }}
                            title="Edit Exhibitor"
                          >
                            <Edit />
                          </IconButton>
                          {exhibitor.status === 'pending' && (
                            <IconButton
                              onClick={() => handleApproveExhibitor(exhibitor._id)}
                              sx={{
                                color: 'success.main',
                                '&:hover': { bgcolor: 'success.light', color: 'white' },
                              }}
                            >
                              <CheckCircle />
                            </IconButton>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          )}

          {/* Analytics Tab */}
          {activeTab === 3 && (
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                Detailed Analytics
              </Typography>

              <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                      Popular Interests
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsBarChart data={analytics.sessions?.popularInterests || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="_id" stroke="#666" />
                        <YAxis stroke="#666" />
                        <Tooltip
                          contentStyle={{
                            background: 'white',
                            border: 'none',
                            borderRadius: 8,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                          }}
                        />
                        <Bar dataKey="count" fill="#1976d2" radius={[4, 4, 0, 0]} />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Card sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                      Event Themes Distribution
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {analytics.sessions?.expoThemes?.slice(0, 5).map((theme, index) => (
                        <Box key={theme._id} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Box
                            sx={{
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              bgcolor: `hsl(${index * 60}, 70%, 50%)`,
                            }}
                          />
                          <Typography variant="body1" sx={{ flex: 1 }}>
                            {theme._id}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {theme.count} events
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          )}

          {/* Users Tab */}
          {activeTab === 4 && (
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                User Management
              </Typography>

              <TableContainer
                component={Paper}
                sx={{
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  overflow: 'hidden',
                }}
              >
                <Table>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Role</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Joined</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user._id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                        <TableCell sx={{ fontWeight: 500 }}>{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={user.role}
                            color={
                              user.role === 'admin' ? 'error' :
                              user.role === 'exhibitor' ? 'warning' : 'info'
                            }
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label="Active"
                            color="success"
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          )}
        </Card>

        {/* Expo Dialog */}
        <Dialog open={expoDialog.open} onClose={() => setExpoDialog({ open: false, mode: 'create', data: {} })} maxWidth="md" fullWidth>
          <DialogTitle>
            {expoDialog.mode === 'create' ? 'Create New Expo' : 'Edit Expo'}
          </DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Title"
              value={expoDialog.data.title || ''}
              onChange={(e) => setExpoDialog({
                ...expoDialog,
                data: { ...expoDialog.data, title: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Date"
              type="datetime-local"
              value={expoDialog.data.date ? new Date(expoDialog.data.date).toISOString().slice(0, 16) : ''}
              onChange={(e) => setExpoDialog({
                ...expoDialog,
                data: { ...expoDialog.data, date: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Location"
              value={expoDialog.data.location || ''}
              onChange={(e) => setExpoDialog({
                ...expoDialog,
                data: { ...expoDialog.data, location: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={expoDialog.data.description || ''}
              onChange={(e) => setExpoDialog({
                ...expoDialog,
                data: { ...expoDialog.data, description: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Theme"
              value={expoDialog.data.theme || ''}
              onChange={(e) => setExpoDialog({
                ...expoDialog,
                data: { ...expoDialog.data, theme: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setExpoDialog({ open: false, mode: 'create', data: {} })}>
              Cancel
            </Button>
            <Button onClick={handleSaveExpo} variant="contained">
              Save
            </Button>
          </DialogActions>
        </Dialog>

        {/* Exhibitor Dialog */}
        <Dialog open={exhibitorDialog.open} onClose={() => setExhibitorDialog({ open: false, mode: 'view', data: {} })} maxWidth="md" fullWidth>
          <DialogTitle>Exhibitor Details</DialogTitle>
          <DialogContent>
            <Typography variant="h6">{exhibitorDialog.data.companyName}</Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              {exhibitorDialog.data.description}
            </Typography>
            <Typography variant="body2">
              Contact: {exhibitorDialog.data.userId?.email || 'Not assigned'}
            </Typography>
            <Typography variant="body2">
              Booth: {exhibitorDialog.data.boothNumber || 'Not assigned'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2">
                Status:
              </Typography>
              <Chip label={exhibitorDialog.data.status} color={exhibitorDialog.data.status === 'approved' ? 'success' : 'warning'} size="small" />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setExhibitorDialog({ open: false, mode: 'view', data: {} })}>
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Add Exhibitor Dialog */}
        <Dialog open={addExhibitorDialog.open} onClose={() => setAddExhibitorDialog({ open: false, data: {} })} maxWidth="md" fullWidth>
          <DialogTitle>Add New Exhibitor</DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel id="expo-select-label">Select Event</InputLabel>
              <Select
                labelId="expo-select-label"
                id="expo-select"
                value={addExhibitorDialog.data.expoId || ''}
                label="Select Event"
                onChange={(e) => setAddExhibitorDialog({
                  ...addExhibitorDialog,
                  data: { ...addExhibitorDialog.data, expoId: e.target.value }
                })}
              >
                {expos.map((expo) => (
                  <MenuItem key={expo._id} value={expo._id}>
                    {expo.title} - {expo.location}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Company Name"
              value={addExhibitorDialog.data.companyName || ''}
              onChange={(e) => setAddExhibitorDialog({
                ...addExhibitorDialog,
                data: { ...addExhibitorDialog.data, companyName: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={addExhibitorDialog.data.description || ''}
              onChange={(e) => setAddExhibitorDialog({
                ...addExhibitorDialog,
                data: { ...addExhibitorDialog.data, description: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Booth Number (optional)"
              value={addExhibitorDialog.data.boothNumber || ''}
              onChange={(e) => setAddExhibitorDialog({
                ...addExhibitorDialog,
                data: { ...addExhibitorDialog.data, boothNumber: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Logo URL (optional)"
              placeholder="https://example.com/logo.png"
              value={addExhibitorDialog.data.logo || ''}
              onChange={(e) => setAddExhibitorDialog({
                ...addExhibitorDialog,
                data: { ...addExhibitorDialog.data, logo: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Products (name:price, separated by commas)"
              placeholder="Biryani:150, Cake:200, Bottles:50"
              value={addExhibitorDialog.data.productsText || ''}
              onChange={(e) => setAddExhibitorDialog({
                ...addExhibitorDialog,
                data: { ...addExhibitorDialog.data, productsText: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel id="status-select-label">Status</InputLabel>
              <Select
                labelId="status-select-label"
                id="status-select"
                value={addExhibitorDialog.data.status || 'approved'}
                label="Status"
                onChange={(e) => setAddExhibitorDialog({
                  ...addExhibitorDialog,
                  data: { ...addExhibitorDialog.data, status: e.target.value }
                })}
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddExhibitorDialog({ open: false, data: {} })}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveNewExhibitor}
              variant="contained"
              disabled={!addExhibitorDialog.data.expoId || !addExhibitorDialog.data.companyName}
            >
              Add Exhibitor
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Exhibitor Dialog */}
        <Dialog open={editExhibitorDialog.open} onClose={() => setEditExhibitorDialog({ open: false, data: {} })} maxWidth="md" fullWidth>
          <DialogTitle>Edit Exhibitor</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Company Name"
              value={editExhibitorDialog.data.companyName || ''}
              onChange={(e) => setEditExhibitorDialog({
                ...editExhibitorDialog,
                data: { ...editExhibitorDialog.data, companyName: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={editExhibitorDialog.data.description || ''}
              onChange={(e) => setEditExhibitorDialog({
                ...editExhibitorDialog,
                data: { ...editExhibitorDialog.data, description: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Booth Number (optional)"
              value={editExhibitorDialog.data.boothNumber || ''}
              onChange={(e) => setEditExhibitorDialog({
                ...editExhibitorDialog,
                data: { ...editExhibitorDialog.data, boothNumber: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Logo URL (optional)"
              placeholder="https://example.com/logo.png"
              value={editExhibitorDialog.data.logo || ''}
              onChange={(e) => setEditExhibitorDialog({
                ...editExhibitorDialog,
                data: { ...editExhibitorDialog.data, logo: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Products (name:price, separated by commas)"
              placeholder="Biryani:150, Cake:200, Bottles:50"
              value={editExhibitorDialog.data.productsText || ''}
              onChange={(e) => setEditExhibitorDialog({
                ...editExhibitorDialog,
                data: { ...editExhibitorDialog.data, productsText: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel id="edit-status-select-label">Status</InputLabel>
              <Select
                labelId="edit-status-select-label"
                id="edit-status-select"
                value={editExhibitorDialog.data.status || 'approved'}
                label="Status"
                onChange={(e) => setEditExhibitorDialog({
                  ...editExhibitorDialog,
                  data: { ...editExhibitorDialog.data, status: e.target.value }
                })}
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditExhibitorDialog({ open: false, data: {} })}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveEditExhibitor}
              variant="contained"
              disabled={!editExhibitorDialog.data.companyName}
            >
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default AdminDashboard;