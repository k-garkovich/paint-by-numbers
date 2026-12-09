import React, { useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import { useLikePublicCodeMutation, usePublicGallery, useSavePublicCodeMutation } from '../../services/queries';
import { Box, CircularProgress, Container, Grid, Pagination, Typography } from '@mui/material';
import GallerySortControls from './components/GallerySortControls';
import PublicCodeCard from './components/PublicCodeCard';

const PublicGallery: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('newest');
  const galleryQuery = usePublicGallery(page, 12, sort);
  const likeMutation = useLikePublicCodeMutation();
  const saveMutation = useSavePublicCodeMutation();
  const publicCodes = galleryQuery.data?.publicCodes || [];
  const pagination = galleryQuery.data?.pagination || { pages: 0 };

  if (galleryQuery.isLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><CircularProgress /></Box>;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">Public Gallery</Typography>
        <GallerySortControls sort={sort} onChange={setSort} />
      </Box>
      <Grid container spacing={3}>
        {publicCodes.length === 0 ? (
          <Grid item xs={12}>
            <Box sx={{ textAlign: 'center', py: 8 }}><Typography variant="h6" color="textSecondary">No public galleries yet. Be the first to share!</Typography></Box>
          </Grid>
        ) : publicCodes.map((code: any) => (
          <Grid item xs={12} sm={6} md={4} key={code._id}>
            <PublicCodeCard
              code={code}
              userId={user?.id}
              onLike={(codeId) => likeMutation.mutate(codeId)}
              onSave={(codeId) => saveMutation.mutate(codeId)}
            />
          </Grid>
        ))}
      </Grid>
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Pagination count={pagination.pages} page={page} onChange={(_, value) => setPage(value)} />
      </Box>
    </Container>
  );
};

export default PublicGallery;
