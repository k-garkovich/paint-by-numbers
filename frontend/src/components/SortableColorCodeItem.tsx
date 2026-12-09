import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box } from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ColorCodeItem, { ColorCode } from './ColorCodeItem';

interface SaveData {
  markerNumber: string;
  markerType: string;
  hexColor?: string;
  colorCode?: string;
}

interface Props {
  cc: ColorCode;
  isAdmin?: boolean;
  onDelete: (id: string) => void;
  onSave: (id: string, data: SaveData) => Promise<void>;
}

const SortableColorCodeItem: React.FC<Props> = ({ cc, isAdmin, onDelete, onSave }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cc._id });

  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{ display: 'flex', alignItems: 'center', gap: 0.5, opacity: isDragging ? 0.4 : 1 }}
    >
      <Box
        {...attributes}
        {...listeners}
        sx={{ cursor: 'grab', color: 'text.disabled', flexShrink: 0, display: 'flex', alignItems: 'center', touchAction: 'none' }}
      >
        <DragIndicatorIcon fontSize="small" />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <ColorCodeItem cc={cc} isAdmin={isAdmin} onDelete={onDelete} onSave={onSave} />
      </Box>
    </Box>
  );
};

export default SortableColorCodeItem;
