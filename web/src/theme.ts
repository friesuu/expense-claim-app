// web/src/theme.ts
import { createTheme, type ThemeOptions } from '@mui/material/styles';
import type {} from '@mui/x-data-grid/themeAugmentation';
import type {} from '@mui/x-date-pickers/themeAugmentation';

// Values from the design system's tokens.json.
const light = {
  bg: '#ffffff', bgSidebar: '#f7f7f5', bgHover: '#37352f0a', bgActive: '#37352f17',
  border: '#e9e9e7', borderStrong: '#d9d8d4', borderControl: '#949390',
  text: '#37352f', textMuted: '#6b6a65', textFaint: '#a5a49f',
  accent: '#0b6bcb', accentHover: '#0a5eb3', accentText: '#0b6bcb', accentSoft: '#e7f0fb',
  focusRing: '#0b6bcb', focusGlow: '#0b6bcb40',
  navSelected: '#37352f1f', highlight: '#0b6bcb26', onHighlight: '#0b5bad', segmentThumb: '#37352f1a',
  btnGlass: '#ffffffb8', btnGlassHover: '#f3f3f1d1', btnGlassActive: '#eaeae7e0',
  danger: '#c4342a', dangerSoft: '#fbe9e7', dangerTint: '#c4342a14',
  dangerGlass: '#c4342a17', dangerGlassHover: '#c4342a24', dangerBorder: '#c4342a4d',
  popover: '#e9e8e5a6', scrim: '#0f0f0f33',
  statusDraftBg: '#f1f1ef', statusDraftText: '#5f5e5b',
  statusSubmittedBg: '#e7f0fb', statusSubmittedText: '#1c5a9c',
  statusApprovedBg: '#e6f2ec', statusApprovedText: '#2b6a48',
  statusRejectedBg: '#fbe9e7', statusRejectedText: '#b1352a',
  shadowGlass: 'inset 0 1px 0 #ffffffb3, inset 0 -1px 0 #0f0f0f14, inset 0 0 0 0.5px #ffffff66, 0 0 0 0.5px #0f0f0f1a, 0 1px 2px #0f0f0f14, 0 2px 8px #0f0f0f0f',
  shadowThumb: 'inset 0 1px 0 #ffffffb3, inset 0 0 0 0.5px #ffffff66, 0 1px 3px #0f0f0f1f, 0 0 0 0.5px #0f0f0f14',
  shadowPopover: 'inset 0 1px 0 #ffffffe6, inset 0 0 0 0.5px #ffffffa6, 0 0 0 0.5px #0f0f0f14, 0 8px 24px #0f0f0f0f, 0 24px 56px #0f0f0f1a',
};

// Set to true to follow the computer's dark mode again.
const ENABLE_DARK_MODE = false;

const dark: typeof light = {
  bg: '#191919', bgSidebar: '#202020', bgHover: '#ffffff0d', bgActive: '#ffffff1a',
  border: '#2f2f2f', borderStrong: '#3f3f3f', borderControl: '#6b6a67',
  text: '#e3e2e0', textMuted: '#9b9a97', textFaint: '#5f5e5b',
  accent: '#2a74c4', accentHover: '#2466ad', accentText: '#6aaaf0', accentSoft: '#1e2f42',
  focusRing: '#6aaaf0', focusGlow: '#6aaaf04d',
  navSelected: '#0000004d', highlight: '#6aaaf033', onHighlight: '#9cc9f7', segmentThumb: '#00000059',
  btnGlass: '#ffffff0f', btnGlassHover: '#ffffff1a', btnGlassActive: '#ffffff24',
  danger: '#f08a80', dangerSoft: '#3d2220', dangerTint: '#f08a801f',
  dangerGlass: '#f08a801f', dangerGlassHover: '#f08a802e', dangerBorder: '#f08a8059',
  popover: '#141414a6', scrim: '#0000008c',
  statusDraftBg: '#2f2f2f', statusDraftText: '#c4c3bf',
  statusSubmittedBg: '#1e2f42', statusSubmittedText: '#7fb4ec',
  statusApprovedBg: '#1f3329', statusApprovedText: '#7cc49a',
  statusRejectedBg: '#3d2220', statusRejectedText: '#f08a80',
  shadowGlass: 'inset 0 1px 0 #ffffff24, inset 0 -1px 0 #0000004d, inset 0 0 0 0.5px #ffffff14, 0 1px 2px #00000080, 0 2px 8px #00000059',
  shadowThumb: 'inset 0 1px 0 #ffffff24, inset 0 0 0 0.5px #ffffff14, 0 1px 3px #00000080',
  shadowPopover: 'inset 0 1px 0 #ffffff26, inset 0 0 0 0.5px #ffffff1a, 0 0 0 0.5px #00000080, 0 8px 24px #00000059, 0 24px 56px #00000080',
};

