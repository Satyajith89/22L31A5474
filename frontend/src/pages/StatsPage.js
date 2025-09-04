import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Box,
  Collapse,
  IconButton,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { getAllUrls } from '../services/api';
import { format } from 'date-fns';

const Row = ({ url }) => {
  const [open, setOpen] = useState(false);

  return (
    <React.Fragment>
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell component="th" scope="row">
          <a href={`${url.shortcode}`} target="_blank" rel="noopener noreferrer">
            {`${process.env.REACT_APP_BASE_URL || 'http://localhost:5001'}/${url.shortcode}`}
          </a>
        </TableCell>
        <TableCell>{url.clicks.length}</TableCell>
        <TableCell>{format(new Date(url.createdAt), 'Pp')}</TableCell>
        <TableCell>{format(new Date(url.expiresAt), 'Pp')}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Typography variant="h6" gutterBottom component="div">
                Click Details
              </Typography>
              {url.clicks.length > 0 ? (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>IP Address</TableCell>
                      <TableCell>Location (Country, City)</TableCell>
                      <TableCell>Referrer</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {url.clicks.map((click, index) => (
                      <TableRow key={index}>
                        <TableCell>{format(new Date(click.timestamp), 'Pp')}</TableCell>
                        <TableCell>{click.ipAddress}</TableCell>
                        <TableCell>{`${click.location.country}, ${click.location.city}`}</TableCell>
                        <TableCell>{click.referrer}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Typography>No clicks recorded yet.</Typography>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </React.Fragment>
  );
};

const StatsPage = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUrls = async () => {
      try {
        const response = await getAllUrls();
        setUrls(response.data);
      } catch (err) {
        setError('Failed to fetch URL statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchUrls();
  }, []);

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        URL Statistics
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>Short URL</TableCell>
              <TableCell>Total Clicks</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Expires At</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {urls.map((url) => (
              <Row key={url.shortcode} url={url} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default StatsPage;