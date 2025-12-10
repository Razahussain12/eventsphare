import React from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Link,
  IconButton,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Facebook,
  Twitter,
  Instagram,
  LinkedIn,
  Email,
  Phone,
  LocationOn,
} from '@mui/icons-material';

const Footer = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: 'Company',
      links: [
        { text: 'About Us', href: '#' },
        { text: 'Our Team', href: '#' },
        { text: 'Careers', href: '#' },
        { text: 'Contact', href: '#' },
      ],
    },
    {
      title: 'Services',
      links: [
        { text: 'Event Planning', href: '#' },
        { text: 'Venue Management', href: '#' },
        { text: 'Exhibitor Services', href: '#' },
        { text: 'Analytics', href: '#' },
      ],
    },
    {
      title: 'Support',
      links: [
        { text: 'Help Center', href: '#' },
        { text: 'Documentation', href: '#' },
        { text: 'Privacy Policy', href: '#' },
        { text: 'Terms of Service', href: '#' },
      ],
    },
  ];

  const socialLinks = [
    { icon: <Facebook />, href: '#', label: 'Facebook' },
    { icon: <Twitter />, href: '#', label: 'Twitter' },
    { icon: <Instagram />, href: '#', label: 'Instagram' },
    { icon: <LinkedIn />, href: '#', label: 'LinkedIn' },
  ];

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'background.paper',
        borderTop: `1px solid ${theme.palette.divider}`,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ py: 6 }}>
          <Grid container spacing={4}>
            {/* Company Info */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Typography variant="h6" color="text.primary" gutterBottom>
                EventSphere
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Professional event management platform for expos and trade shows.
                Connect exhibitors with attendees and streamline event operations.
              </Typography>

              {/* Contact Info */}
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Email sx={{ mr: 1, fontSize: 18, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    info@eventsphere.com
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Phone sx={{ mr: 1, fontSize: 18, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    +1 (555) 123-4567
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LocationOn sx={{ mr: 1, fontSize: 18, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    123 Event Street, City, State 12345
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {/* Footer Links */}
            {footerSections.map((section) => (
              <Grid size={{ xs: 6, md: 2 }} key={section.title}>
                <Typography variant="h6" color="text.primary" gutterBottom>
                  {section.title}
                </Typography>
                <Box>
                  {section.links.map((link) => (
                    <Link
                      key={link.text}
                      href={link.href}
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: 'block',
                        mb: 1,
                        textDecoration: 'none',
                        '&:hover': {
                          color: 'primary.main',
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      {link.text}
                    </Link>
                  ))}
                </Box>
              </Grid>
            ))}

            {/* Social Links */}
            <Grid size={{ xs: 12, md: 2 }}>
              <Typography variant="h6" color="text.primary" gutterBottom>
                Follow Us
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 1,
                  '& .MuiIconButton-root': {
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 2,
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      color: 'primary.main',
                      borderColor: 'primary.main',
                      transform: 'translateY(-2px)',
                      boxShadow: theme.shadows[4],
                    },
                  },
                }}
              >
                {socialLinks.map((social) => (
                  <IconButton
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    size="small"
                    sx={{
                      color: 'text.secondary',
                    }}
                  >
                    {social.icon}
                  </IconButton>
                ))}
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Divider />

        {/* Copyright */}
        <Box sx={{ py: 3 }}>
          <Typography variant="body2" color="text.secondary" align="center">
            © {currentYear} EventSphere. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;