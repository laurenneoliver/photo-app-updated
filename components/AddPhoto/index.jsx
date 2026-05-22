import React, { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';

function AddPhoto({ loggedInUser, open, onClose }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file) => {
      // upload to Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_PRESET);

      const cloudinaryRes = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData,
        },
      );

      if (!cloudinaryRes.ok) {
        throw new Error('Failed to upload image to Cloudinary');
      }

      const cloudinaryData = await cloudinaryRes.json();
      const imageUrl = cloudinaryData.secure_url;

      // save Cloudinary URL to backend
      const response = await api.post('/photos', { url: imageUrl });
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos', loggedInUser._id] });
      setSelectedFile(null);
      setError('');
      onClose();
    },
    onError: (err) => {
      setError(
        err.response?.data || err.message || 'Upload failed. Please try again.',
      );
    },
  });

  function handleFileChange(e) {
    setSelectedFile(e.target.files[0]);
    setError('');
  }

  function handleSubmit() {
    if (!selectedFile) {
      setError('Please select a file to upload.');
      return;
    }
    uploadMutation.mutate(selectedFile);
  }

  function handleClose() {
    if (!uploadMutation.isPending) {
      setSelectedFile(null);
      setError('');
      onClose();
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Add Photo</DialogTitle>
      <DialogContent>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            mt: 1,
          }}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploadMutation.isPending}
          />
          {selectedFile && (
            <Typography variant="body2" color="textSecondary">
              Selected: {selectedFile.name}
            </Typography>
          )}
          {error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={uploadMutation.isPending || !selectedFile}
            >
              {uploadMutation.isPending ? (
                <CircularProgress size={20} />
              ) : (
                'Upload'
              )}
            </Button>
            <Button
              variant="outlined"
              onClick={handleClose}
              disabled={uploadMutation.isPending}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export default AddPhoto;
