import React, { useState } from 'react';
import { Alert, Box, CircularProgress, Container, Grid, Snackbar, Typography } from '@mui/material';
import { getApiError, useCloneTemplateMutation, useTemplates } from '../../services/queries';
import TemplateCard from './components/TemplateCard';

const Catalog: React.FC = () => {
  const templatesQuery = useTemplates();
  const cloneMutation = useCloneTemplateMutation();
  const templates = templatesQuery.data || [];
  const [cloningId, setCloningId] = useState<string | null>(null);
  const [cloneSuccess, setCloneSuccess] = useState('');
  const [cloneError, setCloneError] = useState('');

  const handleClone = async (id: string) => {
    setCloningId(id);
    setCloneError('');
    try {
      const result = await cloneMutation.mutateAsync(id);
      setCloneSuccess(result.message);
    } catch (error) {
      setCloneError(getApiError(error, 'Не удалось добавить раскраску').message);
    } finally {
      setCloningId(null);
    }
  };

  if (templatesQuery.isLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><CircularProgress /></Box>;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>Каталог раскрасок</Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Добавьте раскраску из каталога — она появится в вашей коллекции с чистым прогрессом.
      </Typography>
      {templates.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}><Typography variant="h6" color="textSecondary">Каталог пока пуст</Typography></Box>
      ) : (
        <Grid container spacing={3}>
          {templates.map((template: any) => (
            <Grid item xs={12} sm={6} md={4} key={template._id}>
              <TemplateCard template={template} isCloning={cloningId === template._id} onClone={handleClone} />
            </Grid>
          ))}
        </Grid>
      )}
      <Snackbar open={!!cloneSuccess} autoHideDuration={4000} onClose={() => setCloneSuccess('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setCloneSuccess('')} severity="success">{cloneSuccess}</Alert>
      </Snackbar>
      <Snackbar open={!!cloneError || !!templatesQuery.error} autoHideDuration={4000} onClose={() => setCloneError('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="error">{cloneError || (templatesQuery.error ? getApiError(templatesQuery.error, 'Ошибка загрузки каталога').message : '')}</Alert>
      </Snackbar>
    </Container>
  );
};

export default Catalog;