// { bgHover: '…' } -> { '--ec-bg-hover': '…' }
const cssVars = (t: typeof light) =>
  Object.fromEntries(Object.entries(t).map(([k, val]) => ['--ec-' + k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), val]));

const palette = (t: typeof light) => ({
  primary: { main: t.accent, dark: t.accentHover, contrastText: '#ffffff' },
  error: { main: t.danger },
  success: { main: t.statusApprovedText },
  background: { default: t.bg, paper: t.bg },
  text: { primary: t.text, secondary: t.textMuted, disabled: t.textFaint },
  divider: t.border,
});

const v = (name: string) => `var(--ec-${name})`;
const glassBlur = 'blur(12px) saturate(180%)';
const ease = 'cubic-bezier(.2,.8,.2,1)';

// Inputs: MUI's text fields and MUI X's date picker field share these styles.
const inputLook = {
  borderRadius: 12, background: v('bg'), transition: `box-shadow .16s ${ease}`,
  '& .MuiOutlinedInput-notchedOutline, & .MuiPickersOutlinedInput-notchedOutline': { borderColor: v('border-control') },
  '&:hover .MuiOutlinedInput-notchedOutline, &:hover .MuiPickersOutlinedInput-notchedOutline': { borderColor: v('text-muted') },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiPickersOutlinedInput-notchedOutline': { borderColor: v('focus-ring'), borderWidth: 1 },
  '&.Mui-focused': { boxShadow: `0 0 0 4px ${v('focus-glow')}` },
  '&.Mui-error .MuiOutlinedInput-notchedOutline, &.Mui-error .MuiPickersOutlinedInput-notchedOutline': { borderColor: v('danger') },
};

// What gets Apple's continuous corners.
const SQUIRCLE = [
  '.MuiButton-root', '.MuiIconButton-root', '.MuiOutlinedInput-root', '.MuiPickersOutlinedInput-root',
  '.MuiPaper-root', '.MuiAlert-root', '.MuiMenuItem-root', '.MuiListItemButton-root',
  '.MuiToggleButton-root', '.MuiToggleButtonGroup-root', '.MuiDataGrid-root', '.MuiDataGrid-row', '.ec-status',
].join(', ');

