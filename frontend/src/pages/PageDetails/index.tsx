import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import {
  useColorCodesByPage,
  useCreateColorCodeMutation,
  useDeleteColorCodeMutation,
  useEditPageMutation,
  usePage,
  useReorderColorCodesMutation,
  useUpdateColorCodeMutation,
  useUpdatePageMutation
} from '../../services/queries';
import { getImageUrl } from '../../utils/imageUtils';
import { Box, CircularProgress, Container, FormControl, Grid, IconButton, InputLabel, MenuItem, Select, Tooltip, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import AddColorCodeDialog from '../../components/AddColorCodeDialog';
import EditPageDialog from '../../components/EditPageDialog';
import { ColorCode } from '../../components/ColorCodeItem';
import MaterialsEditor from './components/MaterialsEditor';
import ColorCodesSection from './components/ColorCodesSection';
import DownloadSettingsDialog from './components/DownloadSettingsDialog';
import PageRating from './components/PageRating';
import { downloadColorCodesAsPNG, downloadColorCodesTemplatePNG } from '../../utils/printColorCodes';

type PageStatus = 'not_started' | 'in_progress' | 'completed';

const PageDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const pageQuery = usePage(id);
  const colorCodesQuery = useColorCodesByPage(id);
  const updatePageMutation = useUpdatePageMutation();
  const editPageMutation = useEditPageMutation();
  const createColorCodeMutation = useCreateColorCodeMutation();
  const updateColorCodeMutation = useUpdateColorCodeMutation();
  const deleteColorCodeMutation = useDeleteColorCodeMutation();
  const reorderColorCodesMutation = useReorderColorCodesMutation();
  const currentPage = pageQuery.data;
  const colorCodes: ColorCode[] = colorCodesQuery.data || [];
  const loadedPageId = colorCodesQuery.data ? id : null;
  const isAdmin = user?.role === 'admin';
  const canAddColorCode = isAdmin || (!!currentPage?.painting?.user && String(currentPage.painting.user) === String(user?.id));

  const [openAdd, setOpenAdd] = useState(false);
  const [openEditPage, setOpenEditPage] = useState(false);
  const [openDownloadSettings, setOpenDownloadSettings] = useState(false);
  const [downloadBackground, setDownloadBackground] = useState<File | null>(null);
  const [backgroundOpacity, setBackgroundOpacity] = useState(20);
  const [downloading, setDownloading] = useState(false);

  const handleStatusChange = async (status: PageStatus) => {
    if (currentPage) await updatePageMutation.mutateAsync({ id: currentPage._id, status });
  };

  const handleAddColorCode = async (data: { colorCode: string; hexColor: string; markerNumber: string }) => {
    if (!currentPage) return;
    await createColorCodeMutation.mutateAsync({ pageId: currentPage._id, ...data });
    setOpenAdd(false);
  };

  const handleDeleteColorCode = async (codeId: string) => {
    if (currentPage) await deleteColorCodeMutation.mutateAsync({ id: codeId, pageId: currentPage._id });
  };

  const handleSaveMarker = async (codeId: string, data: { markerNumber: string; markerType: string }) => {
    if (currentPage) await updateColorCodeMutation.mutateAsync({ id: codeId, pageId: currentPage._id, data });
  };

  const handleSaveEditPage = async (data: { title: string; pageNumber: string; imageFile: File | null }) => {
    if (!currentPage) return;
    await editPageMutation.mutateAsync({ id: currentPage._id, ...data });
    setOpenEditPage(false);
  };

  const handleMaterialsChange = (materials: string[]) => {
    if (currentPage) updatePageMutation.mutate({ id: currentPage._id, materials });
  };

  const handleRatingChange = (rating: number) => {
    if (currentPage) updatePageMutation.mutate({ id: currentPage._id, rating });
  };

  const coverImageUrl = currentPage?.painting?.coverImage ? getImageUrl(currentPage.painting.coverImage) : undefined;

  const handleDownloadPNG = () => setOpenDownloadSettings(true);

  const handleDownloadWithSettings = async () => {
    setDownloading(true);
    const backgroundUrl = downloadBackground ? URL.createObjectURL(downloadBackground) : undefined;
    try {
      await downloadColorCodesAsPNG(
        colorCodes,
        currentPage?.pageNumber,
        currentPage?.painting?.title || '',
        currentPage?.image ? getImageUrl(currentPage.image) : undefined,
        currentPage?.title || '',
        coverImageUrl,
        currentPage?.materials || [],
        backgroundUrl,
        backgroundOpacity / 100,
        currentPage?.rating || 0
      );
      setOpenDownloadSettings(false);
    } finally {
      if (backgroundUrl) URL.revokeObjectURL(backgroundUrl);
      setDownloading(false);
    }
  };

  const handleDownloadTemplatePNG = async () => {
    setDownloading(true);
    try {
      await downloadColorCodesTemplatePNG(
        colorCodes,
        currentPage?.pageNumber,
        currentPage?.painting?.title || '',
        currentPage?.image ? getImageUrl(currentPage.image) : undefined,
        currentPage?.title || '',
        coverImageUrl,
        undefined,
        0.2,
        currentPage?.rating || 0
      );
    } finally {
      setDownloading(false);
    }
  };

  if (pageQuery.isLoading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><CircularProgress /></Box>;
  }
  if (!currentPage) return <Container><Typography variant="h6">Страница не найдена</Typography></Container>;

  const status = (currentPage.status || (currentPage.completed ? 'completed' : 'not_started')) as PageStatus;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate(-1)} size="small"><ArrowBackIcon /></IconButton>
        <Typography variant="h5" sx={{ flex: 1 }}>
          {currentPage.title ? `${currentPage.title} (стр. ${currentPage.pageNumber})` : `Страница № ${currentPage.pageNumber}`}
        </Typography>
        {(isAdmin || (!!currentPage.painting?.user && String(currentPage.painting.user) === String(user?.id))) && (
          <Tooltip title="Редактировать страницу"><IconButton size="small" onClick={() => setOpenEditPage(true)} sx={{ mr: 1 }}><EditIcon fontSize="small" /></IconButton></Tooltip>
        )}
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Статус</InputLabel>
          <Select value={status} label="Статус" onChange={(event) => handleStatusChange(event.target.value as PageStatus)}>
            <MenuItem value="not_started">Не раскрашено</MenuItem>
            <MenuItem value="in_progress">В процессе</MenuItem>
            <MenuItem value="completed">Раскрашено</MenuItem>
          </Select>
        </FormControl>
      </Box>
      <MaterialsEditor materials={currentPage.materials || []} onChange={handleMaterialsChange} />
      <PageRating value={currentPage.rating || 0} onChange={handleRatingChange} disabled={updatePageMutation.isPending} />
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          {currentPage.image && <img src={getImageUrl(currentPage.image)} alt={`Страница ${currentPage.pageNumber}`} style={{ width: 'auto', maxHeight: '500px', borderRadius: 8, display: 'block' }} />}
        </Grid>
        <ColorCodesSection
          pageId={currentPage._id}
          colorCodes={colorCodes}
          isLoading={colorCodesQuery.isLoading}
          isReady={loadedPageId === currentPage._id}
          isAdmin={isAdmin}
          canAddColorCode={canAddColorCode}
          downloading={downloading}
          onAdd={() => setOpenAdd(true)}
          onDownload={handleDownloadPNG}
          onDownloadTemplate={handleDownloadTemplatePNG}
          onDelete={handleDeleteColorCode}
          onSaveMarker={handleSaveMarker}
          onReorder={(order) => reorderColorCodesMutation.mutate({ pageId: currentPage._id, order })}
        />
      </Grid>
      <AddColorCodeDialog open={openAdd} onClose={() => setOpenAdd(false)} onAdd={handleAddColorCode} usedCodes={colorCodes.map((code) => code.colorCode)} />
      <DownloadSettingsDialog
        open={openDownloadSettings}
        downloading={downloading}
        background={downloadBackground}
        opacity={backgroundOpacity}
        onBackgroundChange={setDownloadBackground}
        onOpacityChange={setBackgroundOpacity}
        onClose={() => setOpenDownloadSettings(false)}
        onDownload={handleDownloadWithSettings}
      />
      <EditPageDialog
        open={openEditPage}
        onClose={() => setOpenEditPage(false)}
        initialTitle={currentPage.title || ''}
        initialPageNumber={currentPage.pageNumber}
        onSave={handleSaveEditPage}
      />
    </Container>
  );
};

export default PageDetails;
