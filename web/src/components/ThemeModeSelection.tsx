import { ToggleButton, ToggleButtonGroup, useColorScheme } from "@mui/material";

export function ThemeModeSelection(){
    const { mode, setMode} = useColorScheme();

    if(!mode) return null;

    return(
        <ToggleButtonGroup
            exclusive
            fullWidth
            size="small"
            aria-label="Colour mode"
            value={mode}
            onChange={(_e, value: 'light' | 'dark' | 'system' | null) => {
            if (value) setMode(value);
            }}
        >
            <ToggleButton value="light">Light</ToggleButton>
            <ToggleButton value="dark">Dark</ToggleButton>
            <ToggleButton value="system">System</ToggleButton>
        </ToggleButtonGroup>
    );
}