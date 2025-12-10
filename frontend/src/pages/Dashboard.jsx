import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Alert,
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
  Divider,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  CheckCircle,
  Cancel,
  Event,
  People,
  Analytics,
  Business,
  TrendingUp,
  EventAvailable,
  PersonAdd,
  Dashboard as DashboardIcon,
  BarChart,
  PieChart,
  Timeline,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { expoAPI, exhibitorAPI, analyticsAPI, attendeeAPI, userAPI } from '../api/api';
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

const Dashboard = () => {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [expos, setExpos] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [myEvents, setMyEvents] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');

  // Dialog states
  const [expoDialog, setExpoDialog] = useState({ open: false, mode: 'create', data: {} });
  const [exhibitorDialog, setExhibitorDialog] = useState({ open: false, mode: 'view', data: {} });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    } else if (isAuthenticated) {
      // Redirect to role-specific dashboard
      if (user?.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (user?.role === 'exhibitor') {
        navigate('/exhibitor/dashboard');
      } else if (user?.role === 'attendee') {
        navigate('/attendee/dashboard');
      } else {
        loadDashboardData();
        // Set up polling for real-time updates (every 30 seconds)
        const interval = setInterval(() => {
          loadDashboardData();
        }, 30000);

        return () => clearInterval(interval);
      }
    }
  }, [isAuthenticated, loading, navigate, user]);

  const loadDashboardData = async () => {
    setLoadingData(true);
    setError('');

    try {
      const promises = [];

      // Load data based on user role
      if (user.role === 'admin') {
        promises.push(
          expoAPI.getAllExpos(),
          exhibitorAPI.getAll(),
          analyticsAPI.getAttendeeReport(),
          analyticsAPI.getExhibitorReport(),
          analyticsAPI.getSessionReport(),
          userAPI.getAllUsers()
        );
      } else if (user.role === 'exhibitor') {
        promises.push(attendeeAPI.getEvents());
      } else if (user.role === 'attendee') {
        promises.push(attendeeAPI.getEvents());
      }

      const results = await Promise.all(promises);

      if (user.role === 'admin') {
        setExpos(results[0].data || []);
        setExhibitors(results[1].data || []);
        setAnalytics({
          attendees: results[2].data,
          exhibitors: results[3].data,
          sessions: results[4].data,
        });
        setUsers(results[5].data || []);
      } else {
        setMyEvents(results[0].data || []);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoadingData(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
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

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
          <Typography>Loading...</Typography>
        </Box>
      </Container>
    );
  }

  if (!isAuthenticated) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 4 }}>
          <Alert severity="warning">
            You need to be logged in to access this page.
          </Alert>
        </Box>
      </Container>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Admin Sidebar */}
      {user.role === 'admin' && (
        <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      )}

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - 280px)` },
          ml: { sm: '280px' },
        }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Welcome back, {user.name}!
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
            Role: <Chip label={user.role} color="primary" size="small" />
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Admin Dashboard */}
        {user.role === 'admin' && (
          <Box>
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
                          <TableCell sx={{ fontWeight: 600 }}>Theme</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {expos.map((expo) => (
                          <TableRow key={expo._id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                            <TableCell sx={{ fontWeight: 500 }}>{expo.title}</TableCell>
                            <TableCell>{new Date(expo.date).toLocaleDateString()}</TableCell>
                            <TableCell>{expo.location}</TableCell>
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
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              )}

              {/* Exhibitors Tab */}
              {activeTab === 2 && (
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                    Exhibitor Management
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
                            <TableCell>{exhibitor.userId?.name}</TableCell>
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
                                }}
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
          </Box>
        )}

        {/* Exhibitor/Attendee Dashboard */}
        {(user.role === 'exhibitor' || user.role === 'attendee') && (
          <Box>
            <Typography variant="h5" sx={{ mb: 3 }}>
              {user.role === 'exhibitor' ? 'Available Events' : 'My Events'}
            </Typography>

            <Grid container spacing={3}>
              {myEvents.map((event) => (
                <Grid size={{ xs: 12, md: 6, lg: 4 }} key={event._id}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {event.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(event.date).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {event.location}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button size="small" variant="outlined">
                        {user.role === 'exhibitor' ? 'Register as Exhibitor' : 'View Details'}
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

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
              Contact: {exhibitorDialog.data.userId?.email}
            </Typography>
            <Typography variant="body2">
              Booth: {exhibitorDialog.data.boothNumber || 'Not assigned'}
            </Typography>
            <Typography variant="body2">
              Status: <Chip label={exhibitorDialog.data.status} color={exhibitorDialog.data.status === 'approved' ? 'success' : 'warning'} size="small" />
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setExhibitorDialog({ open: false, mode: 'view', data: {} })}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default Dashboard;