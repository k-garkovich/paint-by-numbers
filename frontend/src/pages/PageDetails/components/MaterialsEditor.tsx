import React from 'react';
import { Autocomplete, Chip, TextField } from '@mui/material';

interface Props {
  materials: string[];
  onChange: (materials: string[]) => void;
}

const MaterialsEditor: React.FC<Props> = ({ materials, onChange }) => (
  <Autocomplete
    multiple
    freeSolo
    options={['Guangna', 'Languo', 'Posca', 'Languo Plus', 'Hdele', 'Molotow']}
    value={materials}
    onChange={(_, value) => onChange(value)}
    renderTags={(value, getTagProps) => value.map((option, index) => <Chip size="small" label={option} {...getTagProps({ index })} />)}
    renderInput={(params) => <TextField {...params} size="small" label="Материалы" placeholder="Добавить материал..." />}
    sx={{ mb: 3 }}
  />
);

export default MaterialsEditor;
