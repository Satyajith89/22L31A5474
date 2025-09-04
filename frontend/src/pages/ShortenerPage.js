import React, { useState } from 'react';
import {
  Container,
  TextField,
  Button,
  Box,
  Typography,
  Paper,
  Alert,
  List,
  ListItem,
  ListItemText,
  IconButton,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { createShortUrl } from '../services/api';
import { format } from 'date-fns';

const ShortenerPage = () => {
  const [inputs, setInputs] = useState([{ url: '', validity: '', shortcode: '' }]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  const handleInputChange = (index, event) => {
    const values = [...inputs];
    values[index][event.target.name] = event.target.value;
    setInputs(values);
  };

  const handleAddInput = () => {
    if (inputs.length < 5) {
      setInputs([...inputs, { url: '', validity: '', shortcode: '' }]);
    }
  };

  const handleRemoveInput = (index) => {
    const values = [...inputs];
    if (values.length > 1) {
      values.splice(index, 1);
      setInputs(values);
    }
  };

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async () => {
    setError('');
    setResults([]);
    const validInputs = inputs.filter(input => input.url.trim() !== '');
    if (validInputs.length === 0) {
        setError("Please provide at least one URL to shorten.");
        return;
    }

    for (const input of validInputs) {
        if (!validateUrl(input.url)) {
            setError(`Invalid URL format: ${input.url}`);
            return;
        }
    }
    
    const promises = validInputs.map(input => {
      const payload = { url: input.url };
      if (input.validity) payload.validity = input.validity;
      if (input.shortcode) payload.shortcode = input.shortcode;
      return createShortUrl(payload);
    });

    try {
      const responses = await Promise.allSettled(promises);
      const newResults = responses.map((res, index) => {
          if(res.status === 'fulfilled') {
              return { success: true, data: res.value.data, original: validInputs[index].url };
          } else {
              return { success: false, error: res.reason.response?.data?.error || 'An unknown error occurred.', original: validInputs[index].url };
          }
      });
      setResults(newResults);
    } catch (err) {
      setError('An error occurred during submission.');
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Create Short URLs
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {inputs.map((input, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
            <TextField
              name="url"
              label="Original Long URL"
              variant="outlined"
              fullWidth
              value={input.url}
              onChange={(e) => handleInputChange(index, e)}
            />
            <TextField
              name="validity"
              label="Validity (mins)"
              type="number"
              variant="outlined"
              sx={{ width: 150 }}
              value={input.validity}
              onChange={(e) => handleInputChange(index, e)}
            />
            <TextField
              name="shortcode"
              label="Custom Code"
              variant="outlined"
              sx={{ width: 150 }}
              value={input.shortcode}
              onChange={(e) => handleInputChange(index, e)}
            />
            <IconButton onClick={() => handleRemoveInput(index)} disabled={inputs.length === 1}>
              <RemoveCircleOutlineIcon />
            </IconButton>
          </Box>
        ))}
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
                variant="outlined"
                startIcon={<AddCircleOutlineIcon />}
                onClick={handleAddInput}
                disabled={inputs.length >= 5}
            >
                Add URL
            </Button>
            <Button variant="contained" color="primary" onClick={handleSubmit}>
                Shorten URLs
            </Button>
        </Box>
        {results.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5">Results:</Typography>
            <List>
              {results.map((result, index) => (
                <ListItem key={index} divider>
                  {result.success ? (
                    <ListItemText
                      primary={<a href={result.data.shortLink} target="_blank" rel="noopener noreferrer">{result.data.shortLink}</a>}
                      secondary={`Original: ${result.original} | Expires: ${format(new Date(result.data.expiry), 'Pp')}`}
                    />
                  ) : (
                    <ListItemText
                      primary={<Typography color="error">Failed: {result.error}</Typography>}
                      secondary={`Original: ${result.original}`}
                    />
                  )}
                </ListItem>
              ))}
            </List>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default ShortenerPage;