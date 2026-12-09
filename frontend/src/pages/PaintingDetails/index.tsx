import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import {
  getApiError,
  useCreatePageMutation,
  useEditPageMutation,
  usePainting,
  usePagesByPainting,
  useTogglePageFavoriteMutation,
  useUpdatePageMutation
} from '../../services/queries';
import { validateImageFile } from '../../utils/imageUtils';
import { Box, Container, IconButton, LinearProgress, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageGrid from './components/PageGrid';
import AddPageDialog from './components/AddPageDialog';
import EditPaintingPageDialog from './components/EditPaintingPageDialog';
import { PageStatus, PaintingPage } from '../types';

const PaintingDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const paintingQuery = usePainting(id);
  const pagesQuery = usePagesByPainting(id);
  const createPageMutation = useCreatePageMutation();
  const editPageMutation = useEditPageMutation();
  const updatePageMutation = useUpdatePageMutation();
  const toggleFavoriteMutation = useTogglePageFavoriteMutation();
  const currentPainting = paintingQuery.data;
  const pages: PaintingPage[] = pagesQuery.data || [];
  const isLoading = paintingQuery.isLoading || pagesQuery.isLoading;
  const isAdmin = user?.role === 'admin';
  const canEditPages = isAdmin || !currentPainting?.sourceTemplate;

  const [openAddPage, setOpenAddPage] = useState(false);
  const [newPageNumber, setNewPageNumber] = useState('');
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageStatus, setNewPageStatus] = useState<PageStatus>('not_started');
  const [newPageFile, setNewPageFile] = useState<File | null>(null);
  const [addPageError, setAddPageError] = useState('');
  const [addingPage, setAddingPage] = useState(false);

  const [openEditPage, setOpenEditPage] = useState(false);
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPageNumber, setEditPageNumber] = useState('');
  const [editStatus, setEditStatus] = useState<PageStatus>('not_started');
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPageError, setEditPageError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const handlePageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setAddPageError(validation.error || 'Неверный файл');
      setNewPageFile(null);
      return;
    }
    setAddPageError('');
    setNewPageFile(file);
  };

  const handleEditFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setEditPageError(validation.error || 'Неверный файл');
      setEditFile(null);
      return;
    }
    setEditPageError('');
    setEditFile(file);
  };

  const handleAddPage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newPageNumber) {
      setAddPageError('Укажите номер страницы');
      return;
    }
    setAddingPage(true);
    try {
      await createPageMutation.mutateAsync({
        paintingId: id!,
        pageNumber: newPageNumber,
        imageFile: newPageFile,
        status: newPageStatus,
        title: newPageTitle
      });
      setOpenAddPage(false);
      setNewPageNumber('');
      setNewPageTitle('');
      setNewPageStatus('not_started');
      setNewPageFile(null);
      setAddPageError('');
    } catch (error) {
      setAddPageError(getApiError(error, 'Не удалось добавить страницу').message);
    } finally {
      setAddingPage(false);
    }
  };

  const handleStatusChange = async (pageId: string, status: PageStatus) => {
    await updatePageMutation.mutateAsync({ id: pageId, status });
  };

  const handleOpenEditPage = (page: PaintingPage) => {
    setEditingPageId(page._id);
    setEditTitle(page.title || '');
    setEditPageNumber(String(page.pageNumber));
    setEditStatus(page.status || 'not_started');
    setEditFile(null);
    setEditPageError('');
    setOpenEditPage(true);
  };

  const handleSaveEditPage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editPageNumber) {
      setEditPageError('Укажите номер страницы');
      return;
    }
    setSavingEdit(true);
    try {
      await editPageMutation.mutateAsync({ id: editingPageId!, title: editTitle, pageNumber: editPageNumber, imageFile: editFile });
      await updatePageMutation.mutateAsync({ id: editingPageId!, status: editStatus });
      setOpenEditPage(false);
      setEditingPageId(null);
    } catch (error) {
      setEditPageError(getApiError(error, 'Не удалось сохранить страницу').message);
    } finally {
      setSavingEdit(false);
    }
  };

  if (isLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><Typography>Загрузка...</Typography></Box>;
  }
  if (!currentPainting) return <Container><Typography variant="h6">Раскраска не найдена</Typography></Container>;

  const progressPercent = currentPainting.totalPages > 0
    ? (currentPainting.completedPages / currentPainting.totalPages) * 100
    : 0;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton onClick={() => navigate(-1)}><ArrowBackIcon /></IconButton>
        <Typography variant="h4" component="h1" sx={{ flex: 1 }}>{currentPainting.title}</Typography>
      </Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="body2" gutterBottom>Прогресс: {currentPainting.completedPages}/{currentPainting.totalPages} страниц</Typography>
        <LinearProgress variant="determinate" value={progressPercent} sx={{ height: 8, borderRadius: 4 }} />
        <Typography variant="caption">{Math.round(progressPercent)}% раскрашено</Typography>
      </Box>

      <PageGrid
        pages={pages}
        isAdmin={isAdmin}
        canEditPages={canEditPages}
        onOpenPage={(pageId) => navigate(`/pages/${pageId}`)}
        onAddPage={() => setOpenAddPage(true)}
        onEditPage={handleOpenEditPage}
        onStatusChange={handleStatusChange}
        onToggleFavorite={(pageId) => toggleFavoriteMutation.mutate(pageId)}
      />
      <AddPageDialog
        open={openAddPage}
        number={newPageNumber}
        title={newPageTitle}
        status={newPageStatus}
        imageFile={newPageFile}
        error={addPageError}
        saving={addingPage}
        onClose={() => { setOpenAddPage(false); setAddPageError(''); }}
        onSubmit={handleAddPage}
        onNumberChange={setNewPageNumber}
        onTitleChange={setNewPageTitle}
        onStatusChange={setNewPageStatus}
        onImageChange={handlePageFileChange}
      />
      <EditPaintingPageDialog
        open={openEditPage}
        number={editPageNumber}
        title={editTitle}
        status={editStatus}
        imageFile={editFile}
        error={editPageError}
        saving={savingEdit}
        onClose={() => { setOpenEditPage(false); setEditPageError(''); }}
        onSubmit={handleSaveEditPage}
        onNumberChange={setEditPageNumber}
        onTitleChange={setEditTitle}
        onStatusChange={setEditStatus}
        onImageChange={handleEditFileChange}
      />
    </Container>
  );
};

export default PaintingDetails;
