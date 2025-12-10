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
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Avatar,
  LinearProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
} from '@mui/material';
import {
  Search,
  Event,
  Bookmark,
  BookmarkBorder,
  Business,
  Schedule,
  LocationOn,
  Person,
  Star,
  StarBorder,
  Add,
  Edit,
  Delete,
  CheckCircle,
  TrendingUp,
  People,
  CalendarToday,
  Explore,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { attendeeAPI } from '../api/api';
import AttendeeSidebar from '../components/AttendeeSidebar';

const AttendeeDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [events, setEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [bookmarkedSessions, setBookmarkedSessions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');

  // Dialog states
  const [eventDialog, setEventDialog] = useState({ open: false, data: {} });

  useEffect(() => {
    loadAttendeeData();

    // Set up polling for real-time updates (every 30 seconds)
    const interval = setInterval(() => {
      loadAttendeeData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadAttendeeData = async () => {
    setLoadingData(true);
    setError('');

    try {
      const promises = [
        attendeeAPI.getEvents(),
        attendeeAPI.getProfile(),
      ];

      const results = await Promise.all(promises);

      setEvents(results[0].data || []);

      // Load real user profile data
      const profileData = results[1].data || {};
      setRegisteredEvents(profileData.registeredEvents || []);
      setBookmarkedSessions(profileData.bookmarkedSessions || []);
    } catch (err) {
      console.error('Error loading attendee data:', err);
      setError('Failed to load attendee data. Please try again.');
    } finally {
      setLoadingData(false);
    }
  };

  const handleRegisterForEvent = async (expoId) => {
    try {
      await attendeeAPI.registerForEvent({ expoId });
      loadAttendeeData();
    } catch (err) {
      setError('Failed to register for event');
    }
  };

  const handleBookmarkSession = async (sessionTitle) => {
    try {
      await attendeeAPI.bookmarkSession({ sessionTitle });
      if (bookmarkedSessions.includes(sessionTitle)) {
        setBookmarkedSessions(bookmarkedSessions.filter(s => s !== sessionTitle));
      } else {
        setBookmarkedSessions([...bookmarkedSessions, sessionTitle]);
      }
    } catch (err) {
      setError('Failed to bookmark session');
    }
  };

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const [eventsResults, exhibitorsResults] = await Promise.all([
        attendeeAPI.searchEvents(query),
        attendeeAPI.searchExhibitors(query),
      ]);

      setSearchResults({
        events: eventsResults.data || [],
        exhibitors: exhibitorsResults.data || [],
      });
    } catch (err) {
      setError('Search failed');
    }
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    handleSearch(query);
  };

  const tabs = [
    { label: 'Events', icon: <Event /> },
    { label: 'My Schedule', icon: <Schedule /> },
    { label: 'Bookmarks', icon: <Bookmark /> },
    { label: 'Search', icon: <Search /> },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Attendee Sidebar */}
      <AttendeeSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - 280px)` },
          marginLeft: '280px',
          transition: 'margin-left 0.3s ease',
        }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Attendee Dashboard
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
                  background: `linear-gradient(135deg, #4caf50 0%, #45a049 100%)`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(76, 175, 80, 0.3)',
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
                      <Event />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {events.length}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Total Events Available
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(events.length * 10, 100)} // Scale based on events count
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
                  background: `linear-gradient(135deg, #2196f3 0%, #1976d2 100%)`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(33, 150, 243, 0.3)',
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: 2 }}>
                      <CalendarToday />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {registeredEvents.length}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Registered Events
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(registeredEvents.length * 25, 100)} // Scale based on registrations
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
                  background: `linear-gradient(135deg, #ff9800 0%, #f57c00 100%)`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(255, 152, 0, 0.3)',
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: 2 }}>
                      <Bookmark />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {bookmarkedSessions.length}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Bookmarked Sessions
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(bookmarkedSessions.length * 20, 100)} // Scale based on bookmarks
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
                  background: `linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(156, 39, 176, 0.3)',
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: 2 }}>
                      <TrendingUp />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {Math.round((registeredEvents.length / Math.max(events.length, 1)) * 100)}%
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Participation Rate
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Math.round((registeredEvents.length / Math.max(events.length, 1)) * 100)}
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
                      Available Events
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {events.slice(0, 3).map((event) => (
                        <Box key={event._id} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                              {event.title}
                            </Typography>
                            <Chip label={event.theme} size="small" color="primary" variant="outlined" />
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            <LocationOn sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                            {event.location} • {new Date(event.date).toLocaleDateString()}
                          </Typography>
                          <Typography variant="body2" sx={{ mb: 2 }}>
                            {event.description.substring(0, 100)}...
                          </Typography>
                          <Button size="small" variant="contained" onClick={() => handleRegisterForEvent(event._id)}>
                            Register Now
                          </Button>
                        </Box>
                      ))}
                    </Box>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Card sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                      Quick Actions
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Button
                        variant="contained"
                        startIcon={<Explore />}
                        onClick={() => setActiveTab(1)}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        Browse All Events
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<CalendarToday />}
                        onClick={() => setActiveTab(2)}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        My Schedule
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<Bookmark />}
                        onClick={() => setActiveTab(3)}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        Bookmarks
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<Search />}
                        onClick={() => setActiveTab(4)}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        Search
                      </Button>
                    </Box>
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
                  Available Events
                </Typography>
                <Fab color="primary" size="small">
                  <Add />
                </Fab>
              </Box>

              <Grid container spacing={3}>
                {events.map((event) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={event._id}>
                    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', height: '100%' }}>
                      <CardContent sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                            <Event />
                          </Avatar>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {event.title}
                            </Typography>
                            <Chip
                              label={event.theme}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          </Box>
                        </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          <LocationOn sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                          {event.location}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          <Schedule sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                          {new Date(event.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Typography>

                        <Typography variant="body2" sx={{ mb: 2 }}>
                          {event.description}
                        </Typography>
                      </CardContent>

                      <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                        <Button size="small" variant="outlined" onClick={() => setEventDialog({ open: true, data: event })}>
                          View Details
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleRegisterForEvent(event._id)}
                        >
                          Register
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          )}

          {/* My Schedule Tab */}
          {activeTab === 2 && (
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                My Event Schedule
              </Typography>

              {registeredEvents.length > 0 ? (
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Event</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {registeredEvents.map((registration, index) => (
                        <TableRow key={index} hover>
                          <TableCell sx={{ fontWeight: 500 }}>
                            {registration.expoId?.title || 'Event Title'}
                          </TableCell>
                          <TableCell>
                            {registration.expoId?.date ? new Date(registration.expoId.date).toLocaleDateString() : 'Date'}
                          </TableCell>
                          <TableCell>
                            {registration.expoId?.location || 'Location'}
                          </TableCell>
                          <TableCell>
                            <Chip label="Registered" color="success" size="small" />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <CalendarToday sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Events Registered Yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Browse available events and register to build your personalized schedule.
                  </Typography>
                  <Button variant="contained" onClick={() => setActiveTab(1)}>
                    Browse Events
                  </Button>
                </Box>
              )}
            </CardContent>
          )}

          {/* Bookmarks Tab */}
          {activeTab === 3 && (
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                Bookmarked Sessions
              </Typography>

              {bookmarkedSessions.length > 0 ? (
                <Grid container spacing={2}>
                  {bookmarkedSessions.map((session) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={session}>
                      <Card sx={{ borderRadius: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                        <CardContent sx={{ pb: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {session}
                            </Typography>
                            <IconButton
                              onClick={() => handleBookmarkSession(session)}
                              sx={{ color: 'warning.main' }}
                            >
                              <Star />
                            </IconButton>
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            Session details and timing would be shown here
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <BookmarkBorder sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Bookmarked Sessions
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Bookmark interesting sessions to keep track of them for easy access.
                  </Typography>
                  <Button variant="contained" onClick={() => setActiveTab(1)}>
                    Browse Events
                  </Button>
                </Box>
              )}
            </CardContent>
          )}

          {/* Search Tab */}
          {activeTab === 4 && (
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                Search Events & Exhibitors
              </Typography>

              {/* Search Bar */}
              <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <TextField
                    fullWidth
                    placeholder="Search for events, exhibitors, or products..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    Search across event titles, descriptions, exhibitor companies, and products
                  </Typography>
                </CardContent>
              </Card>

              {/* Search Results */}
              {searchQuery && (
                <Grid container spacing={3}>
                  {/* Events Results */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                      <CardContent>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                          Events ({searchResults.events?.length || 0})
                        </Typography>

                        {searchResults.events?.length > 0 ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {searchResults.events.slice(0, 5).map((event) => (
                              <Box key={event._id} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                  {event.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                  {new Date(event.date).toLocaleDateString()} • {event.location}
                                </Typography>
                                <Button size="small" variant="outlined" onClick={() => setEventDialog({ open: true, data: event })}>
                                  View Details
                                </Button>
                              </Box>
                            ))}
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No events found
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Exhibitors Results */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                      <CardContent>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                          Exhibitors ({searchResults.exhibitors?.length || 0})
                        </Typography>

                        {searchResults.exhibitors?.length > 0 ? (
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {searchResults.exhibitors.slice(0, 5).map((exhibitor) => (
                              <Box key={exhibitor._id} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                  {exhibitor.companyName}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {exhibitor.products?.length || 0} products • {exhibitor.userId?.name}
                                </Typography>
                              </Box>
                            ))}
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No exhibitors found
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              )}

              {!searchQuery && (
                <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                  <CardContent sx={{ textAlign: 'center', py: 6 }}>
                    <Search sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Start Your Search
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Enter keywords above to search for events and exhibitors
                    </Typography>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          )}

          {/* Profile Tab */}
          {activeTab === 5 && (
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
                My Profile
              </Typography>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Card sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Personal Information
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      <strong>Name:</strong> {user?.name || 'N/A'}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      <strong>Email:</strong> {user?.email || 'N/A'}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      <strong>Role:</strong> {user?.role || 'attendee'}
                    </Typography>
                    <Typography variant="body1">
                      <strong>Member Since:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : new Date().toLocaleDateString()}
                    </Typography>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Card sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      Activity Summary
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      <strong>Events Registered:</strong> {registeredEvents.length}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      <strong>Sessions Bookmarked:</strong> {bookmarkedSessions.length}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      <strong>Interests:</strong> {Array.isArray(user?.interests) ? user.interests.length : 0}
                    </Typography>
                    <Typography variant="body1">
                      <strong>Participation Rate:</strong> {Math.round((registeredEvents.length / Math.max(events.length, 1)) * 100)}%
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          )}
        </Card>

        {/* Event Details Dialog */}
        <Dialog open={eventDialog.open} onClose={() => setEventDialog({ open: false, data: {} })} maxWidth="md" fullWidth>
          <DialogTitle>
            {eventDialog.data.title}
          </DialogTitle>
          <DialogContent>
            <Typography variant="h6" gutterBottom>
              Event Details
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {eventDialog.data.description}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              <LocationOn sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
              {eventDialog.data.location}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              <Schedule sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
              {eventDialog.data.date ? new Date(eventDialog.data.date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }) : ''}
            </Typography>
            <Chip label={eventDialog.data.theme} color="primary" sx={{ mb: 2 }} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEventDialog({ open: false, data: {} })}>
              Close
            </Button>
            <Button variant="contained" onClick={() => handleRegisterForEvent(eventDialog.data._id)}>
              Register for Event
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default AttendeeDashboard;