import React from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';

interface Props {
  sort: string;
  onChange: (sort: string) => void;
}

const GallerySortControls: React.FC<Props> = ({ sort, onChange }) => (
  <ToggleButtonGroup value={sort} exclusive onChange={(_, nextSort) => nextSort && onChange(nextSort)}>
    <ToggleButton value="newest">Newest</ToggleButton>
    <ToggleButton value="likes">Most Liked</ToggleButton>
    <ToggleButton value="views">Most Viewed</ToggleButton>
  </ToggleButtonGroup>
);

export default GallerySortControls;
