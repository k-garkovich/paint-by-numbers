import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import {
  getApiError,
  useCreatePaintingMutation,
  useDeletePaintingMutation,
  useFavoritePages,
  usePaintings,
  useUpdatePaintingMutation
} from '../../services/queries';
import { validateImageFile } from '../../utils/imageUtils';
import { Alert, Box, Button, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Fab, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FavoritePagesSection from './components/FavoritePagesSection';
import PaintingsGrid from './components/PaintingsGrid';
import CreatePaintingDialog from './components/CreatePaintingDialog';
import EditPaintingDialog from './components/EditPaintingDialog';
import { PaintingSummary } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data: paintings = [], isLoading } = usePaintings();
  const { data: favoritePages = [] } = useFavoritePages();
  const { user } = useAppSelector((state) => state.auth);
  const createPaintingMutation = useCreatePaintingMutation();
  const deletePaintingMutation = useDeletePaintingMutation();
  const updatePaintingMutation = useUpdatePaintingMutation();
  const isAdmin = user?.role === 'admin';

  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [totalPages, setTotalPages] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [isTemplate, setIsTemplate] = useState(false);
  const [createPages, setCreatePages] = useState(false);
  const [editIsTemplate, setEditIsTemplate] = useState(false);
  const [paintingToDelete, setPaintingToDelete] = useState<PaintingSummary | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setFileError(validation.error || 'Invalid file');
      setCoverFile(null);
      return;
    }
    setFileError('');
    setCoverFile(file);
  };

  const resetCreateForm = () => {
    setOpenDialog(false);
    setTitle('');
    setTotalPages('');
    setCoverFile(null);
    setFileError('');
    setIsTemplate(false);
    setCreatePages(false);
  };

  const handleCreatePainting = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setFileError('Название обязательно');
      return;
    }
    if (!totalPages || parseInt(totalPages, 10) < 1) {
      setFileError('Укажите количество страниц (минимум 1)');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('totalPages', totalPages);
    formData.append('createPages', createPages ? 'true' : 'false');
    if (coverFile) formData.append('coverImage', coverFile);
    if (isAdmin && isTemplate) formData.append('isTemplate', 'true');

    try {
      await createPaintingMutation.mutateAsync(formData);
      resetCreateForm();
    } catch (error) {
      setFileError(getApiError(error, 'Не удалось создать раскраску').message);
    }
  };

  const handleEditPainting = (painting: PaintingSummary) => {
    setEditingId(painting._id);
    setTitle(painting.title);
    setTotalPages(String(painting.totalPages));
    setCoverFile(null);
    setFileError('');
    setEditIsTemplate(!!painting.isTemplate);
    setOpenEditDialog(true);
  };

  const resetEditForm = () => {
    setOpenEditDialog(false);
    setTitle('');
    setTotalPages('');
    setCoverFile(null);
    setFileError('');
    setEditingId(null);
    setEditIsTemplate(false);
  };

  const handleUpdatePainting = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setFileError('Название обязательно');
      return;
    }
    if (!totalPages || parseInt(totalPages, 10) < 1) {
      setFileError('Укажите количество страниц (минимум 1)');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('totalPages', totalPages);
    if (coverFile) formData.append('coverImage', coverFile);
    if (isAdmin) formData.append('isTemplate', editIsTemplate ? 'true' : 'false');

    try {
      await updatePaintingMutation.mutateAsync({ id: editingId!, formData });
      resetEditForm();
    } catch (error) {
      setFileError(getApiError(error, 'Не удалось обновить раскраску').message);
    }
  };

  const handleDeletePainting = async () => {
    if (!paintingToDelete) return;
    setDeleteError('');
    try {
      await deletePaintingMutation.mutateAsync(paintingToDelete._id);
      setPaintingToDelete(null);
    } catch (error) {
      setDeleteError(getApiError(error, 'Не удалось удалить раскраску').message);
    }
  };

  if (isLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><CircularProgress /></Box>;
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <FavoritePagesSection pages={favoritePages} onOpenPage={(pageId) => navigate(`/pages/${pageId}`)} />
      <Typography variant="h4" component="h1" gutterBottom>Мои раскраски</Typography>
      <PaintingsGrid
        paintings={paintings}
        onOpen={(paintingId) => navigate(`/paintings/${paintingId}`)}
        onEdit={handleEditPainting}
        onDelete={(painting) => { setDeleteError(''); setPaintingToDelete(painting); }}
      />
      <Fab color="primary" aria-label="add" sx={{ position: 'fixed', bottom: 16, right: 16 }} onClick={() => setOpenDialog(true)}>
        <AddIcon />
      </Fab>
      <CreatePaintingDialog
        open={openDialog}
        isAdmin={isAdmin}
        title={title}
        totalPages={totalPages}
        coverFile={coverFile}
        fileError={fileError}
        isTemplate={isTemplate}
        createPages={createPages}
        isSaving={createPaintingMutation.isPending}
        onClose={resetCreateForm}
        onSubmit={handleCreatePainting}
        onTitleChange={setTitle}
        onTotalPagesChange={setTotalPages}
        onFileChange={handleFileChange}
        onTemplateChange={setIsTemplate}
        onCreatePagesChange={setCreatePages}
      />
      <EditPaintingDialog
        open={openEditDialog}
        isAdmin={isAdmin}
        title={title}
        totalPages={totalPages}
        coverFile={coverFile}
        fileError={fileError}
        isTemplate={editIsTemplate}
        isSaving={updatePaintingMutation.isPending}
        onClose={resetEditForm}
        onSubmit={handleUpdatePainting}
        onTitleChange={setTitle}
        onTotalPagesChange={setTotalPages}
        onFileChange={handleFileChange}
        onTemplateChange={setEditIsTemplate}
      />
      <Dialog
        open={!!paintingToDelete}
        onClose={() => !deletePaintingMutation.isPending && setPaintingToDelete(null)}
        aria-labelledby="delete-painting-title"
      >
        <DialogTitle id="delete-painting-title">Удалить раскраску?</DialogTitle>
        <DialogContent>
          {deleteError && <Alert severity="error" sx={{ mb: 2 }}>{deleteError}</Alert>}
          <DialogContentText>
            Раскраска «{paintingToDelete?.title}» и все её страницы будут удалены без возможности восстановления.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaintingToDelete(null)} disabled={deletePaintingMutation.isPending}>Отмена</Button>
          <Button onClick={handleDeletePainting} color="error" variant="contained" disabled={deletePaintingMutation.isPending}>
            {deletePaintingMutation.isPending ? 'Удаление...' : 'Удалить'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Dashboard;
