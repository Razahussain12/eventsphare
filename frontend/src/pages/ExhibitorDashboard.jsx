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
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Business,
  Store,
  Inventory,
  Person,
  Save,
  EventAvailable,
  Logout,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { exhibitorAPI, attendeeAPI } from '../api/api';

const ExhibitorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [exhibitorProfile, setExhibitorProfile] = useState(null);
  const [availableEvents, setAvailableEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Dialog states
  const [profileDialog, setProfileDialog] = useState({ open: false, data: {} });
  const [productDialog, setProductDialog] = useState({ open: false, mode: 'create', data: {} });

  useEffect(() => {
    loadExhibitorData();
  }, []);

  const loadExhibitorData = async () => {
    setLoading(true);
    try {
      // Load available events for registration
      const eventsResponse = await attendeeAPI.getEvents();
      setAvailableEvents(eventsResponse.data || []);

      // Try to load exhibitor profile (if exists)
      // Note: In a real app, you'd have an endpoint to get current user's exhibitor profile
      setExhibitorProfile(null); // Placeholder
    } catch (err) {
      setError('Failed to load exhibitor data');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterForEvent = async (expoId) => {
    try {
      await exhibitorAPI.register({
        expoId,
        companyName: 'Your Company Name', // This would come from profile
        description: 'Company description',
        boothNumber: '',
        products: [],
      });
      loadExhibitorData();
    } catch (err) {
      setError('Failed to register for event');
    }
  };

  const handleUpdateProfile = () => {
    setProfileDialog({
      open: true,
      data: exhibitorProfile || {
        companyName: '',
        description: '',
        logo: '',
        boothNumber: '',
        products: [],
      }
    });
  };

  const handleSaveProfile = async () => {
    try {
      if (exhibitorProfile) {
        // Update existing profile
        await exhibitorAPI.update(exhibitorProfile._id, profileDialog.data);
      } else {
        // Create new profile - would need event selection
        // await exhibitorAPI.register(profileDialog.data);
      }
      setProfileDialog({ open: false, data: {} });
      loadExhibitorData();
    } catch (err) {
      setError('Failed to save profile');
    }
  };

  const handleAddProduct = () => {
    setProductDialog({ open: true, mode: 'create', data: {} });
  };

  const handleEditProduct = (product) => {
    setProductDialog({ open: true, mode: 'edit', data: product });
  };

  const handleSaveProduct = async () => {
    try {
      const updatedProducts = exhibitorProfile.products || [];
      if (productDialog.mode === 'create') {
        updatedProducts.push(productDialog.data);
      } else {
        const index = updatedProducts.findIndex(p => p.name === productDialog.data.name);
        if (index !== -1) {
          updatedProducts[index] = productDialog.data;
        }
      }

      await exhibitorAPI.update(exhibitorProfile._id, {
        ...exhibitorProfile,
        products: updatedProducts,
      });

      setProductDialog({ open: false, mode: 'create', data: {} });
      loadExhibitorData();
    } catch (err) {
      setError('Failed to save product');
    }
  };

  const handleDeleteProduct = async (productName) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const updatedProducts = exhibitorProfile.products.filter(p => p.name !== productName);
        await exhibitorAPI.update(exhibitorProfile._id, {
          ...exhibitorProfile,
          products: updatedProducts,
        });
        loadExhibitorData();
      } catch (err) {
        setError('Failed to delete product');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabs = [
    { label: 'Overview', icon: <Business /> },
    { label: 'My Booth', icon: <Store /> },
    { label: 'Products', icon: <Inventory /> },
    { label: 'Profile', icon: <Person /> },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
              Exhibitor Dashboard
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Welcome back, {user?.name}!
            </Typography>
          </Box>
          <Button
            variant="outlined"
            color="error"
            startIcon={<Logout />}
            onClick={handleLogout}
            sx={{ minWidth: 120 }}
          >
            Logout
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Tab Navigation */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Grid container spacing={0}>
            {tabs.map((tab, index) => (
              <Grid item key={tab.label}>
                <Button
                  onClick={() => setActiveTab(index)}
                  sx={{
                    py: 2,
                    px: 3,
                    borderRadius: 0,
                    borderBottom: activeTab === index ? 3 : 0,
                    borderColor: 'primary.main',
                    fontWeight: activeTab === index ? 600 : 400,
                    color: activeTab === index ? 'primary.main' : 'text.secondary',
                    '&:hover': {
                      bgcolor: 'action.hover',
                    },
                  }}
                  startIcon={tab.icon}
                >
                  {tab.label}
                </Button>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Overview Tab */}
        {activeTab === 0 && (
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    My Exhibitions
                  </Typography>
                  {exhibitorProfile ? (
                    <Box>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Company:</strong> {exhibitorProfile.companyName}
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Status:</strong>
                        <Chip
                          label={exhibitorProfile.status}
                          color={exhibitorProfile.status === 'approved' ? 'success' : 'warning'}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      </Typography>
                      <Typography variant="body1">
                        <strong>Booth:</strong> {exhibitorProfile.boothNumber || 'Not assigned'}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No active exhibitions. Register for an event to get started.
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Available Events
                  </Typography>
                  <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                    {availableEvents.slice(0, 3).map((event) => (
                      <Box key={event._id} sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {event.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {new Date(event.date).toLocaleDateString()} • {event.location}
                        </Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          sx={{ mt: 1 }}
                          onClick={() => handleRegisterForEvent(event._id)}
                        >
                          Register
                        </Button>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* My Booth Tab */}
        {activeTab === 1 && (
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                Booth Management
              </Typography>

              {exhibitorProfile ? (
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Card sx={{ p: 3, bgcolor: 'primary.light', color: 'white' }}>
                      <Typography variant="h6" gutterBottom>
                        Booth Information
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Booth Number:</strong> {exhibitorProfile.boothNumber || 'Not assigned'}
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Status:</strong> {exhibitorProfile.status}
                      </Typography>
                      <Typography variant="body1">
                        <strong>Event:</strong> {exhibitorProfile.expoId?.title || 'N/A'}
                      </Typography>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Booth Features
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        <Chip label="WiFi Available" color="primary" variant="outlined" />
                        <Chip label="Power Outlets" color="primary" variant="outlined" />
                        <Chip label="Display Space" color="primary" variant="outlined" />
                        <Chip label="Storage" color="primary" variant="outlined" />
                      </Box>
                    </Card>
                  </Grid>
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <EventAvailable sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Active Booth
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Register for an event to get your booth assigned.
                  </Typography>
                  <Button variant="contained" onClick={() => setActiveTab(0)}>
                    View Available Events
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* Products Tab */}
        {activeTab === 2 && (
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Product Management
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleAddProduct}
                  disabled={!exhibitorProfile}
                >
                  Add Product
                </Button>
              </Box>

              {exhibitorProfile ? (
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Product Name</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Price</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {exhibitorProfile.products?.map((product, index) => (
                        <TableRow key={index} hover>
                          <TableCell sx={{ fontWeight: 500 }}>{product.name}</TableCell>
                          <TableCell>{product.description}</TableCell>
                          <TableCell>${product.price || 0}</TableCell>
                          <TableCell>
                            <IconButton
                              onClick={() => handleEditProduct(product)}
                              sx={{ color: 'primary.main' }}
                            >
                              <Edit />
                            </IconButton>
                            <IconButton
                              onClick={() => handleDeleteProduct(product.name)}
                              sx={{ color: 'error.main' }}
                            >
                              <Delete />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Inventory sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Products Yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Register for an event first to start managing your products.
                  </Typography>
                  <Button variant="contained" onClick={() => setActiveTab(0)}>
                    Register for Event
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* Profile Tab */}
        {activeTab === 3 && (
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Company Profile
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Edit />}
                  onClick={handleUpdateProfile}
                >
                  {exhibitorProfile ? 'Update Profile' : 'Create Profile'}
                </Button>
              </Box>

              {exhibitorProfile ? (
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3 }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                        Company Information
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Name:</strong> {exhibitorProfile.companyName}
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Description:</strong> {exhibitorProfile.description}
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Booth Number:</strong> {exhibitorProfile.boothNumber || 'Not assigned'}
                      </Typography>
                      <Typography variant="body1">
                        <strong>Status:</strong>
                        <Chip
                          label={exhibitorProfile.status}
                          color={exhibitorProfile.status === 'approved' ? 'success' : 'warning'}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      </Typography>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Card sx={{ p: 3 }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                        Contact Information
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Contact Person:</strong> {user?.name}
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Email:</strong> {user?.email}
                      </Typography>
                      <Typography variant="body1">
                        <strong>Phone:</strong> Not provided
                      </Typography>
                    </Card>
                  </Grid>
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Person sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Profile Created
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Create your exhibitor profile to start participating in events.
                  </Typography>
                  <Button variant="contained" onClick={handleUpdateProfile}>
                    Create Profile
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* Profile Dialog */}
        <Dialog open={profileDialog.open} onClose={() => setProfileDialog({ open: false, data: {} })} maxWidth="md" fullWidth>
          <DialogTitle>
            {exhibitorProfile ? 'Update Company Profile' : 'Create Company Profile'}
          </DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Company Name"
              value={profileDialog.data.companyName || ''}
              onChange={(e) => setProfileDialog({
                ...profileDialog,
                data: { ...profileDialog.data, companyName: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={profileDialog.data.description || ''}
              onChange={(e) => setProfileDialog({
                ...profileDialog,
                data: { ...profileDialog.data, description: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Logo URL"
              value={profileDialog.data.logo || ''}
              onChange={(e) => setProfileDialog({
                ...profileDialog,
                data: { ...profileDialog.data, logo: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Booth Number (if assigned)"
              value={profileDialog.data.boothNumber || ''}
              onChange={(e) => setProfileDialog({
                ...profileDialog,
                data: { ...profileDialog.data, boothNumber: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProfileDialog({ open: false, data: {} })}>
              Cancel
            </Button>
            <Button onClick={handleSaveProfile} variant="contained">
              Save Profile
            </Button>
          </DialogActions>
        </Dialog>

        {/* Product Dialog */}
        <Dialog open={productDialog.open} onClose={() => setProductDialog({ open: false, mode: 'create', data: {} })} maxWidth="sm" fullWidth>
          <DialogTitle>
            {productDialog.mode === 'create' ? 'Add New Product' : 'Edit Product'}
          </DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Product Name"
              value={productDialog.data.name || ''}
              onChange={(e) => setProductDialog({
                ...productDialog,
                data: { ...productDialog.data, name: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={2}
              value={productDialog.data.description || ''}
              onChange={(e) => setProductDialog({
                ...productDialog,
                data: { ...productDialog.data, description: e.target.value }
              })}
              sx={{ mt: 2 }}
            />
            <TextField
              fullWidth
              label="Price"
              type="number"
              value={productDialog.data.price || ''}
              onChange={(e) => setProductDialog({
                ...productDialog,
                data: { ...productDialog.data, price: parseFloat(e.target.value) || 0 }
              })}
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProductDialog({ open: false, mode: 'create', data: {} })}>
              Cancel
            </Button>
            <Button onClick={handleSaveProduct} variant="contained">
              {productDialog.mode === 'create' ? 'Add Product' : 'Update Product'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default ExhibitorDashboard;