const options: ThemeOptions = {
  cssVariables: { colorSchemeSelector: 'media' },
  colorSchemes: ENABLE_DARK_MODE
    ? { light: { palette: palette(light) }, dark: { palette: palette(dark) } }
    : { light: { palette: palette(light) } },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
    fontSize: 14,
    h5: { fontSize: 32, lineHeight: '40px', fontWeight: 700, letterSpacing: '-0.01em' }, // page titles
    h6: { fontSize: 20, lineHeight: '28px', fontWeight: 600 },                           // "Expenses"
    subtitle1: { fontSize: 15, lineHeight: '24px', fontWeight: 600 },                    // "Add an expense"
    body1: { fontSize: 14, lineHeight: '22px' },
    body2: { fontSize: 14, lineHeight: '22px' },
    caption: { fontSize: 12, lineHeight: '16px' },
    button: { textTransform: 'none', fontWeight: 500, letterSpacing: '-0.005em' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': cssVars(light),
        ...(ENABLE_DARK_MODE ? { '@media (prefers-color-scheme: dark)': { ':root': cssVars(dark) } } : {}),
        body: { WebkitFontSmoothing: 'antialiased' },
        [SQUIRCLE]: { cornerShape: 'superellipse(1.6)' },
        '@media (prefers-reduced-motion: reduce)': { '*': { transition: 'none !important' } },
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          height: 34, padding: '0 16px', borderRadius: 12, border: '1px solid transparent', boxShadow: 'none',
          whiteSpace: 'nowrap', flexShrink: 0,
          transition: `background-color .16s ${ease}, border-color .16s ${ease}, transform .12s ${ease}`,
          '&:active': { transform: 'scale(.97)' },
          '&.Mui-focusVisible': { outline: `2px solid ${v('focus-ring')}`, outlineOffset: 1, boxShadow: `0 0 0 5px ${v('focus-glow')}` },
          variants: [
            // Main action (Submit claim, Save draft, Approve): solid blue
            { props: { variant: 'contained' }, style: {
              background: v('accent'), borderColor: v('accent'), color: '#fff',
              '&:hover': { background: v('accent-hover'), borderColor: v('accent-hover'), boxShadow: 'none' } } },
            // Secondary (Edit claim, Add expense): plain border, glass inside
            { props: { variant: 'outlined' }, style: {
              background: v('btn-glass'), borderColor: v('border-strong'), color: v('text'), backdropFilter: glassBlur,
              '&:hover': { background: v('btn-glass-hover'), borderColor: v('border-strong') },
              '&:active': { background: v('btn-glass-active') } } },
            // Quiet (Back to claims, View claim, Cancel)
            { props: { variant: 'text' }, style: {
              color: v('text-muted'), '&:hover': { background: v('bg-hover'), color: v('text') } } },
            // Reject… and Reject claim: light red glass
            { props: { variant: 'outlined', color: 'error' }, style: {
              background: v('danger-glass'), borderColor: v('danger-border'), color: v('danger'),
              '&:hover': { background: v('danger-glass-hover'), borderColor: v('danger-border') } } },
            { props: { variant: 'contained', color: 'error' }, style: {
              background: v('danger-glass'), borderColor: v('danger-border'), color: v('danger'), backdropFilter: glassBlur,
              '&:hover': { background: v('danger-glass-hover'), borderColor: v('danger-border') } } },
            // Remove (in the expense list): red text, light red on hover
            { props: { variant: 'text', color: 'error' }, style: {
              color: v('danger'), '&:hover': { background: v('danger-tint'), color: v('danger') } } },
            { props: { size: 'small' }, style: { height: 28, padding: '0 12px', fontSize: 13, borderRadius: 8 } },
          ],
        },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 12, '&:hover': { background: v('bg-hover') } } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiFormControl: { defaultProps: { size: 'small' } },
    MuiOutlinedInput: { styleOverrides: { root: inputLook } },
    MuiPickersOutlinedInput: { styleOverrides: { root: inputLook } },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 0, fontSize: 12 } } },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
        outlined: { borderColor: v('border'), borderRadius: 20 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: v('border'), fontSize: 14 },
        head: { color: v('text-muted'), fontSize: 12, fontWeight: 500 },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 20, padding: '8px 16px', color: v('text'),
          variants: [
            { props: { severity: 'info' }, style: { background: v('accent-soft'), '& .MuiAlert-icon': { color: v('accent-text') } } },
            { props: { severity: 'error' }, style: { background: v('danger-soft'), '& .MuiAlert-icon': { color: v('danger') } } },
            { props: { severity: 'success' }, style: { background: v('status-approved-bg'), '& .MuiAlert-icon': { color: v('status-approved-text') } } },
            { props: { severity: 'warning' }, style: { background: v('bg-sidebar') } },
          ],
        },
      },
    },
    // Popups: smoky frosted glass (select menus, Use as, date picker, reject dialog)
    MuiPopover: {
      styleOverrides: {
        paper: { borderRadius: 20, background: v('popover'), backdropFilter: 'blur(40px) saturate(200%)', boxShadow: v('shadow-popover') },
      },
    },
    MuiPickerPopper: {
      styleOverrides: {
        paper: { borderRadius: 20, background: v('popover'), backdropFilter: 'blur(40px) saturate(200%)', boxShadow: v('shadow-popover') },
      },
    },
    MuiMenu: { styleOverrides: { list: { padding: 6 } } },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 12, minHeight: 32, fontSize: 14,
          '&:hover, &.Mui-focusVisible': { background: v('highlight'), color: v('on-highlight') },
          '&.Mui-selected, &.Mui-selected:hover': { background: v('nav-selected') },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 28, background: v('popover'), backdropFilter: 'blur(40px) saturate(200%)', boxShadow: v('shadow-popover') },
      },
    },
    MuiBackdrop: {
      styleOverrides: { root: { '&:not(.MuiBackdrop-invisible)': { background: v('scrim'), backdropFilter: 'blur(4px)' } } },
    },
    // Sidebar: hover wash, smoky glass pill on the current page
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12, minHeight: 32, padding: '0 10px', color: v('text-muted'), fontWeight: 500,
          '&:hover': { background: v('bg-hover'), color: v('text') },
          '&.active, &.Mui-selected': { background: v('nav-selected'), color: v('text'), boxShadow: v('shadow-glass'), backdropFilter: glassBlur },
        },
      },
    },
    // Status filter: Apple segmented control
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { background: v('bg-hover'), padding: 2, borderRadius: 12, gap: 2 },
        grouped: { border: 0, margin: 0, borderRadius: '10px !important' },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          border: 0, height: 28, padding: '0 12px', textTransform: 'none', fontWeight: 500, color: v('text-muted'),
          '&:hover': { background: 'transparent', color: v('text') },
          '&.Mui-selected, &.Mui-selected:hover': { background: v('segment-thumb'), color: v('text'), boxShadow: v('shadow-thumb'), backdropFilter: 'blur(12px)' },
        },
      },
    },
    // Claims list
    MuiDataGrid: {
      styleOverrides: {
        root: { border: 0, fontSize: 14, '--DataGrid-rowBorderColor': v('border'), '--DataGrid-containerBackground': 'transparent' },
        columnHeaderTitle: { fontSize: 12, fontWeight: 500, color: v('text-muted') },
        columnSeparator: { display: 'none' },
        row: { borderRadius: 12, '&:hover': { backgroundColor: v('bg-hover') } },
        cell: { '&:focus, &:focus-within': { outline: 'none' } },
        footerContainer: { borderTop: 0 },
      },
    },
  },
};

export const theme = createTheme(options);