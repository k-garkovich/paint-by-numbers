import React from 'react';
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import { Box, Button, CircularProgress, Grid, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import SortableColorCodeItem from '../../../components/SortableColorCodeItem';
import { ColorCode } from '../../../components/ColorCodeItem';

interface Props {
  pageId: string;
  colorCodes: ColorCode[];
  isLoading: boolean;
  isReady: boolean;
  isAdmin: boolean;
  canAddColorCode: boolean;
  downloading: boolean;
  onAdd: () => void;
  onDownload: () => void;
  onDownloadTemplate: () => void;
  onDelete: (id: string) => void;
  onSaveMarker: (id: string, data: { markerNumber: string; markerType: string }) => void;
  onReorder: (order: string[]) => void;
}

const ColorCodesSection: React.FC<Props> = (props) => {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const order = props.colorCodes.map((colorCode) => colorCode._id);
    const oldIndex = order.indexOf(active.id as string);
    const newIndex = order.indexOf(over.id as string);
    order.splice(oldIndex, 1);
    order.splice(newIndex, 0, active.id as string);
    props.onReorder(order);
  };

  return (
    <Grid item xs={12}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Typography variant="h6">
          Цветовые коды {props.isLoading || !props.isReady ? '(загружается...)' : `(${props.colorCodes.length})`}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {props.colorCodes.length > 0 && !props.isLoading && props.isReady && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button size="small" onClick={props.onDownload} disabled={props.downloading}>Добавить фон</Button>
              <Button size="small" onClick={props.onDownload} startIcon={<DownloadIcon fontSize="small" />} disabled={props.downloading}>Скачать</Button>
              <Button size="small" onClick={props.onDownloadTemplate} startIcon={<DownloadIcon fontSize="small" />} disabled={props.downloading}>Шаблон</Button>
            </Box>
          )}
          {props.canAddColorCode && (
            <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={props.onAdd} disabled={props.isLoading || !props.isReady}>
              Добавить
            </Button>
          )}
        </Box>
      </Box>
      {props.isLoading || !props.isReady ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 4, gap: 2 }}>
          <CircularProgress size={48} />
          <Typography variant="body2" color="textSecondary">Загружаем цветовые коды...</Typography>
        </Box>
      ) : props.colorCodes.length === 0 ? (
        <Typography variant="body2" color="textSecondary" sx={{ py: 2, textAlign: 'center' }}>
          {props.canAddColorCode ? 'Нет цветовых кодов. Нажмите «Добавить».' : 'Нет цветовых кодов. Добавить их может владелец раскраски или администратор.'}
        </Typography>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={props.colorCodes.map((code) => code._id)} strategy={rectSortingStrategy}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1, alignItems: 'start' }}>
              {[0, 1, 2].map((column) => {
                const columnSize = Math.ceil(props.colorCodes.length / 3);
                return (
                  <Box key={column} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {props.colorCodes.slice(column * columnSize, (column + 1) * columnSize).map((code) => (
                      <SortableColorCodeItem key={code._id} cc={code} isAdmin={props.isAdmin} onDelete={props.onDelete} onSave={props.onSaveMarker} />
                    ))}
                  </Box>
                );
              })}
            </Box>
          </SortableContext>
        </DndContext>
      )}
    </Grid>
  );
};

export default ColorCodesSection;
