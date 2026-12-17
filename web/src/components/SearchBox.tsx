import { Box, IconButton, InputAdornment, SvgIcon, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';

type SearchBoxProps = {
  initialSearch: string; // the search in the address
  onSearch: (text: string) => void;
};

// A search box that searches on Enter, and shows everything again as soon as it's cleared.
export function SearchBox({ initialSearch, onSearch }: SearchBoxProps) {
  const [text, setText] = useState(initialSearch);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(text.trim());
  }

  function handleChange(value: string) {
    setText(value);
    // Emptied (by deleting or with the clear button): show everything again, no Enter needed
    if (value === '' && initialSearch !== '') onSearch('');
  }

  return (
    <Box component="form" role="search" onSubmit={handleSubmit}>
      <TextField
        size="small"
        label="Search by title"
        value={text}
        onChange={(event) => handleChange(event.target.value)}
        autoComplete="off" // no suggestions from the browser's history
        slotProps={{
          htmlInput: { maxLength: 200 },
          input: {
            endAdornment: text && (
              <InputAdornment position="end">
                <IconButton aria-label="Clear search" edge="end" onClick={() => handleChange('')}>
                  <SvgIcon fontSize="small">
                    <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                  </SvgIcon>
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </Box>
  );
}